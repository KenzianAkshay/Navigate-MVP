export type ApiNode = {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: Record<string, unknown>;
};

export type ApiEdge = {
  id: string;
  source: string;
  target: string;
};

export type PipelinePayload = {
  nodes: ApiNode[];
  edges: ApiEdge[];
};

export type RunResultItem =
  | { node: string; type: "start" }
  | { node: string; type: "end" }
  | { node: string; type: "fileRead"; fileName: string; preview: string }
  | { node: string; type: "llm"; provider: string; model: string; outputMode: string; response: string }
  | { node: string; type: "interfaceDiscovery"; runId: string; visualisationUrl: string; healthUrl: string; diagrams: Record<string, string> };

export async function getPipeline(): Promise<PipelinePayload> {
  const res = await fetch("/api/pipeline");
  if (!res.ok) throw new Error(`GET /api/pipeline failed: ${res.status}`);
  return res.json() as Promise<PipelinePayload>;
}

export async function savePipeline(payload: PipelinePayload): Promise<void> {
  const res = await fetch("/api/pipeline", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`PUT /api/pipeline failed: ${res.status}`);
}

export async function runPipeline(
  payload: PipelinePayload
): Promise<{ results: RunResultItem[] }> {
  const res = await fetch("/api/pipeline/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      (body as { detail?: string }).detail ?? `Run failed: ${res.status}`
    );
  }
  return res.json() as Promise<{ results: RunResultItem[] }>;
}
