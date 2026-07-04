import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { IngestionState } from "../state";
import { imageUrlToBase64 } from "@/helpers/agentHelper";
import { z } from "zod";

// 1. Define the Schema (as per DB columns)
const garmentMetadataSchema = z.object({
  name: z.string().describe("A short, professional product name like 'White Peplum Top' or 'Striped Cotton Shirt'"),
  category: z.enum(['tops', 'bottoms', 'outerwear', 'shoes', 'accessories']),
  subcategory: z.string().describe("e.g., sweater, jeans, sneakers"),
  fabric: z.string().describe("e.g., silk, denim, cotton"),
  vibe: z.string().describe("e.g., minimalist, bohemian, street-wear"),
  seasons: z.array(z.string()).describe("e.g., ['summer', 'spring']"),
  primary_color: z.string().describe("HEX code like #FFFFFF"),
  color_name: z.string().describe("Human readable color name like 'Navy Blue'"),
  brand: z.string().nullable(),
  size: z.string().nullable(),
  tags: z.array(z.string()),
  occasions: z.array(z.string())
});

export const visionModel = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  maxOutputTokens: 2048,
  apiKey: process.env.GOOGLE_GENAI_API_KEY,
});

// 2. Bind the schema for guaranteed JSON
const structuredVisionModel = visionModel.withStructuredOutput(garmentMetadataSchema);

export const extractMetadata = async (state: typeof IngestionState.State) => {
  const { imageUrl, compressedImage } = state;
  if (!imageUrl) throw new Error("No image URL provided to extractor");

  // Use the pre-compressed image if available, fallback to URL download only if needed
  const imageToProcess = state.compressedImage || await imageUrlToBase64(state.imageUrl);
  
  if (!imageToProcess) throw new Error("No image data provided to extractor");
  const prompt = "Analyze this garment and extract professional fashion metadata. Provide accurate HEX codes for primary color. Generate a concise, store-like product name (3-4 words max) that includes the color or key feature.";

  try {
    const metadata = await structuredVisionModel.invoke([
      {
        role: "user",
        content: [
          { type: "text", text: prompt },
          {
            type: "image_url",
            image_url: { url: compressedImage },
          },
        ],
      },
    ]);

    console.log("✅ Successfully extracted metadata:", metadata.subcategory);

    return { 
      metadata: {
        ...metadata,
        name: metadata.name,
        color: metadata.color_name // Mapping for DB consistency
      },
      status: "extracted" as const
    };

  } catch (error: any) {
    console.error("❌ Extraction Failed:", error.message);
    return { 
      status: "failed" as const, 
      lastError: "AI failed to analyze the image structure." 
    };
  }
};