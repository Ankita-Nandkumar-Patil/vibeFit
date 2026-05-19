import dotenv from "dotenv";
dotenv.config();

import { Client } from "langsmith";
import { evaluate, type EvaluationResult } from "langsmith/evaluation";
import { checkIsWearable } from "@/lib/agents/ingestion/nodes/gatekeeper";


const client = new Client();
const DATASET_NAME = "VibeFit_Gatekeeper_Golden_v1";

const goldenDataset = [
  {
    inputs: { image_url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500" }, // Plain White T-Shirt
    outputs: { label: "VALID" }
  },
  {
    inputs: { image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500" }, // Red Sneaker
    outputs: { label: "VALID" }
  },
  {
    inputs: { image_url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500" }, // Pepperoni Pizza
    outputs: { label: "INVALID" }
  },
  {
    inputs: { image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500" }, // Headphones
    outputs: { label: "INVALID" } 
  },
  {
    inputs: { image_url: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500" }, // Black T-shirt on a hanger
    outputs: { label: "VALID" }
  },
  {
    inputs: { image_url: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=500" }, // Full fashion model outfit
    outputs: { label: "VALID" }
  }
];

async function fetchImageAsBase64(url: string): Promise<string> {
  const res = await fetch(url);
  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const contentType = res.headers.get("content-type") || "image/jpeg";
  return `data:${contentType};base64,${buffer.toString("base64")}`;
}

// 1. RELAX TYPE SIGNATURE TO Record<string, any> FOR COMPATIBILITY
async function predictGatekeeper(inputs: Record<string, any>): Promise<Record<string, any>> {
  try {
    const imageUrl = inputs.image_url;
    console.log(`\nEvaluating image: ${imageUrl?.slice(0, 60)}...`);
    
    if (!imageUrl) {
      return { prediction: "INVALID" };
    }

    const base64Image = await fetchImageAsBase64(imageUrl);
    const isValid = await checkIsWearable(base64Image);
    
    return { prediction: isValid ? "VALID" : "INVALID" };
  } catch (error: any) {
    console.error("Prediction runtime failure:", error.message);
    return { prediction: "ERROR" };
  }
}

// 2. EXPLICIT EVALUATOR METRIC
function exactMatchEvaluator(run: any, example: any): EvaluationResult {
  const predicted = run.outputs?.prediction;
  const expected = example.outputs?.label;
  
  return {
    key: "exact_match",
    score: predicted === expected ? 1 : 0
  };
}

async function main() {
  if (!(await client.hasDataset({ datasetName: DATASET_NAME }))) {
    console.log(`Creating dataset: ${DATASET_NAME}...`);
    const dataset = await client.createDataset(DATASET_NAME, {
      description: "Baseline evaluation for VibeFit Ingestion Gatekeeper node."
    });
    
    for (const item of goldenDataset) {
      await client.createExample(item.inputs, item.outputs, {
        datasetId: dataset.id,
      });
    }
  }

  console.log("🚀 Starting LangSmith Evaluation Runner...");

  // 3. REMOVED maxWorkers PROPERTY TO ELIMINATE SIGNATURE CONFUSION
  await evaluate(
    predictGatekeeper, 
    {
      data: DATASET_NAME,
      evaluators: [exactMatchEvaluator],
      experimentPrefix: "gatekeeper-flash-baseline",
      // maxConcurrency: 2 // 👈 optional correct property if needed later
    }
  );

  console.log("\n=== EVALUATION RUN COMPLETE ===");
  console.log(`View experiment details directly on your LangSmith Dashboard!`);
}

main().catch((err) => {
  console.error("Evaluation script encountered an error:", err);
});