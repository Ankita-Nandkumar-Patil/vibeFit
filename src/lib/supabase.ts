import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { Database } from '@/types/database.types'

function requireSupabaseEnv() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase environment variables are not configured.')
  }

  return { supabaseUrl, supabaseAnonKey }
}

/**
 * Creates a Supabase client for use in Server Actions, Route Handlers, and Server Components.
 * This client automatically handles session persistence via cookies.
 * In Next.js 15+, cookies() is a Promise and must be awaited.
 */

export async function createClient() { // Add 'async'
  const cookieStore = await cookies() // Add 'await'
  const { supabaseUrl, supabaseAnonKey } = requireSupabaseEnv()

  return createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options })
          } catch (error) {}
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: '', ...options })
          } catch (error) {}
        },
      },
    }
  )
}

// Helper for vector operations
export async function generateEmbedding(text: string): Promise<number[]> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key is not configured.')
  }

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

  if (!response.ok) {
    throw new Error('Embedding service request failed.')
  }

  const data = await response.json()
  return data.data[0].embedding
}

// Storage helpers
export function getStorageUrl(path: string): string {
  const { supabaseUrl } = requireSupabaseEnv()
  return `${supabaseUrl}/storage/v1/object/public/wardrobe/${path}`
}

export async function uploadImage(supabase: any, userId: string, file: File): Promise<string> {
  const fileExt = file.name.split('.').pop()
  const fileName = `${userId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
  
  const { error } = await supabase.storage
    .from('wardrobe')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false
    })

  if (error) throw error
  
  return getStorageUrl(fileName)
}

/**
 * Database helpers for vector similarity search.
 * IMPORTANT: Always include filter_user_id to maintain multi-tenant isolation.
 */
export async function findSimilarItems(
  supabase: any,
  embedding: number[],
  threshold = 0.7,
  limit = 10,
  userId?: string
) {
  if (!userId) {
    console.warn('⚠️ findSimilarItems called without userId. Results may be empty or insecure.');
  }

  // TODO: Implement RPC function 'search_similar_items' in Supabase
  // This function will use pgvector for similarity search
  // Ensure the SQL function handles the user_id filter:
  // 
  // CREATE OR REPLACE FUNCTION search_similar_items (
  //   query_embedding vector(1536),
  //   match_threshold float,
  //   match_count int,
  //   filter_user_id uuid
  // ) RETURNS TABLE (...) AS $$
  //   SELECT * FROM items 
  //   WHERE user_id = filter_user_id 
  //   AND 1 - (items.embedding <=> query_embedding) > match_threshold
  //   ORDER BY items.embedding <=> query_embedding ASC
  //   LIMIT match_count;
  // $$ LANGUAGE plpgsql;

  /*
  const { data, error } = await supabase.rpc('search_similar_items', {
    query_embedding: JSON.stringify(embedding),
    match_threshold: threshold,
    match_count: limit,
    filter_user_id: userId
  })

  if (error) throw error
  return data
  */
  
  return []
}
