interface BodyMapSvgProps {
  className?: string;
  onClick?: (x: number, y: number) => void;
}

export function BodyMapHumanPregnant({ className, onClick }: BodyMapSvgProps) {
  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onClick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onClick(x, y);
  };

  return (
    <svg viewBox="0 0 200 420" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} onClick={handleClick}>
      <ellipse cx="100" cy="36" rx="26" ry="30" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <rect x="90" y="62" width="20" height="18" rx="3" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Torso with visible pregnancy belly */}
      <path d="M44 90 C44 82 62 78 100 78 C138 78 156 82 156 90 L158 148 C158 148 172 162 172 180 C172 198 158 208 140 210 L60 210 C42 210 28 198 28 180 C28 162 42 148 42 148 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Belly circle highlight */}
      <ellipse cx="100" cy="174" rx="36" ry="30" fill="none" stroke="var(--color-ink-faint)" strokeWidth="1" strokeDasharray="3 3" />
      {/* Left arm */}
      <path d="M44 90 C34 94 26 102 22 120 L18 178 C17 188 22 196 30 196 C38 196 42 188 44 180 L48 128 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <ellipse cx="20" cy="204" rx="10" ry="12" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Right arm */}
      <path d="M156 90 C166 94 174 102 178 120 L182 178 C183 188 178 196 170 196 C162 196 158 188 156 180 L152 128 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <ellipse cx="180" cy="204" rx="10" ry="12" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Hips */}
      <path d="M60 210 L54 254 C53 262 58 268 68 268 L132 268 C142 268 148 262 146 254 L140 210 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Left leg */}
      <path d="M68 268 L60 352 C59 364 64 374 74 376 C84 378 90 368 92 356 L96 272 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <ellipse cx="70" cy="388" rx="15" ry="9" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Right leg */}
      <path d="M132 268 L140 352 C141 364 136 374 126 376 C116 378 110 368 108 356 L104 272 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <ellipse cx="130" cy="388" rx="15" ry="9" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
    </svg>
  );
}
