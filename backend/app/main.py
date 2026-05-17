import asyncio
import json
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from .db import get_conn, init_db
from .models import PipelineModel
from .pipeline import execute_pipeline

USER_ID = 1  # MVP: single hardcoded user


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Navigate API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/pipeline")
def get_pipeline():
    with get_conn() as conn:
        row = conn.execute(
            "SELECT id FROM pipelines WHERE user_id = ?", (USER_ID,)
        ).fetchone()
        if not row:
            return {"nodes": [], "edges": []}
        pid = row["id"]

        nodes = conn.execute(
            "SELECT id, type, position_x, position_y, data FROM nodes WHERE pipeline_id = ?",
            (pid,),
        ).fetchall()
        edges = conn.execute(
            "SELECT id, source_node_id, target_node_id FROM edges WHERE pipeline_id = ?",
            (pid,),
        ).fetchall()

    return {
        "nodes": [
            {
                "id": n["id"],
                "type": n["type"],
                "position": {"x": n["position_x"], "y": n["position_y"]},
                "data": json.loads(n["data"]),
            }
            for n in nodes
        ],
        "edges": [
            {
                "id": e["id"],
                "source": e["source_node_id"],
                "target": e["target_node_id"],
            }
            for e in edges
        ],
    }


@app.put("/api/pipeline")
def save_pipeline(body: PipelineModel):
    now = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        row = conn.execute(
            "SELECT id FROM pipelines WHERE user_id = ?", (USER_ID,)
        ).fetchone()
        if row:
            pid = row["id"]
            conn.execute(
                "UPDATE pipelines SET updated_at = ? WHERE id = ?", (now, pid)
            )
        else:
            cur = conn.execute(
                "INSERT INTO pipelines (user_id, name, created_at, updated_at) VALUES (?, ?, ?, ?)",
                (USER_ID, "Untitled Pipeline", now, now),
            )
            pid = cur.lastrowid

        conn.execute("DELETE FROM nodes WHERE pipeline_id = ?", (pid,))

        for node in body.nodes:
            conn.execute(
                "INSERT INTO nodes (id, pipeline_id, type, position_x, position_y, data) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                (node.id, pid, node.type, node.position.x, node.position.y, json.dumps(node.data)),
            )

        for edge in body.edges:
            conn.execute(
                "INSERT INTO edges (id, pipeline_id, source_node_id, target_node_id) "
                "VALUES (?, ?, ?, ?)",
                (edge.id, pid, edge.source, edge.target),
            )

    return {"ok": True}


@app.get("/api/analysis/{run_id}/graph")
def get_analysis_graph(run_id: str):
    with get_conn() as conn:
        row = conn.execute(
            "SELECT graph_data FROM analysis_runs WHERE id = ?", (run_id,)
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Run not found")
    return json.loads(row["graph_data"])


@app.get("/api/analysis/{run_id}/health")
def get_analysis_health(run_id: str):
    with get_conn() as conn:
        row = conn.execute(
            "SELECT health_data FROM analysis_runs WHERE id = ?", (run_id,)
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Run not found")
    return json.loads(row["health_data"])


@app.post("/api/pipeline/run")
async def run_pipeline(body: PipelineModel):
    async def stream():
        gen = execute_pipeline(body.nodes, body.edges)
        sentinel = object()
        try:
            while True:
                item = await asyncio.to_thread(next, gen, sentinel)
                if item is sentinel:
                    break
                yield f"data: {json.dumps(item)}\n\n"
        except ValueError as e:
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"

    return StreamingResponse(
        stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
