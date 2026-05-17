# Navigate Orchestration Platform

## Business Requirements

This project is about building a drag and drop orchestration platform. Various connectors, called as "nodes" can be connected
with each other to orchestrate a pipeline. Every Pipeline will have a mandatory start and end node. The name of the platform is "Navigate" and should be displayed as top left of the page


### User Story Backlog

#### US 1.1 File Read Node
The file read node should be available in the connectors palette. On dropping the file read node onto the canvas it should give the option to choose a file from the host machine filesystem via the browser's native file picker. The node should take the output of the previous node as input.

#### US 1.2 Display results
When clicking on Run pipeline button, the results should be displayed as preview in the application

#### US 1.3 LLM Node
The node gives the option to select a model provider (OpenAI, Anthropic) and configure: model name, API key (masked after entry with a Change button), system prompt, user prompt (supports `{{input}}` to inject the previous node's output), and output mode. Supported output modes are Text, JSON, and Markdown. JSON mode instructs the LLM to return valid JSON only and strips any markdown code fences from the response. Markdown mode instructs the LLM to format its response in Markdown. The node highlights (pulses) while executing during a pipeline run. Output is displayed in the results preview pane with provider/model/outputMode metadata.


## Limitations

For the MVP, there will only be a user sign in (hardcoded to 'user' and 'password') but the database will support multiple users for future.

For the MVP, there will only be 1 orchestration canvas per signed in user.

For the MVP, this will run locally (in a docker container)

## Technical Decisions

- NextJS frontend
- Python FastAPI backend; Next.js runs as a separate Node process, FastAPI serves the API at /api
- Two separate Docker containers (frontend + backend) managed by docker compose
- Use "uv" as the package manager for python in the Docker container
- Use SQLLite local database for the database, creating a new db if it doesn't exist
- Start and Stop server scripts for Mac, PC, Linux in scripts/


## Color Scheme

Core Surfaces
Main Background: #161B22 — Primary canvas and global navigation.

Panel Background: #1D222E — Sidebars and context-sensitive panels.

Borders: #2F363D — Subtle UI divisions and container outlines.

Interaction & Accents
Primary Accent: #38D39F — "Review" actions, active toggles, and success states.

Warning/Highlight: #FFD166 — Node selection glow and critical path labels.

Workflow Elements
Node Container: #2A2F3D — Standard background for canvas nodes.

Wait Action: #4D4077 — Specific identifier for time-based workflow steps.

Typography
High Emphasis: #FFFFFF — Headers and primary interaction text.

Medium Emphasis: #8B949E — Descriptions, breadcrumbs, and placeholder text.

Low Emphasis: #6E7681 — Inactive states and metadata.

## Fonts and Themes
-Support Dark and Light theme with a toggle switch
-Use Lato as fonts
-Use a professional, enterprise platform & user friendly, giving a impression of a low code platform  like theme

## Coding standards

1. Use latest versions of libraries and idiomatic approaches as of today
2. Keep it simple - NEVER over-engineer, ALWAYS simplify, NO unnecessary defensive programming. No extra features - focus on simplicity.
3. Be concise. Keep README minimal. IMPORTANT: no emojis ever
4. When hitting issues, always identify root cause before trying a fix. Do not guess. Prove with evidence, then fix the root cause.

## Working documentation

All documents for planning and executing this project will be in the docs/ directory.
Please review the docs/PLAN.md document before proceeding.