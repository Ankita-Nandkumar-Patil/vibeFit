# VibeFit Data Contracts & LLM Schemas

## 1. Gemini Vision Extraction Schema
The "Gemini Vision Engine" node must return a strict JSON object:
{
  "category": "tops | bottoms | outerwear | shoes | accessories",
  "fabric": "string",
  "vibe": "minimalist | luxe | streetwear | vintage | formal",
  "seasonality": ["spring", "summer", "autumn", "winter"],
  "primary_color": "hex_code"
}

## 2. Vector Specifications
- **Model:** OpenAI `text-embedding-3-small`
- **Dimensions:** 1536
- **Distance Metric:** Cosine Similarity (`<=>`)
- **Indexing:** HNSW (Hierarchical Navigable Small Worlds) for sub-100ms retrieval at scale.

## 3. Sanitization Rules
- Strip all Markdown formatting (backticks, "json" labels).
- Fallback to "Casual/General" if vibe cannot be determined.
- Ensure all color hex codes are valid 6-digit strings.