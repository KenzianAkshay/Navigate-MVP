from pydantic import BaseModel
from typing import Any


class Position(BaseModel):
    x: float
    y: float


class NodeModel(BaseModel):
    id: str
    type: str
    position: Position
    data: dict[str, Any] = {}


class EdgeModel(BaseModel):
    id: str
    source: str
    target: str


class PipelineModel(BaseModel):
    nodes: list[NodeModel] = []
    edges: list[EdgeModel] = []
