import { createClient } from "@supabase/supabase-js";
import { RetrievalState } from "../../ingestion/state";


const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!);


// src/lib/agents/retrieval/nodes/retrieve.ts
export const retrieveNode = async (state: typeof RetrievalState.State) => {
  const { data, error } = await supabase.rpc('match_items', {
    query_embedding: state.queryVector,
    match_threshold: 0.4, // Tuzyach n8n logic madhla threshold[cite: 21]
    match_count: 5
  });

  if (error) throw new Error("Search failed");
  return { retrievedItems: data };
};