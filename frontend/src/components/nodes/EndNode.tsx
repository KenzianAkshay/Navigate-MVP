"use client";
import { useCallback } from "react";
import { Handle, Position, type NodeProps, useReactFlow } from "@xyflow/react";

const GridIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <rect x="1" y="1" width="5" height="5" rx="1.5" fill="var(--color-crimson)" />
    <rect x="8" y="1" width="5" height="5" rx="1.5" fill="var(--color-crimson)" opacity="0.55" />
    <rect x="1" y="8" width="5" height="5" rx="1.5" fill="var(--color-crimson)" opacity="0.55" />
    <rect x="8" y="8" width="5" height="5" rx="1.5" fill="var(--color-crimson)" />
  </svg>
);

export default function EndNode({ id, data, selected }: NodeProps) {
  const { setNodes, setEdges } = useReactFlow();
  const isRunning = data._running as boolean | undefined;

  const onDelete = useCallback(() => {
    setNodes((nds) => nds.filter((n) => n.id !== id));
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
  }, [id, setNodes, setEdges]);

  return (
    <div
      className={isRunning ? "node-running" : undefined}
      style={{
        background: "var(--color-node)",
        border: "2px solid var(--color-crimson)",
        boxShadow: selected
          ? "0 0 0 3px rgba(192,64,64,0.3), 0 0 28px rgba(192,64,64,0.65), 0 4px 20px rgba(0,0,0,0.5)"
          : "0 0 18px rgba(192,64,64,0.45), 0 4px 14px rgba(0,0,0,0.35)",
        borderRadius: "10px",
        padding: "0.625rem 1rem",
        color: "var(--color-text-high)",
        fontSize: "0.75rem",
        fontWeight: 800,
        minWidth: "120px",
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        letterSpacing: "0.1em",
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{
          width: "12px",
          height: "12px",
          background: "var(--color-crimson)",
          border: "2px solid var(--color-panel)",
          left: "-7px",
        }}
      />
      END
      <GridIcon />
      <button
        className="nodrag"
        onClick={onDelete}
        title="Delete node"
        style={{
          marginLeft: "auto",
          background: "none",
          border: "none",
          color: "var(--color-text-low)",
          cursor: "pointer",
          padding: "0 0 0 0.25rem",
          fontSize: "1rem",
          lineHeight: 1,
          display: "flex",
          alignItems: "center",
        }}
      >
        ×
      </button>
    </div>
  );
}
