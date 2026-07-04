// scripts/tests/run-extract-evals.ts
import dotenv from "dotenv";
dotenv.config(); // Must run before imports to configure the environment variables cleanly

import { Client } from "langsmith";
import { evaluate, type EvaluationResult } from "langsmith/evaluation";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { extractMetadata } from "../../src/lib/agents/ingestion/nodes/extract";
import { imageUrlToBase64 } from "../../src/helpers/agentHelper";

const client = new Client();
const DATASET_NAME = "VibeFit_Extractor_Golden_v1";

// 1. CHOOSE A HIGH-QUALITY MODEL FOR THE EVALUATION JUDGE
const judgeModel = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-pro", 
  temperature: 0,
  maxOutputTokens: 256,
});

// 2. DEFINE THE EXTRACTOR GOLDEN DATASET WITH STRUCTURED EXPECTATIONS
const extractDataset = [
  {
    inputs: { image_url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500" }, // White T-shirt
    outputs: {
      category: "tops",
      expected_color_name: "White",
      vibe_keywords: ["minimalist", "basic", "casual"]
    }
  },
  {
    inputs: { image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500" }, // Red Sneaker
    outputs: {
      category: "shoes",
      expected_color_name: "Red",
      vibe_keywords: ["sporty", "streetwear", "vibrant"]
    }
  }
];

// 3. TARGET PREDICTOR WRAPPER
async function predictExtractor(inputs: Record<string, any>): Promise<Record<string, any>> {
  try {
    const imageUrl = inputs.image_url;
    console.log(`\nExtracting features from image: ${imageUrl?.slice(0, 60)}...`);
    
    const base64Image = await imageUrlToBase64(imageUrl);
    
    // Simulate the state object expected by your LangGraph extractMetadata node
    const mockState = {
      garmentId: "test-eval-id",
      imageUrl: imageUrl,
      compressedImage: base64Image,
      errorCount: 0,
      status: "extracting" as const,
      metadata: {}
    };

    const result = await extractMetadata(mockState as any);
    
    // Return the extracted metadata object directly for evaluation evaluation
    return { metadata: result.metadata };
  } catch (error: any) {
    console.error("Extractor function failed:", error.message);
    return { error: error.message };
  }
}

// 4. DETERMINISTIC EVALUATOR: Structural Properties & Constraints
function structuralEvaluator(run: any, example: any): EvaluationResult[] {
  const extracted = run.outputs?.metadata;
  const target = example.outputs;

  if (!extracted) {
    return [{ key: "category_match", score: 0 }, { key: "hex_format_valid", score: 0 }];
  }

  // Check 1: Does the category match ground truth exactly?
  const categoryMatch = extracted.category === target.category ? 1 : 0;

  // Check 2: Does the primary_color follow a rigid HEX regex pattern? (#FFF or #FFFFFF)
  const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
  const hexValid = hexRegex.test(extracted.primary_color) ? 1 : 0;

  return [
    { key: "category_match", score: categoryMatch },
    { key: "hex_format_valid", score: hexValid }
  ];
}

// 5. LLM-AS-A-JUDGE EVALUATOR: Semantic Vibe Alignment
async function semanticVibeEvaluator(run: any, example: any): Promise<EvaluationResult> {
  const extracted = run.outputs?.metadata;
  const target = example.outputs;

  if (!extracted || !extracted.vibe) {
    return { key: "vibe_semantic_accuracy", score: 0 };
  }

  const prompt = `You are a Senior Fashion Critic and Metadata Auditor. Your job is to evaluate if an AI agent correctly classified the stylistic "vibe" of a garment.

[Target Stylistic Guidelines]:
The target item is expected to exhibit vibes matching or related to: ${target.vibe_keywords.join(", ")}.

[Agent Predicted Vibe]:
"${extracted.vibe}"

Analyze if the agent's prediction captures the stylistic aura correctly. 
Respond with exactly one line containing a numerical score between 0.0 and 1.0, where:
- 1.0 means perfect alignment with the style keywords.
- 0.5 means partially relevant or generic.
- 0.0 means completely inaccurate or mismatched styles.

Provide ONLY the number:`;

  try {
    const response = await judgeModel.invoke(prompt);
    const score = parseFloat(response.content.toString().trim());
    return {
      key: "vibe_semantic_accuracy",
      score: isNaN(score) ? 0 : score
    };
  } catch (err) {
    return { key: "vibe_semantic_accuracy", score: 0 };
  }
}

async function main() {
  // Ensure the Dataset exists inside LangSmith
  if (!(await client.hasDataset({ datasetName: DATASET_NAME }))) {
    console.log(`Creating dataset: ${DATASET_NAME}...`);
    const dataset = await client.createDataset(DATASET_NAME, {
      description: "Advanced Structured Extraction Evaluation with Semantic Judges for VibeFit."
    });
    
    for (const item of extractDataset) {
      await client.createExample(item.inputs, item.outputs, {
        datasetId: dataset.id,
      });
    }
  }

  console.log("🚀 Launching Production Metadata Extraction Test Suite...");

  await evaluate(
    predictExtractor,
    {
      data: DATASET_NAME,
      evaluators: [structuralEvaluator, semanticVibeEvaluator],
      experimentPrefix: "extractor-flash-eval",
    }
  );

  console.log("\n=== EVALUATION COMPLETE ===");
  console.log("Go to your LangSmith Dashboard to look at the metrics columns: category_match, hex_format_valid, and vibe_semantic_accuracy!");
}

main().catch((err) => {
  console.error("Critical error inside evaluation script execution:", err);
});