import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase";
import { retrievalApp } from "@/lib/agents/retrieval/graph";
import type { VibeRequest, APIErrorResponse } from "@/features/style-engine/types";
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
import { SECURITY_LIMITS } from "@/lib/constants";

/**
 * POST /api/recommend
 * Invokes the LangGraph retrieval engine for semantic search and styling.
 */
export async function POST(request: NextRequest) {
  const origin = getAllowedOrigin(request);
  const headers = corsHeaders(origin || null);

  try {
    const originError = rejectDisallowedOrigin(request);
    if (originError) return originError;

    const sizeError = ensureContentLength(request, 10 * 1024);
    if (sizeError) return sizeError;

    const envError = requireServerEnv([
      "NEXT_PUBLIC_SUPABASE_URL",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      "SUPABASE_URL",
      "SUPABASE_KEY",
      "OPENAI_API_KEY",
      "GOOGLE_GENAI_API_KEY",
    ]);
    if (envError) return envError;

    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          error: "Unauthorized",
          message: "You must be signed in to get recommendations",
          statusCode: 401,
        } as APIErrorResponse,
        { status: 401, headers }
      );
    }

    const { data: usage } = await supabase
      .from("user_usage")
      .select("recommendation_count")
      .eq("user_id", user.id)
      .single();

    const recommendationCount = usage?.recommendation_count ?? 0;

    if (recommendationCount >= 100) {
      return NextResponse.json(
        {
          error:
            "You've reached the demo recommendation limit. If you'd like a longer evaluation or a walkthrough, feel free to contact me.",
        },
        {
          status: 403,
          headers,
        }
      );
    }

    const rateLimit = checkRateLimit({
      key: `recommend:${user.id || getClientIp(request)}`,
      limit: SECURITY_LIMITS.recommendation.requestsPerMinute,
      windowMs: SECURITY_LIMITS.requestTimeoutMs,
    });

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: "Too Many Requests",
          message: "Please wait a moment before requesting another recommendation.",
          statusCode: 429,
        } as APIErrorResponse,
        {
          status: 429,
          headers: {
            ...headers,
            "Retry-After": Math.ceil((rateLimit.resetAt - Date.now()) / 1000).toString(),
          },
        }
      );
    }

    let body: VibeRequest;

    try {
      body = await request.json();
    } catch (error) {
      console.error("[API] Invalid recommendation request body:", error);
      return NextResponse.json(
        {
          error: "Bad Request",
          message: "Invalid JSON in request body",
          statusCode: 400,
        } as APIErrorResponse,
        { status: 400, headers }
      );
    }

    if (!body || typeof body.vibe !== "string") {
      return NextResponse.json(
        {
          error: "Bad Request",
          message: 'Valid "vibe" description is required',
          statusCode: 400,
        } as APIErrorResponse,
        { status: 400, headers }
      );
    }

    const vibe = sanitizeText(body.vibe, 300);

    if (vibe.length === 0) {
      return NextResponse.json(
        {
          error: "Bad Request",
          message: 'Valid "vibe" description is required',
          statusCode: 400,
        } as APIErrorResponse,
        { status: 400, headers }
      );
    }

    console.info("[API] Invoking recommendation engine", {
      userId: user.id,
      timestamp: new Date().toISOString(),
    });

    try {
      const graphState = await withTimeout(
        retrievalApp.invoke({
          vibe,
          userId: user.id,
        })
      );

      if (graphState.error) {
        throw new Error(graphState.error);
      }

      const data = graphState.recommendation;

      console.info("[API] Recommendation processed", {
        outfitName: data.outfit_name,
        itemCount: data.items?.length || 0,
      });

      // Increment lifetime recommendation count
      await supabase
        .from("user_usage")
        .upsert({
          user_id: user.id,
          recommendation_count: recommendationCount + 1,
        });
        // TODO(v2): Replace in-memory rate limiting with persistent usage tracking.
        // Store upload/recommendation counts in Supabase to enforce lifetime quotas
        // and prevent API abuse on public deployments.
      
      return NextResponse.json(data, { headers });
    } catch (graphError: any) {
      console.error("[API] Recommendation engine failed:", graphError.message);
      const timedOut = graphError.message === "Request timed out";
      const rateLimited = isRateLimitError(graphError);
      const statusCode = timedOut ? 504 : rateLimited ? 503 : 500;

      return NextResponse.json(
        {
          error: timedOut
            ? "Gateway Timeout"
            : rateLimited
              ? "Service Unavailable"
              : "Internal Server Error",
          message: timedOut
            ? "The AI service took too long to respond. Please try again."
            : rateLimited
              ? "The AI service is temporarily busy. Please try again shortly."
              : process.env.NODE_ENV === "development"
                ? graphError.message || "Failed to process your style request"
                : "Failed to process your style request",
          statusCode,
          details: process.env.NODE_ENV === "development" ? graphError.stack : undefined,
        } as APIErrorResponse,
        { status: statusCode, headers }
      );
    }
  } catch (unexpectedError: any) {
    console.error("[API] Unexpected recommendation error:", unexpectedError);

    return NextResponse.json(
      {
        error: "Internal Server Error",
        message: "An unexpected error occurred",
        statusCode: 500,
        details: process.env.NODE_ENV === "development" ? unexpectedError.stack : undefined,
      } as APIErrorResponse,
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
