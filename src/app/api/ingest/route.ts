import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase'; 
import { ingestionAgent } from '@/lib/agents/ingestion/graph'; 
import { DEFAULT_GARMENT_VALUES } from '@/lib/constants';
import sharp from 'sharp';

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
        name:'Identifying Piece...',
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


    // 4. PREPARE COMPRESSED IMAGE FOR AI
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    // Resize to 512px and compress quality to 80%
    const compressedBuffer = await sharp(buffer)
      .resize(512, 512, { fit: 'inside' })
      .jpeg({ quality: 80 })
      .toBuffer();

    const compressedBase64 = `data:image/jpeg;base64,${compressedBuffer.toString('base64')}`;

    /**
     * 5. TRIGGER LANGGRAPH AGENT (Fire-and-forget)
     * Main Thread Hygiene:Agent processing will happen at background
     */
    ingestionAgent.invoke({
      garmentId: insertedItem.id,
      imageUrl: publicUrl,
      compressedImage: compressedBase64,
      errorCount: 0,
      status: 'extracting',
      metadata: {}
    }, {
      metadata: { //langsmith trace metadata: for debugging
        user_id: userId,
        item_id: insertedItem.id,
      }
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