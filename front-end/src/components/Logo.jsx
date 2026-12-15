export function LogoMark({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--accent)" />
      <g fill="var(--on-accent)">
        <rect x="7" y="13" width="3" height="6" rx="1.5" />
        <rect x="12.5" y="8" width="3" height="16" rx="1.5" />
        <rect x="18" y="11" width="3" height="10" rx="1.5" />
        <rect x="23.5" y="14.5" width="3" height="3" rx="1.5" />
      </g>
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span className="logo__name">Sintonia</span>
    </span>
  );
}
