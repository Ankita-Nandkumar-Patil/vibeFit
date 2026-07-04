import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase";
import { ingestionAgent } from "@/lib/agents/ingestion/graph";
import { DEFAULT_GARMENT_VALUES } from "@/lib/constants";
import sharp from "sharp";
import { checkIsWearable } from "@/lib/agents/ingestion/nodes/gatekeeper";
import {
  checkRateLimit,
  corsHeaders,
  ensureContentLength,
  getAllowedOrigin,
  getClientIp,
  isRateLimitError,
  rejectDisallowedOrigin,
  requireServerEnv,
  sanitizeText,
  withTimeout,
} from "@/lib/api/protection";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

function getImageExtension(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension && /^[a-z0-9]{2,5}$/.test(extension)) {
    return extension;
  }

  switch (file.type) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/heic":
      return "heic";
    case "image/heif":
      return "heif";
    default:
      return "jpg";
  }
}

export async function POST(request: NextRequest) {
  const origin = getAllowedOrigin(request);
  const headers = corsHeaders(origin || null);

  try {
    const originError = rejectDisallowedOrigin(request);
    if (originError) return originError;

    const sizeError = ensureContentLength(request, MAX_IMAGE_BYTES + 1024 * 1024);
    if (sizeError) return sizeError;

    const envError = requireServerEnv([
      "NEXT_PUBLIC_SUPABASE_URL",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      "OPENAI_API_KEY",
      "GOOGLE_GENAI_API_KEY",
      "SUPABASE_URL",
      "SUPABASE_KEY",
    ]);
    if (envError) return envError;

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401, headers });
    }

    const rateLimit = checkRateLimit({
      key: `ingest:${user.id || getClientIp(request)}`,
      limit: 5,
      windowMs: 60_000,
    });

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Please wait a moment before uploading another item." },
        {
          status: 429,
          headers: {
            ...headers,
            "Retry-After": Math.ceil((rateLimit.resetAt - Date.now()) / 1000).toString(),
          },
        }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400, headers });
    }

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPEG, PNG, WebP, HEIC, or HEIF images are allowed." },
        { status: 415, headers }
      );
    }

    if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Image must be smaller than 5 MB." },
        { status: 413, headers }
      );
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const compressedBuffer = await sharp(rawBuffer)
      .resize(512, 512, { fit: "inside" })
      .jpeg({ quality: 80 })
      .toBuffer();

    const compressedBase64 = `data:image/jpeg;base64,${compressedBuffer.toString("base64")}`;
    const isWearable = await withTimeout(checkIsWearable(compressedBase64), 20_000);

    if (!isWearable) {
      console.info("[API] Blocked non-wearable upload", { userId: user.id });
      return NextResponse.json(
        { error: "Vibe Check Failed: Only clothing, shoes, or accessories are allowed." },
        { status: 400, headers }
      );
    }

    const fileExt = getImageExtension(file);
    const fileName = `${crypto.randomUUID()}.${fileExt}`;

    const { error: storageError } = await supabase.storage
      .from("wardrobe")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (storageError) throw storageError;

    const {
      data: { publicUrl },
    } = supabase.storage.from("wardrobe").getPublicUrl(fileName);

    const { data: insertedItem, error: dbError } = await supabase
      .from("items")
      .insert([
        {
          image_url: publicUrl,
          user_id: user.id,
          name: "Identifying Piece...",
          status: "extracting",
          category: DEFAULT_GARMENT_VALUES.category,
          subcategory: DEFAULT_GARMENT_VALUES.subcategory,
          vibe: DEFAULT_GARMENT_VALUES.vibe,
          metadata: {
            source: "web-upload",
            timestamp: new Date().toISOString(),
            original_name: sanitizeText(file.name, 120),
          },
        },
      ])
      .select()
      .single();

    if (dbError) throw dbError;

    try {
      console.info("[API] Starting ingestion agent", {
        userId: user.id,
        itemId: insertedItem.id,
      });

      await withTimeout(
        ingestionAgent.invoke(
          {
            garmentId: insertedItem.id,
            imageUrl: publicUrl,
            compressedImage: compressedBase64,
            errorCount: 0,
            status: "extracting",
            metadata: {},
          },
          {
            metadata: {
              user_id: user.id,
              item_id: insertedItem.id,
            },
          }
        ),
        45_000
      );

      console.info("[API] Ingestion agent completed", { itemId: insertedItem.id });
    } catch (err: any) {
      console.error("[API] Ingestion pipeline failed:", err.message);

      await supabase
        .from("items")
        .update({
          status: "failed",
          metadata: { error_log: "AI processing failed" },
        })
        .eq("id", insertedItem.id);

      const status = err.message === "Request timed out" ? 504 : isRateLimitError(err) ? 503 : 500;

      return NextResponse.json(
        {
          success: false,
          error:
            status === 504
              ? "The AI engine took too long to respond. Saved to drafts."
              : "The AI engine is temporarily busy. Saved to drafts.",
        },
        { status, headers }
      );
    }

    return NextResponse.json(
      {
        success: true,
        imageUrl: publicUrl,
        data: { item: insertedItem },
      },
      { headers }
    );
  } catch (error: any) {
    console.error("[API] Upload ingestion error:", error.message || error);
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development"
            ? error.message || "Internal Server Error"
            : "Upload failed. Please try again.",
      },
      { status: 500, headers }
    );
  }
}

export async function OPTIONS(request: NextRequest) {
  const origin = getAllowedOrigin(request);

  if (origin === false) {
    return new NextResponse(null, { status: 403 });
  }

  return new NextResponse(null, {
    status: 204,
    headers: {
      ...corsHeaders(origin || null),
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
