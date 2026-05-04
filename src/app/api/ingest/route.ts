import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase'; // Server-side utility
import type { Database } from '@/types/database.types';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;
    const itemData = JSON.parse(formData.get('itemData') as string || '{}');

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Initialize Supabase server client - MUST be awaited in Next.js 15+[cite: 1]
    const supabase = await createClient();

    // 1. Upload to Storage
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    
    const { data: storageData, error: storageError } = await supabase.storage
      .from('wardrobe')
      .upload(fileName, file);

    if (storageError) {
      console.error('Storage error:', storageError);
      return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }

    // 2. Get Public URL
    const { data: { publicUrl } } = supabase.storage
      .from('wardrobe')
      .getPublicUrl(fileName);

    // 3. Insert into DB (This triggers your Supabase Dashboard Webhook automatically)
    const { data: insertedItem, error: dbError } = await supabase
      .from('items')
      .insert([{
        user_id: userId,
        name: itemData.name || 'New Item',
        category: itemData.category || 'Uncategorized',
        image_url: publicUrl,
        metadata: itemData.metadata || {},
      }])
      .select()
      .single();

    if (dbError) {
      console.error('Database error:', dbError);
      return NextResponse.json({ error: 'Database save failed' }, { status: 500 });
    }

    // 4. Return the structure the frontend expects to stop the 'imageUrl' TypeError
    return NextResponse.json({
      success: true,
      imageUrl: publicUrl, // Fixed: Top-level property for the frontend
      data: {
        item: insertedItem,
        imageUrl: publicUrl
      }
    });
    
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}