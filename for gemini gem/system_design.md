# VibeFit System Architecture: Shadow Ingestion & Orchestration

## 1. Architectural Philosophy
VibeFit is built on the principle of "Asynchronous Intelligence." The system prioritizes sub-200ms user interactions by offloading heavy computation to a decoupled orchestration layer.

## 2. The Ingestion Pipeline (The "Brain")
- **Trigger:** Supabase Storage/Database webhook.
- **Orchestrator:** n8n (for visual observability and error handling).
- **Vision Engine:** Gemini 2.5 Flash (Multimodal extraction of fabric, category, and vibe).
- **Vectorization:** OpenAI `text-embedding-3-small` (1536-dimension).
- **Sink:** Supabase `pgvector` store.

## 3. Key Patterns
- **Shadow Ingestion:** The UI confirms success immediately; metadata and embeddings are synced via real-time subscriptions once the background n8n flow completes.
- **Main Thread Hygiene:** Intensive data parsing is handled in n8n's "Payload Sanitizer" (JS Node) to keep the Next.js backend lean.