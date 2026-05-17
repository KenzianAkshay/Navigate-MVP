export default function NavikenzLogo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Outer hex — teal */}
        <polygon
          points="18,2 32,10 32,26 18,34 4,26 4,10"
          fill="var(--color-accent)"
          opacity="0.15"
        />
        <polygon
          points="18,2 32,10 32,26 18,34 4,26 4,10"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="1.5"
        />
        {/* Inner hex — crimson accent */}
        <polygon
          points="18,9 26,13.5 26,22.5 18,27 10,22.5 10,13.5"
          fill="var(--color-crimson)"
          opacity="0.25"
        />
        <polygon
          points="18,9 26,13.5 26,22.5 18,27 10,22.5 10,13.5"
          fill="none"
          stroke="var(--color-crimson)"
          strokeWidth="1"
        />
        {/* Centre dot — teal */}
        <circle cx="18" cy="18" r="2.5" fill="var(--color-accent)" />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
        <span
          style={{
            color: "var(--color-text-high)",
            fontSize: "0.9375rem",
            fontWeight: 800,
            letterSpacing: "0.12em",
          }}
        >
          NAVIKENZ
        </span>
        <span
          style={{
            color: "var(--color-accent)",
            fontSize: "0.625rem",
            fontWeight: 500,
            letterSpacing: "0.08em",
            marginTop: "1px",
          }}
        >
          Navigate Platform
        </span>
      </div>
    </div>
  );
}
