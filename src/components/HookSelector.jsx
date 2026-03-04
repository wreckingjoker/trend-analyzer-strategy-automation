import clsx from "clsx";

const STYLE_ICONS = {
  "Bold Statement": "⚡",
  "Question": "❓",
  "POV Format": "👁",
  "Controversial Take": "🔥",
  "Trending Audio Concept": "🎵",
  "Story Open": "📖",
  "Shock Statistic": "📊",
};

export default function HookSelector({ hooks, selectedId, onSelect }) {
  if (!hooks?.length) return null;

  return (
    <div className="space-y-2">
      {hooks.map((hook) => {
        const isSelected = hook.id === selectedId;
        return (
          <button
            key={hook.id}
            type="button"
            onClick={() => onSelect(hook.id)}
            className={clsx(
              "w-full text-left p-4 rounded-2xl border-2 transition-all duration-200 cursor-pointer",
              isSelected
                ? "border-brand-orange bg-orange-50 shadow-brand"
                : "border-gray-200 bg-white hover:border-orange-200 hover:bg-orange-50/30"
            )}
          >
            <div className="flex items-start gap-3">
              {/* Radio indicator */}
              <div className={clsx(
                "mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0",
                isSelected ? "border-brand-orange bg-brand-orange" : "border-gray-300"
              )}>
                {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={clsx(
                    "text-xs font-bold font-poppins",
                    isSelected ? "text-brand-orange" : "text-gray-400"
                  )}>
                    Hook {hook.id}
                  </span>
                  <span className={clsx(
                    "pill-tag text-[10px]",
                    isSelected ? "bg-brand-orange/10 text-brand-orange" : "bg-gray-100 text-gray-500"
                  )}>
                    {STYLE_ICONS[hook.style] || "✦"} {hook.style}
                  </span>
                </div>
                <p className={clsx(
                  "text-sm font-medium font-poppins leading-relaxed",
                  isSelected ? "text-brand-black" : "text-gray-600"
                )}>
                  {hook.text}
                </p>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
