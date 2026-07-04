// src/lib/agents/ingestion/nodes/gatekeeper.ts
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { IngestionState } from "../state";

const gatekeeperModel = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  maxOutputTokens: 2048,
  apiKey: process.env.GOOGLE_GENAI_API_KEY,
});

export const checkIsWearable = async (imageBase64: string): Promise<boolean> => {
  const prompt = "Is this image a wearable clothing item, shoe, or accessory? Respond only 'VALID' or 'INVALID'.";
  
  const response = await gatekeeperModel.invoke([
    {
      role: "user",
      content: [
        { type: "text", text: prompt },
        { type: "image_url", image_url: { url: imageBase64 } },
      ],
    },
  ]);

  const result = response.content.toString().trim().toUpperCase();
  console.log("Gatekeeper Raw Result:", result);

  // FIX: Use exact match or check specifically for 'INVALID'
  return result === "VALID"; 
};

// New export for the LangGraph workflow
export const validateImageNode = async (state: typeof IngestionState.State) => {
  if (!state.compressedImage) {
    return { status: "failed" as const, lastError: "No image data for gatekeeper." };
  }

  const isWearable = await checkIsWearable(state.compressedImage);
  
  if (!isWearable) {
    return { 
      status: "failed" as const, 
      lastError: "Vibe Check Failed: Image identified as non-wearable." 
    };
  }
  return { status: "extracting" as const };
};