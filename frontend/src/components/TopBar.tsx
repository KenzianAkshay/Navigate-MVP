"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import NavikenzLogo from "./NavikenzLogo";

export default function TopBar() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const router = useRouter();

  useEffect(() => {
    const saved = localStorage.getItem("theme") as "dark" | "light" | null;
    if (saved) setTheme(saved);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("theme", next);
    document.documentElement.dataset.theme = next;
  };

  const logout = () => {
    document.cookie =
      "nav_auth=; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Strict; Path=/";
    router.push("/login");
  };

  const btnBase: React.CSSProperties = {
    background: "none",
    border: "1px solid var(--color-border)",
    color: "var(--color-text-mid)",
    padding: "0.375rem 0.75rem",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "0.875rem",
  };

  return (
    <header
      style={{
        height: "56px",
        background: "var(--color-panel)",
        borderBottom: "1px solid var(--color-border)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 1.5rem",
        flexShrink: 0,
      }}
    >
      <NavikenzLogo />
      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
        <button onClick={toggleTheme} aria-label="Toggle theme" style={btnBase}>
          {theme === "dark" ? "Light" : "Dark"}
        </button>
        <button onClick={logout} aria-label="Sign out" style={btnBase}>
          Sign out
        </button>
      </div>
    </header>
  );
}
