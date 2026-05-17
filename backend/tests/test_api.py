import pytest
from fastapi.testclient import TestClient
import app.db as db_module

PIPELINE_START_END = {
    "nodes": [
        {"id": "n1", "type": "start", "position": {"x": 0, "y": 0}, "data": {}},
        {"id": "n2", "type": "end", "position": {"x": 200, "y": 0}, "data": {}},
    ],
    "edges": [{"id": "e1", "source": "n1", "target": "n2"}],
}

PIPELINE_WITH_FILEREAD = {
    "nodes": [
        {"id": "n1", "type": "start", "position": {"x": 0, "y": 0}, "data": {}},
        {
            "id": "n2",
            "type": "fileRead",
            "position": {"x": 100, "y": 0},
            "data": {"fileName": "hello.txt", "content": "Hello, Navigate!"},
        },
        {"id": "n3", "type": "end", "position": {"x": 200, "y": 0}, "data": {}},
    ],
    "edges": [
        {"id": "e1", "source": "n1", "target": "n2"},
        {"id": "e2", "source": "n2", "target": "n3"},
    ],
}


@pytest.fixture
def client(tmp_path, monkeypatch):
    db_file = str(tmp_path / "test.db")
    monkeypatch.setattr(db_module, "DB_PATH", db_file)
    from app.main import app
    with TestClient(app) as c:
        yield c


# --- health ---

def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


# --- GET /api/pipeline ---

def test_get_pipeline_empty(client):
    r = client.get("/api/pipeline")
    assert r.status_code == 200
    body = r.json()
    assert body["nodes"] == []
    assert body["edges"] == []


# --- PUT /api/pipeline ---

def test_save_pipeline(client):
    r = client.put("/api/pipeline", json=PIPELINE_START_END)
    assert r.status_code == 200
    assert r.json() == {"ok": True}


def test_save_then_get_roundtrip(client):
    client.put("/api/pipeline", json=PIPELINE_WITH_FILEREAD)
    r = client.get("/api/pipeline")
    assert r.status_code == 200
    body = r.json()
    assert len(body["nodes"]) == 3
    assert len(body["edges"]) == 2
    node_ids = {n["id"] for n in body["nodes"]}
    assert node_ids == {"n1", "n2", "n3"}


def test_save_replaces_previous(client):
    client.put("/api/pipeline", json=PIPELINE_WITH_FILEREAD)
    client.put("/api/pipeline", json=PIPELINE_START_END)
    r = client.get("/api/pipeline")
    body = r.json()
    assert len(body["nodes"]) == 2
    assert len(body["edges"]) == 1


def test_save_preserves_node_data(client):
    client.put("/api/pipeline", json=PIPELINE_WITH_FILEREAD)
    r = client.get("/api/pipeline")
    nodes = {n["id"]: n for n in r.json()["nodes"]}
    assert nodes["n2"]["data"]["fileName"] == "hello.txt"
    assert nodes["n2"]["data"]["content"] == "Hello, Navigate!"


def test_save_preserves_positions(client):
    client.put("/api/pipeline", json=PIPELINE_WITH_FILEREAD)
    r = client.get("/api/pipeline")
    nodes = {n["id"]: n for n in r.json()["nodes"]}
    assert nodes["n2"]["position"] == {"x": 100.0, "y": 0.0}


# --- POST /api/pipeline/run ---

def test_run_no_start_returns_400(client):
    r = client.post(
        "/api/pipeline/run",
        json={"nodes": [{"id": "n1", "type": "end", "position": {"x": 0, "y": 0}, "data": {}}], "edges": []},
    )
    assert r.status_code == 400


def test_run_no_end_returns_400(client):
    r = client.post(
        "/api/pipeline/run",
        json={"nodes": [{"id": "n1", "type": "start", "position": {"x": 0, "y": 0}, "data": {}}], "edges": []},
    )
    assert r.status_code == 400


def test_run_start_end_only(client):
    r = client.post("/api/pipeline/run", json=PIPELINE_START_END)
    assert r.status_code == 200
    results = r.json()["results"]
    types = [x["type"] for x in results]
    assert "start" in types
    assert "end" in types


def test_run_with_file_read(client):
    r = client.post("/api/pipeline/run", json=PIPELINE_WITH_FILEREAD)
    assert r.status_code == 200
    results = r.json()["results"]
    file_result = next((x for x in results if x["type"] == "fileRead"), None)
    assert file_result is not None
    assert file_result["fileName"] == "hello.txt"
    assert file_result["preview"] == "Hello, Navigate!"


def test_run_preview_truncated_at_500(client):
    long_content = "x" * 600
    pipeline = {
        "nodes": [
            {"id": "n1", "type": "start", "position": {"x": 0, "y": 0}, "data": {}},
            {"id": "n2", "type": "fileRead", "position": {"x": 100, "y": 0},
             "data": {"fileName": "big.txt", "content": long_content}},
            {"id": "n3", "type": "end", "position": {"x": 200, "y": 0}, "data": {}},
        ],
        "edges": [
            {"id": "e1", "source": "n1", "target": "n2"},
            {"id": "e2", "source": "n2", "target": "n3"},
        ],
    }
    r = client.post("/api/pipeline/run", json=pipeline)
    file_result = next(x for x in r.json()["results"] if x["type"] == "fileRead")
    assert len(file_result["preview"]) == 500
