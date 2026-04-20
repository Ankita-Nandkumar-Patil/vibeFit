import { NextRequest, NextResponse } from 'next/server';
import { fetchFromN8n, getFallbackRecommendation } from '@/features/style-engine/api/outfit-recommendations';
import type { VibeRequest, APIErrorResponse, OutfitRecommendation } from '@/features/style-engine/types';

/**
 * POST /api/recommend
 * Proxies outfit recommendation requests to n8n webhook to avoid CORS issues
 */
export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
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

    // Validate required fields
    if (!body.vibe || typeof body.vibe !== 'string') {
      console.error('❌ [API] Missing or invalid vibe field');
      return NextResponse.json(
        { 
          error: 'Bad Request',
          message: 'Missing or invalid "vibe" field',
          statusCode: 400
        } as APIErrorResponse,
        { status: 400 }
      );
    }

    if (!body.user_id || typeof body.user_id !== 'string') {
      console.error('❌ [API] Missing or invalid user_id field');
      return NextResponse.json(
        { 
          error: 'Bad Request',
          message: 'Missing or invalid "user_id" field',
          statusCode: 400
        } as APIErrorResponse,
        { status: 400 }
      );
    }

    // Trim vibe and ensure it's not empty
    body.vibe = body.vibe.trim();
    if (body.vibe.length === 0) {
      return NextResponse.json(
        { 
          error: 'Bad Request',
          message: 'Vibe cannot be empty',
          statusCode: 400
        } as APIErrorResponse,
        { status: 400 }
      );
    }

    console.log('📨 [API] Processing recommendation request:', {
      vibe: body.vibe,
      userId: body.user_id,
      timestamp: new Date().toISOString()
    });

    // Call the n8n webhook from server-side
    let data: OutfitRecommendation;
    
    try {
      data = await fetchFromN8n(body);
    } catch (error: any) {
      console.error('❌ [API] Failed to fetch from n8n:', error.message);
      
      // Handle specific error cases
      if (error.message.includes('Cannot connect to n8n')) {
        // In development, return fallback when n8n is offline
        if (process.env.NODE_ENV === 'development') {
          console.log('🔄 [API] Using fallback for development (n8n offline)');
          data = getFallbackRecommendation(body.vibe);
          return NextResponse.json(data);
        }
        
        return NextResponse.json(
          { 
            error: 'Service Unavailable',
            message: 'Style engine is currently offline. Please try again later.',
            statusCode: 503
          } as APIErrorResponse,
          { status: 503 }
        );
      }
      
      if (error.message.includes('timed out')) {
        return NextResponse.json(
          { 
            error: 'Request Timeout',
            message: 'The style engine took too long to respond. Please try again.',
            statusCode: 408
          } as APIErrorResponse,
          { status: 408 }
        );
      }
      
      if (error.message.includes('Invalid response format')) {
        // In development, include more details about what went wrong
        const detailedMessage = process.env.NODE_ENV === 'development' 
          ? error.message 
          : 'Received invalid data from style engine.';
          
        return NextResponse.json(
          { 
            error: 'Bad Gateway',
            message: detailedMessage,
            statusCode: 502,
            details: process.env.NODE_ENV === 'development' ? {
              error: error.message,
              hint: 'Check server logs for raw n8n response structure'
            } : undefined
          } as APIErrorResponse,
          { status: 502 }
        );
      }
      
      // Generic server error
      return NextResponse.json(
        { 
          error: 'Internal Server Error',
          message: error.message || 'Failed to process your request',
          statusCode: 500,
          details: process.env.NODE_ENV === 'development' ? error.stack : undefined
        } as APIErrorResponse,
        { status: 500 }
      );
    }

    console.log('✅ [API] Successfully processed recommendation:', {
      outfitName: data.outfit_name,
      itemCount: data.items?.length || 0,
      timestamp: new Date().toISOString()
    });

    // Return the successful response
    return NextResponse.json(data);

  } catch (unexpectedError: any) {
    // Catch any unexpected errors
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

// Optional: Add OPTIONS method for CORS preflight if needed
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, { 
    status: 200,
    headers: {
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }
  });
}