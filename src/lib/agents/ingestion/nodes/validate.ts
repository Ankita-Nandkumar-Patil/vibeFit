import { IngestionState } from "../state";

// src/lib/agents/ingestion/nodes/validate.ts
export const validateResults = async (state: typeof IngestionState.State) => {
  const { metadata, errorCount } = state;

  const validCategories = ['tops', 'bottoms', 'outerwear', 'shoes', 'accessories'];
  const isValidCategory = validCategories.includes(metadata?.category || "");
  const isValidHex = /^#[0-9A-F]{6}$/i.test(metadata?.primary_color || "");

  if (isValidHex && isValidCategory) {
    // FIX: Status 'vectorizing' kara jyamule to store node kade jail[cite: 8]
    return { 
      status: "vectorizing" as const, 
      lastError: null 
    };
  }

  if (errorCount >= 3) return { status: "failed" as const, lastError: "Max retries reached" };

  return { lastError: "Invalid metadata", errorCount: errorCount + 1 };
};