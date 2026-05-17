"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Interface = {
  id: string;
  name: string;
  source: string;
  target: string;
  rag: "red" | "amber" | "green";
  protocol: string;
  technology: string;
  issues: string[];
  treatment: string;
};

type HealthData = {
  interfaces: Interface[];
  summary: { red: number; amber: number; green: number };
};

const RAG_COLORS: Record<string, string> = {
  red: "var(--color-crimson)",
  amber: "var(--color-file)",
  green: "#22c55e",
};

const RAG_BG: Record<string, string> = {
  red: "rgba(192,64,64,0.12)",
  amber: "rgba(232,184,75,0.12)",
  green: "rgba(34,197,94,0.12)",
};

export default function HealthPage() {
  const { runId } = useParams<{ runId: string }>();
  const router = useRouter();
  const [data, setData] = useState<HealthData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [ragFilter, setRagFilter] = useState<"all" | "red" | "amber" | "green">("all");
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/analysis/${runId}/health`)
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load: ${r.status}`);
        return r.json();
      })
      .then(setData)
      .catch((e) => setError(e.message));
  }, [runId]);

  const filtered = data?.interfaces.filter((iface) => {
    const matchSearch =
      !search ||
      iface.name.toLowerCase().includes(search.toLowerCase()) ||
      iface.source.toLowerCase().includes(search.toLowerCase()) ||
      iface.target.toLowerCase().includes(search.toLowerCase());
    const matchRag = ragFilter === "all" || iface.rag === ragFilter;
    return matchSearch && matchRag;
  }) ?? [];

  return (
    <div style={{ position: "fixed", inset: 0, background: "var(--color-bg)", display: "flex", flexDirection: "column", fontFamily: "Lato, sans-serif" }}>
      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "0.75rem 1.25rem", borderBottom: "1px solid var(--color-border)", background: "var(--color-panel)", flexShrink: 0 }}>
        <button
          onClick={() => router.back()}
          style={{ background: "none", border: "1px solid var(--color-border)", color: "var(--color-text-mid)", padding: "0.3rem 0.75rem", borderRadius: "5px", cursor: "pointer", fontSize: "0.8125rem" }}
        >
          ← Back
        </button>
        <span style={{ color: "var(--color-discovery)", fontWeight: 800, fontSize: "0.875rem", letterSpacing: "0.08em" }}>INTERFACE HEALTH ANALYSIS</span>

        {data && (
          <div style={{ display: "flex", gap: "0.75rem", marginLeft: "auto" }}>
            {(["red", "amber", "green"] as const).map((rag) => (
              <div key={rag} style={{ display: "flex", alignItems: "center", gap: "0.375rem", background: RAG_BG[rag], border: `1px solid ${RAG_COLORS[rag]}`, borderRadius: "20px", padding: "0.2rem 0.625rem" }}>
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: RAG_COLORS[rag] }} />
                <span style={{ color: RAG_COLORS[rag], fontWeight: 700, fontSize: "0.8125rem" }}>{data.summary[rag]}</span>
                <span style={{ color: "var(--color-text-low)", fontSize: "0.75rem", textTransform: "capitalize" }}>{rag}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: "0.75rem", padding: "0.75rem 1.25rem", borderBottom: "1px solid var(--color-border)", background: "var(--color-panel)", flexShrink: 0 }}>
        <input
          type="search"
          placeholder="Search interfaces, applications…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ background: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: "5px", padding: "0.3rem 0.625rem", color: "var(--color-text-high)", fontSize: "0.8125rem", outline: "none", width: "260px" }}
        />
        {(["all", "red", "amber", "green"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setRagFilter(f)}
            style={{
              background: ragFilter === f ? (f === "all" ? "var(--color-border)" : RAG_BG[f]) : "transparent",
              border: `1px solid ${f === "all" ? "var(--color-border)" : RAG_COLORS[f]}`,
              color: f === "all" ? "var(--color-text-mid)" : RAG_COLORS[f],
              borderRadius: "5px",
              padding: "0.3rem 0.75rem",
              cursor: "pointer",
              fontSize: "0.8125rem",
              fontWeight: ragFilter === f ? 700 : 400,
              textTransform: "capitalize",
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {error && (
          <div style={{ padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "var(--color-crimson)" }}>{error}</p>
          </div>
        )}
        {!data && !error && (
          <div style={{ padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "var(--color-text-mid)" }}>Loading…</p>
          </div>
        )}
        {data && (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8125rem" }}>
            <thead>
              <tr style={{ background: "var(--color-panel)", position: "sticky", top: 0, zIndex: 1 }}>
                {["Interface", "Source", "Target", "Protocol", "Technology", "RAG", ""].map((h) => (
                  <th key={h} style={{ padding: "0.625rem 1rem", textAlign: "left", color: "var(--color-text-low)", fontWeight: 700, fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em", borderBottom: "1px solid var(--color-border)", whiteSpace: "nowrap" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((iface) => (
                <>
                  <tr
                    key={iface.id}
                    onClick={() => setExpanded(expanded === iface.id ? null : iface.id)}
                    style={{ borderBottom: "1px solid var(--color-border)", cursor: "pointer", background: expanded === iface.id ? "var(--color-panel)" : "transparent" }}
                  >
                    <td style={{ padding: "0.625rem 1rem", color: "var(--color-text-high)", fontWeight: 600 }}>{iface.name}</td>
                    <td style={{ padding: "0.625rem 1rem", color: "var(--color-text-mid)" }}>{iface.source}</td>
                    <td style={{ padding: "0.625rem 1rem", color: "var(--color-text-mid)" }}>{iface.target}</td>
                    <td style={{ padding: "0.625rem 1rem", color: "var(--color-text-mid)" }}>{iface.protocol}</td>
                    <td style={{ padding: "0.625rem 1rem", color: "var(--color-text-mid)" }}>{iface.technology}</td>
                    <td style={{ padding: "0.625rem 1rem" }}>
                      <span style={{ background: RAG_BG[iface.rag], color: RAG_COLORS[iface.rag], border: `1px solid ${RAG_COLORS[iface.rag]}`, borderRadius: "20px", padding: "0.15rem 0.625rem", fontWeight: 700, fontSize: "0.75rem", textTransform: "uppercase" }}>
                        {iface.rag}
                      </span>
                    </td>
                    <td style={{ padding: "0.625rem 1rem", color: "var(--color-text-low)", fontSize: "0.75rem" }}>
                      {expanded === iface.id ? "▲" : "▼"}
                    </td>
                  </tr>
                  {expanded === iface.id && (
                    <tr key={`${iface.id}-detail`} style={{ background: "var(--color-panel)" }}>
                      <td colSpan={7} style={{ padding: "0.75rem 1rem 1rem 2rem" }}>
                        <div style={{ display: "flex", gap: "2rem" }}>
                          <div style={{ flex: 1 }}>
                            <p style={{ color: "var(--color-text-low)", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>Issues</p>
                            {iface.issues.length === 0 ? (
                              <p style={{ color: "var(--color-text-mid)", fontSize: "0.8125rem" }}>None identified</p>
                            ) : (
                              <ul style={{ paddingLeft: "1rem", margin: 0 }}>
                                {iface.issues.map((issue, i) => (
                                  <li key={i} style={{ color: "var(--color-text-mid)", fontSize: "0.8125rem", marginBottom: "3px" }}>{issue}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                          <div style={{ flex: 2 }}>
                            <p style={{ color: "var(--color-text-low)", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>Modernisation Treatment</p>
                            <p style={{ color: "var(--color-text-mid)", fontSize: "0.8125rem", lineHeight: 1.6 }}>{iface.treatment}</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
