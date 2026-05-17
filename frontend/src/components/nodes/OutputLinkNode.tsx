"use client";
import { useCallback } from "react";
import { Handle, Position, type NodeProps, useReactFlow } from "@xyflow/react";

const GraphIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <circle cx="2" cy="6.5" r="1.6" fill="var(--color-discovery)" />
    <circle cx="11" cy="2.5" r="1.6" fill="var(--color-discovery)" />
    <circle cx="11" cy="10.5" r="1.6" fill="var(--color-discovery)" />
    <line x1="3.6" y1="6" x2="9.4" y2="3" stroke="var(--color-discovery)" strokeWidth="0.9" opacity="0.7" />
    <line x1="3.6" y1="7" x2="9.4" y2="10" stroke="var(--color-discovery)" strokeWidth="0.9" opacity="0.7" />
    <line x1="11" y1="4.1" x2="11" y2="8.9" stroke="var(--color-discovery)" strokeWidth="0.9" opacity="0.7" />
  </svg>
);

const HealthIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <rect x="1" y="9" width="2" height="3" rx="0.5" fill="#22c55e" />
    <rect x="4" y="5.5" width="2" height="6.5" rx="0.5" fill="#22c55e" />
    <rect x="7" y="7.5" width="2" height="4.5" rx="0.5" fill="#22c55e" />
    <rect x="10" y="3" width="2" height="9" rx="0.5" fill="#22c55e" />
  </svg>
);

const VARIANT_COLOR: Record<string, string> = {
  graph: "var(--color-discovery)",
  health: "#22c55e",
};

const VARIANT_SHADOW: Record<string, { normal: string; selected: string }> = {
  graph: {
    normal: "0 0 16px rgba(14,165,233,0.35), 0 4px 14px rgba(0,0,0,0.35)",
    selected: "0 0 0 3px rgba(14,165,233,0.3), 0 0 28px rgba(14,165,233,0.55), 0 4px 20px rgba(0,0,0,0.5)",
  },
  health: {
    normal: "0 0 16px rgba(34,197,94,0.35), 0 4px 14px rgba(0,0,0,0.35)",
    selected: "0 0 0 3px rgba(34,197,94,0.3), 0 0 28px rgba(34,197,94,0.55), 0 4px 20px rgba(0,0,0,0.5)",
  },
};

export default function OutputLinkNode({ id, data, selected }: NodeProps) {
  const { setNodes, setEdges } = useReactFlow();
  const label = (data.label as string) || "Output";
  const url = (data.url as string) || "#";
  const variant = (data.variant as string) || "graph";
  const color = VARIANT_COLOR[variant] ?? "var(--color-accent)";
  const shadows = VARIANT_SHADOW[variant] ?? VARIANT_SHADOW.graph;

  const onDelete = useCallback(() => {
    setNodes((nds) => nds.filter((n) => n.id !== id));
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
  }, [id, setNodes, setEdges]);

  return (
    <div
      style={{
        background: "var(--color-node)",
        border: `2px solid ${color}`,
        boxShadow: selected ? shadows.selected : shadows.normal,
        borderRadius: "10px",
        width: "200px",
        overflow: "hidden",
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ width: "12px", height: "12px", background: color, border: "2px solid var(--color-panel)", left: "-7px" }}
      />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.5rem 0.75rem", borderBottom: "1px solid var(--color-border)" }}>
        {variant === "graph" ? <GraphIcon /> : <HealthIcon />}
        <span style={{ color, fontSize: "0.6rem", fontWeight: 800, letterSpacing: "0.1em" }}>
          {label.toUpperCase()}
        </span>
        <button
          className="nodrag"
          onClick={onDelete}
          title="Delete node"
          style={{ marginLeft: "auto", background: "none", border: "none", color: "var(--color-text-low)", cursor: "pointer", padding: 0, fontSize: "1rem", lineHeight: 1, display: "flex", alignItems: "center" }}
        >
          ×
        </button>
      </div>

      {/* Link */}
      <div style={{ padding: "0.625rem 0.75rem" }}>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="nodrag"
          style={{ color, fontSize: "0.8125rem", fontWeight: 700, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}
        >
          Open {label} →
        </a>
      </div>
    </div>
  );
}
