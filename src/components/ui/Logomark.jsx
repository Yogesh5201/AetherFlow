export function Logomark({ className = "h-8 w-8", size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="af-grad-1" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="50%" stopColor="#635BFF" />
          <stop offset="100%" stopColor="#3730A3" />
        </linearGradient>
        <linearGradient id="af-pulse" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C7D2FE" />
          <stop offset="100%" stopColor="#635BFF" />
        </linearGradient>
      </defs>

      {/* Interconnecting dynamic curved flow tracks */}
      <path
        d="M8 8 C 14 8, 14 16, 20 16 C 26 16, 26 24, 24 24"
        stroke="url(#af-grad-1)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />
      <path
        d="M24 8 C 18 8, 18 16, 12 16 C 6 16, 6 24, 8 24"
        stroke="url(#af-grad-1)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.4"
      />

      {/* Nodes / Orchestration points */}
      <circle cx="8" cy="8" r="3.5" fill="#4F46E5" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="24" cy="8" r="3" fill="#6366F1" stroke="#FFFFFF" strokeWidth="1.2" />
      <circle cx="16" cy="16" r="4" fill="url(#af-pulse)" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="8" cy="24" r="3" fill="#4338CA" stroke="#FFFFFF" strokeWidth="1.2" />
      <circle cx="24" cy="24" r="3.5" fill="#312E81" stroke="#FFFFFF" strokeWidth="1.5" />
    </svg>
  );
}

export function BrandLogo({ showTagline = false, className = "" }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-card border border-border shadow-sm shrink-0">
        <Logomark size={22} className="h-5 w-5" />
      </div>
      <div className="flex flex-col">
        <span className="font-bold text-sm tracking-tight text-foreground font-sans">
          AetherFlow
        </span>
        {showTagline && (
          <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono">
            Automation Studio
          </span>
        )}
      </div>
    </div>
  );
}
