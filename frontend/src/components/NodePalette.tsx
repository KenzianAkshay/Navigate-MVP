"use client";
import { type ReactNode } from "react";

const PlayIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <path d="M2 1.5L11.5 6.5L2 11.5V1.5Z" fill="var(--color-accent)" />
  </svg>
);

const FileIcon = () => (
  <svg width="12" height="13" viewBox="0 0 12 13" fill="none">
    <path
      d="M1 2C1 1.45 1.45 1 2 1H7.5L11 4.5V11C11 11.55 10.55 12 10 12H2C1.45 12 1 11.55 1 11V2Z"
      fill="none"
      stroke="var(--color-file)"
      strokeWidth="1.4"
    />
    <path d="M7.5 1V4.5H11" stroke="var(--color-file)" strokeWidth="1.4" strokeLinejoin="round" />
    <line x1="3" y1="7" x2="9" y2="7" stroke="var(--color-file)" strokeWidth="1" strokeLinecap="round" />
    <line x1="3" y1="9" x2="7" y2="9" stroke="var(--color-file)" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

const GridIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <rect x="0.5" y="0.5" width="5" height="5" rx="1.5" fill="var(--color-crimson)" />
    <rect x="7.5" y="0.5" width="5" height="5" rx="1.5" fill="var(--color-crimson)" opacity="0.55" />
    <rect x="0.5" y="7.5" width="5" height="5" rx="1.5" fill="var(--color-crimson)" opacity="0.55" />
    <rect x="7.5" y="7.5" width="5" height="5" rx="1.5" fill="var(--color-crimson)" />
  </svg>
);

const NeuralIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <circle cx="2" cy="3.5" r="1.5" fill="var(--color-wait)" />
    <circle cx="2" cy="9.5" r="1.5" fill="var(--color-wait)" />
    <circle cx="11" cy="3.5" r="1.5" fill="var(--color-wait)" />
    <circle cx="11" cy="9.5" r="1.5" fill="var(--color-wait)" />
    <circle cx="6.5" cy="6.5" r="1.5" fill="var(--color-wait)" />
    <line x1="3.5" y1="3.5" x2="5" y2="6.5" stroke="var(--color-wait)" strokeWidth="0.8" opacity="0.7" />
    <line x1="3.5" y1="9.5" x2="5" y2="6.5" stroke="var(--color-wait)" strokeWidth="0.8" opacity="0.7" />
    <line x1="9.5" y1="3.5" x2="8" y2="6.5" stroke="var(--color-wait)" strokeWidth="0.8" opacity="0.7" />
    <line x1="9.5" y1="9.5" x2="8" y2="6.5" stroke="var(--color-wait)" strokeWidth="0.8" opacity="0.7" />
  </svg>
);

const DiscoveryIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <circle cx="2" cy="6.5" r="1.8" fill="var(--color-discovery)" />
    <circle cx="11" cy="2" r="1.8" fill="var(--color-discovery)" />
    <circle cx="11" cy="11" r="1.8" fill="var(--color-discovery)" />
    <line x1="3.8" y1="6" x2="9.2" y2="2.5" stroke="var(--color-discovery)" strokeWidth="0.9" opacity="0.7" />
    <line x1="3.8" y1="7" x2="9.2" y2="10.5" stroke="var(--color-discovery)" strokeWidth="0.9" opacity="0.7" />
    <line x1="11" y1="3.8" x2="11" y2="9.2" stroke="var(--color-discovery)" strokeWidth="0.9" opacity="0.7" />
  </svg>
);

const NODE_TYPES: {
  type: string;
  label: string;
  description: string;
  accentVar: string;
  icon: ReactNode;
}[] = [
  {
    type: "start",
    label: "Start",
    description: "Pipeline entry point",
    accentVar: "var(--color-accent)",
    icon: <PlayIcon />,
  },
  {
    type: "fileRead",
    label: "File Read",
    description: "Read local file content",
    accentVar: "var(--color-file)",
    icon: <FileIcon />,
  },
  {
    type: "llm",
    label: "LLM",
    description: "Call an AI language model",
    accentVar: "var(--color-wait)",
    icon: <NeuralIcon />,
  },
  {
    type: "interfaceDiscovery",
    label: "Interface Discovery",
    description: "Analyse & visualise interfaces",
    accentVar: "var(--color-discovery)",
    icon: <DiscoveryIcon />,
  },
  {
    type: "end",
    label: "End",
    description: "Pipeline exit point",
    accentVar: "var(--color-crimson)",
    icon: <GridIcon />,
  },
];

export default function NodePalette() {
  const onDragStart = (e: React.DragEvent, type: string) => {
    e.dataTransfer.setData("application/navigate-node", type);
    e.dataTransfer.effectAllowed = "move";
  };

  return (
    <aside
      style={{
        width: "196px",
        background: "var(--color-panel)",
        borderRight: "1px solid var(--color-border)",
        padding: "1rem 0.75rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
        flexShrink: 0,
        overflowY: "auto",
      }}
    >
      <p
        style={{
          color: "var(--color-text-low)",
          fontSize: "0.625rem",
          textTransform: "uppercase",
          letterSpacing: "0.12em",
          fontWeight: 600,
          paddingLeft: "0.25rem",
          marginBottom: "0.375rem",
        }}
      >
        Connectors
      </p>

      {NODE_TYPES.map(({ type, label, description, accentVar, icon }) => (
        <div
          key={type}
          draggable
          onDragStart={(e) => onDragStart(e, type)}
          role="listitem"
          aria-label={`${label} node`}
          style={{
            background: "var(--color-node)",
            border: `1.5px solid ${accentVar}`,
            borderRadius: "8px",
            padding: "0.625rem 0.75rem",
            cursor: "grab",
            color: "var(--color-text-high)",
            userSelect: "none",
            display: "flex",
            alignItems: "center",
            gap: "0.625rem",
          }}
        >
          <div
            style={{
              width: "28px",
              height: "28px",
              background: "var(--color-bg)",
              border: `1px solid ${accentVar}`,
              borderRadius: "6px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {icon}
          </div>
          <div>
            <div style={{ fontSize: "0.8125rem", fontWeight: 600 }}>{label}</div>
            <div
              style={{
                fontSize: "0.6rem",
                color: "var(--color-text-low)",
                marginTop: "2px",
                letterSpacing: "0.02em",
              }}
            >
              {description}
            </div>
          </div>
        </div>
      ))}

      <div
        style={{
          marginTop: "auto",
          paddingTop: "0.875rem",
          borderTop: "1px solid var(--color-border)",
        }}
      >
        <p
          style={{
            color: "var(--color-text-low)",
            fontSize: "0.6rem",
            textAlign: "center",
            letterSpacing: "0.03em",
            lineHeight: 1.6,
          }}
        >
          Drag nodes onto<br />the canvas to build
        </p>
      </div>
    </aside>
  );
}
