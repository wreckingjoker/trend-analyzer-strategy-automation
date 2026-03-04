import { useState } from "react";
import { fetchTrends } from "../api/claude";

// Extract retry delay in seconds from a 429 error message
function parseRetryDelay(msg) {
  const match = String(msg).match(/retry in (\d+(?:\.\d+)?)s/i);
  return match ? Math.ceil(parseFloat(match[1])) : null;
}

export default function TrendPanel({ industry }) {
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryIn, setRetryIn] = useState(null); // countdown seconds

  const loadTrends = async () => {
    setLoading(true);
    setError(null);
    setRetryIn(null);
    try {
      const data = await fetchTrends(industry);
      setTrends(data.trends || []);
    } catch (e) {
      const msg = e.message || "";
      if (msg.includes("429")) {
        const delay = parseRetryDelay(msg);
        setRetryIn(delay);
        setError(
          delay
            ? `Quota limit reached. Please wait ${delay} seconds and try again.`
            : "Quota limit reached. Please wait a minute and try again."
        );
        // Auto-countdown
        if (delay) {
          let remaining = delay;
          const interval = setInterval(() => {
            remaining -= 1;
            setRetryIn(remaining);
            if (remaining <= 0) {
              clearInterval(interval);
              setRetryIn(null);
              setError(null);
            }
          }, 1000);
        }
      } else {
        setError(msg.slice(0, 200) || "Could not load trends. Check your API key.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section-card mb-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-6 h-6 bg-brand-gradient rounded-lg flex items-center justify-center">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
            <polyline points="17 6 23 6 23 12" />
          </svg>
        </div>
        <h2 className="text-sm font-bold font-poppins text-brand-black">
          Trending in {industry}
        </h2>
        {loading && (
          <span className="ml-auto text-[10px] text-brand-orange font-poppins animate-pulse">
            Searching live trends...
          </span>
        )}
        {!loading && (
          <button
            onClick={loadTrends}
            disabled={retryIn > 0}
            className="ml-auto text-[10px] font-semibold font-poppins text-brand-orange hover:underline disabled:text-gray-400 disabled:no-underline"
          >
            {retryIn > 0 ? `Retry in ${retryIn}s` : trends.length > 0 ? "↺ Refresh" : "Load Trends →"}
          </button>
        )}
      </div>

      {error && (
        <div className="p-2 bg-red-50 rounded-lg mb-2">
          <p className="text-xs text-red-400 font-poppins">{error}</p>
        </div>
      )}

      {loading && !error && (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3 p-3 rounded-xl bg-gray-50">
              <div className="skeleton w-1 h-16 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-24 rounded" />
                <div className="skeleton h-2 w-full rounded" />
                <div className="skeleton h-2 w-3/4 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && trends.length > 0 && (
        <div className="space-y-2">
          {trends.map((trend, idx) => (
            <div key={idx} className="flex gap-3 p-3 rounded-xl bg-gray-50 hover:bg-orange-50/40 transition-colors">
              <div className="w-1 bg-brand-gradient rounded-full flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-xs font-bold font-poppins text-brand-black truncate">
                    {trend.format}
                  </h3>
                  <span className="flex-shrink-0 text-[9px] font-medium text-brand-orange bg-orange-100 px-1.5 py-0.5 rounded-full">
                    #{idx + 1}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 font-poppins leading-relaxed mb-1">
                  {trend.description}
                </p>
                {trend.example && (
                  <p className="text-[11px] italic text-gray-400 font-poppins truncate">
                    "{trend.example}"
                  </p>
                )}
                {trend.why_trending && (
                  <p className="text-[10px] text-brand-orange font-poppins mt-1">
                    ↑ {trend.why_trending}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && trends.length === 0 && (
        <div className="text-center py-4">
          <p className="text-xs text-gray-400 font-poppins">
            Click "Load Trends" to see what's trending in {industry} this week
          </p>
        </div>
      )}
    </div>
  );
}
