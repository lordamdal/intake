interface BodyMapSvgProps {
  className?: string;
  onClick?: (x: number, y: number) => void;
}

export function BodyMapCat({ className, onClick }: BodyMapSvgProps) {
  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onClick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onClick(x, y);
  };

  return (
    <svg viewBox="0 0 300 220" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} onClick={handleClick}>
      {/* Body */}
      <ellipse cx="152" cy="122" rx="84" ry="48" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Head — rounder than dog */}
      <circle cx="56" cy="80" r="32" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Ears — pointed */}
      <path d="M38 52 L30 32 L50 48 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M72 50 L78 30 L62 48 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Snout */}
      <ellipse cx="44" cy="88" rx="14" ry="10" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1" />
      {/* Nose */}
      <path d="M42 84 L44 87 L46 84 Z" fill="var(--color-ink-soft)" />
      {/* Eyes — almond shaped */}
      <ellipse cx="46" cy="74" rx="5" ry="4" fill="var(--color-ink)" />
      <circle cx="47" cy="73" r="1.2" fill="white" />
      <ellipse cx="66" cy="74" rx="5" ry="4" fill="var(--color-ink)" />
      <circle cx="67" cy="73" r="1.2" fill="white" />
      {/* Whiskers */}
      <line x1="20" y1="84" x2="36" y2="88" stroke="var(--color-ink-muted)" strokeWidth="1" />
      <line x1="18" y1="90" x2="36" y2="90" stroke="var(--color-ink-muted)" strokeWidth="1" />
      {/* Tail — curved up */}
      <path d="M234 130 C248 118 262 108 270 94 C278 80 270 70 260 76 C252 82 250 96 248 110" stroke="var(--color-ink-muted)" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* Legs */}
      <path d="M102 158 L98 202 C97 210 102 216 110 216 C118 216 122 210 122 202 L120 158 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <path d="M134 160 L130 204 C129 212 134 218 142 218 C150 218 154 212 154 204 L152 160 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <path d="M172 160 L170 204 C169 212 174 218 182 218 C190 218 194 212 194 204 L194 160 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      <path d="M202 158 L202 202 C202 210 206 216 214 216 C222 216 226 210 226 202 L224 158 Z" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
    </svg>
  );
}
