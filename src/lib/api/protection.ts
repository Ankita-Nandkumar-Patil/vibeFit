import { NextRequest, NextResponse } from "next/server";

type RateLimitOptions = {
  key: string;
  limit: number;
  windowMs: number;
};

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const rateLimitStore = new Map<string, RateLimitEntry>();

export const API_TIMEOUT_MS = 30000;

export function getClientIp(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  return forwardedFor?.split(",")[0]?.trim() || "unknown";
}

export function checkRateLimit({ key, limit, windowMs }: RateLimitOptions) {
  const now = Date.now();
  const current = rateLimitStore.get(key);

  if (!current || current.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs };
  }

  if (current.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: current.resetAt };
  }

  current.count += 1;
  return {
    allowed: true,
    remaining: Math.max(limit - current.count, 0),
    resetAt: current.resetAt,
  };
}

export function getAllowedOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (!origin) {
    return null;
  }

  const configuredOrigins = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.FRONTEND_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  ]
    .filter(Boolean)
    .map((value) => value!.replace(/\/$/, ""));

  if (process.env.NODE_ENV !== "production") {
    configuredOrigins.push("http://localhost:3000", "http://127.0.0.1:3000");
  }

  return configuredOrigins.includes(origin.replace(/\/$/, "")) ? origin : false;
}

export function corsHeaders(origin: string | null) {
  const headers: Record<string, string> = {
    Vary: "Origin",
  };

  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Credentials"] = "true";
  }

  return headers;
}

export function rejectDisallowedOrigin(request: NextRequest) {
  const allowedOrigin = getAllowedOrigin(request);

  if (allowedOrigin === false) {
    return NextResponse.json(
      {
        error: "Forbidden",
        message: "This origin is not allowed to call the API.",
        statusCode: 403,
      },
      { status: 403 }
    );
  }

  return null;
}

export function ensureContentLength(request: NextRequest, maxBytes: number) {
  const contentLength = request.headers.get("content-length");

  if (contentLength && Number(contentLength) > maxBytes) {
    return NextResponse.json(
      {
        error: "Payload Too Large",
        message: "The request is too large.",
        statusCode: 413,
      },
      { status: 413 }
    );
  }

  return null;
}

export function sanitizeText(value: string, maxLength: number) {
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

export function requireServerEnv(keys: string[]) {
  const missing = keys.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error("Missing required server environment variables:", missing.join(", "));
    return NextResponse.json(
      {
        error: "Service Unavailable",
        message: "The AI service is not configured. Please try again later.",
        statusCode: 503,
      },
      { status: 503 }
    );
  }

  return null;
}

export async function withTimeout<T>(promise: Promise<T>, timeoutMs = API_TIMEOUT_MS): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error("Request timed out")), timeoutMs);
  });

  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}

export function isRateLimitError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return message.includes("429") || /rate limit|quota/i.test(message);
}


/*
| Resource            | Limit        |
| ------------------- | ------------ |
| Uploads             | 25 lifetime  |
| Recommendations     | 100 lifetime |
| Upload rate         | 3/min        |
| Processing rate     | 3/min        |
| Recommendation rate | 5/min        |
*/