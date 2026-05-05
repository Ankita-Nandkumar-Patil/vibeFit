import { createClient } from "@supabase/supabase-js";
import { IngestionState } from "../state";
import { generateGarmentEmbedding } from "../tools/vectorizer"; // Tool import kela

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!);

export const storeAndVectorize = async (state: typeof IngestionState.State) => {
  const { metadata, garmentId } = state;

  if (!metadata || !garmentId) {
    return { status: "failed" as const, lastError: "Missing Data for Sink" };
  }

  try {
    // Logic: Node tool la call karto embedding sathi
    const vector = await generateGarmentEmbedding(metadata);

    // Supabase pgvector update
    const { error } = await supabase
      .from("items")
      .update({
        category: metadata.category,
        fabric: metadata.fabric,
        vibe: metadata.vibe,
        primary_color: metadata.primary_color,
        seasonality: metadata.seasonality,
        embedding: vector, // 1536-dim data[cite: 1]
        status: "completed"
      })
      .eq("id", garmentId);

    if (error) throw error;

    return { status: "completed" as const };
  } catch (err: any) {
    return { 
      status: "failed" as const, 
      lastError: err.message || "Database Sink Failed" 
    };
  }
};