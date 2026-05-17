"use client";
import { useCallback, useRef } from "react";
import { Handle, Position, type NodeProps, useReactFlow } from "@xyflow/react";

const MODELS: Record<string, string[]> = {
  anthropic: ["claude-opus-4-7", "claude-sonnet-4-6", "claude-haiku-4-5-20251001"],
  openai: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"],
};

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

const fieldLabel: React.CSSProperties = {
  display: "block",
  color: "var(--color-text-low)",
  fontSize: "0.6rem",
  textTransform: "uppercase",
  letterSpacing: "0.1em",
  fontWeight: 700,
  marginBottom: "3px",
};

const fieldInput: React.CSSProperties = {
  width: "100%",
  background: "var(--color-bg)",
  border: "1px solid var(--color-border)",
  borderRadius: "4px",
  padding: "0.3rem 0.5rem",
  color: "var(--color-text-high)",
  fontSize: "0.75rem",
  outline: "none",
  boxSizing: "border-box",
};

type AgentKey = "visualiserAgent" | "healthAgent" | "diagramAgent" | "evaluationAgent";

const AGENTS: { key: AgentKey; label: string }[] = [
  { key: "visualiserAgent", label: "Interface Visualiser" },
  { key: "healthAgent", label: "Health Analysis" },
  { key: "diagramAgent", label: "Application Interface Diagram" },
  { key: "evaluationAgent", label: "Evaluation" },
];

function AgentSection({
  label,
  agentKey,
  cfg,
  expanded,
  onToggle,
  onUpdate,
}: {
  label: string;
  agentKey: AgentKey;
  cfg: Record<string, string | boolean>;
  expanded: boolean;
  onToggle: () => void;
  onUpdate: (key: AgentKey, patch: Record<string, unknown>) => void;
}) {
  const provider = (cfg.provider as string) || "anthropic";
  const model = (cfg.model as string) || "";
  const apiKey = (cfg.apiKey as string) || "";
  const apiKeyMasked = (cfg.apiKeyMasked as boolean) || false;
  const models = MODELS[provider] ?? [];

  return (
    <div style={{ borderTop: "1px solid var(--color-border)" }}>
      <button
        className="nodrag"
        onClick={onToggle}
        style={{
          width: "100%",
          background: "none",
          border: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0.4rem 0.75rem",
          cursor: "pointer",
          color: "var(--color-text-mid)",
          fontSize: "0.6875rem",
          fontWeight: 600,
        }}
      >
        <span>{label}</span>
        <span style={{ fontSize: "0.6rem", color: "var(--color-text-low)" }}>{expanded ? "▲" : "▼"}</span>
      </button>

      {expanded && (
        <div style={{ padding: "0 0.75rem 0.625rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          <div>
            <label style={fieldLabel}>Provider</label>
            <select
              className="nodrag"
              value={provider}
              onChange={(e) => onUpdate(agentKey, { provider: e.target.value, model: "" })}
              style={fieldInput}
            >
              <option value="anthropic">Anthropic</option>
              <option value="openai">OpenAI</option>
            </select>
          </div>
          <div>
            <label style={fieldLabel}>Model</label>
            <select
              className="nodrag"
              value={model}
              onChange={(e) => onUpdate(agentKey, { model: e.target.value })}
              style={fieldInput}
            >
              <option value="">Select model…</option>
              {models.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label style={fieldLabel}>API Key</label>
            {apiKeyMasked ? (
              <div style={{ display: "flex", gap: "0.375rem" }}>
                <div style={{ ...fieldInput, color: "var(--color-text-low)", letterSpacing: "0.2em", flex: 1, display: "flex", alignItems: "center" }}>
                  ••••••••••••••••
                </div>
                <button
                  className="nodrag"
                  onClick={() => onUpdate(agentKey, { apiKey: "", apiKeyMasked: false })}
                  style={{ background: "transparent", border: "1px solid var(--color-border)", color: "var(--color-text-mid)", borderRadius: "4px", padding: "0 0.5rem", cursor: "pointer", fontSize: "0.6875rem", whiteSpace: "nowrap" }}
                >
                  Change
                </button>
              </div>
            ) : (
              <input
                className="nodrag"
                type="password"
                placeholder="Paste API key…"
                value={apiKey}
                onChange={(e) => onUpdate(agentKey, { apiKey: e.target.value })}
                onBlur={() => { if (apiKey.trim()) onUpdate(agentKey, { apiKeyMasked: true }); }}
                style={fieldInput}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function InterfaceDiscoveryNode({ id, data, selected }: NodeProps) {
  const { setNodes, setEdges } = useReactFlow();
  const inputRef = useRef<HTMLInputElement>(null);

  const isRunning = data._running as boolean | undefined;
  const expanded = (data.expanded as boolean) || false;
  const excelFileName = data.excelFileName as string | undefined;
  const maxIterations = (data.maxIterations as number) || 2;

  const update = useCallback(
    (patch: Record<string, unknown>) => {
      setNodes((nds) => nds.map((n) => n.id === id ? { ...n, data: { ...n.data, ...patch } } : n));
    },
    [id, setNodes]
  );

  const updateAgent = useCallback(
    (agentKey: AgentKey, patch: Record<string, unknown>) => {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === id
            ? { ...n, data: { ...n.data, [agentKey]: { ...(n.data[agentKey] as object || {}), ...patch } } }
            : n
        )
      );
    },
    [id, setNodes]
  );

  const toggleAgent = useCallback(
    (agentKey: AgentKey) => {
      setNodes((nds) =>
        nds.map((n) => {
          if (n.id !== id) return n;
          const cfg = (n.data[agentKey] as Record<string, unknown>) || {};
          return { ...n, data: { ...n.data, [agentKey]: { ...cfg, expanded: !cfg.expanded } } };
        })
      );
    },
    [id, setNodes]
  );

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
        update({ excelFileName: file.name, excelContent: reader.result as string });
      };
      reader.readAsDataURL(file);
    },
    [update]
  );

  return (
    <div
      className={isRunning ? "node-running" : undefined}
      style={{
        background: "var(--color-node)",
        border: "2px solid var(--color-discovery)",
        boxShadow: selected
          ? "0 0 0 3px rgba(14,165,233,0.3), 0 0 28px rgba(14,165,233,0.55), 0 4px 20px rgba(0,0,0,0.5)"
          : "0 0 16px rgba(14,165,233,0.35), 0 4px 14px rgba(0,0,0,0.35)",
        borderRadius: "10px",
        width: "300px",
        overflow: "hidden",
      }}
    >
      <Handle type="target" position={Position.Left} style={{ width: "12px", height: "12px", background: "var(--color-discovery)", border: "2px solid var(--color-panel)", left: "-7px" }} />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.5rem 0.75rem", borderBottom: "1px solid var(--color-border)" }}>
        <DiscoveryIcon />
        <span style={{ color: "var(--color-discovery)", fontSize: "0.6875rem", fontWeight: 800, letterSpacing: "0.1em" }}>
          INTERFACE DISCOVERY
        </span>
        <button
          className="nodrag"
          onClick={() => update({ expanded: !expanded })}
          title={expanded ? "Collapse" : "Configure agents"}
          style={{ marginLeft: "auto", background: "none", border: "1px solid var(--color-border)", color: "var(--color-text-low)", cursor: "pointer", padding: "0.1rem 0.375rem", borderRadius: "3px", fontSize: "0.6rem" }}
        >
          {expanded ? "▲" : "▼"}
        </button>
        <button
          className="nodrag"
          onClick={onDelete}
          title="Delete node"
          style={{ background: "none", border: "none", color: "var(--color-text-low)", cursor: "pointer", padding: 0, fontSize: "1rem", lineHeight: 1, display: "flex", alignItems: "center" }}
        >
          ×
        </button>
      </div>

      {/* Always-visible body */}
      <div style={{ padding: "0.625rem 0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <div>
          <label style={fieldLabel}>Excel Data File</label>
          {excelFileName ? (
            <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
              <span style={{ flex: 1, color: "var(--color-text-mid)", fontSize: "0.6875rem", wordBreak: "break-all" }}>{excelFileName}</span>
              <button
                className="nodrag"
                onClick={() => inputRef.current?.click()}
                style={{ background: "transparent", border: "1px solid var(--color-border)", color: "var(--color-text-mid)", borderRadius: "4px", padding: "0.2rem 0.4rem", cursor: "pointer", fontSize: "0.6rem", whiteSpace: "nowrap" }}
              >
                Change
              </button>
            </div>
          ) : (
            <button
              className="nodrag"
              onClick={() => inputRef.current?.click()}
              style={{ background: "transparent", color: "var(--color-discovery)", border: "1px solid var(--color-discovery)", borderRadius: "5px", padding: "0.3rem 0.625rem", cursor: "pointer", fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.04em", width: "100%" }}
            >
              + Choose Excel file
            </button>
          )}
          <input ref={inputRef} type="file" accept=".xlsx,.xls" onChange={handleFileChange} style={{ display: "none" }} aria-label="Excel file input" />
        </div>

        <div>
          <label style={fieldLabel}>Max Iterations</label>
          <input
            className="nodrag"
            type="number"
            min={1}
            max={5}
            value={maxIterations}
            onChange={(e) => update({ maxIterations: Math.max(1, Math.min(5, Number(e.target.value))) })}
            style={{ ...fieldInput, width: "80px" }}
          />
        </div>
      </div>

      {/* Expandable agent configs */}
      {expanded && AGENTS.map(({ key, label }) => {
        const cfg = (data[key] as Record<string, string | boolean>) || {};
        return (
          <AgentSection
            key={key}
            label={label}
            agentKey={key}
            cfg={cfg}
            expanded={(cfg.expanded as boolean) || false}
            onToggle={() => toggleAgent(key)}
            onUpdate={updateAgent}
          />
        );
      })}

      <Handle type="source" position={Position.Right} style={{ width: "12px", height: "12px", background: "var(--color-discovery)", border: "2px solid var(--color-panel)", right: "-7px" }} />
    </div>
  );
}
