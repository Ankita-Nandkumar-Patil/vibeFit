// supabase/functions/ingest-worker/index.ts

// @ts-ignore - Suppresses VS Code's local Node module resolution alert
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.43.0";

// @ts-ignore - Suppresses local path lookup alert
import { ingestionAgent } from "../_shared/agent.ts";

// Safely pull Deno out of globalThis using string indexing to stop TS from checking its properties
const targetGlobal = globalThis as any;
const runtimeEngine = targetGlobal["Deno"];

const WEBHOOK_SECRET = runtimeEngine.env.get("WEBHOOK_SECRET");
const SUPABASE_SERVICE_ROLE_KEY = runtimeEngine.env.get("SUPABASE_SERVICE_ROLE_KEY");
const SUPABASE_URL = runtimeEngine.env.get("SUPABASE_URL");

// Use the runtime engine reference to start the server listener dynamically
runtimeEngine.serve(async (req: Request) => {
  // Verify the signature/secret from your Next.js app
  const incomingSecret = req.headers.get("X-Webhook-Secret");
  if (incomingSecret !== WEBHOOK_SECRET) {
    return new Response(JSON.stringify({ error: "Unauthorized payload origin" }), { 
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }

  let body: { garmentId: string; imageUrl: string; compressedImage: string; userId: string };
  
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON payload" }), { status: 400 });
  }

  const { garmentId, imageUrl, compressedImage, userId } = body;

  try {
    console.log(`🤖 Edge Function executing LangGraph for item: ${garmentId}`);

    await ingestionAgent.invoke({
      garmentId,
      imageUrl,
      compressedImage,
      errorCount: 0,
      status: 'extracting',
      metadata: {}
    }, {
      metadata: { 
        user_id: userId,
        item_id: garmentId,
      }
    });

    return new Response(JSON.stringify({ success: true }), { 
      headers: { "Content-Type": "application/json" },
      status: 200 
    });

  } catch (err: any) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.error(`🚨 Edge Function Agent Failed:`, errorMessage);

    // Initialize Admin Client safely using the direct ESM handler
    const supabaseAdmin = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);
    
    await supabaseAdmin
      .from('items')
      .update({ 
        status: 'failed', 
        metadata: { error_log: errorMessage || "Edge function execution breakdown" } 
      })
      .eq('id', garmentId);

    return new Response(JSON.stringify({ error: errorMessage }), { 
      headers: { "Content-Type": "application/json" },
      status: 500 
    });
  }
});