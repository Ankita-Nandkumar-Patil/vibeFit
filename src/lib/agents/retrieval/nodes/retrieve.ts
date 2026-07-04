import { createClient } from "@supabase/supabase-js";
import { RetrievalState } from "../../ingestion/state";


const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!);


// src/lib/agents/retrieval/nodes/retrieve.ts
export const retrieveNode = async (state: typeof RetrievalState.State) => {
  if (!state.userId) {
    throw new Error("Authenticated user is required for wardrobe search");
  }

  const { data, error } = await supabase.rpc('search_similar_items', {
    query_embedding: state.queryVector,
    match_threshold: 0.4,
    match_count: 5,
    filter_user_id: state.userId
  });

  if (error) throw new Error("Search failed");
  return { retrievedItems: data };
};
