# Navigate MVP — Detailed Implementation Plan

## Overview

Navigate is a drag-and-drop pipeline orchestration platform. Users sign in with hardcoded credentials, build pipelines on a canvas by connecting nodes, and can run the pipeline to see results. The stack is Next.js (frontend) + FastAPI (backend) + SQLite, run locally via Docker Compose.

---

## Part 1: Plan

**Goal:** Produce this document and get user sign-off before any code is written.

### Checklist
- [x] Read and understand agents.md business requirements
- [x] Correct typos in agents.md (Kanban board → orchestration canvas; file picker clarification)
- [x] Create docs/PLAN.md with detailed substeps, tests, and success criteria for all parts
- [x] User reviews and approves this plan

### Decision: File Read node file content
The browser's native file picker selects a file from the host filesystem. The frontend reads the file content via the `FileReader` API and stores it in the node's data. When "Run Pipeline" is called, that content is sent to the backend as part of the pipeline payload — the backend does not need filesystem access.

### Success Criteria
- User has approved the plan in writing before Part 2 begins

---

## Part 2: Scaffolding

**Goal:** Working Docker Compose setup with FastAPI backend and Next.js frontend, each in their own container. A "hello world" page loads in the browser, makes an API call to the backend, and displays the response.

### Directory Layout After This Part
```
Navigate-mvp/
  backend/
    app/
      main.py
    Dockerfile
    pyproject.toml
  frontend/
    src/
      app/
        page.tsx        # hello world page
        layout.tsx
    Dockerfile
    package.json
    next.config.ts
    AGENTS.md           # architecture guide for agents working on this frontend
  docs/
    PLAN.md
  scripts/
    start.sh            # Mac/Linux
    stop.sh             # Mac/Linux
    start.bat           # Windows
    stop.bat            # Windows
  docker-compose.yml
  agents.md
```

### Checklist
- [ ] Create `docker-compose.yml` with two services: `frontend` (port 3000) and `backend` (port 8000)
- [ ] Create `backend/` with FastAPI app using `uv`; expose `GET /api/health` returning `{"status": "ok"}`
- [ ] Create `backend/Dockerfile` using `uv` as package manager
- [ ] Create `frontend/` with a minimal Next.js 14+ (App Router) project
- [ ] Create `frontend/Dockerfile` for production static build served by Next.js Node process
- [ ] Hello world page at `/` fetches `GET /api/health` from the backend and renders the response
- [ ] Create `scripts/start.sh`, `scripts/stop.sh` (Mac/Linux) and `scripts/start.bat`, `scripts/stop.bat` (Windows)
- [ ] Create `frontend/AGENTS.md` describing frontend architecture, conventions, and folder structure
- [ ] Verify `docker compose up` builds and starts both containers cleanly

### Tests
- `GET /api/health` returns HTTP 200 with `{"status": "ok"}`
- Browser at `http://localhost:3000` renders the hello world page with the API response visible

### Success Criteria
- `docker compose up` starts both containers with no errors
- Browser shows the hello world page and the API health response
- `docker compose down` shuts down cleanly

---

## Part 3: Add in Frontend

**Goal:** Replace the hello world page with the real Navigate orchestration canvas UI. The frontend is statically built and served. Comprehensive unit and integration tests pass.

### UI Components
- **Top bar:** "Navigate" logo (top-left), dark/light theme toggle (top-right)
- **Left sidebar:** Connectors palette listing available node types (Start, End, File Read)
- **Canvas:** React Flow canvas where nodes can be dragged from the palette and connected
- **Run button:** Triggers pipeline execution (wired to backend in Part 7; stubbed in this part)

### Checklist
- [ ] Install and configure React Flow (or equivalent) for the canvas
- [ ] Install Lato font (via Google Fonts or next/font)
- [ ] Implement dark/light theme using CSS variables matching the specified color scheme; theme toggle persists to localStorage
- [ ] Build `NodePalette` component: Start node, End node, File Read node as draggable items
- [ ] Build `OrchestrationCanvas` component: accepts dropped nodes, renders edges between connected nodes
- [ ] Every pipeline requires exactly one Start node and one End node (enforced in UI)
- [ ] File Read node: on drop, opens native browser file picker; stores selected filename in node data
- [ ] Build `TopBar` component with "Navigate" branding and theme toggle
- [ ] "Run Pipeline" button visible on canvas toolbar (disabled if pipeline is invalid; stubbed action for now)
- [ ] Apply full color scheme from agents.md to all components
- [ ] Unit tests: NodePalette renders all node types; theme toggle switches theme; canvas accepts drops
- [ ] Integration test: user can drag Start → File Read → End, connect them, and click Run (stub)

### Tests
- Jest + React Testing Library unit tests for each component
- Playwright (or Cypress) integration test: full drag-and-drop pipeline creation flow

### Success Criteria
- `http://localhost:3000/` shows the orchestration canvas with correct colors and fonts
- All unit and integration tests pass
- Theme toggle works and persists across page refresh

---

## Part 4: Fake User Sign-In

**Goal:** Gate the canvas behind a login screen. Hardcoded credentials (`user` / `password`). User can log in and log out. Comprehensive tests.

### Checklist
- [ ] Create `/login` page with username + password form (no registration link)
- [ ] On submit, validate against hardcoded `user` / `password`; on success set a session cookie/localStorage flag and redirect to `/`
- [ ] Middleware (Next.js middleware or layout guard) redirects unauthenticated requests from `/` to `/login`
- [ ] "Log out" button in the top bar clears the session and redirects to `/login`
- [ ] Show a clear error message on invalid credentials (do not reveal which field is wrong)
- [ ] Unit tests: login form validation, error state, success redirect
- [ ] Integration test: full login → canvas → logout → redirected to login flow

### Tests
- Unit: form renders, error on wrong credentials, success on correct credentials
- Integration (Playwright): login with wrong creds shows error; login with correct creds shows canvas; logout returns to login

### Success Criteria
- Hitting `http://localhost:3000/` without being logged in redirects to `/login`
- `user` / `password` grants access; any other input shows an error
- Logout clears session and returns to `/login`
- All tests pass

---

## Part 5: Database Modeling

**Goal:** Propose and document the SQLite schema for the Navigate platform. Get user sign-off before any backend DB code is written.

### Entities
| Table | Key Columns | Notes |
|---|---|---|
| `users` | `id`, `username`, `created_at` | MVP has one user; schema supports multiple |
| `pipelines` | `id`, `user_id`, `name`, `created_at`, `updated_at` | One per user for MVP |
| `nodes` | `id`, `pipeline_id`, `type`, `position_x`, `position_y`, `data` (JSON) | `type` ∈ {start, end, file_read} |
| `edges` | `id`, `pipeline_id`, `source_node_id`, `target_node_id` | Directed connection between nodes |

### Checklist
- [x] Save schema as `docs/schema.json` (machine-readable JSON Schema or plain JSON definition)
- [x] Document rationale in `docs/DATABASE.md`
- [ ] User reviews and approves schema before Part 6 begins

### Success Criteria
- User has approved the schema in writing
- `docs/schema.json` and `docs/DATABASE.md` exist

---

## Part 6: Backend

**Goal:** FastAPI routes to persist and retrieve pipeline state for a given user. SQLite DB created automatically if it does not exist. Thorough backend unit tests.

### API Routes
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/pipeline` | Get the pipeline for the current user (returns nodes + edges) |
| `PUT` | `/api/pipeline` | Save (upsert) the full pipeline state (nodes + edges) |
| `POST` | `/api/pipeline/run` | Execute the pipeline; return results as JSON |

> Auth in this part uses the same hardcoded user (`user_id=1`). Real auth is wired in Part 7.

### Checklist
- [ ] Add SQLAlchemy (or raw `sqlite3`) models matching the approved schema
- [ ] DB is created (tables, seed user) automatically on first startup if it doesn't exist
- [ ] Implement `GET /api/pipeline` — returns current user's pipeline nodes and edges
- [ ] Implement `PUT /api/pipeline` — upserts nodes and edges, replacing prior state
- [ ] Implement `POST /api/pipeline/run` — walks the graph from Start → End, executes File Read node (reads file content from path stored in node data), returns `{"results": [...]}` 
- [ ] Pydantic request/response models for all routes
- [ ] Backend unit tests (pytest) for each route with an in-memory SQLite DB fixture
- [ ] Test: empty pipeline returns empty nodes/edges; save then retrieve round-trips correctly; run returns file content

### Tests
- pytest with `TestClient` from FastAPI; use in-memory SQLite for isolation
- Test each route: happy path + key error cases (missing pipeline, invalid graph)

### Success Criteria
- All pytest tests pass
- DB file is created automatically on first `docker compose up`
- API routes return correct data per the specs above

---

## Part 7: Frontend + Backend Integration

**Goal:** The frontend saves and loads pipeline state from the backend API. The Run button executes the pipeline and shows results. End-to-end tests verify the full flow. The app is a fully persistent orchestration platform.

### Checklist
- [ ] On canvas load (after login), fetch `GET /api/pipeline` and hydrate the React Flow canvas
- [ ] On every meaningful canvas change (node add/move, edge add/remove), debounce and call `PUT /api/pipeline` to persist state
- [ ] "Run Pipeline" button calls `POST /api/pipeline/run`; display results in a panel below or beside the canvas
- [ ] Show loading and error states for all API calls
- [ ] Refreshing the page restores the pipeline from the backend
- [ ] Full end-to-end test (Playwright): login → build pipeline → refresh → pipeline persists → run → results shown
- [ ] Regression tests: theme toggle still works; logout still works; invalid pipeline blocks Run

### Tests
- Playwright e2e: full user journey from login through pipeline run
- Unit: API client functions (fetch pipeline, save pipeline, run pipeline) with mocked fetch

### Success Criteria
- Pipeline state survives a page refresh
- File Read node result (file contents) appears in the results panel after clicking Run
- All unit, integration, and e2e tests pass
- `docker compose up` brings up the complete, working application
