export default function EmptyState() {
  return (
    <div className="section-card flex flex-col items-center justify-center text-center py-12 min-h-[320px]">
      {/* Illustration */}
      <div className="relative mb-6">
        <div className="w-20 h-20 bg-brand-gradient rounded-3xl flex items-center justify-center shadow-brand mx-auto">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
        </div>
        <div className="absolute -top-1 -right-1 w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="white">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
        </div>
      </div>

      <h3 className="text-base font-bold font-poppins text-brand-black mb-2">
        Ready to go viral?
      </h3>
      <p className="text-sm text-gray-500 font-poppins max-w-xs leading-relaxed mb-6">
        Fill in your client brief on the left and hit{" "}
        <span className="font-semibold text-brand-orange">Generate Script</span> — we'll search
        live trends and craft a scroll-stopping Reel script.
      </p>

      <div className="flex flex-col gap-2 w-full max-w-xs">
        {[
          "🔥 Live trending hooks from web search",
          "📝 Timestamped full script",
          "📊 Virality score + A/B variant",
          "📥 PDF export ready",
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-2 text-xs text-gray-400 font-poppins text-left">
            <span className="text-base leading-none">{item.slice(0, 2)}</span>
            <span>{item.slice(3)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
