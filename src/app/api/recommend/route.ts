import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';
import { retrievalApp } from '@/lib/agents/retrieval/graph'; // LangGraph Graph import kara
import type { VibeRequest, APIErrorResponse } from '@/features/style-engine/types';

/**
 * POST /api/recommend
 * Invokes the LangGraph retrieval engine for semantic search and styling.
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // 1. Validate Session
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { 
          error: 'Unauthorized',
          message: 'You must be signed in to get recommendations',
          statusCode: 401
        } as APIErrorResponse,
        { status: 401 }
      );
    }

    // 2. Parse and validate request body
    let body: VibeRequest;
    
    try {
      body = await request.json();
    } catch (error) {
      console.error('❌ [API] Invalid request body:', error);
      return NextResponse.json(
        { 
          error: 'Bad Request',
          message: 'Invalid JSON in request body',
          statusCode: 400
        } as APIErrorResponse,
        { status: 400 }
      );
    }

    // Validate vibe field
    if (!body.vibe || typeof body.vibe !== 'string' || body.vibe.trim().length === 0) {
      return NextResponse.json(
        { 
          error: 'Bad Request',
          message: 'Valid "vibe" description is required',
          statusCode: 400
        } as APIErrorResponse,
        { status: 400 }
      );
    }

    console.log('🧠 [API] Invoking LangGraph Retrieval Engine:', {
      vibe: body.vibe.trim(),
      userId: user.id,
      timestamp: new Date().toISOString()
    });

    // 3. Invoke LangGraph instead of n8n[cite: 5, 13]
    try {
      const graphState = await retrievalApp.invoke({
        vibe: body.vibe.trim(),
      });

      // Jar graph madhe error set jali asel tar
      if (graphState.error) {
        throw new Error(graphState.error);
      }

      const data = graphState.recommendation;

      console.log('✅ [API] Successfully processed recommendation:', {
        outfitName: data.outfit_name,
        itemCount: data.items?.length || 0
      });

      return NextResponse.json(data);

    } catch (graphError: any) {
      console.error('❌ [API] LangGraph Execution Failed:', graphError.message);
      
      return NextResponse.json(
        { 
          error: 'Internal Server Error',
          message: graphError.message || 'Failed to process your style request',
          statusCode: 500,
          details: process.env.NODE_ENV === 'development' ? graphError.stack : undefined
        } as APIErrorResponse,
        { status: 500 }
      );
    }

  } catch (unexpectedError: any) {
    console.error('💥 [API] Unexpected error:', unexpectedError);
    
    return NextResponse.json(
      { 
        error: 'Internal Server Error',
        message: 'An unexpected error occurred',
        statusCode: 500,
        details: process.env.NODE_ENV === 'development' ? unexpectedError.stack : undefined
      } as APIErrorResponse,
      { status: 500 }
    );
  }
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, { 
    status: 200,
    headers: {
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }
  });
}