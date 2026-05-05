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
    fabric?: string;
    vibe?: 'minimalist' | 'luxe' | 'streetwear' | 'vintage' | 'formal';
    seasonality?: string[];
    primary_color?: string;
  }>(),

  // Error tracking for self-correction loops
  errorCount: Annotation<number>(),
  lastError: Annotation<string | null>(),
  
  // Status for the "Shadow Ingestion" real-time UI
  status: Annotation<'extracting' | 'validating' | 'vectorizing' | 'completed' | 'failed'>(),
});