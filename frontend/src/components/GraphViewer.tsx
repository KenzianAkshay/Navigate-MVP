"use client";
import { useCallback, useMemo } from "react";
import ForceGraph3D from "react-force-graph-3d";
import SpriteText from "three-spritetext";

type ThreeObj = { position: { set(x: number, y: number, z: number): void } };

export type GraphNode = {
  id: string;
  name: string;
  metadata: Record<string, string>;
  x?: number;
  y?: number;
  z?: number;
};

export type GraphLink = {
  source: string | GraphNode;
  target: string | GraphNode;
  id: string;
  name: string;
  protocol: string;
  technology: string;
  dataFormat: string;
  frequency: string;
  description: string;
  metadata: Record<string, string>;
};

export type GraphData = { nodes: GraphNode[]; links: GraphLink[] };

interface Coords { x: number; y: number; z: number }

interface Props {
  graphData: GraphData;
  search: string;
  onNodeClick: (node: GraphNode) => void;
  onLinkClick: (link: GraphLink) => void;
  width: number;
  height: number;
}

export default function GraphViewer({ graphData, search, onNodeClick, onLinkClick, width, height }: Props) {

  // Pre-compute curvature for parallel edges keyed by link id
  const curvatureMap = useMemo(() => {
    const map = new Map<string, number>();
    const pairs = new Map<string, string[]>();

    graphData.links.forEach((link) => {
      const src = typeof link.source === "string" ? link.source : (link.source as GraphNode).id;
      const tgt = typeof link.target === "string" ? link.target : (link.target as GraphNode).id;
      const key = [src, tgt].sort().join("|");
      if (!pairs.has(key)) pairs.set(key, []);
      pairs.get(key)!.push(link.id);
    });

    pairs.forEach((ids) => {
      ids.forEach((id, i) => {
        if (ids.length === 1) {
          map.set(id, 0);
        } else {
          const sign = i % 2 === 0 ? 1 : -1;
          map.set(id, sign * 0.2 * Math.ceil((i + 1) / 2));
        }
      });
    });
    return map;
  }, [graphData.links]);

  const nodeColor = useCallback((node: object) => {
    const n = node as GraphNode;
    const dim = search && !n.name.toLowerCase().includes(search.toLowerCase());
    return dim ? "#1a2a38" : "#0ea5e9";
  }, [search]);

  const nodeThreeObject = useCallback((node: object) => {
    const n = node as GraphNode;
    const dim = search && !n.name.toLowerCase().includes(search.toLowerCase());
    const sprite = new SpriteText(n.name);
    sprite.color = dim ? "#3a5060" : "#ffffff";
    sprite.textHeight = 9;
    sprite.backgroundColor = dim ? "rgba(10,20,30,0.5)" : "rgba(13,27,37,0.82)";
    sprite.padding = 4;
    sprite.borderRadius = 4;
    sprite.fontFace = "Lato, Arial, sans-serif";
    (sprite as unknown as ThreeObj).position.set(0, 16, 0);
    return sprite;
  }, [search]);

  const linkThreeObject = useCallback((link: object) => {
    const l = link as GraphLink;
    const label = l.name || l.protocol || "";
    if (!label) return new SpriteText("");
    const sprite = new SpriteText(label);
    sprite.color = "#cbd5e1";
    sprite.textHeight = 4.5;
    sprite.backgroundColor = "rgba(13,27,37,0.72)";
    sprite.padding = 2;
    sprite.borderRadius = 2;
    sprite.fontFace = "Lato, Arial, sans-serif";
    return sprite;
  }, []);

  const linkPositionUpdate = useCallback((obj: ThreeObj, coords: { start: Coords; end: Coords }) => {
    obj.position.set(
      coords.start.x + (coords.end.x - coords.start.x) / 2,
      coords.start.y + (coords.end.y - coords.start.y) / 2,
      coords.start.z + (coords.end.z - coords.start.z) / 2,
    );
  }, []);

  return (
    <ForceGraph3D
      graphData={graphData}
      width={width}
      height={height}
      backgroundColor="#0D1B25"
      nodeColor={nodeColor}
      nodeRelSize={8}
      nodeThreeObjectExtend={true}
      nodeThreeObject={nodeThreeObject}
      linkColor={() => "#2a5a80"}
      linkWidth={2}
      linkOpacity={0.85}
      linkDirectionalArrowLength={7}
      linkDirectionalArrowRelPos={1}
      linkCurvature={(link) => curvatureMap.get((link as GraphLink).id) ?? 0}
      linkLabel={(link) => (link as GraphLink).name}
      linkThreeObjectExtend={true}
      linkThreeObject={linkThreeObject}
      linkPositionUpdate={linkPositionUpdate}
      onNodeClick={(node) => onNodeClick(node as GraphNode)}
      onLinkClick={(link) => onLinkClick(link as GraphLink)}
    />
  );
}
