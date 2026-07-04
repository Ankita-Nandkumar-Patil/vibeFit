// src/lib/agents/retrieval/nodes/embed.ts
import { OpenAIEmbeddings } from "@langchain/openai";
import { RetrievalState } from "../../ingestion/state";

const embeddings = new OpenAIEmbeddings({ modelName: "text-embedding-3-small" });

export const embedNode = async (state: typeof RetrievalState.State) => {
  const vector = await embeddings.embedQuery(state.vibe);

  console.log("Vibe: ", state.vibe);
  
  return { queryVector: vector };
};