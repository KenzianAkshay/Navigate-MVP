const BACKEND = process.env.BACKEND_URL ?? "http://localhost:8000";

export async function GET(_request: Request, { params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  const upstream = await fetch(`${BACKEND}/api/analysis/${runId}/health`).catch((err) => {
    throw new Error(err instanceof Error ? err.message : "Backend unreachable");
  });
  return new Response(upstream.body, {
    status: upstream.status,
    headers: { "Content-Type": "application/json" },
  });
}
