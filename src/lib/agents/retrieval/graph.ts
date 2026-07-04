// src/lib/agents/retrieval/graph.ts
import { StateGraph } from "@langchain/langgraph";
import { RetrievalState } from "../ingestion/state";
import { retrieveNode } from "./nodes/retrieve";
import { embedNode } from "./nodes/embed";
import { stylistNode } from "./nodes/stylist";

const workflow = new StateGraph(RetrievalState)
  .addNode("embed", embedNode)
  .addNode("retrieve", retrieveNode)
  .addNode("stylist", stylistNode) // Stylist tips create karnyasathi
  .addEdge("__start__", "embed")
  .addEdge("embed", "retrieve")
  .addEdge("retrieve", "stylist")
  .addEdge("stylist", "__end__");

export const retrievalApp = workflow.compile();