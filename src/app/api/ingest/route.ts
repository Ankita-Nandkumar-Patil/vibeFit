import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/client';
import type { Database } from '@/types/database.types';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;
    const itemData = JSON.parse(formData.get('itemData') as string || '{}');

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Initialize Supabase client
    const supabase = createClient();
    if (!supabase) {
      console.error('Supabase client not initialized');
      return NextResponse.json(
        { error: 'Service temporarily unavailable' },
        { status: 503 }
      );
    }

    // Upload to Supabase Storage
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = fileName;

    const { data: storageData, error: storageError } = await (supabase as any).storage
      .from('wardrobe')
      .upload(filePath, file);

    if (storageError) {
      console.error('Storage error:', storageError);
      
      // Check if error is related to non-clothing item (mock validation for now)
      // In production, this would call your n8n workflow
      if (storageError.message?.includes('validation') || 
          storageError.message?.includes('clothing')) {
        return NextResponse.json(
          { error: 'VibeFit only accepts clothing. Try a different photo!' },
          { status: 422 }
        );
      }
      
      return NextResponse.json(
        { error: 'AI Analysis failed. Our robots are confused—please try again.' },
        { status: 500 }
      );
    }

    // Get public URL
    const { data: urlData } = (supabase as any).storage
      .from('wardrobe')
      .getPublicUrl(filePath);

    const publicUrl = urlData?.publicUrl;

    if (!publicUrl) {
      return NextResponse.json(
        { error: 'Failed to get public URL' },
        { status: 500 }
      );
    }

    // Insert item into database
    const insertData: Database['public']['Tables']['items']['Insert'] = {
      user_id: userId,
      name: itemData.name,
      category: itemData.category,
      image_url: publicUrl,
      subcategory: itemData.subcategory || null,
      color: itemData.color || null,
      brand: itemData.brand || null,
      size: itemData.size || null,
      embedding: null,
      metadata: itemData.metadata || {},
      tags: itemData.tags || [],
      occasions: itemData.occasions || [],
      seasons: itemData.seasons || [],
      last_worn: null,
      wear_count: 0,
      cost: null
    };

    const { data: insertedItem, error: dbError } = await (supabase as any)
      .from('items')
      .insert([insertData])
      .select()
      .single();

    if (dbError) {
      console.error('Database error:', dbError);
      
      // Clean up uploaded file on database error
      await (supabase as any).storage
        .from('wardrobe')
        .remove([filePath]);
      
      return NextResponse.json(
        { error: 'Failed to save item' },
        { status: 500 }
      );
    }

    // In production, here you would trigger the n8n workflow for AI analysis
    // For now, we'll simulate the validation
    
    // Mock validation: reject if file name contains certain keywords (for testing)
    if (file.name.toLowerCase().includes('document') || 
        file.name.toLowerCase().includes('landscape') ||
        file.name.toLowerCase().includes('food')) {
      // Clean up if not clothing
      await (supabase as any).storage
        .from('wardrobe')
        .remove([filePath]);
      
      await (supabase as any)
        .from('items')
        .delete()
        .eq('id', insertedItem.id);
      
      return NextResponse.json(
        { error: 'VibeFit only accepts clothing. Try a different photo!' },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        item: insertedItem,
        imageUrl: publicUrl
      }
    });
    
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'AI Analysis failed. Our robots are confused—please try again.' },
      { status: 500 }
    );
  }
}