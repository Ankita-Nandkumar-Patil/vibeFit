import { Annotation } from "@langchain/langgraph";

/**
 * The State represents the "Brain" of the VibeFit Ingestion Agent.
 * It tracks the garment metadata as it moves from raw pixels to 
 * our Supabase pgvector store.
 */
export const IngestionState = Annotation.Root({
  // The internal Supabase ID for the raw upload
  garmentId: Annotation<string>(),
  
  // The path to the image in Supabase Storage
  imageUrl: Annotation<string>(),
  
  // The extracted metadata (validated against data_contracts.md)
  metadata: Annotation<{
    category?: 'tops' | 'bottoms' | 'outerwear' | 'shoes' | 'accessories';
    subcategory?: string; // e.g., 'sweater', 't-shirt'
    fabric?: string;
    vibe?: string; // e.g., 'minimalist', 'streetwear'
    seasons?: string[];
    primary_color?: string; // HEX code
    color?: string; // Human readable color name (e.g., 'red')
    brand?: string | null;
    size?: string | null;
    tags?: string[]; // Array of descriptive strings
    occasions?: string[];
  }>(),

  embedding: Annotation<number[]>(),
  // Error tracking for self-correction loops
  errorCount: Annotation<number>(),
  lastError: Annotation<string | null>(),
  
  // Status for the "Shadow Ingestion" real-time UI
  status: Annotation<'extracting' | 'validating' | 'vectorizing' | 'completed' | 'failed'>(),
});