"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import type { GraphNode, GraphLink, GraphData } from "@/components/GraphViewer";

const GraphViewer = dynamic(() => import("@/components/GraphViewer"), { ssr: false });

type Selection =
  | { kind: "node"; item: GraphNode }
  | { kind: "link"; item: GraphLink }
  | null;

function nodeId(n: string | GraphNode): string {
  return typeof n === "string" ? n : n.id;
}

function nodeName(n: string | GraphNode, nodes: GraphNode[]): string {
  const id = nodeId(n);
  return nodes.find((nd) => nd.id === id)?.name ?? id;
}

function DetailField({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div style={{ marginBottom: "0.625rem" }}>
      <p style={{ color: "var(--color-text-low)", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "3px" }}>{label}</p>
      <p style={{ color: "var(--color-text-mid)", fontSize: "0.8125rem", lineHeight: 1.5 }}>{value}</p>
    </div>
  );
}

export default function VisualisationPage() {
  const { runId } = useParams<{ runId: string }>();
  const router = useRouter();
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selection, setSelection] = useState<Selection>(null);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 800, h: 600 });

  useEffect(() => {
    fetch(`/api/analysis/${runId}/graph`)
      .then((r) => { if (!r.ok) throw new Error(`Failed to load: ${r.status}`); return r.json(); })
      .then(setGraphData)
      .catch((e) => setError(e.message));
  }, [runId]);

  useEffect(() => {
    const measure = () => {
      if (containerRef.current)
        setDims({ w: containerRef.current.clientWidth, h: containerRef.current.clientHeight });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const handleExport = useCallback(() => {
    const canvas = containerRef.current?.querySelector("canvas") as HTMLCanvasElement | null;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `interface-graph-${runId}.png`;
    a.click();
  }, [runId]);

  const panelWidth = selection ? 300 : 0;

  return (
    <div style={{ position: "fixed", inset: 0, background: "#0D1B25", display: "flex", flexDirection: "column", fontFamily: "Lato, sans-serif" }}>
      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "0.75rem 1.25rem", borderBottom: "1px solid var(--color-border)", background: "var(--color-panel)", flexShrink: 0, zIndex: 10 }}>
        <button onClick={() => router.back()} style={{ background: "none", border: "1px solid var(--color-border)", color: "var(--color-text-mid)", padding: "0.3rem 0.75rem", borderRadius: "5px", cursor: "pointer", fontSize: "0.8125rem" }}>
          ← Back
        </button>
        <span style={{ color: "var(--color-discovery)", fontWeight: 800, fontSize: "0.875rem", letterSpacing: "0.08em" }}>INTERFACE GRAPH — 3D</span>
        <input
          type="search"
          placeholder="Search applications…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ marginLeft: "auto", background: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: "5px", padding: "0.3rem 0.625rem", color: "var(--color-text-high)", fontSize: "0.8125rem", outline: "none", width: "220px" }}
        />
        <button onClick={handleExport} style={{ background: "var(--color-discovery)", color: "#fff", border: "none", borderRadius: "5px", padding: "0.3rem 0.875rem", cursor: "pointer", fontWeight: 700, fontSize: "0.8125rem" }}>
          Export PNG
        </button>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        <div ref={containerRef} style={{ flex: 1, position: "relative" }} onClick={(e) => { if (e.target === e.currentTarget) setSelection(null); }}>
          {error && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><p style={{ color: "var(--color-crimson)" }}>{error}</p></div>}
          {!graphData && !error && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><p style={{ color: "var(--color-text-mid)" }}>Loading graph…</p></div>}
          {graphData && (
            <GraphViewer
              graphData={graphData}
              search={search}
              onNodeClick={(node) => setSelection({ kind: "node", item: node })}
              onLinkClick={(link) => setSelection({ kind: "link", item: link })}
              width={dims.w - panelWidth}
              height={dims.h}
            />
          )}
        </div>

        {/* Detail panel */}
        {selection && (
          <div style={{ width: `${panelWidth}px`, background: "var(--color-panel)", borderLeft: "1px solid var(--color-border)", display: "flex", flexDirection: "column", flexShrink: 0, overflowY: "auto" }}>
            {/* Panel header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 1rem", borderBottom: "1px solid var(--color-border)", flexShrink: 0 }}>
              <span style={{ color: selection.kind === "node" ? "var(--color-discovery)" : "#cbd5e1", fontWeight: 800, fontSize: "0.8125rem" }}>
                {selection.kind === "node" ? selection.item.name : (selection.item as GraphLink).name}
              </span>
              <button onClick={() => setSelection(null)} style={{ background: "none", border: "none", color: "var(--color-text-low)", cursor: "pointer", fontSize: "1.1rem", lineHeight: 1 }}>×</button>
            </div>

            <div style={{ padding: "0.875rem 1rem", flex: 1 }}>
              {selection.kind === "node" && (() => {
                const node = selection.item;
                const allLinks = graphData?.links ?? [];
                const outbound = allLinks.filter((l) => nodeId(l.source) === node.id);
                const inbound = allLinks.filter((l) => nodeId(l.target) === node.id);
                const nodes = graphData?.nodes ?? [];
                return (
                  <>
                    {/* App metadata */}
                    {Object.entries(node.metadata ?? {}).map(([k, v]) => (
                      <DetailField key={k} label={k} value={v} />
                    ))}

                    {/* Outbound */}
                    <div style={{ marginTop: "1rem" }}>
                      <p style={{ color: "var(--color-text-low)", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, marginBottom: "0.5rem" }}>
                        Outbound ({outbound.length})
                      </p>
                      {outbound.length === 0 && <p style={{ color: "var(--color-text-low)", fontSize: "0.75rem" }}>None</p>}
                      {outbound.map((l) => (
                        <div key={l.id} onClick={() => setSelection({ kind: "link", item: l })} style={{ background: "var(--color-bg)", border: "1px solid var(--color-border)", borderLeft: "3px solid var(--color-discovery)", borderRadius: "5px", padding: "0.5rem 0.625rem", marginBottom: "0.375rem", cursor: "pointer" }}>
                          <p style={{ color: "var(--color-text-high)", fontSize: "0.8125rem", fontWeight: 600, marginBottom: "2px" }}>{l.name}</p>
                          <p style={{ color: "var(--color-text-low)", fontSize: "0.7rem" }}>→ {nodeName(l.target, nodes)} · {l.protocol}</p>
                        </div>
                      ))}
                    </div>

                    {/* Inbound */}
                    <div style={{ marginTop: "1rem" }}>
                      <p style={{ color: "var(--color-text-low)", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, marginBottom: "0.5rem" }}>
                        Inbound ({inbound.length})
                      </p>
                      {inbound.length === 0 && <p style={{ color: "var(--color-text-low)", fontSize: "0.75rem" }}>None</p>}
                      {inbound.map((l) => (
                        <div key={l.id} onClick={() => setSelection({ kind: "link", item: l })} style={{ background: "var(--color-bg)", border: "1px solid var(--color-border)", borderLeft: "3px solid #22c55e", borderRadius: "5px", padding: "0.5rem 0.625rem", marginBottom: "0.375rem", cursor: "pointer" }}>
                          <p style={{ color: "var(--color-text-high)", fontSize: "0.8125rem", fontWeight: 600, marginBottom: "2px" }}>{l.name}</p>
                          <p style={{ color: "var(--color-text-low)", fontSize: "0.7rem" }}>← {nodeName(l.source, nodes)} · {l.protocol}</p>
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}

              {selection.kind === "link" && (() => {
                const link = selection.item as GraphLink;
                const nodes = graphData?.nodes ?? [];
                return (
                  <>
                    <DetailField label="From" value={nodeName(link.source, nodes)} />
                    <DetailField label="To" value={nodeName(link.target, nodes)} />
                    <DetailField label="Protocol" value={link.protocol} />
                    <DetailField label="Technology" value={link.technology} />
                    <DetailField label="Data Format" value={link.dataFormat} />
                    <DetailField label="Frequency" value={link.frequency} />
                    <DetailField label="Description" value={link.description} />
                    {Object.entries(link.metadata ?? {}).map(([k, v]) => (
                      <DetailField key={k} label={k} value={v} />
                    ))}
                  </>
                );
              })()}
            </div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div style={{ display: "flex", gap: "1.5rem", padding: "0.5rem 1.25rem", borderTop: "1px solid var(--color-border)", background: "var(--color-panel)", flexShrink: 0, alignItems: "center" }}>
        <span style={{ fontSize: "0.6875rem", color: "var(--color-text-low)" }}>Drag to rotate · Scroll to zoom · Click node or edge for details</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: "1.25rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
            <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#0ea5e9" }} />
            <span style={{ fontSize: "0.6875rem", color: "var(--color-text-low)" }}>Application</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
            <div style={{ width: "22px", height: "2px", background: "#2a5a80" }} />
            <span style={{ fontSize: "0.6875rem", color: "var(--color-text-low)" }}>Interface</span>
          </div>
        </div>
      </div>
    </div>
  );
}
