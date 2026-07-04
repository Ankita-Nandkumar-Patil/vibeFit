export const CLOSET_CATEGORIES = ['tops', 'bottoms', 'dresses', 'outerwear', 'shoes', 'accessories'] as const;
export type Category = typeof CLOSET_CATEGORIES[number] | 'processing';

export const DEFAULT_GARMENT_VALUES = {
  category: 'processing' as Category,
  subcategory: 'pending',
  vibe: 'detecting',
  status: 'extracting'
} as const;

/**
 * Portfolio security configuration.
 * These values protect AI provider credits while allowing recruiters
 * to meaningfully explore the application.
 *
 * TODO(v2):
 * Move usage tracking to Supabase and replace the in-memory rate limiter
 * with persistent quotas shared across serverless instances.
 */

export const SECURITY_LIMITS = {
  upload: {
    requestsPerMinute: 3, //3
    lifetimeUploads: 25, //25
  },

  processing: {
    requestsPerMinute: 3,  //3
  },

  recommendation: {
    requestsPerMinute: 5, //5
    lifetimeRecommendations: 100, //100
  },

  requestTimeoutMs: 60_000,

  maxImageSizeBytes: 5 * 1024 * 1024,
} as const;