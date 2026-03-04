import { useState } from "react";
import { getHistory, clearHistory } from "../utils/storage";

export default function HistoryLog({ onLoad, onClose }) {
  const [search, setSearch] = useState("");
  const history = getHistory();

  const filtered = history.filter((entry) =>
    entry.clientName?.toLowerCase().includes(search.toLowerCase()) ||
    entry.industry?.toLowerCase().includes(search.toLowerCase())
  );

  // Build parent → children structure
  const parents = filtered.filter((e) => !e.parentId);
  const children = filtered.filter((e) => e.parentId);
  const childrenMap = children.reduce((acc, c) => {
    if (!acc[c.parentId]) acc[c.parentId] = [];
    acc[c.parentId].push(c);
    return acc;
  }, {});

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  };

  const viralityColor = (score) => {
    if (!score) return "bg-gray-100 text-gray-400";
    if (score >= 80) return "bg-green-50 text-green-600";
    if (score >= 60) return "bg-orange-50 text-brand-orange";
    return "bg-red-50 text-red-400";
  };

  const handleClear = () => {
    if (window.confirm("Clear all history? This cannot be undone.")) {
      clearHistory();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Panel */}
      <div className="relative ml-auto w-full max-w-sm bg-white h-full flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div>
            <h2 className="text-sm font-bold font-poppins text-brand-black">Script History</h2>
            <p className="text-[10px] text-gray-400 font-poppins">{history.length} scripts saved</p>
          </div>
          <button onClick={onClose} className="btn-ghost p-1">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Search */}
        <div className="p-4 pb-0">
          <input
            className="form-input text-xs"
            placeholder="Search by client or industry..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {parents.length === 0 && (
            <div className="text-center py-8">
              <p className="text-sm text-gray-400 font-poppins">No scripts yet.</p>
              <p className="text-xs text-gray-300 font-poppins">Generate your first script to see it here.</p>
            </div>
          )}

          {parents.map((entry) => (
            <div key={entry.id}>
              {/* Parent Entry */}
              <button
                onClick={() => onLoad(entry)}
                className="w-full text-left p-3 rounded-2xl border-2 border-gray-100 hover:border-brand-orange hover:bg-orange-50/30 transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold font-poppins text-brand-black truncate">
                      {entry.clientName || "Untitled"}
                    </p>
                    <p className="text-[11px] text-gray-400 font-poppins">
                      {entry.industry} · {entry.duration}
                    </p>
                    <p className="text-[10px] text-gray-300 font-poppins mt-0.5">
                      {formatDate(entry.date)}
                    </p>
                  </div>
                  {entry.viralityScore && (
                    <span className={`pill-tag text-[10px] flex-shrink-0 ${viralityColor(entry.viralityScore)}`}>
                      {entry.viralityScore}/100
                    </span>
                  )}
                </div>
              </button>

              {/* Child Re-edits */}
              {(childrenMap[entry.id] || []).map((child) => (
                <button
                  key={child.id}
                  onClick={() => onLoad(child)}
                  className="w-full text-left ml-4 mt-1 p-2.5 rounded-xl border border-dashed border-gray-200 hover:border-brand-orange hover:bg-orange-50/20 transition-all duration-200"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] bg-amber-100 text-amber-600 font-bold px-1.5 py-0.5 rounded-full font-poppins">
                      RE-EDIT
                    </span>
                    <p className="text-[11px] text-gray-500 font-poppins truncate">{formatDate(child.date)}</p>
                    {child.viralityScore && (
                      <span className={`pill-tag text-[10px] ml-auto ${viralityColor(child.viralityScore)}`}>
                        {child.viralityScore}/100
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Footer */}
        {history.length > 0 && (
          <div className="p-4 border-t border-gray-100">
            <button
              onClick={handleClear}
              className="w-full text-center text-xs text-gray-400 hover:text-red-400 font-poppins transition-colors"
            >
              Clear all history
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
