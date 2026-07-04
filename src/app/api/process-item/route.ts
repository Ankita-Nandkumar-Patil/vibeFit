import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase";
import { ingestionAgent } from "@/lib/agents/ingestion/graph";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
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
        { status: 400 }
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
        },
        {
          status: 500,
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
      }
    );
  }
}