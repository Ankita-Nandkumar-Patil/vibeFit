// src/lib/agents/ingestion/agent.ts
import { StateGraph, END, START } from "@langchain/langgraph";
import { IngestionState } from "./state";
import { extractMetadata } from "./nodes/extract";
import { validateResults } from "./nodes/validate";
import { storeAndVectorize } from "./nodes/store";
import { generateGarmentEmbedding } from "./tools/vectorizer";
import { validateImageNode } from "./nodes/gatekeeper";

function decideNextStep(state: typeof IngestionState.State) {
  if (state.status === "failed") return END;
  if (state.lastError) return "extract_metadata";
  
  // Validation successful jhale ki 'vectorize' kade pathva (store kade nahi)[cite: 8]
  return "vectorize"; 
}

const workflow = new StateGraph(IngestionState)
  .addNode("gatekeeper", validateImageNode)
  .addNode("extract_metadata", extractMetadata)
  .addNode("validate_results", validateResults)
  .addNode("vectorize", generateGarmentEmbedding) // 2. Node add kara
  .addNode("store_and_vectorize", storeAndVectorize)

  .addEdge(START, "gatekeeper")
  .addConditionalEdges(
    "gatekeeper",
    (state) => (state.status === "failed" ? END : "extract_metadata") // 3. Kill if failed
  )
  .addEdge("extract_metadata", "validate_results")

  // 3. Conditional Edge Update kara
  .addConditionalEdges(
    "validate_results",
    decideNextStep,
    {
      "extract_metadata": "extract_metadata",
      "vectorize": "vectorize", // Validation nanatar Vectorize[cite: 8]
      [END]: END
    }
  )

  // 4. Vectorization nanatar final Storage[cite: 8]
  .addEdge("vectorize", "store_and_vectorize") 
  .addEdge("store_and_vectorize", END);

export const ingestionAgent = workflow.compile();