import json
import re
import uuid
from datetime import datetime, timezone
from typing import Generator
from .models import NodeModel, EdgeModel


def _strip_code_fences(text: str) -> str:
    text = text.strip()
    fence = re.search(r"```(?:json)?\s*\n?(.*?)\n?```", text, re.DOTALL)
    if fence:
        candidate = fence.group(1).strip()
        if candidate:
            return candidate
    first = text.find("{")
    last = text.rfind("}")
    if first != -1 and last > first:
        return text[first : last + 1]
    return text


def _call_llm(data: dict, current_output: str) -> str:
    provider = data.get("provider", "anthropic")
    model = data.get("model", "")
    api_key = data.get("apiKey", "")
    system_prompt = data.get("systemPrompt", "")
    user_prompt = data.get("userPrompt", "").replace("{{input}}", current_output)
    output_mode = data.get("outputMode", "text")

    if output_mode == "json":
        suffix = (
            "Respond with valid JSON only. "
            "Do not include markdown code fences or any text outside the JSON structure."
        )
        system_prompt = (system_prompt + "\n\n" + suffix).strip() if system_prompt else suffix
    elif output_mode == "markdown":
        suffix = "Format your response using Markdown."
        system_prompt = (system_prompt + "\n\n" + suffix).strip() if system_prompt else suffix

    try:
        if provider == "openai":
            import openai
            client = openai.OpenAI(api_key=api_key)
            messages = []
            if system_prompt:
                messages.append({"role": "system", "content": system_prompt})
            messages.append({"role": "user", "content": user_prompt})
            response = client.chat.completions.create(model=model, messages=messages)
            result = response.choices[0].message.content or ""

        elif provider == "anthropic":
            import anthropic
            client = anthropic.Anthropic(api_key=api_key)
            kwargs: dict = {
                "model": model,
                "max_tokens": 4096,
                "messages": [{"role": "user", "content": user_prompt}],
            }
            if system_prompt:
                kwargs["system"] = system_prompt
            response = client.messages.create(**kwargs)
            result = response.content[0].text if response.content else ""

        else:
            raise ValueError(f"Unknown provider: {provider}")

        if output_mode == "json":
            result = _strip_code_fences(result)

        return result

    except Exception as e:
        raise ValueError(str(e))


def execute_pipeline(
    nodes: list[NodeModel], edges: list[EdgeModel]
) -> Generator[dict, None, None]:
    start_nodes = [n for n in nodes if n.type == "start"]
    end_nodes = [n for n in nodes if n.type == "end"]

    if not start_nodes:
        raise ValueError("Pipeline must have a Start node.")
    if not end_nodes:
        raise ValueError("Pipeline must have an End node.")

    node_map = {n.id: n for n in nodes}
    adjacency: dict[str, list[str]] = {}
    for edge in edges:
        adjacency.setdefault(edge.source, []).append(edge.target)

    current_output = ""
    current_id: str | None = start_nodes[0].id
    visited: set[str] = set()

    while current_id and current_id not in visited:
        visited.add(current_id)
        node = node_map[current_id]

        if node.type == "start":
            current_output = ""
            yield {"node": node.id, "type": "start"}

        elif node.type == "fileRead":
            content = node.data.get("content", "")
            current_output = content
            yield {
                "node": node.id,
                "type": "fileRead",
                "fileName": node.data.get("fileName", ""),
                "preview": content[:500],
            }

        elif node.type == "llm":
            response_text = _call_llm(node.data, current_output)
            current_output = response_text
            yield {
                "node": node.id,
                "type": "llm",
                "provider": node.data.get("provider", ""),
                "model": node.data.get("model", ""),
                "outputMode": node.data.get("outputMode", "text"),
                "response": response_text,
            }

        elif node.type == "interfaceDiscovery":
            from .interface_discovery import run_interface_discovery
            from .db import get_conn
            graph_data, health_data, diagrams = run_interface_discovery(node.data)
            run_id = str(uuid.uuid4())
            now = datetime.now(timezone.utc).isoformat()
            with get_conn() as conn:
                conn.execute(
                    "INSERT INTO analysis_runs (id, user_id, created_at, graph_data, health_data, diagrams)"
                    " VALUES (?, ?, ?, ?, ?, ?)",
                    (run_id, 1, now, json.dumps(graph_data), json.dumps(health_data), json.dumps(diagrams)),
                )
            current_output = ""
            yield {
                "node": node.id,
                "type": "interfaceDiscovery",
                "runId": run_id,
                "visualisationUrl": f"/visualisation/{run_id}",
                "healthUrl": f"/health/{run_id}",
                "diagrams": diagrams,
            }

        elif node.type == "end":
            yield {"node": node.id, "type": "end"}
            break

        next_ids = adjacency.get(current_id, [])
        current_id = next_ids[0] if next_ids else None
