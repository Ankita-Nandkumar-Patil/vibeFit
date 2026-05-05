import { OpenAIEmbeddings } from "@langchain/openai";

const embeddings = new OpenAIEmbeddings({
  openAIApiKey: process.env.OPENAI_API_KEY,
  modelName: "text-embedding-3-small", // VibeFit Standard[cite: 1]
});

export const generateGarmentEmbedding = async (metadata: any) => {
  // Description logic: Vibe, Category, and Fabric combine for context
  const searchString = `A ${metadata.vibe} style ${metadata.category} made of ${metadata.fabric}. Best for ${metadata.seasonality?.join(", ")}.`;
  
  const vector = await embeddings.embedQuery(searchString);
  return vector; 
};