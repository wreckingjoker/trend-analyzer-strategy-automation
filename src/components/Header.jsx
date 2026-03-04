import { getHistory } from "../utils/storage";

export default function Header({ onHistoryClick }) {
  const historyCount = getHistory().length;

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-card">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-brand-gradient rounded-xl flex items-center justify-center shadow-brand">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="10" cy="10" r="7" />
              <line x1="21" y1="21" x2="15" y2="15" />
            </svg>
          </div>
          <div>
            <span className="text-xl font-bold font-poppins leading-none">
              <span className="text-brand-black">Just</span>
              <span className="bg-brand-gradient bg-clip-text text-transparent">Search</span>
            </span>
            <p className="text-[10px] font-medium text-gray-400 font-poppins leading-none mt-0.5">
              Reel Script Generator
            </p>
          </div>
        </div>

        {/* History Button */}
        <button
          onClick={onHistoryClick}
          className="relative flex items-center gap-2 btn-ghost text-sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" />
          </svg>
          History
          {historyCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-gradient rounded-full text-white text-[9px] font-bold flex items-center justify-center">
              {historyCount > 9 ? "9+" : historyCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
