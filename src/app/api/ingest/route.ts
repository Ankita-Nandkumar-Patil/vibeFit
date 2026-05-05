import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase'; 
import { ingestionAgent } from '@/lib/agents/ingestion/graph'; 
import { DEFAULT_GARMENT_VALUES } from '@/lib/constants';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string; // 👈 Frontend kadhun milalela userId

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!userId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const supabase = await createClient();

    // 1. Upload to Storage
    const fileExt = file.name.split('.').pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    
    const { data: storageData, error: storageError } = await supabase.storage
      .from('wardrobe')
      .upload(fileName, file);

    if (storageError) throw storageError;

    // 2. Get Public URL
    const { data: { publicUrl } } = supabase.storage
      .from('wardrobe')
      .getPublicUrl(fileName);

    // 3. Initial Insert (Status: 'extracting')
    // Note: 'publicUrl' vapara 'imageUrl' chya jagi
    const { data: insertedItem, error: dbError } = await supabase
      .from('items')
      .insert([{  
        image_url: publicUrl,
        user_id: userId,
        name: file.name || 'New Wardrobe Entry',
        status: 'extracting',
        category: DEFAULT_GARMENT_VALUES.category,
        subcategory: DEFAULT_GARMENT_VALUES.subcategory,
        vibe: DEFAULT_GARMENT_VALUES.vibe,
        metadata: { 
          source: 'web-upload', 
          timestamp: new Date().toISOString(),
          original_name: file.name
        }
      }])
      .select()
      .single();

    if (dbError) throw dbError;

    /**
     * 4. TRIGGER LANGGRAPH AGENT (Fire-and-forget)
     * Main Thread Hygiene: Background madhe agent processing suru rahil.
     */
    ingestionAgent.invoke({
      garmentId: insertedItem.id,
      imageUrl: publicUrl,
      errorCount: 0,
      status: 'extracting',
      metadata: {}
    }).catch(err => {
      console.error("Agent Async Error:", err);
    });

    // 5. Return immediately to the user
    return NextResponse.json({
      success: true,
      imageUrl: publicUrl,
      data: {
        item: insertedItem
      }
    });
    
  } catch (error: any) {
    console.error('API error:', error);
    return NextResponse.json({ 
      error: error.message || 'Internal Server Error',
      details: error.code === '23514' ? 'Constraint check failed - check category values' : null 
    }, { status: 500 });
  }
}