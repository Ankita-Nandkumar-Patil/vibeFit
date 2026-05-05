import { createClient } from "@supabase/supabase-js";
import { IngestionState } from "../state";
import { generateGarmentEmbedding } from "../tools/vectorizer"; // Tool import kela

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!);

export const storeAndVectorize = async (state: typeof IngestionState.State) => {
  const { metadata, garmentId, embedding } = state;

  if (!metadata || !garmentId) {
    return { status: "failed" as const, lastError: "Missing Data for Sink" };
  }

  try {
    // 1. Double check embedding existence[cite: 1, 8]
    if (!embedding) {
        console.error("❌ Vectorizer node skipped? No embedding found.");
        throw new Error("Embedding not found in state");
    }
    
    // 2. Supabase Update Call[cite: 4]
    const { error } = await supabase
      .from("items")
      .update({
        category: metadata.category,
        subcategory: metadata.subcategory,
        fabric: metadata.fabric,
        vibe: metadata.vibe,
        seasons: metadata.seasons,
        primary_color: metadata.primary_color,
        // FIX: metadata log madhe 'color_name' aahe, mhanun fallback dila aahe[cite: 9, 10]
        color: (metadata as any).color_name || metadata.color, 
        brand: metadata.brand,
        size: metadata.size,
        tags: metadata.tags, 
        occasions: metadata.occasions,
        embedding: embedding,
        status: "completed" // DB madhe status 'completed' set hoil[cite: 4, 8]
      })
      .eq("id", garmentId);

    if (error) throw error;

    console.log("✅ Supabase successfully updated for ID:", garmentId);
    return { status: "completed" as const };

  } catch (err: any) {
    console.error("❌ Database Sink Failed:", err.message);
    
    // IMPORTANT: Database madhe 'failed' status update kara, 
    // nahitar UI madhe nehami 'processing' ch disel[cite: 4, 8]
    await supabase
      .from("items")
      .update({ status: "failed" })
      .eq("id", garmentId);

    return { 
      status: "failed" as const, 
      lastError: err.message || "Database Sink Failed" 
    };
  }
};