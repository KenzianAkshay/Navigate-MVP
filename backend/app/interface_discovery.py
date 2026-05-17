import base64
import io
import json
import re
import uuid
from datetime import datetime, timezone
from typing import Generator


def _extract_json(text: str) -> str:
    """Robustly extract JSON from an LLM response.

    Handles: code fences anywhere in the response, preamble/postamble text,
    and responses with no fences at all.
    """
    text = text.strip()

    # 1. Prefer content inside a ```json ... ``` or ``` ... ``` fence
    fence = re.search(r"```(?:json)?\s*\n?(.*?)\n?```", text, re.DOTALL)
    if fence:
        candidate = fence.group(1).strip()
        # Only use if it looks like a JSON object/array
        if candidate.startswith(("{", "[")):
            return candidate

    # 2. Fall back: find the outermost { ... } block
    first = text.find("{")
    last = text.rfind("}")
    if first != -1 and last > first:
        return text[first : last + 1]

    return text


def _extract_excel_text(base64_content: str) -> str:
    if "," in base64_content:
        base64_content = base64_content.split(",", 1)[1]
    raw = base64.b64decode(base64_content)
    import openpyxl
    wb = openpyxl.load_workbook(io.BytesIO(raw), data_only=True)
    lines = []
    for sheet_name in wb.sheetnames:
        ws = wb[sheet_name]
        lines.append(f"=== Sheet: {sheet_name} ===")
        for row in ws.iter_rows(values_only=True):
            if any(cell is not None for cell in row):
                lines.append("\t".join("" if cell is None else str(cell) for cell in row))
    return "\n".join(lines)


def _call_agent(cfg: dict, system_prompt: str, user_message: str) -> str:
    provider = cfg.get("provider", "anthropic")
    model = cfg.get("model", "")
    api_key = cfg.get("apiKey", "")

    if provider == "openai":
        import openai
        client = openai.OpenAI(api_key=api_key)
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message},
            ],
        )
        return response.choices[0].message.content or ""

    elif provider == "anthropic":
        import anthropic
        client = anthropic.Anthropic(api_key=api_key)
        response = client.messages.create(
            model=model,
            max_tokens=8192,
            system=system_prompt,
            messages=[{"role": "user", "content": user_message}],
        )
        return response.content[0].text if response.content else ""

    raise ValueError(f"Unknown provider: {provider}")


def _parse_json_response(raw: str, context: str) -> dict:
    try:
        return json.loads(_extract_json(raw))
    except Exception as exc:
        raise ValueError(f"{context}: failed to parse JSON response — {exc}\nRaw: {raw[:500]}")


_VISUALISER_SYSTEM = """You are an interface visualisation agent. Analyse the provided interface data.

Identify all APPLICATIONS and the INTERFACES between them.

Return ONLY valid JSON:
{
  "nodes": [
    {"id": "unique_snake_case_id", "name": "Application Name", "metadata": {"description": "", "owner": "", "technology": ""}}
  ],
  "links": [
    {
      "id": "if_001",
      "source": "source_app_id",
      "target": "target_app_id",
      "name": "Interface name",
      "protocol": "REST|SOAP|FTP|MQ|DB|File|etc",
      "technology": "technology stack",
      "dataFormat": "JSON|XML|CSV|Binary|etc",
      "frequency": "Real-time|Batch|Daily|On-demand|etc",
      "description": "What this interface does",
      "metadata": {}
    }
  ]
}

Rules:
- nodes must contain ONLY applications or systems — never interfaces themselves
- each interface is a directed link from source app to target app
- bidirectional interfaces: create two separate links, one per direction
- all link source/target values must exactly match node ids
- assign a unique id to every link (if_001, if_002, ...)
- extract all interface details available in the data"""

_HEALTH_SYSTEM = """You are an interface health analysis agent. Evaluate the technical quality of each interface in the data.

Assign RAG status:
- red: critical issues, deprecated/unsupported technology, high modernisation urgency
- amber: moderate concerns, ageing technology, attention required within 12 months
- green: modern, well-integrated, low risk

Return ONLY valid JSON:
{
  "interfaces": [
    {
      "id": "unique_id",
      "name": "Interface name",
      "source": "Source Application",
      "target": "Target Application",
      "rag": "red|amber|green",
      "protocol": "REST|SOAP|FTP|etc",
      "technology": "technology description",
      "issues": ["issue 1", "issue 2"],
      "treatment": "Specific modernisation recommendation"
    }
  ],
  "summary": {"red": 0, "amber": 0, "green": 0}
}"""

_DIAGRAM_SYSTEM = """You are an application interface diagram agent. For each application in the provided data, generate a Mermaid diagram (graph LR layout) showing all its interfaces with other applications.

Return ONLY valid JSON where keys are application names and values are Mermaid diagram strings:
{
  "ApplicationName": "graph LR\\n    A[ApplicationName] -->|InterfaceName - REST| B[OtherApp]",
  "OtherApp": "graph LR\\n    ..."
}

Include all interfaces the application participates in as source or target. Label edges with interface name and protocol. Use simple alphanumeric node IDs in the Mermaid syntax."""

_EVAL_SYSTEM = """You are an evaluation agent. Review the outputs of three analysis agents for completeness, accuracy, and mutual consistency.

Return ONLY valid JSON:
{
  "satisfactory": true,
  "feedback": {
    "visualiser": "Feedback or 'Output is satisfactory'",
    "health": "Feedback or 'Output is satisfactory'",
    "diagram": "Feedback or 'Output is satisfactory'"
  }
}

Set satisfactory to true only when all three outputs are complete and consistent with the source data."""


def _build_user_message(excel_text: str, feedback: str | None) -> str:
    msg = f"Interface data:\n{excel_text}"
    if feedback:
        msg += f"\n\nPrevious evaluation feedback to address:\n{feedback}"
    return msg


def run_interface_discovery(data: dict) -> tuple[dict, dict, dict]:
    excel_b64 = data.get("excelContent", "")
    max_iterations = max(1, int(data.get("maxIterations", 2)))

    visualiser_cfg = data.get("visualiserAgent", {})
    health_cfg = data.get("healthAgent", {})
    diagram_cfg = data.get("diagramAgent", {})
    eval_cfg = data.get("evaluationAgent", {})

    excel_text = _extract_excel_text(excel_b64)

    graph_data: dict = {}
    health_data: dict = {}
    diagrams: dict = {}
    eval_feedback: str | None = None

    for iteration in range(max_iterations):
        user_msg = _build_user_message(excel_text, eval_feedback)

        graph_data = _parse_json_response(
            _call_agent(visualiser_cfg, _VISUALISER_SYSTEM, user_msg), "Visualiser"
        )
        health_data = _parse_json_response(
            _call_agent(health_cfg, _HEALTH_SYSTEM, user_msg), "Health"
        )
        diagrams = _parse_json_response(
            _call_agent(diagram_cfg, _DIAGRAM_SYSTEM, user_msg), "Diagram"
        )

        eval_user = (
            f"Visualiser output:\n{json.dumps(graph_data, indent=2)}\n\n"
            f"Health output:\n{json.dumps(health_data, indent=2)}\n\n"
            f"Applications in diagram output: {list(diagrams.keys())}"
        )
        eval_result = _parse_json_response(
            _call_agent(eval_cfg, _EVAL_SYSTEM, eval_user), "Evaluation"
        )

        if eval_result.get("satisfactory", False):
            break

        fb = eval_result.get("feedback", {})
        eval_feedback = "\n".join(
            f"{k.capitalize()}: {v}"
            for k, v in fb.items()
            if v and "satisfactory" not in v.lower()
        )

    return graph_data, health_data, diagrams
