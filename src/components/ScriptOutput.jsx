import { useState } from "react";
import HookSelector from "./HookSelector";
import { exportScriptPDF } from "../utils/exportPDF";
import { fetchHashtagStrategy } from "../api/claude";

export default function ScriptOutput({ output, formData, selectedHookId, onHookSelect, onRegenerate }) {
  const [copied, setCopied] = useState(false);
  const [hashtagDrawer, setHashtagDrawer] = useState(false);
  const [hashtagData, setHashtagData] = useState(null);
  const [hashtagLoading, setHashtagLoading] = useState(false);

  const handleCopy = async () => {
    const selected = output.hooks?.find((h) => h.id === selectedHookId);
    const text = [
      `HOOK: ${selected?.text || ""}`, "",
      "SCRIPT:",
      ...Object.entries(output.script || {}).map(
        ([k, v]) => `[${v.timestamp}] ${k.toUpperCase()}: ${v.text}`
      ),
      "", "VISUAL NOTES:", output.visual_notes,
      "", "CAPTION:", output.caption,
      "", "HASHTAGS:", (output.hashtags || []).join(" "),
      "", "SEO KEYWORDS:", (output.keywords || []).join(", "),
    ].join("\n");

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePDF = () => exportScriptPDF(output, formData, selectedHookId);

  const handleHashtagStrategy = async () => {
    setHashtagDrawer(true);
    if (hashtagData) return;
    setHashtagLoading(true);
    try {
      const data = await fetchHashtagStrategy(formData.industry, formData.goal);
      setHashtagData(data);
    } catch {
      setHashtagData({ error: "Failed to load hashtag strategy." });
    } finally {
      setHashtagLoading(false);
    }
  };

  const viralityScore = output.virality_score?.score ?? null;
  const viralityColor = viralityScore >= 80 ? "text-green-500" : viralityScore >= 60 ? "text-brand-orange" : "text-red-400";

  return (
    <div className="space-y-4">
      {/* 1. Trending Insight */}
      <div className="section-card">
        <p className="section-header">🔥 Trending Insight</p>
        <p className="text-sm text-gray-700 font-poppins leading-relaxed">{output.trending_insight}</p>
      </div>

      {/* 2. Hook Selector + A/B Variant */}
      <div className="section-card">
        <p className="section-header">🎣 Choose Your Hook</p>
        <HookSelector
          hooks={output.hooks}
          selectedId={selectedHookId}
          onSelect={onHookSelect}
        />

        {output.ab_variant && (
          <div className="mt-3 p-3 rounded-xl border-2 border-amber-200 bg-amber-50">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
                ⚡ A/B Challenger
              </span>
            </div>
            <p className="text-sm font-medium text-gray-800 font-poppins">{output.ab_variant.hook}</p>
            <p className="text-xs text-gray-500 font-poppins mt-1 italic">{output.ab_variant.caption}</p>
          </div>
        )}
      </div>

      {/* 3. Full Script */}
      <div className="section-card">
        <p className="section-header">📝 Full Script</p>
        <div className="space-y-3">
          {["hook", "setup", "value", "cta"].map((key) => {
            const section = output.script?.[key];
            if (!section) return null;
            return (
              <div key={key} className="flex gap-3">
                <div className="flex-shrink-0">
                  <span className="timestamp-badge">{section.timestamp}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-brand-orange font-poppins uppercase tracking-wider">
                    {key}
                  </span>
                  <p className="text-sm text-gray-700 font-poppins leading-relaxed mt-0.5">
                    {section.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Visual Notes */}
      <div className="section-card">
        <p className="section-header">🎬 Visual Notes</p>
        <p className="text-sm text-gray-700 font-poppins leading-relaxed">{output.visual_notes}</p>
      </div>

      {/* 5. Caption + Hashtags + Keywords */}
      <div className="section-card">
        <p className="section-header">📣 Caption + Hashtags</p>
        <p className="text-sm text-gray-700 font-poppins leading-relaxed mb-3">{output.caption}</p>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {(output.hashtags || []).map((tag, i) => (
            <span key={i} className="pill-tag bg-orange-50 text-brand-orange border border-orange-100 text-[11px]">
              {tag}
            </span>
          ))}
        </div>

        {/* SEO Keywords */}
        {output.keywords?.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-[10px] font-bold font-poppins text-gray-500 uppercase tracking-wide">SEO Keywords</span>
              <span className="text-[9px] bg-green-100 text-green-600 px-1.5 py-0.5 rounded-full font-poppins font-medium">UAE optimised</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {output.keywords.map((kw, i) => (
                <span key={i} className="pill-tag bg-gray-50 text-gray-600 border border-gray-200 text-[11px]">
                  {kw}
                </span>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={handleHashtagStrategy}
          className="text-xs text-brand-orange font-semibold font-poppins hover:underline mt-3 block"
        >
          ✦ Get Hashtag Strategy →
        </button>
      </div>

      {/* 6. Virality Score */}
      {viralityScore !== null && (
        <div className="section-card">
          <div className="flex items-center justify-between mb-2">
            <p className="section-header mb-0">📈 Virality Score</p>
            <span className={`text-2xl font-bold font-poppins ${viralityColor}`}>
              {viralityScore}<span className="text-sm text-gray-400">/100</span>
            </span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-gray-100 rounded-full h-2 mb-2">
            <div
              className="bg-brand-gradient h-2 rounded-full transition-all duration-500"
              style={{ width: `${viralityScore}%` }}
            />
          </div>
          {output.virality_score?.reasoning && (
            <p className="text-xs text-gray-500 font-poppins">{output.virality_score.reasoning}</p>
          )}
        </div>
      )}

      {/* Action Bar */}
      <div className="flex gap-2">
        <button
          onClick={handleCopy}
          className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm"
        >
          {copied ? (
            <>✓ Copied!</>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              Copy Script
            </>
          )}
        </button>
        <button
          onClick={handlePDF}
          className="btn-ghost flex items-center gap-2 text-sm border border-gray-200 rounded-2xl px-4"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          PDF
        </button>
        <button
          onClick={onRegenerate}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 .49-3.27" />
          </svg>
          Regenerate
        </button>
      </div>

      {/* Hashtag Strategy Drawer */}
      {hashtagDrawer && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setHashtagDrawer(false)} />
          <div className="relative bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md p-6 shadow-2xl z-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold font-poppins text-brand-black">Hashtag Strategy</h3>
              <button onClick={() => setHashtagDrawer(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            {hashtagLoading && (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <div key={i} className="skeleton h-8 rounded-xl w-full" />)}
              </div>
            )}

            {hashtagData && !hashtagLoading && !hashtagData.error && (
              <div className="space-y-4">
                {["niche", "broad", "trending"].map((category) => (
                  <div key={category}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold font-poppins text-brand-orange uppercase tracking-wider">
                        {category}
                      </span>
                      <button
                        onClick={() => navigator.clipboard.writeText((hashtagData[category] || []).join(" "))}
                        className="text-[10px] text-gray-400 hover:text-brand-orange font-poppins"
                      >
                        Copy
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(hashtagData[category] || []).map((tag, i) => (
                        <span key={i} className="pill-tag bg-orange-50 text-brand-orange border border-orange-100 text-[11px]">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
                {hashtagData.branded_suggestion && (
                  <div className="p-3 bg-orange-50 rounded-xl border border-orange-100">
                    <span className="text-xs font-bold text-brand-orange font-poppins">Branded: </span>
                    <span className="text-xs font-poppins">{hashtagData.branded_suggestion}</span>
                  </div>
                )}
                {hashtagData.strategy_note && (
                  <p className="text-xs text-gray-500 font-poppins italic">{hashtagData.strategy_note}</p>
                )}
              </div>
            )}
            {hashtagData?.error && (
              <p className="text-xs text-red-400 font-poppins">{hashtagData.error}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
