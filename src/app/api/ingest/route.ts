import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase'; 
import { ingestionAgent } from '@/lib/agents/ingestion/graph'; 
import { DEFAULT_GARMENT_VALUES } from '@/lib/constants';
import sharp from 'sharp';
import { checkIsWearable } from '@/lib/agents/ingestion/nodes/gatekeeper'; // 👈 Existing gatekeeper

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;

    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    if (!userId) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });

    // --- 1. PREPARE IMAGE DATA ---
    const rawBuffer = Buffer.from(await file.arrayBuffer());
    
    // Create compressed version for AI and Agent
    const compressedBuffer = await sharp(rawBuffer)
      .resize(512, 512, { fit: 'inside' })
      .jpeg({ quality: 80 })
      .toBuffer();

    const compressedBase64 = `data:image/jpeg;base64,${compressedBuffer.toString('base64')}`;

    // --- 2. VIBE CHECK (GATEKEEPER) ---
    // This is the "Hard Stop" - if it's pizza, code stops here
    const isWearable = await checkIsWearable(compressedBase64);
    
    if (!isWearable) {
      console.log("🛑 Blocked non-wearable item at the gate.");
      return NextResponse.json({ 
        error: "Vibe Check Failed: Only clothing, shoes, or accessories are allowed." 
      }, { status: 400 });
    }

    // --- 3. PROCEED TO SUPABASE (Only if wearable) ---
    const supabase = await createClient();
    const fileExt = file.name.split('.').pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    
    // Upload original file
    const { error: storageError } = await supabase.storage
      .from('wardrobe')
      .upload(fileName, file);

    if (storageError) throw storageError;

    const { data: { publicUrl } } = supabase.storage
      .from('wardrobe')
      .getPublicUrl(fileName);

    // Initial Insert with your specific metadata
    const { data: insertedItem, error: dbError } = await supabase
      .from('items')
      .insert([{  
        image_url: publicUrl,
        user_id: userId,
        name: 'Identifying Piece...',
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

    // --- 4. TRIGGER AGENT ---
    try { 
      console.log("Agent hit *** ")
      await ingestionAgent.invoke({
        garmentId: insertedItem.id,
        imageUrl: publicUrl,
        compressedImage: compressedBase64,
        errorCount: 0,
        status: 'extracting',
        metadata: {}
      }, {
        metadata: {
          user_id: userId,
          item_id: insertedItem.id,
        }
      })
      console.log("✅ Agent invocation finished successfully");
    }  catch (err: any) {
      console.error("🚨 Ingestion Pipeline Crashed:", err.message);

      // Hard fallback: Force database status to 'failed' so the frontend stops loading
      await supabase
        .from('items')
        .update({
          status: 'failed',
          metadata: { error_log: err.message || "Transient API Disconnection" }
        })
        .eq('id', insertedItem.id);

      return NextResponse.json({
        success: false,
        error: "The AI engine experienced high traffic. Saved to drafts."
      }, { status: 500 });
    }
  

    return NextResponse.json({
      success: true,
      imageUrl: publicUrl,
      data: { item: insertedItem }
    });
    
  } catch (error: any) {
    console.error('API error:', error);
    return NextResponse.json({ 
      error: error.message || 'Internal Server Error' 
    }, { status: 500 });
  }
}