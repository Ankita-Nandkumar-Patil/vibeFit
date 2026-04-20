export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          body_type: 'rectangle' | 'pear' | 'hourglass' | 'inverted_triangle' | 'apple' | null
          skin_tone: 'fair' | 'light' | 'medium' | 'tan' | 'deep' | 'rich' | null
          style_preferences: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          body_type?: 'rectangle' | 'pear' | 'hourglass' | 'inverted_triangle' | 'apple' | null
          skin_tone?: 'fair' | 'light' | 'medium' | 'tan' | 'deep' | 'rich' | null
          style_preferences?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          body_type?: 'rectangle' | 'pear' | 'hourglass' | 'inverted_triangle' | 'apple' | null
          skin_tone?: 'fair' | 'light' | 'medium' | 'tan' | 'deep' | 'rich' | null
          style_preferences?: Json
          created_at?: string
          updated_at?: string
        }
      }
      items: {
        Row: {
          id: string
          user_id: string
          name: string
          category: 'tops' | 'bottoms' | 'dresses' | 'outerwear' | 'shoes' | 'accessories'
          subcategory: string | null
          color: string | null
          brand: string | null
          size: string | null
          image_url: string | null
          embedding: string | null
          metadata: Json
          tags: string[]
          occasions: string[]
          seasons: string[]
          last_worn: string | null
          wear_count: number
          cost: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          category: 'tops' | 'bottoms' | 'dresses' | 'outerwear' | 'shoes' | 'accessories'
          subcategory?: string | null
          color?: string | null
          brand?: string | null
          size?: string | null
          image_url?: string | null
          embedding?: string | null
          metadata?: Json
          tags?: string[]
          occasions?: string[]
          seasons?: string[]
          last_worn?: string | null
          wear_count?: number
          cost?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          category?: 'tops' | 'bottoms' | 'dresses' | 'outerwear' | 'shoes' | 'accessories'
          subcategory?: string | null
          color?: string | null
          brand?: string | null
          size?: string | null
          image_url?: string | null
          embedding?: string | null
          metadata?: Json
          tags?: string[]
          occasions?: string[]
          seasons?: string[]
          last_worn?: string | null
          wear_count?: number
          cost?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      outfits: {
        Row: {
          id: string
          user_id: string
          name: string
          item_ids: string[]
          occasion: string | null
          season: string | null
          rating: number | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          item_ids: string[]
          occasion?: string | null
          season?: string | null
          rating?: number | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          item_ids?: string[]
          occasion?: string | null
          season?: string | null
          rating?: number | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      search_similar_items: {
        Args: {
          query_embedding: string
          match_threshold?: number
          match_count?: number
          filter_user_id?: string
        }
        Returns: {
          id: string
          name: string
          category: string
          image_url: string
          similarity: number
        }[]
      }
    }
    Enums: {
      body_type: 'rectangle' | 'pear' | 'hourglass' | 'inverted_triangle' | 'apple'
      skin_tone: 'fair' | 'light' | 'medium' | 'tan' | 'deep' | 'rich'
      category: 'tops' | 'bottoms' | 'dresses' | 'outerwear' | 'shoes' | 'accessories'
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type Inserts<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type Updates<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T]

export type Profile = Tables<'profiles'>
export type Item = Tables<'items'>
export type Outfit = Tables<'outfits'>

export type ProfileInsert = Inserts<'profiles'>
export type ItemInsert = Inserts<'items'>
export type OutfitInsert = Inserts<'outfits'>

export type ProfileUpdate = Updates<'profiles'>
export type ItemUpdate = Updates<'items'>
export type OutfitUpdate = Updates<'outfits'>