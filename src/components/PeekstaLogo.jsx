export function PeekstaLogo({
  size = 28,
  showWordmark = false,
  wordmarkClassName = '',
  monochrome = false
}) {
  const bgFill = monochrome ? 'currentColor' : '#4A154B';
  const strokeColor = monochrome ? '#FFFFFF' : '#FFFFFF';

  const mark = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="peeksta-logo-mark"
    >
      <rect width="32" height="32" rx="8" fill={bgFill} />
      {/* Minimal geometric "P" aperture monogram */}
      <path
        d="M11 23V9.5H16.5C19.8137 9.5 22.5 12.1863 22.5 15.5C22.5 18.8137 19.8137 21.5 16.5 21.5H11"
        stroke={strokeColor}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16.5" cy="15.5" r="2.2" fill={strokeColor} />
    </svg>
  );

  if (!showWordmark) {
    return mark;
  }

  return (
    <span
      className="peeksta-logo-lockup"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        lineHeight: 1
      }}
    >
      {mark}
      <span
        className={wordmarkClassName}
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          letterSpacing: '-0.025em'
        }}
      >
        Peeksta
      </span>
    </span>
  );
}

export default PeekstaLogo;
