import type { VibeRequest, OutfitRecommendation } from '../types';

const N8N_WEBHOOK_URL = 'http://localhost:5678/webhook-test/recommend-outfit';
const WEBHOOK_TIMEOUT = 30000; // 30 seconds

/**
 * Client-side function to get outfit recommendations via our API route
 * This avoids CORS issues by proxying through Next.js API
 */
export async function getOutfitRecommendation(
  vibe: string, 
  userId: string = '0a1c549e-e13a-492d-9297-238d7656242a'
): Promise<OutfitRecommendation> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT);

  try {
    console.log('🎨 Requesting outfit recommendation via API route:', { vibe, userId });
    
    const requestBody: VibeRequest = {
      vibe: vibe.trim(),
      user_id: userId
    };

    const response = await fetch('/api/recommend', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        error: 'Unknown error',
        message: `Server responded with ${response.status}`,
        statusCode: response.status
      }));
      
      console.error('❌ API route error:', errorData);
      throw new Error(errorData.message || errorData.error || 'Failed to get recommendation');
    }

    const data = await response.json();
    console.log('✅ Received outfit recommendation:', data);

    // Log debug information if available (development mode)
    if (data.debug) {
      console.group('🔍 n8n Debug Information');
      console.log('📦 n8n Raw Response:', data.debug.rawN8nResponse);
      console.log('✅ n8n Parsed Fields:', data.debug.parsedFields);
      console.log('📋 Request Info:', data.debug.requestInfo);
      console.log('📦 Response Wrapper Type:', data.debug.responseWrapper);
      console.table({
        'Outfit Name': data.outfit_name,
        'Items Count': data.items?.length || 0,
        'Has Occasion': !!data.occasion,
        'Has Season': !!data.season,
        'Confidence Score': data.confidence_score || 'N/A'
      });
      console.groupEnd();
    }

    // Validate response structure
    if (!data.outfit_name || !data.styling_tips || !Array.isArray(data.items)) {
      console.error('❌ Invalid response structure:', data);
      throw new Error('Invalid recommendation format received');
    }

    return data as OutfitRecommendation;
  } catch (error: any) {
    clearTimeout(timeoutId);
    
    if (error.name === 'AbortError') {
      console.error('⏱️ Request timeout');
      throw new Error('Request timed out. Please try again.');
    }
    
    console.error('❌ Failed to get outfit recommendation:', error);
    
    // Return a fallback recommendation for development
    if (process.env.NODE_ENV === 'development' && error.message.includes('Failed to reach')) {
      console.log('🔄 Using fallback recommendation for development');
      return getFallbackRecommendation(vibe);
    }
    
    throw error;
  }
}

/**
 * Server-side function to fetch from n8n webhook
 * This is used by the API route and runs on the server where CORS doesn't apply
 */
export async function fetchFromN8n(requestBody: VibeRequest): Promise<OutfitRecommendation> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT);

  try {
    console.log('🔗 [Server] Calling n8n webhook:', { 
      url: N8N_WEBHOOK_URL,
      vibe: requestBody.vibe,
      userId: requestBody.user_id 
    });

    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      console.error('❌ [Server] n8n webhook error:', {
        status: response.status,
        statusText: response.statusText
      });
      
      // Throw specific errors based on status code
      if (response.status === 404) {
        throw new Error('n8n webhook not found. Ensure n8n is running and the webhook URL is correct.');
      } else if (response.status >= 500) {
        throw new Error('n8n server error. The orchestrator may be experiencing issues.');
      } else {
        throw new Error(`n8n responded with ${response.status}: ${response.statusText}`);
      }
    }

    // Parse the JSON response
    const data = await response.json();
    
    // Log the response for debugging
    console.log('📦 [Server] n8n response:', JSON.stringify(data, null, 2));
    
    // Handle different response formats from n8n
    let recommendationData;
    
    // Handle direct object response (current n8n format)
    if (data && typeof data === 'object' && !Array.isArray(data) && data.outfit_name) {
      console.log('✅ [Server] Received direct object with outfit_name');
      recommendationData = data;
    }
    // Handle array response (for backwards compatibility)
    else if (Array.isArray(data) && data.length > 0) {
      console.log('✅ [Server] Received array format, taking first item');
      recommendationData = data[0];
    }
    // Handle "Workflow was started" message
    else if (data && typeof data === 'object' && data.message === 'Workflow was started') {
      throw new Error('n8n webhook is running in async mode. Please configure the webhook to "Respond when workflow finishes" instead of "Respond immediately"');
    }
    // Handle unexpected format
    else {
      console.error('❌ [Server] Invalid n8n response format');
      console.error('Received type:', typeof data);
      console.error('Received value:', data);
      throw new Error(`Invalid n8n response format. Expected object with outfit_name or array. Got: ${JSON.stringify(data)}`);
    }
    
    // Extract fields - n8n sends outfit_name, styling_tips, and image_url
    const outfitName = recommendationData.outfit_name;
    const stylingTips = recommendationData.styling_tips;
    
    // Convert image_url to items array format that the UI expects
    const items = recommendationData.image_url ? [{
      id: '1',
      name: outfitName || 'Styled Outfit',
      image_url: recommendationData.image_url,
      category: 'outfit'
    }] : [];
    
    // Validate required fields
    if (!outfitName || !stylingTips || items.length === 0) {
      console.error('❌ [Server] Invalid n8n response structure:', {
        received: recommendationData,
        missing: {
          outfit_name: !outfitName,
          styling_tips: !stylingTips,
          image_url: items.length === 0
        }
      });
      throw new Error(`Invalid response format from n8n webhook. Missing required fields: ${
        !outfitName ? 'outfit_name' : !stylingTips ? 'styling_tips' : 'image_url'
      }`);
    }

    // Normalize the response to our expected format
    const normalizedResponse: OutfitRecommendation = {
      outfit_name: outfitName,
      styling_tips: stylingTips,
      items: items,
      occasion: recommendationData.occasion,
      season: recommendationData.season,
      confidence_score: recommendationData.confidence_score
    };
    
    // Log the cleaned data for verification
    console.log('🧹 [Server] Cleaned Data:', {
      outfit_name: normalizedResponse.outfit_name,
      styling_tips: normalizedResponse.styling_tips.substring(0, 100) + '...',
      items_count: normalizedResponse.items.length,
      first_item: normalizedResponse.items[0]
    });

    // Add debug info in development mode
    if (process.env.NODE_ENV === 'development') {
      normalizedResponse.debug = {
        rawN8nResponse: data,
        parsedFields: {
          hasOutfitName: !!outfitName,
          hasStylingTips: !!stylingTips,
          hasItems: items.length > 0,
          itemsIsArray: true,
          itemCount: items.length,
          actualFields: Object.keys(recommendationData)
        },
        requestInfo: {
          vibe: requestBody.vibe,
          userId: requestBody.user_id,
          timestamp: new Date().toISOString()
        },
        responseWrapper: 'array'
      };
    }

    return normalizedResponse;
  } catch (error: any) {
    clearTimeout(timeoutId);
    
    if (error.name === 'AbortError') {
      console.error('⏱️ [Server] n8n request timeout');
      throw new Error('n8n request timed out after 30 seconds');
    }
    
    // Check if n8n is likely offline
    if (error.cause?.code === 'ECONNREFUSED' || error.message.includes('ECONNREFUSED')) {
      console.error('🔴 [Server] n8n appears to be offline');
      throw new Error('Cannot connect to n8n. Please ensure n8n is running on port 5678.');
    }
    
    console.error('❌ [Server] Failed to fetch from n8n:', error);
    throw error;
  }
}

/**
 * Fallback recommendation for development/demo purposes
 */
export function getFallbackRecommendation(vibe: string): OutfitRecommendation {
  console.log('📦 Generating fallback recommendation for:', vibe);
  
  const recommendation: OutfitRecommendation = {
    outfit_name: "Modern Minimalist Ensemble",
    styling_tips: `For "${vibe}", we've curated a sophisticated look that balances comfort with understated elegance. The key is in the proportions — a relaxed silhouette on top paired with tailored bottoms creates visual interest while maintaining that effortless appeal. Layer with confidence and let the quality of the pieces speak for themselves.`,
    items: [
      {
        id: '1',
        name: 'Oversized Silk Shirt',
        image_url: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800&q=80',
        category: 'tops',
        brand: 'COS',
        color: 'Ivory'
      },
      {
        id: '2',
        name: 'Tailored Wool Trousers',
        image_url: 'https://images.unsplash.com/photo-1594633312646-77a37b8b7e3a?w=800&q=80',
        category: 'bottoms',
        brand: 'Theory',
        color: 'Charcoal'
      },
      {
        id: '3',
        name: 'Minimalist Leather Loafers',
        image_url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80',
        category: 'shoes',
        brand: 'Everlane',
        color: 'Black'
      }
    ],
    occasion: 'business-casual',
    season: 'all-season',
    confidence_score: 0.92
  };

  // Add debug info for fallback in development mode
  if (process.env.NODE_ENV === 'development') {
    recommendation.debug = {
      rawN8nResponse: { fallback: true, message: 'Using fallback recommendation' },
      parsedFields: {
        hasOutfitName: true,
        hasStylingTips: true,
        hasItems: true,
        itemsIsArray: true,
        itemCount: 3,
        actualFields: ['outfit_name', 'styling_tips', 'items', 'occasion', 'season', 'confidence_score']
      },
      requestInfo: {
        vibe: vibe,
        userId: 'fallback',
        timestamp: new Date().toISOString()
      },
      responseWrapper: 'fallback (no n8n)'
    };
    
    console.log('🔄 Fallback recommendation includes debug info');
  }

  return recommendation;
}