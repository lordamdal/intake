interface BodyMapSvgProps {
  className?: string;
  onClick?: (x: number, y: number) => void;
}

export function BodyMapHumanChild({ className, onClick }: BodyMapSvgProps) {
  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onClick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onClick(x, y);
  };

  return (
    <svg viewBox="0 0 200 400" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} onClick={handleClick}>
      {/* Head — bigger relative to body */}
      <ellipse cx="100" cy="40" rx="32" ry="35" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Neck */}
      <rect x="91" y="72" width="18" height="14" rx="3" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Torso — shorter */}
      <path d="M52 90 C52 84 68 82 100 82 C132 82 148 84 148 90 L152 168 C152 174 146 180 138 180 L62 180 C54 180 48 174 48 168 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Left arm */}
      <path d="M52 90 C44 94 38 104 34 120 L30 162 C29 170 34 176 40 176 C46 176 50 170 52 162 L58 118 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <ellipse cx="32" cy="184" rx="9" ry="11" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Right arm */}
      <path d="M148 90 C156 94 162 104 166 120 L170 162 C171 170 166 176 160 176 C154 176 150 170 148 162 L142 118 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <ellipse cx="168" cy="184" rx="9" ry="11" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Hips */}
      <path d="M62 180 L56 222 C55 230 60 236 70 236 L130 236 C140 236 145 230 144 222 L138 180 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Left leg */}
      <path d="M70 236 L62 312 C61 322 66 330 74 330 C82 330 86 322 88 312 L92 240 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <ellipse cx="72" cy="342" rx="14" ry="9" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Right leg */}
      <path d="M130 236 L138 312 C139 322 134 330 126 330 C118 330 114 322 112 312 L108 240 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <ellipse cx="128" cy="342" rx="14" ry="9" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
    </svg>
  );
}
