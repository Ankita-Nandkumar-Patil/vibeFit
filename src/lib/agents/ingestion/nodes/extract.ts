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

  const prompt = `Extract garment details from this image. 
  Follow this strict JSON schema: 
  {
    "category": "tops | bottoms | outerwear | shoes | accessories",
    "fabric": "string",
    "vibe": "minimalist | luxe | streetwear | vintage | formal",
    "seasonality": ["spring", "summer", "autumn", "winter"],
    "primary_color": "hex_code"
  }
  Return ONLY the JSON object.`;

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
      metadata, 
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