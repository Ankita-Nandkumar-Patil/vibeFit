export const CLOSET_CATEGORIES = ['tops', 'bottoms', 'dresses', 'outerwear', 'shoes', 'accessories'] as const;
export type Category = typeof CLOSET_CATEGORIES[number] | 'processing';

export const DEFAULT_GARMENT_VALUES = {
  category: 'processing' as Category,
  subcategory: 'pending',
  vibe: 'detecting',
  status: 'extracting'
} as const;