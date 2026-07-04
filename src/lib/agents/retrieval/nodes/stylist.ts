import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { RetrievalState } from "../../ingestion/state";
import { z } from "zod";

// 1. Define the Schema for Structured Output
const recommendationSchema = z.object({
  outfit_name: z.string().describe("A creative name for the outfit"),
  styling_tips: z.string().describe("Professional styling advice in 2 sentences"),
  occasion: z.string().optional(),

  selected_items: z
    .array(z.string())
    .describe("Array of wardrobe item IDs that should be used in the outfit"),
});

// API Key check (Error handle karnyasaathi)
const apiKey = process.env.GOOGLE_GENAI_API_KEY;

const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash", // Corrected model name
  temperature: 0.7,
  apiKey: apiKey, 
});

// Structured model setup
const structuredModel = model.withStructuredOutput(recommendationSchema);

export const stylistNode = async (state: typeof RetrievalState.State) => {
  const { vibe, retrievedItems } = state;

  if (!apiKey) {
    console.error("❌ GOOGLE_GENAI_API_KEY is missing in .env.local");
    return { error: "Configuration error: API Key missing" };
  }

  if (!retrievedItems || retrievedItems.length === 0) {
    return { error: "No matching items found in your closet for this vibe." };
  }

  const itemsContext = retrievedItems
  .map(
    (item: any) => `
    ID: ${item.id}
    Name: ${item.name}
    Category: ${item.category}
    Color: ${item.color ?? "Unknown"}
    Fabric: ${item.fabric ?? "Unknown"}
    Vibe: ${item.vibe ?? "Unknown"}
    Tags: ${(item.tags ?? []).join(", ") || "None"}
    Occasions: ${(item.occasions ?? []).join(", ") || "Any"}
    Seasons: ${(item.seasons ?? []).join(", ") || "All"}
    Similarity Score: ${(item.similarity * 100).toFixed(1)}%
    `
      )
      .join("\n");

  const prompt = `
    You are an expert personal fashion stylist.

    The user wants:

    "${vibe}"

    Below are the closest garments retrieved from their wardrobe.

    ${itemsContext}

    Instructions:

    - Choose ONLY the garments that genuinely fit the requested vibe.
    - Ignore garments that don't belong in the outfit.
    - Return ONLY wardrobe IDs from the provided list.
    - Never invent new clothing.
    - Prefer higher similarity scores, but use fashion judgement.

    `;

  try {
    const result = await structuredModel.invoke(prompt);

    // Frontend Interface (OutfitItem[]) sobat match karnyasaathi map kara
    const selectedItems = retrievedItems.filter((item: any) =>
      result.selected_items.includes(item.id)
    );

    const finalItems =
      selectedItems.length > 0
        ? selectedItems
        : retrievedItems.slice(0, 2);

    return {
      recommendation: {
        outfit_name: result.outfit_name,
        styling_tips: result.styling_tips,
        occasion: result.occasion,

        items: finalItems.map((item: any) => ({
          id: item.id,
          name: item.name,
          image_url: item.image_url,
          category: item.category,
          color: item.color,
          similarity: Number((item.similarity * 100).toFixed(1)),
        })),
      },
    };
  } catch (err: any) {
    console.error("❌ Stylist Node Error:", err);
    return { error: "Stylist logic failed to generate recommendation." };
  }
};