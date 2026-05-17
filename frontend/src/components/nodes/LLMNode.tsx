"use client";
import { useCallback } from "react";
import { Handle, Position, type NodeProps, useReactFlow } from "@xyflow/react";

const MODELS: Record<string, string[]> = {
  anthropic: ["claude-opus-4-7", "claude-sonnet-4-6", "claude-haiku-4-5-20251001"],
  openai: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"],
};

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

const fieldTextarea: React.CSSProperties = {
  ...fieldInput,
  resize: "vertical",
  minHeight: "54px",
  fontFamily: "monospace",
  lineHeight: 1.45,
};

export default function LLMNode({ id, data, selected }: NodeProps) {
  const { setNodes, setEdges } = useReactFlow();

  const onDelete = useCallback(() => {
    setNodes((nds) => nds.filter((n) => n.id !== id));
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
  }, [id, setNodes, setEdges]);

  const isRunning = data._running as boolean | undefined;
  const provider = (data.provider as string) || "anthropic";
  const model = (data.model as string) || "";
  const apiKey = (data.apiKey as string) || "";
  const apiKeyMasked = (data.apiKeyMasked as boolean) || false;
  const systemPrompt = (data.systemPrompt as string) || "";
  const userPrompt = (data.userPrompt as string) || "";
  const outputMode = (data.outputMode as string) || "text";

  const update = useCallback(
    (patch: Record<string, unknown>) => {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === id ? { ...n, data: { ...n.data, ...patch } } : n
        )
      );
    },
    [id, setNodes]
  );

  const models = MODELS[provider] ?? [];

  return (
    <div
      className={isRunning ? "node-running" : undefined}
      style={{
        background: "var(--color-node)",
        border: "2px solid var(--color-wait)",
        boxShadow: selected
          ? "0 0 0 3px rgba(77,64,119,0.35), 0 0 28px rgba(77,64,119,0.65), 0 4px 20px rgba(0,0,0,0.5)"
          : "0 0 16px rgba(77,64,119,0.4), 0 4px 14px rgba(0,0,0,0.35)",
        borderRadius: "10px",
        width: "280px",
        overflow: "hidden",
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{
          width: "12px",
          height: "12px",
          background: "var(--color-wait)",
          border: "2px solid var(--color-panel)",
          left: "-7px",
        }}
      />

      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.4rem",
          padding: "0.5rem 0.75rem",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <NeuralIcon />
        <span
          style={{
            color: "var(--color-wait)",
            fontSize: "0.6875rem",
            fontWeight: 800,
            letterSpacing: "0.1em",
          }}
        >
          LLM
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

      {/* Config fields */}
      <div
        style={{
          padding: "0.625rem 0.75rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.5rem",
        }}
      >
        {/* Provider */}
        <div>
          <label style={fieldLabel}>Provider</label>
          <select
            className="nodrag"
            value={provider}
            onChange={(e) => update({ provider: e.target.value, model: "" })}
            style={fieldInput}
          >
            <option value="anthropic">Anthropic</option>
            <option value="openai">OpenAI</option>
          </select>
        </div>

        {/* Model */}
        <div>
          <label style={fieldLabel}>Model</label>
          <select
            className="nodrag"
            value={model}
            onChange={(e) => update({ model: e.target.value })}
            style={fieldInput}
          >
            <option value="">Select model…</option>
            {models.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* API Key */}
        <div>
          <label style={fieldLabel}>API Key</label>
          {apiKeyMasked ? (
            <div style={{ display: "flex", gap: "0.375rem" }}>
              <div
                style={{
                  ...fieldInput,
                  color: "var(--color-text-low)",
                  letterSpacing: "0.2em",
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                ••••••••••••••••
              </div>
              <button
                className="nodrag"
                onClick={() => update({ apiKey: "", apiKeyMasked: false })}
                style={{
                  background: "transparent",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-text-mid)",
                  borderRadius: "4px",
                  padding: "0 0.5rem",
                  cursor: "pointer",
                  fontSize: "0.6875rem",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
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
              onChange={(e) => update({ apiKey: e.target.value })}
              onBlur={() => {
                if (apiKey.trim()) update({ apiKeyMasked: true });
              }}
              style={fieldInput}
            />
          )}
        </div>

        {/* System Prompt */}
        <div>
          <label style={fieldLabel}>System Prompt</label>
          <textarea
            className="nodrag"
            placeholder="Optional system instructions…"
            value={systemPrompt}
            onChange={(e) => update({ systemPrompt: e.target.value })}
            style={fieldTextarea}
          />
        </div>

        {/* User Prompt */}
        <div>
          <label style={fieldLabel}>User Prompt</label>
          <textarea
            className="nodrag"
            placeholder={"Use {{input}} to inject previous node output…"}
            value={userPrompt}
            onChange={(e) => update({ userPrompt: e.target.value })}
            style={fieldTextarea}
          />
        </div>

        {/* Output Mode */}
        <div>
          <label style={fieldLabel}>Output Mode</label>
          <select
            className="nodrag"
            value={outputMode}
            onChange={(e) => update({ outputMode: e.target.value })}
            style={fieldInput}
          >
            <option value="text">Text</option>
            <option value="json">JSON</option>
            <option value="markdown">Markdown</option>
          </select>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        style={{
          width: "12px",
          height: "12px",
          background: "var(--color-wait)",
          border: "2px solid var(--color-panel)",
          right: "-7px",
        }}
      />
    </div>
  );
}
