interface BodyMapSvgProps {
  className?: string;
  onClick?: (x: number, y: number) => void;
}

export function BodyMapReptile({ className, onClick }: BodyMapSvgProps) {
  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onClick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onClick(x, y);
  };

  return (
    <svg viewBox="0 0 340 220" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} onClick={handleClick}>
      {/* Body */}
      <ellipse cx="160" cy="118" rx="88" ry="44" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Scale pattern */}
      {[120, 140, 160, 180, 200].map((x) =>
        [108, 122, 136].map((y) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="6" ry="4" fill="none" stroke="var(--color-ink-faint)" strokeWidth="0.8" />
        ))
      )}
      {/* Head */}
      <path d="M72 108 L40 104 C28 104 18 110 16 118 C14 126 22 134 34 136 L72 132 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Eye */}
      <circle cx="42" cy="115" r="4" fill="var(--color-ink)" />
      <circle cx="43" cy="114" r="1.2" fill="white" />
      {/* Tongue */}
      <path d="M16 118 L4 116 M4 116 L0 113 M4 116 L0 120" stroke="var(--color-ink-soft)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      {/* Tail */}
      <path d="M246 118 C268 118 290 112 310 106 C318 102 322 118 318 124 C314 130 300 130 282 128 C268 126 258 120 246 120" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Front left leg */}
      <path d="M104 152 L88 180 C84 188 86 196 94 196 C100 196 106 190 108 184 L118 158 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Front right leg */}
      <path d="M116 154 L106 184 C104 192 108 198 116 198 C124 198 128 190 126 182 L130 158 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Back left leg */}
      <path d="M192 154 L178 182 C174 190 176 198 184 198 C192 198 198 192 198 184 L206 158 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Back right leg */}
      <path d="M208 152 L200 182 C198 190 202 196 210 196 C218 196 222 190 222 182 L222 158 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
    </svg>
  );
}
