# Navigate Frontend — Architecture Guide

## Stack

- Next.js 15 (App Router, TypeScript)
- React 19
- Node 22

## Folder Structure

```
src/
  app/
    layout.tsx          # Root layout (html, body, global providers)
    page.tsx            # Route: /
    login/
      page.tsx          # Route: /login
    globals.css         # Global styles and CSS variables (added in Part 3)
  components/           # Shared React components (added in Part 3)
```

## Conventions

### Pages vs Components
- Pages live in `src/app/` following the Next.js App Router file convention.
- Reusable UI lives in `src/components/`.
- Server components by default; add `"use client"` only when the component needs browser APIs or React state/effects.

### API Calls
- Server components call the backend directly via `process.env.BACKEND_URL` (set at runtime in Docker; defaults to `http://localhost:8000` for local dev).
- Client components call `/api/*` routes — Next.js rewrites these to the backend (configured in `next.config.ts`).
- Never call `http://backend:8000` from client-side code; the browser cannot resolve Docker service names.

### Environment Variables
- `BACKEND_URL` — internal backend URL used by the Next.js server process. Set to `http://backend:8000` inside Docker. Never exposed to the browser.
- Variables prefixed `NEXT_PUBLIC_` are bundled into client code; avoid them unless the value is truly public.

### Styling
- CSS variables defined in `globals.css` drive the color scheme (dark/light themes).
- Dark theme is the default. Light theme is toggled via a class on `<html>` and persisted to `localStorage`.
- Use Lato as the primary font (loaded via `next/font/google`).
- Never use inline styles except for transient/dynamic values (e.g., node positions on the canvas).

### Color Scheme (from agents.md)
```
--color-bg:          #161B22   /* main background */
--color-panel:       #1D222E   /* sidebars, panels */
--color-border:      #2F363D   /* borders */
--color-accent:      #38D39F   /* primary accent */
--color-warning:     #FFD166   /* highlights */
--color-node:        #2A2F3D   /* canvas node background */
--color-wait:        #4D4077   /* time-based node */
--color-text-high:   #FFFFFF   /* headers */
--color-text-mid:    #8B949E   /* descriptions */
--color-text-low:    #6E7681   /* inactive */
```

### Coding Standards
1. Use latest idiomatic Next.js/React patterns.
2. Keep components small and single-purpose. No over-engineering.
3. No emojis anywhere in the UI or code.
4. When debugging, identify root cause before fixing — do not guess.
