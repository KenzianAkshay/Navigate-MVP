# Navigate — Database Design

## Engine

SQLite, stored at `data/navigate.db` (mounted as a Docker volume so data survives container restarts). The file is created automatically on first startup if it does not exist.

## Tables

### users
Stores registered users. The MVP seeds a single row (`id=1, username="user"`) on startup. The schema intentionally supports multiple users so future multi-user support requires no migration.

No password column — MVP authentication is hardcoded client-side and does not touch the database.

### pipelines
One pipeline per user for MVP (enforced by the API, not the schema). Stores a name and timestamps. `updated_at` is refreshed on every `PUT /api/pipeline` call.

### nodes
Each row is one canvas node. The `id` is the React Flow node ID (a string like `node_1`) generated client-side. `type` is one of `start`, `end`, `fileRead`. `data` is a JSON text column holding type-specific fields:

| Node type | data fields |
|-----------|-------------|
| start     | `{}` |
| end       | `{}` |
| fileRead  | `{"fileName": "...", "content": "..."}` |

File content is stored inline for MVP (acceptable for local SQLite; revisit if files become large).

### edges
Each row is one directed connection. Both `source_node_id` and `target_node_id` reference `nodes.id`. Cascade deletes ensure edges are removed when their nodes are removed.

## Save Strategy

`PUT /api/pipeline` performs a full replace:
1. Delete all existing nodes and edges for the user's pipeline (cascade handles edges).
2. Insert the new set of nodes, then edges.

This keeps the API surface simple — the client always sends the complete current state. Partial updates are not needed for MVP.

## Startup Sequence

On first request (or via a startup event), the backend:
1. Creates the DB file if missing.
2. Runs `CREATE TABLE IF NOT EXISTS` for all four tables.
3. Upserts the seed user (`id=1, username="user"`).

## Future Considerations

- Add a `password_hash` column to `users` for real authentication.
- Lift the one-pipeline-per-user constraint by exposing pipeline CRUD endpoints.
- Move large file content out of the `data` column into a separate `files` table or object storage.
