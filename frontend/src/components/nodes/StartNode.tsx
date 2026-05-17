"use client";
import { useCallback } from "react";
import { Handle, Position, type NodeProps, useReactFlow } from "@xyflow/react";

const PlayIcon = () => (
  <svg width="12" height="13" viewBox="0 0 12 13" fill="none">
    <path d="M1.5 1.5L10.5 6.5L1.5 11.5V1.5Z" fill="var(--color-accent)" />
  </svg>
);

export default function StartNode({ id, data, selected }: NodeProps) {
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
        border: "2px solid var(--color-accent)",
        boxShadow: selected
          ? "0 0 0 3px rgba(30,158,184,0.3), 0 0 28px rgba(30,158,184,0.65), 0 4px 20px rgba(0,0,0,0.5)"
          : "0 0 18px rgba(30,158,184,0.5), 0 4px 14px rgba(0,0,0,0.35)",
        borderRadius: "10px",
        padding: "0.625rem 1rem 0.625rem 1rem",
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
      <PlayIcon />
      START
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
      <Handle
        type="source"
        position={Position.Right}
        style={{
          width: "12px",
          height: "12px",
          background: "var(--color-accent)",
          border: "2px solid var(--color-panel)",
          right: "-7px",
        }}
      />
    </div>
  );
}
