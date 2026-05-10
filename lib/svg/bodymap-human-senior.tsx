interface BodyMapSvgProps {
  className?: string;
  onClick?: (x: number, y: number) => void;
}

export function BodyMapHumanSenior({ className, onClick }: BodyMapSvgProps) {
  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onClick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onClick(x, y);
  };

  return (
    <svg viewBox="0 0 200 420" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} onClick={handleClick}>
      <ellipse cx="100" cy="36" rx="24" ry="28" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <rect x="91" y="61" width="18" height="16" rx="3" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Torso — slightly stooped */}
      <path d="M46 90 C46 83 62 80 100 80 C138 80 154 83 154 90 L158 178 C158 186 152 192 144 192 L56 192 C48 192 42 186 42 178 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Slight forward lean indicator */}
      <path d="M70 92 Q100 88 130 92" stroke="var(--color-ink-faint)" strokeWidth="1" strokeDasharray="2 2" fill="none" />
      {/* Left arm */}
      <path d="M46 90 C36 96 28 106 26 126 L24 176 C23 184 28 190 36 190 C44 190 48 182 50 174 L54 126 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <ellipse cx="24" cy="198" rx="10" ry="11" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Right arm */}
      <path d="M154 90 C164 96 172 106 174 126 L176 176 C177 184 172 190 164 190 C156 190 152 182 150 174 L146 126 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <ellipse cx="176" cy="198" rx="10" ry="11" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Hips */}
      <path d="M56 192 L50 234 C49 242 54 248 64 248 L136 248 C146 248 151 242 150 234 L144 192 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Left leg */}
      <path d="M64 248 L56 334 C55 346 60 356 70 358 C80 360 86 350 88 338 L92 252 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <ellipse cx="66" cy="370" rx="14" ry="9" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Right leg */}
      <path d="M136 248 L144 334 C145 346 140 356 130 358 C120 360 114 350 112 338 L108 252 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <ellipse cx="134" cy="370" rx="14" ry="9" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Walking aid hint */}
      <line x1="190" y1="190" x2="182" y2="370" stroke="var(--color-ink-faint)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
