"use client";
import { useRef, useCallback } from "react";
import { Handle, Position, type NodeProps, useReactFlow } from "@xyflow/react";

const FileIcon = () => (
  <svg width="12" height="14" viewBox="0 0 12 14" fill="none">
    <path
      d="M1 2C1 1.45 1.45 1 2 1H7.5L11 4.5V12C11 12.55 10.55 13 10 13H2C1.45 13 1 12.55 1 12V2Z"
      fill="none"
      stroke="var(--color-file)"
      strokeWidth="1.4"
    />
    <path d="M7.5 1V4.5H11" stroke="var(--color-file)" strokeWidth="1.4" strokeLinejoin="round" />
    <line x1="3" y1="7.5" x2="9" y2="7.5" stroke="var(--color-file)" strokeWidth="1" strokeLinecap="round" />
    <line x1="3" y1="9.5" x2="7" y2="9.5" stroke="var(--color-file)" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export default function FileReadNode({ id, data, selected }: NodeProps) {
  const { setNodes, setEdges } = useReactFlow();
  const inputRef = useRef<HTMLInputElement>(null);
  const fileName = data.fileName as string | undefined;
  const isRunning = data._running as boolean | undefined;

  const onDelete = useCallback(() => {
    setNodes((nds) => nds.filter((n) => n.id !== id));
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
  }, [id, setNodes, setEdges]);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        setNodes((nds) =>
          nds.map((n) =>
            n.id === id
              ? { ...n, data: { ...n.data, fileName: file.name, content: reader.result as string } }
              : n
          )
        );
      };
      reader.readAsText(file);
    },
    [id, setNodes]
  );

  return (
    <div
      className={isRunning ? "node-running" : undefined}
      style={{
        background: "var(--color-node)",
        border: "2px solid var(--color-file)",
        boxShadow: selected
          ? "0 0 0 3px rgba(232,184,75,0.3), 0 0 28px rgba(232,184,75,0.55), 0 4px 20px rgba(0,0,0,0.5)"
          : "0 0 16px rgba(232,184,75,0.4), 0 4px 14px rgba(0,0,0,0.35)",
        borderRadius: "10px",
        minWidth: "180px",
        overflow: "hidden",
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{
          width: "12px",
          height: "12px",
          background: "var(--color-file)",
          border: "2px solid var(--color-panel)",
          left: "-7px",
        }}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.4rem",
          padding: "0.5rem 0.75rem",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <FileIcon />
        <span
          style={{
            color: "var(--color-file)",
            fontSize: "0.6875rem",
            fontWeight: 800,
            letterSpacing: "0.1em",
          }}
        >
          FILE READ
        </span>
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
            padding: 0,
            fontSize: "1rem",
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
          }}
        >
          ×
        </button>
      </div>
      <div style={{ padding: "0.5rem 0.75rem" }}>
        {fileName ? (
          <div
            style={{
              color: "var(--color-text-mid)",
              fontSize: "0.6875rem",
              wordBreak: "break-all",
            }}
          >
            {fileName}
          </div>
        ) : (
          <button
            onClick={() => inputRef.current?.click()}
            style={{
              background: "transparent",
              color: "var(--color-file)",
              border: "1px solid var(--color-file)",
              borderRadius: "5px",
              padding: "0.3rem 0.625rem",
              cursor: "pointer",
              fontSize: "0.6875rem",
              fontWeight: 700,
              letterSpacing: "0.04em",
              width: "100%",
            }}
          >
            + Choose file
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        onChange={handleFileChange}
        style={{ display: "none" }}
        aria-label="File input"
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{
          width: "12px",
          height: "12px",
          background: "var(--color-file)",
          border: "2px solid var(--color-panel)",
          right: "-7px",
        }}
      />
    </div>
  );
}
