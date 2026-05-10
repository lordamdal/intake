interface BodyMapSvgProps {
  className?: string;
  onClick?: (x: number, y: number) => void;
}

export function BodyMapHumanAdult({ className, onClick }: BodyMapSvgProps) {
  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onClick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onClick(x, y);
  };

  return (
    <svg
      viewBox="0 0 140 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      onClick={handleClick}
    >
      {/* Head */}
      <ellipse cx="70" cy="26" rx="16" ry="18" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Body, hips, legs */}
      <path
        d="M48 50 Q70 45 92 50 L96 120 L82 142 L82 188 L88 222 L74 222 L70 190 L66 222 L52 222 L58 188 L58 142 L44 120 Z"
        fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" strokeLinejoin="round"
      />
      {/* Left arm */}
      <path
        d="M48 60 L24 100 L28 140 L36 138 L40 100"
        fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"
      />
      {/* Left hand */}
      <ellipse cx="30" cy="148" rx="8" ry="6" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Right arm */}
      <path
        d="M92 60 L116 100 L112 140 L104 138 L100 100"
        fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"
      />
      {/* Right hand */}
      <ellipse cx="110" cy="148" rx="8" ry="6" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Left foot */}
      <ellipse cx="62" cy="228" rx="11" ry="5" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
      {/* Right foot */}
      <ellipse cx="78" cy="228" rx="11" ry="5" fill="var(--color-paper-tint)" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
    </svg>
  );
}
