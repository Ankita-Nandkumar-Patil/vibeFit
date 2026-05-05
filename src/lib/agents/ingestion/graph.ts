import { StateGraph, END, START } from "@langchain/langgraph";
import { IngestionState } from "./state";
import { extractMetadata } from "./nodes/extract";
import { validateResults } from "./nodes/validate";
import { storeAndVectorize } from "./nodes/store";

// Logic for Conditional Edge (Marathi: Ha "Nakaasha" aahe jo agent la rasta dakhvto)
function decideNextStep(state: typeof IngestionState.State) {
  // Jar status failed asel (Max retries jhale), tar thamba
  if (state.status === "failed") {
    return END;
  }

  // Jar validation node ne error dila asel, tar parat extraction kade jaa
  if (state.lastError) {
    console.log(`--- RETRYING: ${state.lastError}. Attempt: ${state.errorCount} ---`);
    return "extract_metadata";
  }

  // Sagle OK asel tarach final sink kade jaa
  return "store_and_vectorize";
}

const workflow = new StateGraph(IngestionState)
  .addNode("extract_metadata", extractMetadata)
  .addNode("validate_results", validateResults)
  .addNode("store_and_vectorize", storeAndVectorize)

  // Flow chi survaat
  .addEdge(START, "extract_metadata")
  
  // Extraction nantar direct validation
  .addEdge("extract_metadata", "validate_results")

  // Validation nantar logic based routing (Self-Correction Loop)[cite: 1, 2]
  .addConditionalEdges(
    "validate_results",
    decideNextStep,
    {
      "extract_metadata": "extract_metadata",
      "store_and_vectorize": "store_and_vectorize",
      [END]: END
    }
  )
  .addEdge("store_and_vectorize", END);

export const ingestionAgent = workflow.compile();