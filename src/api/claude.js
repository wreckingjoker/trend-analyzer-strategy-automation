import { GoogleGenerativeAI } from "@google/generative-ai";

// ─── Client Setup ──────────────────────────────────────────────────────────────
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

const MODEL = "gemini-2.5-flash";
const SEARCH_TOOL = { googleSearch: {} }; // Live Google Search grounding — free

// ─── Model Factory ─────────────────────────────────────────────────────────────
function createModel(systemInstruction) {
  return genAI.getGenerativeModel({
    model: MODEL,
    systemInstruction,
    tools: [SEARCH_TOOL],
  });
}

// ─── Timestamp Map ─────────────────────────────────────────────────────────────
function getTimestamps(duration) {
  const map = {
    "15 seconds": { hook: "0-3s",  setup: "3-5s",  value: "5-12s",  cta: "12-15s" },
    "30 seconds": { hook: "0-3s",  setup: "3-8s",  value: "8-25s",  cta: "25-30s" },
    "60 seconds": { hook: "0-5s",  setup: "5-15s", value: "15-50s", cta: "50-60s" },
  };
  return map[duration] || map["30 seconds"];
}

// ─── Response Parser ───────────────────────────────────────────────────────────
// Gemini returns plain text — simpler than Anthropic's content array
function parseResponse(result) {
  const text = result.response.text();
  const clean = text.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(clean);
  } catch {
    const match = clean.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error("Failed to parse Gemini response — check API key and response format");
  }
}

// ─── Prompt Builder ────────────────────────────────────────────────────────────
export function buildPrompt(formData) {
  const ts = getTimestamps(formData.duration);
  return `Generate an Instagram Reel script for the following client brief:

- Brand: ${formData.clientName}
- Industry: ${formData.industry}
- Target Audience: ${formData.targetAudience}
- Reel Goal: ${formData.goal}
- Tone of Voice: ${formData.tone.join(", ")}
- Product/Service: ${formData.product}
- Key Message: ${formData.keyMessage}
- Duration: ${formData.duration}
- Hook Style Preference: ${formData.hookStyle}
- Call to Action: ${formData.cta}
${formData.inspiration ? `- Inspiration: ${formData.inspiration}` : ""}
${formData.notes ? `- Extra Notes: ${formData.notes}` : ""}

Use Google Search to find what is currently trending in ${formData.industry} Instagram Reels this week, specifically in the UAE and Dubai market.
Tailor the script to this brand's tone and audience. The content should feel native to UAE/Dubai — reference local culture, lifestyle, and platforms where relevant. Always use UAE Dirhams (AED) for any pricing, offers, or monetary references.

Use these exact timestamps:
hook: ${ts.hook}, setup: ${ts.setup}, value: ${ts.value}, cta: ${ts.cta}

Also include:
1. virality_score (0-100) based on hook strength, trend alignment, CTA clarity, and audience fit.
2. ab_variant with an alternative hook and caption in a tonally different style.
3. keywords: 8-10 SEO-optimized keyword phrases for the UAE/Dubai market — 2-4 words each, targeting what people search on Instagram, Google, and TikTok for this industry and goal. No # prefix, plain phrases only.

Return ONLY valid JSON — no preamble, no markdown fences:
{
  "trending_insight": "string",
  "hooks": [
    { "id": "A", "text": "hook text", "style": "Bold Statement" },
    { "id": "B", "text": "hook text", "style": "POV Format" },
    { "id": "C", "text": "hook text", "style": "Question" }
  ],
  "script": {
    "hook":  { "timestamp": "${ts.hook}",  "text": "..." },
    "setup": { "timestamp": "${ts.setup}", "text": "..." },
    "value": { "timestamp": "${ts.value}", "text": "..." },
    "cta":   { "timestamp": "${ts.cta}",   "text": "..." }
  },
  "visual_notes": "string",
  "caption": "string",
  "hashtags": ["#tag1", "#tag2"],
  "keywords": ["keyword phrase 1", "keyword phrase 2"],
  "virality_score": { "score": 82, "reasoning": "one sentence" },
  "ab_variant": { "hook": "alternative hook", "caption": "alternative caption" }
}`;
}

// ─── Exported Functions ────────────────────────────────────────────────────────

export async function generateScript(formData) {
  const model = createModel(
    `You are an expert Instagram Reel scriptwriter and social media strategist specialising in the UAE and Dubai market.
You specialize in viral, platform-native scripts that stop the scroll.
Use Google Search to find currently trending hooks, formats, and concepts before writing.
Always use UAE Dirhams (AED) for any pricing, offers, or monetary values — never use USD, GBP, or other currencies.
Always return ONLY valid JSON — no preamble, no markdown fences, no explanation.`
  );
  const result = await model.generateContent(buildPrompt(formData));
  return parseResponse(result);
}

export async function fetchTrends(industry) {
  const model = createModel(
    "You are a social media trend analyst. Use Google Search to find current trends. Return ONLY valid JSON."
  );
  const result = await model.generateContent(
    `Search Google for the top 5 trending Instagram Reel formats and hooks in the ${industry} niche this week, specifically popular in the UAE and Dubai market. Focus on trends that resonate with Dubai/UAE audiences, creators, and brands.

Return ONLY this JSON:
{
  "trends": [
    {
      "format": "Format name",
      "description": "Brief description",
      "example": "Example hook or concept",
      "why_trending": "One sentence reason"
    }
  ]
}`
  );
  return parseResponse(result);
}

export async function fetchHashtagStrategy(industry, goal) {
  const model = createModel(
    "You are a hashtag strategy expert. Use Google Search for current data. Return ONLY valid JSON."
  );
  const result = await model.generateContent(
    `Search for the best performing Instagram hashtag strategy for ${industry} with goal: ${goal}.

Return ONLY this JSON:
{
  "niche": ["#tag"],
  "broad": ["#tag"],
  "trending": ["#tag"],
  "branded_suggestion": "#BrandTag",
  "strategy_note": "Brief advice on mix ratio"
}`
  );
  return parseResponse(result);
}
