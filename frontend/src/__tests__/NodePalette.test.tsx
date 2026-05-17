import { render, screen } from "@testing-library/react";
import NodePalette from "../components/NodePalette";

describe("NodePalette", () => {
  it("renders all three node types", () => {
    render(<NodePalette />);
    expect(screen.getByLabelText("Start node")).toBeInTheDocument();
    expect(screen.getByLabelText("File Read node")).toBeInTheDocument();
    expect(screen.getByLabelText("End node")).toBeInTheDocument();
  });

  it("renders the Connectors section heading", () => {
    render(<NodePalette />);
    expect(screen.getByText(/connectors/i)).toBeInTheDocument();
  });

  it("marks palette items as draggable", () => {
    render(<NodePalette />);
    const startItem = screen.getByLabelText("Start node");
    expect(startItem).toHaveAttribute("draggable", "true");
  });
});
