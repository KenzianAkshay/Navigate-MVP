import TopBar from "@/components/TopBar";
import NodePalette from "@/components/NodePalette";
import OrchestrationCanvas from "@/components/OrchestrationCanvas";

export default function Home() {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <TopBar />
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <NodePalette />
        <OrchestrationCanvas />
      </div>
    </div>
  );
}
