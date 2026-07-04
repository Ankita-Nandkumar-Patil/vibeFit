export interface VibeRequest {
  vibe: string;
  user_id: string;
}

export interface OutfitItem {
  id?: string;
  name?: string;
  image_url: string;
  category?: string;
  brand?: string;
  color?: string;
  similarity?: number;
}

export interface DebugInfo {
  rawN8nResponse?: any;
  parsedFields?: {
    hasOutfitName: boolean;
    hasStylingTips: boolean;
    hasItems: boolean;
    itemsIsArray: boolean;
    itemCount: number;
    actualFields: string[];
  };
  requestInfo?: {
    vibe: string;
    userId: string;
    timestamp: string;
  };
  responseWrapper?: string;
}

export interface OutfitRecommendation {
  outfit_name: string;
  styling_tips: string;
  items: OutfitItem[];
  occasion?: string;
  season?: string;
  confidence_score?: number;
  debug?: DebugInfo; // Only included in development mode
}

export type StyleMeState = 'input' | 'thinking' | 'reveal' | 'error';

// API Error Response Types
export interface APIErrorResponse {
  error: string;
  message: string;
  statusCode: number;
  details?: any;
}

export class APIError extends Error {
  statusCode: number;
  details?: any;

  constructor(message: string, statusCode: number, details?: any) {
    super(message);
    this.name = 'APIError';
    this.statusCode = statusCode;
    this.details = details;
  }
}