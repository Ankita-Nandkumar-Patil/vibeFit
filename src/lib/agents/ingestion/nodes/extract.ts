import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { IngestionState } from "../state";
import { imageUrlToBase64 } from "@/helpers/agentHelper";

const visionModel = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash", // 2.5 is not stable yet, 2.0 is the current production standard
  maxOutputTokens: 1024,      // Increased to prevent truncation
  apiKey: process.env.GOOGLE_GENAI_API_KEY,
});

export const extractMetadata = async (state: typeof IngestionState.State) => {
  const { imageUrl } = state;
  if (!imageUrl) throw new Error("No image URL provided to extractor");

  const base64Image = await imageUrlToBase64(imageUrl);

  const prompt = `Extract detailed garment metadata. Return ONLY a valid JSON object.
  Fields to include:
  - category: (tops, bottoms, outerwear, shoes, accessories)
  - subcategory: (e.g., sweater, t-shirt, jeans, sneakers)
  - fabric: (e.g., knit, cotton, leather)
  - vibe: (e.g., minimalist, street-wear, formal)
  - seasons: Array (spring, summer, fall, winter)
  - primary_color: HEX code (e.g., #FF0000)
  - color_name: String (e.g., red)
  - brand: String or null
  - size: String or null
  - tags: Array of descriptive strings (e.g., "heart print", "long sleeve", "crew neck")
  - occasions: Array (e.g., casual, festive, office)

  JSON Format:
  {
    "category": "", "subcategory": "", "fabric": "", "vibe": "", 
    "seasons": [], "primary_color": "", "color_name": "",
    "brand": null, "size": null, "tags": [], "occasions": []
  }`;

  const res = await visionModel.invoke([
    {
      role: "user",
      content: [
        { type: "text", text: prompt },
        {
          type: "image_url",
          image_url: { url: base64Image },
        },
      ],
    },
  ]);

  const rawContent = res.content.toString();

  console.log("#################  Extracting metadata ###########");
  console.log(res.content);
  
  

  /**
   * NUCLEAR SANITIZATION Logic:
   * String madhun pahila '{' ani shevti '}' shodhun tyatla content kadhto.
   * He AI ne kitihi extra text kiva markdown dila tari fail hot nahi.
   */
  const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
  const cleaned = jsonMatch ? jsonMatch[0] : "";

  try {
    if (!cleaned) throw new Error("No JSON found in response");
    
    const metadata = JSON.parse(cleaned);
    
    return { 
      metadata: {
        ...metadata,
        // FIX: Jar Gemini ne 'color_name' dila asel, tar to state chya 'color' field la dya[cite: 3, 9]
        color: metadata.color_name || metadata.color 
      },
      status: "validating" as const 
    };
  } catch (e) {
    console.error("Critical Sanitization Failure. Raw:", rawContent);
    // Regression Prevention: Return a partial state to allow retries or manual intervention
    return { 
      lastError: "Invalid JSON structure from LLM", 
      errorCount: state.errorCount + 1,
      status: "failed" as const 
    };
  }
};