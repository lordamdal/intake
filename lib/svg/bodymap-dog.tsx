interface BodyMapSvgProps {
  className?: string;
  onClick?: (x: number, y: number) => void;
}

export function BodyMapDog({ className, onClick }: BodyMapSvgProps) {
  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onClick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onClick(x, y);
  };

  return (
    <svg
      viewBox="0 0 240 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      onClick={handleClick}
    >
      {/* Body */}
      <path
        d="M30 90 Q24 80 28 70 Q32 62 42 62 L48 56 Q52 50 60 50 Q66 52 68 58 Q72 56 78 58 L78 70 Q82 72 86 76 L100 78 Q140 70 170 76 Q190 78 200 88 L208 88 Q214 90 214 96 L208 100 L210 110 Q212 116 208 120 L196 120 L194 126 L188 126 L186 118 L130 118 L128 126 L122 126 L120 118 L86 118 L80 130 Q76 134 72 130 L68 122 Q60 122 56 116 Q52 110 54 102 L46 100 Q38 100 34 96 Z"
        fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" strokeLinejoin="round"
      />
      {/* Ear */}
      <path
        d="M48 56 Q44 48 48 42 Q54 40 58 46"
        fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" strokeLinecap="round"
      />
      {/* Eye */}
      <circle cx="60" cy="64" r="2" fill="var(--color-ink)" />
      {/* Nose */}
      <ellipse cx="30" cy="87" rx="3" ry="2" fill="var(--color-ink-soft)" />
      {/* Tail */}
      <path
        d="M208 88 Q220 76 228 68 Q234 62 230 56 Q226 52 220 58"
        stroke="var(--color-ink-muted)" strokeWidth="2" strokeLinecap="round" fill="none"
      />
    </svg>
  );
}
