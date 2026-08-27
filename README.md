# VibeFit

### AI-powered wardrobe intelligence with multimodal ingestion, semantic retrieval, and grounded outfit recommendations.

<img width="1831" height="960" alt="vibefit_home" src="https://github.com/user-attachments/assets/76b6f9a5-f9b7-4410-8b4e-38f284ce6941" />


VibeFit turns a user's clothing images into a searchable semantic wardrobe.

Instead of asking an LLM to reason over an entire closet, VibeFit first understands each garment, converts it into structured knowledge, indexes that knowledge using embeddings, retrieves only the relevant items, and then lets the LLM reason over that smaller context.

The result is an AI recommendation system designed around **retrieval, validation, orchestration, and grounding**, rather than prompt engineering alone.

<p align="center">
  <a href="https://vibe-fit-blond.vercel.app">Live Demo</a>
  ·
  <a href="https://www.loom.com/share/552e8099b6594e9685ce440ce8194865">Architecture Walkthrough</a>
  ·
  <a href="https://blog.ankitapatil.dev/building-production-ai-recommendation-system-langgraph-rag">Technical Deep Dive</a>
  ·
  <a href="https://ankitapatil.dev/project-listing/vibe-fit">Project Details</a>
</p>

---

## Why VibeFit?

A wardrobe contains useful information, but most of it starts as unstructured visual data.

A user can upload a shirt and immediately recognize it as a shirt. Software cannot. To make that wardrobe searchable, the system needs to understand the image, extract useful attributes, validate them, and represent the item in a form that can later be retrieved by natural language intent.

For example:

> "What should I wear for a client meeting?"

VibeFit does **not** send the entire wardrobe to Gemini.

Instead:

```text
User request
     ↓
Semantic query representation
     ↓
User-scoped vector search
     ↓
Relevant wardrobe items
     ↓
LLM reasoning
     ↓
Validated outfit recommendation
```

This separation gives the retrieval system responsibility for finding relevant clothing and gives the LLM responsibility for reasoning about the retrieved context.

---

# System Architecture

VibeFit is built around two independent AI pipelines.

```text
                         VIBEFIT
                            │
             ┌──────────────┴──────────────┐
             │                             │
             ▼                             ▼
      INGESTION PIPELINE            RETRIEVAL PIPELINE
             │                             │
       Image Upload                 User Styling Request
             │                             │
        Gatekeeper                  Query Embedding
             │                             │
      Gemini Vision                pgvector Search
             │                             │
    Structured Metadata            Top-K Retrieval
             │                             │
        Validation                 Retrieved Context
             │                             │
       Embeddings                  Gemini Stylist
             │                             │
        pgvector                   Validated Output
             │                             │
             └──────────────┬──────────────┘
                            ▼
                     Outfit Recommendation
```

The ingestion pipeline builds the wardrobe's semantic knowledge.

The retrieval pipeline uses that knowledge to answer styling requests.

---

# 1. Ingestion Pipeline

<img width="1536" height="1024" alt="vibefit_ingestion_pipeline" src="https://github.com/user-attachments/assets/756e7bcf-111b-454d-8f6a-bc75e800d397" />


The ingestion pipeline runs when a user adds a clothing item.

Its job is to transform an image into **structured, validated, searchable knowledge**.

```text
                    Clothing Image
                          │
                          ▼
                   ┌─────────────┐
                   │ Gatekeeper  │
                   └──────┬──────┘
                          │
                    Is it wearable?
                     /           \
                   No             Yes
                   │               │
                  STOP              ▼
                          ┌─────────────────┐
                          │ Gemini Vision   │
                          │ Metadata        │
                          │ Extraction      │
                          └────────┬────────┘
                                   │
                                   ▼
                          Structured Output
                                   │
                                   ▼
                           Business Validation
                              /          \
                         Invalid           Valid
                            │                │
                            └──► Retry       ▼
                                      ┌──────────────┐
                                      │ Vectorize    │
                                      └──────┬───────┘
                                             │
                                             ▼
                                      PostgreSQL
                                      + pgvector
```

### Step 1. Gatekeeping

The first model call determines whether the uploaded image represents a wearable item such as clothing, footwear, or an accessory.

Invalid inputs terminate early instead of going through the more expensive metadata extraction stage.

This makes the gatekeeper both a product constraint and an AI workflow optimization.

---

### Step 2. Multimodal Metadata Extraction

Accepted images are analyzed using Gemini Vision.

The model extracts structured attributes describing the garment, including information such as:

* Category
* Subcategory
* Color
* Fabric
* Season
* Occasion
* Brand
* Size
* Vibe
* Tags

The extraction is constrained using a predefined schema rather than relying on free-form model output.

```text
Image
  ↓
Gemini Vision
  ↓
Structured garment object
  ↓
Application validation
```

---

### Step 3. Structured Output Is Not Enough

A valid schema does not guarantee valid data.

The model can return correctly shaped JSON while still producing values that don't make sense for the application.

VibeFit therefore adds a separate validation layer.

```text
              Gemini
                │
                ▼
        Schema-valid object
                │
                ▼
       Business validation
          /           \
       Invalid        Valid
          │             │
          ▼             ▼
       Retry          Continue
```

The application decides whether the generated information is trustworthy enough to persist.

This distinction is intentional:

> **The AI generates data. The application decides whether that data can be trusted.**

---

# 2. Semantic Representation

Once garment metadata has been validated, VibeFit converts that structured information into a descriptive semantic representation.

Conceptually:

```text
Garment metadata
      ↓
Descriptive text
      ↓
Embedding model
      ↓
Vector representation
```

VibeFit uses OpenAI's `text-embedding-3-small` to generate embeddings.

### Why not embed the image directly?

The primary retrieval problem is not visual similarity.

Users typically search using intent:

> "Something casual for a weekend trip."

> "What can I wear to a formal meeting?"

> "Give me something suitable for winter."

Those queries map naturally to semantic attributes such as occasion, season, vibe, fabric, and category.

So VibeFit first converts visual information into semantic wardrobe knowledge and embeds that representation.

```text
Image
  ↓
Gemini Vision
  ↓
Semantic metadata
  ↓
Descriptive representation
  ↓
Embedding
```

This makes the vector representation aligned with how users actually ask for recommendations.

---

# 3. Storage and Semantic Search

VibeFit uses PostgreSQL with `pgvector`.

Each wardrobe item contains both its normal relational information and its vector representation.

```text
┌──────────────────────────────────────┐
│            Wardrobe Item             │
├──────────────────────────────────────┤
│ user_id                              │
│ category                             │
│ color                                │
│ fabric                               │
│ occasion                             │
│ image_url                            │
│ metadata                             │
│ embedding                            │
└──────────────────────────────────────┘
```

### Why PostgreSQL + pgvector?

Introducing a separate vector database would add another persistence layer while the wardrobe already needs relational data such as ownership, categories, metadata, and image references.

Keeping these together provides:

* Relational data and vectors in one system
* User-level ownership filtering
* Metadata alongside embeddings
* Simpler infrastructure
* Semantic search without introducing another database

For the current scale of VibeFit, PostgreSQL + pgvector is a deliberate simplicity tradeoff.

---

# 4. Retrieval Pipeline

<img width="1536" height="1024" alt="vibefit_retrieval_pipeline" src="https://github.com/user-attachments/assets/c5a2baa3-75b9-471c-a3fe-b2b8f0a96e1b" />


The retrieval pipeline runs when the user asks for a recommendation.

```text
User styling request
        │
        ▼
 Query embedding
        │
        ▼
 User-scoped vector search
        │
        ▼
 Relevant wardrobe items
        │
        ▼
 Context construction
        │
        ▼
 Gemini Stylist
        │
        ▼
 Structured recommendation
        │
        ▼
 Output validation
        │
        ▼
       UI
```

The important design decision is that **retrieval happens before generation**.

The LLM doesn't need to search through an entire wardrobe.

It receives a much smaller set of relevant candidates and focuses on reasoning about them.

---

# 5. User-Scoped Retrieval

The vector search is scoped to the authenticated user's wardrobe.

Conceptually:

```text
Query
  ↓
Embedding
  ↓
Semantic similarity search
  +
Current user's wardrobe
  ↓
Top relevant items
```

This means a recommendation is grounded in clothing that belongs to the current user rather than the entire database.

The retrieval layer is therefore responsible for answering:

> "Which items from this user's wardrobe are relevant to this request?"

The stylist then answers:

> "How should these items be combined?"

---

# 6. Grounded Outfit Generation

The stylist receives retrieved wardrobe candidates and generates a structured outfit recommendation.

The model is instructed to select only items from the supplied wardrobe context.

The application then validates the returned item IDs against the retrieved candidates before producing the final recommendation.

```text
Retrieved wardrobe
        │
        ▼
      Gemini
        │
        ▼
Suggested item IDs
        │
        ▼
Application validation
        │
        ▼
Actual wardrobe items
```

This creates an important boundary:

**The LLM can reason about the wardrobe, but it does not define what the wardrobe contains.**

The database remains the source of truth.

This reduces the risk of recommendations containing clothing that the user never uploaded.

---

# 7. Structured Recommendations

The stylist output is also schema-constrained.

A recommendation contains structured information such as:

```text
{
  outfit_name,
  styling_tips,
  occasion,
  selected_items[]
}
```

This allows the frontend to work with a predictable application model instead of parsing arbitrary LLM prose.

The overall AI interaction therefore follows the same pattern at multiple stages:

```text
LLM
 ↓
Structured output
 ↓
Application validation
 ↓
Application state
```

---

# 8. Why LangGraph?

The first version of VibeFit was built using n8n.

n8n was useful for quickly validating the idea and visualizing the workflow. As the AI pipeline became more complex, the requirements changed.

The system started needing:

* Shared workflow state
* Conditional routing
* Retry behavior
* Explicit state transitions
* More control over individual AI steps

That led to the move toward LangGraph.

Instead of thinking only in terms of connected automation nodes, the workflow could now be modeled as a stateful graph.

```text
                    ┌─────────────┐
                    │ Gatekeeper  │
                    └──────┬──────┘
                           │
                           ▼
                    ┌─────────────┐
                    │   Extract   │
                    └──────┬──────┘
                           │
                           ▼
                    ┌─────────────┐
                    │  Validate   │
                    └──────┬──────┘
                           │
                  ┌────────┴────────┐
                  │                 │
                Invalid             Valid
                  │                 │
                  ▼                 ▼
               Retry             Vectorize
                                    │
                                    ▼
                                  Store
```

Each node has a focused responsibility.

The graph owns the execution flow.

That separation makes the AI pipeline easier to reason about and extend.

---

# 9. AI Engineering Principles

VibeFit was built around a few principles that became more important as the system evolved.

### 1. Don't give the LLM work that retrieval can solve

The vector database should find relevant wardrobe items.

The LLM should reason about those items.

### 2. Structured output doesn't guarantee correctness

A schema can enforce shape.

Business validation enforces application correctness.

### 3. Keep the database as the source of truth

LLMs generate recommendations.

They don't create inventory.

### 4. Make probabilistic workflows explicit

AI steps can fail or produce unexpected data.

The workflow needs validation, conditional routing, and recovery paths around them.

### 5. Give the model only the context it needs

Better retrieval can be more valuable than a larger prompt.

The goal isn't to give the model more information.

It's to give it the **right information**.

---

# 10. Evaluation

The repository includes evaluation entry points for the AI ingestion components, including:

* Gatekeeper evaluation
* Metadata extraction evaluation

These provide a foundation for testing model behavior independently from the application UI.

The next stage of evaluation is to expand this toward retrieval quality and recommendation validation.

---

# Architecture Decisions

| Decision                     | Reason                                                                                 |
| ---------------------------- | -------------------------------------------------------------------------------------- |
| **LangGraph**                | Stateful workflows, conditional routing, retries, and explicit execution control       |
| **Gemini Vision**            | Multimodal understanding of clothing images                                            |
| **Structured outputs + Zod** | Predictable model output contracts                                                     |
| **Application validation**   | Prevent semantically invalid model output from entering the system                     |
| **OpenAI embeddings**        | Semantic representation of wardrobe metadata                                           |
| **PostgreSQL + pgvector**    | Relational wardrobe data and vector search in one system                               |
| **Top-K retrieval**          | Reduce irrelevant context before LLM reasoning                                         |
| **User-scoped search**       | Keep recommendations grounded in the current user's wardrobe                           |
| **LLM after retrieval**      | Let the model reason over relevant candidates instead of searching the entire wardrobe |
| **ID validation**            | Prevent the model from introducing items outside the retrieved wardrobe                |

---

# Technology Stack

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS

### AI and Orchestration

* LangGraph
* Gemini
* OpenAI
* Zod
* Structured LLM outputs

### Data

* PostgreSQL
* Supabase
* pgvector
* Prisma

### AI Capabilities

* Multimodal image understanding
* Structured extraction
* Semantic embeddings
* Vector search
* Retrieval-augmented generation
* Grounded recommendation generation
* Stateful AI workflows

---

# Repository Structure

```text
src/
├── app/
│
├── components/
│
├── features/
│   ├── auth/
│   ├── closet/
│   ├── dashboard/
│   ├── onboarding/
│   ├── style-engine/
│   └── styling-engine/
│
├── lib/
│   ├── agents/
│   │   ├── ingestion/
│   │   └── retrieval/
│   ├── api/
│   └── ...
│
├── hooks/
├── helpers/
├── types/
└── utils/

scripts/
└── tests/

prisma/

supabase/
```

The AI orchestration is primarily organized under:

```text
src/lib/agents/
├── ingestion/
└── retrieval/
```

This keeps the workflow logic separate from the application UI and feature code.

---

# Running Locally

## 1. Clone the repository

```bash
git clone https://github.com/Ankita-Nandkumar-Patil/vibeFit.git
cd vibeFit
```

## 2. Install dependencies

```bash
npm install
```

## 3. Configure environment variables

Create:

```text
.env.local
```

Use the repository's environment example as the source of truth for required variables.

The application requires configuration for:

* Supabase
* OpenAI
* Gemini
* Site URL
* PostgreSQL tooling

Optional configuration is available for LangSmith tracing and webhook integrations.

Keep provider keys server-side and never expose them through `NEXT_PUBLIC_*` variables.

## 4. Start the development server

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

## 5. Production build

```bash
npm run build
npm run start
```

---

# Current Architecture

The current system is designed around the following flow:

```text
                        ┌──────────────────┐
                        │   User uploads   │
                        │  clothing image  │
                        └────────┬─────────┘
                                 │
                                 ▼
                        ┌──────────────────┐
                        │    Gatekeeper    │
                        └────────┬─────────┘
                                 │
                                 ▼
                        ┌──────────────────┐
                        │   Gemini Vision  │
                        │ Metadata Extract │
                        └────────┬─────────┘
                                 │
                                 ▼
                        ┌──────────────────┐
                        │    Validation    │
                        └────────┬─────────┘
                                 │
                                 ▼
                        ┌──────────────────┐
                        │    Embedding     │
                        │ text-embedding   │
                        │    -3-small      │
                        └────────┬─────────┘
                                 │
                                 ▼
                        ┌──────────────────┐
                        │ PostgreSQL +     │
                        │    pgvector      │
                        └────────┬─────────┘
                                 │
                                 │
              ┌──────────────────┘
              │
              ▼
      ┌──────────────────┐
      │ Styling request  │
      └────────┬─────────┘
               │
               ▼
      ┌──────────────────┐
      │ Query embedding  │
      └────────┬─────────┘
               │
               ▼
      ┌──────────────────┐
      │ User-scoped      │
      │ vector search    │
      └────────┬─────────┘
               │
               ▼
      ┌──────────────────┐
      │ Retrieved items  │
      └────────┬─────────┘
               │
               ▼
      ┌──────────────────┐
      │  Gemini Stylist  │
      └────────┬─────────┘
               │
               ▼
      ┌──────────────────┐
      │ Structured +     │
      │ validated outfit │
      └──────────────────┘
```

---

# What's Next?

The current architecture solves the core retrieval and recommendation problem, while leaving room for additional improvements.

Planned directions include:

* Asynchronous ingestion using a message queue
* Hybrid search combining semantic and metadata retrieval
* Reranking retrieved candidates
* Prompt versioning
* More systematic retrieval evaluation
* Improved observability and workflow tracing
* Confidence scoring
* Recommendation validation
* More robust recommendation feedback loops

The goal isn't to add complexity for its own sake.

Each addition should address a concrete limitation that appears as the system grows.

---

# What Building VibeFit Taught Me

I started VibeFit thinking the hard part would be prompting an AI stylist.

It wasn't.

The harder problems were around the model:

**How do I represent the user's wardrobe?**

**How do I make model output trustworthy?**

**How do I retrieve the right context?**

**How do I stop the model from inventing data?**

**How do I recover when an AI step fails?**

**Where should deterministic application logic end and LLM reasoning begin?**

Those questions pushed the project from a simple AI feature toward an actual AI system.

The LLM is only one component.

The interesting engineering happens around it: **orchestration, validation, retrieval, state, data modeling, and grounding.**

---

# Resources

| Resource                    | Link                                                                                    |
| --------------------------- | --------------------------------------------------------------------------------------- |
| 🚀 Live Demo                | https://vibe-fit-blond.vercel.app                                                       |
| 💻 Source Code              | https://github.com/Ankita-Nandkumar-Patil/vibeFit                                       |
| 🎥 Architecture Walkthrough | https://www.loom.com/share/552e8099b6594e9685ce440ce8194865                             |
| 📖 Technical Deep Dive      | https://blog.ankitapatil.dev/building-production-ai-recommendation-system-langgraph-rag |
| 🌐 Project Details          | https://ankitapatil.dev/project-listing/vibe-fit                                        |

---

## Built with

**Next.js · TypeScript · LangGraph · Gemini · OpenAI · Supabase · PostgreSQL · pgvector · Prisma**
