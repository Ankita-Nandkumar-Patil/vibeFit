import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase";
import { ingestionAgent } from "@/lib/agents/ingestion/graph";
import {
  checkRateLimit,
  corsHeaders,
  getAllowedOrigin,
  getClientIp,
  rejectDisallowedOrigin,
  requireServerEnv,
} from "@/lib/api/protection";
import { SECURITY_LIMITS } from "@/lib/constants";

export async function POST(request: NextRequest) {
  const origin = getAllowedOrigin(request);
  const headers = corsHeaders(origin || null);
  try {
    const originError = rejectDisallowedOrigin(request);
    if (originError) return originError;
    
    const envError = requireServerEnv([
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
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401, headers }
      );
    }
    const rateLimit = checkRateLimit({
      key: `process:${user.id || getClientIp(request)}`,
      limit: SECURITY_LIMITS.processing.requestsPerMinute,
      windowMs: SECURITY_LIMITS.requestTimeoutMs,
    });

if (!rateLimit.allowed) {
  return NextResponse.json(
    {
      error: "Please wait a moment before processing another item.",
    },
    {
      status: 429,
      headers: {
        ...headers,
        "Retry-After": Math.ceil(
          (rateLimit.resetAt - Date.now()) / 1000
        ).toString(),
      },
    }
  );
}

    const {
      garmentId,
      imageUrl,
      compressedImage,
    }: {
      garmentId: string;
      imageUrl: string;
      compressedImage: string;
    } = await request.json();

    if (!garmentId || !imageUrl || !compressedImage) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400, headers }
      );
    }

    try {
      console.info("[PROCESS] Starting AI pipeline", {
        garmentId,
      });

      await ingestionAgent.invoke(
        {
          garmentId,
          imageUrl,
          compressedImage,
          errorCount: 0,
          status: "extracting",
          metadata: {},
        },
        {
          metadata: {
            user_id: user.id,
            item_id: garmentId,
          },
        }
      );

      console.info("[PROCESS] AI pipeline completed", {
        garmentId,
      });

      return NextResponse.json({
        success: true,
      });
    } catch (err: any) {
      console.error("[PROCESS] Pipeline failed:", err);

      await supabase
        .from("items")
        .update({
          status: "failed",
        })
        .eq("id", garmentId);

      return NextResponse.json(
        {
          success: false,
          error: err.message,
          headers
        },
        {
          status: 500,
          headers
        }
      );
    }
  } catch (err: any) {
    console.error(err);

    return NextResponse.json(
      {
        error: "Internal server error",
      },
      {
        status: 500,
        headers
      }
    );
  }
}