interface AvatarPortraitProps {
  mouthOpen?: boolean;
  className?: string;
}

export function AvatarPortrait({ mouthOpen, className }: AvatarPortraitProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Background circle */}
      <circle cx="60" cy="60" r="60" fill="var(--color-brand-soft)" />

      {/* Neck */}
      <rect x="50" y="80" width="20" height="20" rx="4" fill="#D4A98A" />

      {/* Head */}
      <ellipse cx="60" cy="60" rx="28" ry="30" fill="#E8C19A" />

      {/* Hair */}
      <path
        d="M32 52 C32 30 88 30 88 52 C88 42 84 28 60 26 C36 28 32 42 32 52Z"
        fill="var(--color-brand-deep)"
      />
      <path
        d="M32 54 C30 50 30 46 32 42"
        stroke="var(--color-brand-deep)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M88 54 C90 50 90 46 88 42"
        stroke="var(--color-brand-deep)"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Eyes */}
      <ellipse cx="50" cy="58" rx="4" ry="4.5" fill="#2D2015" />
      <ellipse cx="70" cy="58" rx="4" ry="4.5" fill="#2D2015" />
      {/* Eye shines */}
      <circle cx="51.5" cy="56.5" r="1.2" fill="white" />
      <circle cx="71.5" cy="56.5" r="1.2" fill="white" />

      {/* Eyebrows */}
      <path d="M45 53 Q50 51 55 53" stroke="#2D2015" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M65 53 Q70 51 75 53" stroke="#2D2015" strokeWidth="1.5" strokeLinecap="round" fill="none" />

      {/* Nose */}
      <path d="M58 64 Q60 68 62 64" stroke="#C49070" strokeWidth="1.2" strokeLinecap="round" fill="none" />

      {/* Mouth */}
      {mouthOpen ? (
        <path d="M52 73 Q60 80 68 73" fill="#C05050" stroke="#A04040" strokeWidth="0.5" />
      ) : (
        <path d="M52 73 Q60 77 68 73" stroke="#C05050" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      )}

      {/* Collar */}
      <path
        d="M44 96 L50 80 L60 86 L70 80 L76 96"
        fill="var(--color-brand)"
        stroke="var(--color-brand)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}
