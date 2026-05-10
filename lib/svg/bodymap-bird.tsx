interface BodyMapSvgProps {
  className?: string;
  onClick?: (x: number, y: number) => void;
}

export function BodyMapBird({ className, onClick }: BodyMapSvgProps) {
  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onClick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onClick(x, y);
  };

  return (
    <svg viewBox="0 0 200 300" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} onClick={handleClick}>
      {/* Body */}
      <ellipse cx="100" cy="160" rx="50" ry="70" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Head */}
      <circle cx="100" cy="70" r="28" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Beak */}
      <path d="M88 74 L76 80 L88 84 Z" fill="var(--color-ink-soft)" stroke="var(--color-ink-muted)" strokeWidth="1" />
      {/* Eye */}
      <circle cx="108" cy="68" r="5" fill="var(--color-ink)" />
      <circle cx="109" cy="67" r="1.5" fill="white" />
      {/* Crown feathers */}
      <path d="M92 44 L96 30 L100 46" stroke="var(--color-ink-muted)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M100 42 L104 26 L108 44" stroke="var(--color-ink-muted)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      {/* Left wing */}
      <path d="M52 130 C30 120 18 134 22 154 C26 170 42 172 58 162 L68 148 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Right wing */}
      <path d="M148 130 C170 120 182 134 178 154 C174 170 158 172 142 162 L132 148 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Tail feathers */}
      <path d="M86 228 L80 260 C79 268 82 274 88 274 L100 274 L112 274 C118 274 121 268 120 260 L114 228 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Left leg */}
      <line x1="84" y1="228" x2="72" y2="264" stroke="var(--color-ink-muted)" strokeWidth="2" strokeLinecap="round" />
      <path d="M60 264 L72 264 L80 258" stroke="var(--color-ink-muted)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      {/* Right leg */}
      <line x1="116" y1="228" x2="128" y2="264" stroke="var(--color-ink-muted)" strokeWidth="2" strokeLinecap="round" />
      <path d="M140 264 L128 264 L120 258" stroke="var(--color-ink-muted)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      {/* Perch */}
      <line x1="50" y1="280" x2="150" y2="280" stroke="var(--color-ink-faint)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
