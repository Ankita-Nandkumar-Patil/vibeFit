import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database.types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  global: {
    headers: {
      'x-application-name': 'almirah'
    }
  }
})

// Helper for vector operations
export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      input: text,
      model: 'text-embedding-3-small',
      dimensions: 1536
    }),
  })

  const data = await response.json()
  return data.data[0].embedding
}

// Storage helpers
export function getStorageUrl(path: string): string {
  return `${supabaseUrl}/storage/v1/object/public/wardrobe-images/${path}`
}

export async function uploadImage(userId: string, file: File): Promise<string> {
  const fileName = `${userId}/${Date.now()}-${file.name}`
  
  const { error } = await supabase.storage
    .from('wardrobe-images')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false
    })

  if (error) throw error
  
  return getStorageUrl(fileName)
}

// Database helpers
export async function findSimilarItems(
  embedding: number[],
  threshold = 0.7,
  limit = 10,
  userId?: string
) {
  // TODO: Implement RPC function 'search_similar_items' in Supabase
  // This function will use pgvector for similarity search
  // const { data, error } = await supabase.rpc('search_similar_items', {
  //   query_embedding: JSON.stringify(embedding),
  //   match_threshold: threshold,
  //   match_count: limit,
  //   filter_user_id: userId
  // })
  //
  // if (error) throw error
  // return data
  
  // Temporary mock return until Supabase RPC is configured
  return []
}