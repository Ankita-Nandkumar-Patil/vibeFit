// src/lib/agents/ingestion/nodes/vectorize.ts
import { OpenAIEmbeddings } from "@langchain/openai";
import { IngestionState } from "../state";

const embeddings = new OpenAIEmbeddings({
  openAIApiKey: process.env.OPENAI_API_KEY,
  modelName: "text-embedding-3-small", // VibeFit Standard 
});

export const generateGarmentEmbedding = async (state: typeof IngestionState.State) => {
  // 1. State madhun metadata destructure kara 
  const { metadata } = state;

  if (!metadata) {
    throw new Error("Metadata missing in state during vectorization");
  }

  // 2. Search String construction (Rich Context sathi tags ani occasions vapra)
  const searchString = `
    A ${metadata.vibe || ''} ${metadata.subcategory || metadata.category}. 
    Fabric: ${metadata.fabric || 'unknown'}. 
    Best for: ${metadata.seasons?.join(", ") || 'all seasons'}.
    Tags: ${metadata.tags?.join(", ") || ''}.
    Occasions: ${metadata.occasions?.join(", ") || ''}.
  `.replace(/\s+/g, ' ').trim(); 

  console.log("--- Generating Embedding for ---", searchString);

  try {
    // 3. Vector generate kara 
    const vector = await embeddings.embedQuery(searchString);

    // 4. Important: State update karnyathi 'embedding' key return kara
    return { 
      embedding: vector, 
      status: "vectorizing" as const // Next node (store) kade pathvanyathi status update 
    };
  } catch (error) {
    console.error("Embedding generation failed:", error);
    return { 
      lastError: "Embedding generation failed", 
      status: "failed" as const 
    };
  }
};