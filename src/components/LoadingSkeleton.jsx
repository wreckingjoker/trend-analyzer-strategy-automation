export default function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {/* Trending insight */}
      <div className="section-card">
        <div className="skeleton h-3 w-32 rounded mb-3" />
        <div className="space-y-2">
          <div className="skeleton h-3 w-full rounded" />
          <div className="skeleton h-3 w-4/5 rounded" />
          <div className="skeleton h-3 w-3/5 rounded" />
        </div>
      </div>

      {/* Hooks */}
      <div className="section-card">
        <div className="skeleton h-3 w-28 rounded mb-3" />
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3 p-4 rounded-2xl border-2 border-gray-100">
              <div className="skeleton w-4 h-4 rounded-full flex-shrink-0 mt-0.5" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-2.5 w-20 rounded" />
                <div className="skeleton h-3 w-full rounded" />
                <div className="skeleton h-3 w-4/5 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Script */}
      <div className="section-card">
        <div className="skeleton h-3 w-24 rounded mb-3" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="skeleton h-5 w-14 rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="skeleton h-2 w-16 rounded" />
                <div className="skeleton h-3 w-full rounded" />
                <div className="skeleton h-3 w-3/4 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Visual notes + caption */}
      {[1, 2].map((i) => (
        <div key={i} className="section-card">
          <div className="skeleton h-3 w-28 rounded mb-3" />
          <div className="space-y-2">
            <div className="skeleton h-3 w-full rounded" />
            <div className="skeleton h-3 w-2/3 rounded" />
          </div>
        </div>
      ))}

      {/* Searching indicator */}
      <div className="flex items-center justify-center gap-2 py-2">
        <div className="w-2 h-2 bg-brand-orange rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
        <div className="w-2 h-2 bg-brand-orange rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
        <div className="w-2 h-2 bg-brand-orange rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
        <span className="text-xs text-gray-400 font-poppins ml-1">Searching trends & crafting your script...</span>
      </div>
    </div>
  );
}
