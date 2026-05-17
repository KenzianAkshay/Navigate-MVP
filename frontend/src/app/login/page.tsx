"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import NavikenzLogo from "@/components/NavikenzLogo";

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "var(--color-bg)",
  border: "1px solid var(--color-border)",
  borderRadius: "6px",
  padding: "0.5rem 0.75rem",
  color: "var(--color-text-high)",
  fontSize: "0.875rem",
  outline: "none",
};

export default function LoginPage() {
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const username = fd.get("username") as string;
    const password = fd.get("password") as string;

    if (username === "user" && password === "password") {
      document.cookie = "nav_auth=1; SameSite=Strict; Path=/";
      router.replace("/");
    } else {
      setError("Invalid credentials.");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--color-bg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        style={{
          background: "var(--color-panel)",
          border: "1px solid var(--color-border)",
          borderRadius: "12px",
          padding: "2.5rem",
          width: "100%",
          maxWidth: "400px",
        }}
      >
        <div style={{ marginBottom: "1.75rem" }}>
          <NavikenzLogo />
        </div>
        <p
          style={{
            color: "var(--color-text-mid)",
            fontSize: "0.875rem",
            marginBottom: "2rem",
          }}
        >
          Sign in to continue
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: "1rem" }}>
            <label
              htmlFor="username"
              style={{
                display: "block",
                color: "var(--color-text-mid)",
                fontSize: "0.8125rem",
                marginBottom: "0.375rem",
              }}
            >
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label
              htmlFor="password"
              style={{
                display: "block",
                color: "var(--color-text-mid)",
                fontSize: "0.8125rem",
                marginBottom: "0.375rem",
              }}
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              style={inputStyle}
            />
          </div>

          {error && (
            <p
              role="alert"
              style={{
                color: "var(--color-crimson)",
                fontSize: "0.875rem",
                marginBottom: "1rem",
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            style={{
              width: "100%",
              background: "var(--color-accent)",
              color: "#000",
              border: "none",
              borderRadius: "6px",
              padding: "0.625rem",
              fontWeight: 700,
              fontSize: "0.875rem",
              cursor: "pointer",
              letterSpacing: "0.02em",
            }}
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
