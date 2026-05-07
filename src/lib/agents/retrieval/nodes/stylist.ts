import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { RetrievalState } from "../../ingestion/state";
import { z } from "zod";

// 1. Define the Schema for Structured Output
const recommendationSchema = z.object({
  outfit_name: z.string().describe("A creative name for the outfit"),
  styling_tips: z.string().describe("Professional styling advice in 2 sentences"),
  occasion: z.string().optional(),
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
    .map((item: any) => `- ${item.name} (${item.category})`)
    .join("\n");

  const prompt = `
    You are a high-end fashion stylist.
    User's requested vibe: "${vibe}"
    
    Top items found in their wardrobe:
    ${itemsContext}
    
    Create a styling recommendation based on these items.
  `;

  try {
    const result = await structuredModel.invoke(prompt);

    // Frontend Interface (OutfitItem[]) sobat match karnyasaathi map kara
    return { 
      recommendation: {
        ...result,
        items: retrievedItems.slice(0, 3).map((item: any) => ({
          id: item.id,
          name: item.name,
          image_url: item.image_url,
          category: item.category,
          color: item.color
        }))
      } 
    };
  } catch (err: any) {
    console.error("❌ Stylist Node Error:", err);
    return { error: "Stylist logic failed to generate recommendation." };
  }
};