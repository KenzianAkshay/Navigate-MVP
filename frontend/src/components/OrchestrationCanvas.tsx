"use client";
import { useCallback, useMemo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ReactFlow,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  addEdge,
  useReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  type Node,
  type Edge,
  type Connection,
} from "@xyflow/react";
import StartNode from "./nodes/StartNode";
import EndNode from "./nodes/EndNode";
import FileReadNode from "./nodes/FileReadNode";
import LLMNode from "./nodes/LLMNode";
import InterfaceDiscoveryNode from "./nodes/InterfaceDiscoveryNode";
import OutputLinkNode from "./nodes/OutputLinkNode";
import {
  getPipeline,
  savePipeline,
  type RunResultItem,
  type PipelinePayload,
} from "@/lib/api";

const nodeTypes = { start: StartNode, end: EndNode, fileRead: FileReadNode, llm: LLMNode, interfaceDiscovery: InterfaceDiscoveryNode, outputLink: OutputLinkNode };

const defaultEdgeOptions = {
  style: { stroke: "var(--color-accent)", strokeWidth: 2 },
  markerEnd: {
    type: MarkerType.ArrowClosed,
    color: "var(--color-accent)",
    width: 18,
    height: 18,
  },
};

const connectionLineStyle: React.CSSProperties = {
  stroke: "var(--color-accent)",
  strokeWidth: 2,
  strokeDasharray: "6 4",
};

let _id = 0;
const nextId = () => `node_${++_id}`;

function serialize(nodes: Node[], edges: Edge[]): PipelinePayload {
  return {
    nodes: nodes.map((n) => {
      const data = { ...(n.data as Record<string, unknown>) };
      delete data._running;
      return {
        id: n.id,
        type: n.type ?? "",
        position: { x: n.position.x, y: n.position.y },
        data,
      };
    }),
    edges: edges.map((e) => ({ id: e.id, source: e.source, target: e.target })),
  };
}

function DiagramsPanel({ diagrams }: { diagrams: Record<string, string> }) {
  const apps = Object.keys(diagrams);
  const [active, setActive] = useState(apps[0] ?? "");
  if (apps.length === 0) return null;
  const markdown = "```mermaid\n" + (diagrams[active] ?? "") + "\n```";
  return (
    <div>
      <p style={{ color: "var(--color-text-low)", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, marginBottom: "6px" }}>
        Application Diagrams
      </p>
      <div style={{ display: "flex", gap: "0.25rem", overflowX: "auto", paddingBottom: "4px" }}>
        {apps.map((app) => (
          <button
            key={app}
            onClick={() => setActive(app)}
            style={{
              background: active === app ? "var(--color-discovery)" : "transparent",
              color: active === app ? "#fff" : "var(--color-text-mid)",
              border: `1px solid ${active === app ? "var(--color-discovery)" : "var(--color-border)"}`,
              borderRadius: "4px",
              padding: "0.2rem 0.5rem",
              cursor: "pointer",
              fontSize: "0.6875rem",
              whiteSpace: "nowrap",
              fontWeight: active === app ? 700 : 400,
            }}
          >
            {app}
          </button>
        ))}
      </div>
      <pre style={{ background: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: "4px", padding: "0.5rem", color: "var(--color-text-mid)", fontSize: "0.75rem", fontFamily: "monospace", overflowX: "auto", margin: "0.5rem 0 0", lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
        {markdown}
      </pre>
    </div>
  );
}

function ResultsPanel({
  results,
  error,
  onClose,
}: {
  results: RunResultItem[];
  error: string | null;
  onClose: () => void;
}) {
  return (
    <div
      style={{
        height: "260px",
        background: "var(--color-panel)",
        borderTop: "1px solid var(--color-border)",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0.625rem 1rem",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              background: error ? "var(--color-crimson)" : "var(--color-accent)",
              boxShadow: error
                ? "0 0 6px var(--color-crimson)"
                : "0 0 6px var(--color-accent)",
            }}
          />
          <span
            style={{
              fontWeight: 700,
              fontSize: "0.8125rem",
              color: "var(--color-text-high)",
              letterSpacing: "0.05em",
            }}
          >
            RUN RESULTS
          </span>
        </div>
        <button
          onClick={onClose}
          aria-label="Close results"
          style={{
            background: "none",
            border: "1px solid var(--color-border)",
            color: "var(--color-text-mid)",
            padding: "0.25rem 0.625rem",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "0.75rem",
            letterSpacing: "0.04em",
          }}
        >
          Close
        </button>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "0.75rem 1rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.5rem",
        }}
      >
        {error && (
          <p style={{ color: "var(--color-crimson)", fontSize: "0.875rem" }}>{error}</p>
        )}
        {results.map((r, i) => {
          if (r.type === "start") {
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: "var(--color-text-low)", flexShrink: 0 }} />
                <p style={{ color: "var(--color-text-mid)", fontSize: "0.8125rem" }}>Pipeline started</p>
              </div>
            );
          }
          if (r.type === "end") {
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: "var(--color-accent)", boxShadow: "0 0 6px var(--color-accent)", flexShrink: 0 }} />
                <p style={{ color: "var(--color-accent)", fontSize: "0.8125rem", fontWeight: 600 }}>Pipeline completed</p>
              </div>
            );
          }
          if (r.type === "fileRead") {
            return (
              <div key={i} style={{ background: "var(--color-bg)", border: "1px solid var(--color-border)", borderLeft: "3px solid var(--color-file)", borderRadius: "6px", padding: "0.625rem 0.875rem" }}>
                <p style={{ fontWeight: 700, fontSize: "0.8125rem", marginBottom: "0.375rem", color: "var(--color-file)" }}>{r.fileName}</p>
                <pre style={{ color: "var(--color-text-mid)", fontSize: "0.75rem", whiteSpace: "pre-wrap", wordBreak: "break-all", margin: 0, fontFamily: "monospace" }}>
                  {r.preview || "(empty file)"}
                </pre>
              </div>
            );
          }
          if (r.type === "interfaceDiscovery") {
            return (
              <div key={i} style={{ background: "var(--color-bg)", border: "1px solid var(--color-border)", borderLeft: "3px solid var(--color-discovery)", borderRadius: "6px", padding: "0.625rem 0.875rem", display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                <p style={{ fontWeight: 700, fontSize: "0.8125rem", color: "var(--color-discovery)" }}>Interface Discovery Complete</p>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  <Link
                    href={r.visualisationUrl}
                    target="_blank"
                    style={{ background: "var(--color-discovery)", color: "#fff", borderRadius: "5px", padding: "0.3rem 0.75rem", fontSize: "0.8125rem", fontWeight: 700, textDecoration: "none" }}
                  >
                    View Interface Graph →
                  </Link>
                  <Link
                    href={r.healthUrl}
                    target="_blank"
                    style={{ background: "transparent", color: "var(--color-discovery)", border: "1px solid var(--color-discovery)", borderRadius: "5px", padding: "0.3rem 0.75rem", fontSize: "0.8125rem", fontWeight: 700, textDecoration: "none" }}
                  >
                    View Health Analysis →
                  </Link>
                </div>
                <DiagramsPanel diagrams={r.diagrams} />
              </div>
            );
          }

          if (r.type === "llm") {
            let display = r.response;
            if (r.outputMode === "json") {
              try { display = JSON.stringify(JSON.parse(r.response), null, 2); } catch { /* show raw */ }
            }
            return (
              <div key={i} style={{ background: "var(--color-bg)", border: "1px solid var(--color-border)", borderLeft: "3px solid var(--color-wait)", borderRadius: "6px", padding: "0.625rem 0.875rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.375rem" }}>
                  <p style={{ fontWeight: 700, fontSize: "0.8125rem", color: "var(--color-wait)" }}>{r.provider} / {r.model}</p>
                  <span style={{ fontSize: "0.6875rem", color: "var(--color-text-low)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{r.outputMode}</span>
                </div>
                <pre style={{ color: "var(--color-text-mid)", fontSize: "0.75rem", whiteSpace: "pre-wrap", wordBreak: "break-all", margin: 0, fontFamily: "monospace", lineHeight: 1.5 }}>
                  {display}
                </pre>
              </div>
            );
          }
          return null;
        })}
      </div>
    </div>
  );
}

function Canvas() {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [runResults, setRunResults] = useState<RunResultItem[] | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipNextSave = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const { screenToFlowPosition } = useReactFlow();

  useEffect(() => {
    getPipeline()
      .then(({ nodes: n, edges: e }) => {
        skipNextSave.current = true;
        setNodes(n ?? []);
        setEdges(e ?? []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [setNodes, setEdges]);

  // Skip auto-save during run to avoid persisting _running flags
  useEffect(() => {
    if (loading || running) return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      savePipeline(serialize(nodes, edges)).catch(console.error);
    }, 1000);
  }, [nodes, edges, loading, running]);

  const isValid = useMemo(
    () => nodes.some((n) => n.type === "start") && nodes.some((n) => n.type === "end"),
    [nodes]
  );

  const onConnect = useCallback(
    (connection: Connection) => setEdges((eds) => addEdge(connection, eds)),
    [setEdges]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData("application/navigate-node");
      if (!type) return;
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      setNodes((prev) => [...prev, { id: nextId(), type, position, data: {} }]);
    },
    [screenToFlowPosition, setNodes]
  );

  const setNodeRunning = useCallback(
    (nodeId: string | null) => {
      setNodes((nds) =>
        nds.map((n) => ({ ...n, data: { ...n.data, _running: n.id === nodeId } }))
      );
    },
    [setNodes]
  );

  const clearRunning = useCallback(() => {
    setNodes((nds) =>
      nds.map((n) => ({ ...n, data: { ...n.data, _running: false } }))
    );
  }, [setNodes]);

  const onStop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const onRun = useCallback(async () => {
    const controller = new AbortController();
    abortRef.current = controller;

    setRunning(true);
    setRunError(null);
    setRunResults(null);

    const accumulated: RunResultItem[] = [];

    try {
      const res = await fetch("/api/pipeline/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(serialize(nodes, edges)),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { detail?: string }).detail ?? `Run failed: ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(trimmed.slice(6)) as Record<string, unknown>;

            if (data.type === "error") {
              setRunError((data.message as string) ?? "Run failed");
              setRunResults([]);
              return;
            }

            if (typeof data.node === "string") {
              setNodeRunning(data.node);
            }

            if (data.type === "interfaceDiscovery") {
              const srcId = data.node as string;
              const runId = data.runId as string;
              const visUrl = data.visualisationUrl as string;
              const healthUrl = data.healthUrl as string;
              const graphNodeId = `result_graph_${runId.slice(0, 8)}`;
              const healthNodeId = `result_health_${runId.slice(0, 8)}`;
              setNodes((nds) => {
                const src = nds.find((n) => n.id === srcId);
                const sx = src?.position.x ?? 0;
                const sy = src?.position.y ?? 0;
                return [
                  ...nds.filter((n) => n.id !== graphNodeId && n.id !== healthNodeId),
                  { id: graphNodeId, type: "outputLink", position: { x: sx + 420, y: sy - 70 }, data: { label: "Interface Graph", url: visUrl, variant: "graph" } },
                  { id: healthNodeId, type: "outputLink", position: { x: sx + 420, y: sy + 90 }, data: { label: "Health Analysis", url: healthUrl, variant: "health" } },
                ];
              });
              setEdges((eds) => [
                ...eds.filter((e) => e.id !== `e_disc_graph_${runId.slice(0, 8)}` && e.id !== `e_disc_health_${runId.slice(0, 8)}`),
                { id: `e_disc_graph_${runId.slice(0, 8)}`, source: srcId, target: graphNodeId },
                { id: `e_disc_health_${runId.slice(0, 8)}`, source: srcId, target: healthNodeId },
              ]);
            }

            accumulated.push(data as unknown as RunResultItem);
            setRunResults([...accumulated]);
          } catch {
            // skip malformed lines
          }
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        // User stopped — keep whatever results arrived so far
        if (accumulated.length > 0) setRunResults([...accumulated]);
      } else {
        setRunError(err instanceof Error ? err.message : "Run failed");
        setRunResults([]);
      }
    } finally {
      abortRef.current = null;
      setRunning(false);
      clearRunning();
    }
  }, [nodes, edges, setNodes, setEdges, setNodeRunning, clearRunning]);

  if (loading) {
    return (
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ color: "var(--color-text-mid)", fontSize: "0.875rem" }}>Loading...</span>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ flex: 1, position: "relative" }}>
        <div style={{ position: "absolute", top: "1rem", right: "1rem", zIndex: 10, display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {running && (
            <button
              onClick={onStop}
              aria-label="Stop pipeline"
              style={{
                background: "var(--color-crimson)",
                color: "#fff",
                border: "none",
                borderRadius: "7px",
                padding: "0.5rem 1.25rem",
                fontWeight: 800,
                cursor: "pointer",
                fontSize: "0.8125rem",
                letterSpacing: "0.06em",
                boxShadow: "0 0 16px rgba(192,64,64,0.55), 0 2px 8px rgba(0,0,0,0.3)",
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
              }}
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <rect x="1" y="1" width="8" height="8" rx="1.5" fill="#fff" />
              </svg>
              Stop
            </button>
          )}
          <button
            onClick={onRun}
            disabled={!isValid || running}
            aria-label="Run pipeline"
            style={{
              background: isValid && !running ? "var(--color-accent)" : "var(--color-node)",
              color: isValid && !running ? "#000" : "var(--color-text-low)",
              border: isValid && !running ? "none" : "1px solid var(--color-border)",
              borderRadius: "7px",
              padding: "0.5rem 1.25rem",
              fontWeight: 800,
              cursor: isValid && !running ? "pointer" : "not-allowed",
              fontSize: "0.8125rem",
              letterSpacing: "0.06em",
              boxShadow: isValid && !running ? "0 0 16px rgba(30,158,184,0.55), 0 2px 8px rgba(0,0,0,0.3)" : "none",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
            }}
          >
            {!running && (
              <svg width="10" height="11" viewBox="0 0 10 11" fill="none">
                <path d="M1 1L9 5.5L1 10V1Z" fill={isValid ? "#000" : "var(--color-text-low)"} />
              </svg>
            )}
            {running ? "Running…" : "Run Pipeline"}
          </button>
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDragOver={onDragOver}
          onDrop={onDrop}
          nodeTypes={nodeTypes}
          defaultEdgeOptions={defaultEdgeOptions}
          connectionLineStyle={connectionLineStyle}
          fitView
          style={{ background: "var(--color-bg)" }}
        >
          <Background variant={BackgroundVariant.Dots} color="var(--color-border)" gap={22} size={1.5} />
          <Controls style={{ background: "var(--color-panel)", border: "1px solid var(--color-border)", borderRadius: "8px" }} />
        </ReactFlow>
      </div>

      {runResults !== null && (
        <ResultsPanel
          results={runResults}
          error={runError}
          onClose={() => { setRunResults(null); setRunError(null); }}
        />
      )}
    </div>
  );
}

export default function OrchestrationCanvas() {
  return (
    <ReactFlowProvider>
      <Canvas />
    </ReactFlowProvider>
  );
}
