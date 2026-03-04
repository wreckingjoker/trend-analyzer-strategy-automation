export default function ErrorBanner({ message, onDismiss }) {
  return (
    <div className="section-card border-2 border-red-100 bg-red-50 mb-4">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold font-poppins text-red-600">Generation Failed</p>
          <p className="text-xs text-red-500 font-poppins mt-0.5 leading-relaxed">{message}</p>
          <p className="text-[10px] text-red-400 font-poppins mt-1">
            Check your API key in the <code className="bg-red-100 px-1 rounded">.env</code> file and try again.
          </p>
        </div>
        <button
          onClick={onDismiss}
          className="text-red-300 hover:text-red-500 transition-colors flex-shrink-0"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </div>
  );
}
