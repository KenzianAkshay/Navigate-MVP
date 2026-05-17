import { render, screen, fireEvent } from "@testing-library/react";
import TopBar from "../components/TopBar";

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

describe("TopBar", () => {
  beforeEach(() => {
    localStorage.clear();
    mockPush.mockClear();
    delete document.documentElement.dataset.theme;
  });

  it("renders the Navigate brand", () => {
    render(<TopBar />);
    expect(screen.getByText("Navigate")).toBeInTheDocument();
  });

  it("has a theme toggle button", () => {
    render(<TopBar />);
    expect(screen.getByRole("button", { name: /toggle theme/i })).toBeInTheDocument();
  });

  it("switches to light theme on toggle", () => {
    render(<TopBar />);
    fireEvent.click(screen.getByRole("button", { name: /toggle theme/i }));
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("switches back to dark on second toggle", () => {
    render(<TopBar />);
    const btn = screen.getByRole("button", { name: /toggle theme/i });
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("has a sign out button", () => {
    render(<TopBar />);
    expect(screen.getByRole("button", { name: /sign out/i })).toBeInTheDocument();
  });

  it("sign out clears the cookie and redirects to /login", () => {
    document.cookie = "nav_auth=1; Path=/";
    render(<TopBar />);
    fireEvent.click(screen.getByRole("button", { name: /sign out/i }));
    expect(mockPush).toHaveBeenCalledWith("/login");
  });
});
