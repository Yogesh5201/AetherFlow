# AetherFlow — AI-Powered Workflow Automation Platform

> **“Your work, on autopilot.”**

AetherFlow is an intelligent, production-minded workflow automation platform engineered in **Pure Modern JavaScript (ES6+ / React JSX)**. It bridges human intent and deterministic execution: users express complex automations in plain English, inspect and modify the compiled Directed Acyclic Graph (DAG) on an interactive canvas, and execute the workflow with topological dependency resolution, dynamic parameter interpolation, in-flight cancellation controls, and granular step observability.

Designed for university capstones, placement interviews, and technical reviews, AetherFlow prioritizes algorithmic rigor (Kahn’s Topological Sorting $\mathcal{O}(V+E)$), defense-in-depth security (SSRF egress filter, AES-256-GCM encryption, sandboxed file isolation), explicit operator consent, and strict honesty regarding real vs. simulated execution.

---

## 🌟 Key Highlights & Engineering Features

- **Pure Modern JavaScript**: 100% clean ES6+ and React JSX with **zero TypeScript friction**, ensuring transparent review, rapid compilation, and instant evaluation.
- **Natural Language Workflow Synthesizer**: Converts human instructions (e.g., *"Query GitHub for facebook/react, analyze momentum with AI, and alert Discord"*) into a validated DAG Abstract Syntax Tree (AST) using Google Gemini 2.5 Flash, backed by an offline local semantic synthesizer.
- **Interactive Visual Canvas**: Drag-and-drop node graph builder built on `@xyflow/react` v12, featuring custom Trigger, Action, and Logic nodes, animated connection edges, minimap, pan/zoom controls, and a slide-over configuration drawer.
- **Topological DAG Execution Engine**: Evaluates nodes strictly in topological order using **Kahn’s Algorithm**, detects and rejects cyclical dependencies, resolves dynamic tokens (`{{node-2.output.latestVideoUrl}}`), and persists granular step durations and payloads.
- **Explicit Execution Consent & Run Controls**:
  - **Draft-by-Default**: Creating, compiling, or editing a workflow never triggers execution automatically (`isPublished: false`).
  - **Side-Effect Confirmation**: Workflows containing live external dispatches require explicit operator confirmation before execution.
  - **In-Flight Cancellation**: Stop running workflows in real-time (`Stop Run`). In-flight HTTP dispatches are aborted via `AbortController` and subsequent DAG steps are gracefully terminated.
  - **Duplicate Run Prevention**: 2-second idempotency debounce lock prevents accidental double-click submissions.
- **Dual Execution Modes (Honest Engineering)**:
  - **Run Workflow (Live)**: Invokes official third-party APIs (YouTube v3, GitHub REST, Telegram Bot, Resend Email). If credentials are missing, reports honest, actionable errors rather than simulating fake delivery.
  - **Test Run (Simulation Mode)**: Safely flows realistic mock fixtures through all DAG nodes to verify variable passing and logic flow without mutating external services or exhausting API quotas. Clearly tagged everywhere with `TEST RUN` / `[SIMULATED]` badges.
- **Zero-Plaintext Security & SSRF Defense**:
  - Integration credentials stored via **AES-256-GCM** authenticated encryption with unique 12-byte IVs and 16-byte authentication tags.
  - Outbound HTTP requests actively block loopback (`127.0.0.1`), private subnets (RFC 1918), and cloud metadata endpoints (`169.254.169.254`).
  - File operations strictly sandboxed to `storage/sandbox/` with path traversal defense (`../../etc/passwd` blocked).
- **Timezone-Aware Cron Scheduler**: Recurring cron daemons start inactive by default. Operators can Pause, Resume, Edit cron expressions and IANA timezones, or Delete schedules with confirmation.
- **Comprehensive Observability**: Full execution traces, wall duration counters, intermediate inputs/outputs, and failure diagnostics powered by SQLite and Recharts.

---

## 🏗️ System Architecture

```
aetherflow/
├── prisma/
│   ├── schema.prisma          # Prisma ORM schema (SQLite dev.db / PostgreSQL ready)
│   └── seed.js                # Database seeder with sample workflows & execution telemetry
├── src/
│   ├── app/
│   │   ├── (marketing)/       # Landing page (/), Features, Integrations, Pricing, Docs
│   │   ├── (auth)/            # Login (/login), Signup (/signup)
│   │   ├── app/               # Authenticated Workspace Shell
│   │   │   ├── layout.jsx     # Sidebar, Topbar ("Engineering Workspace"), Command Palette (⌘K)
│   │   │   ├── page.jsx       # Command Studio (AI Prompt, Metrics, Automation Quick Start)
│   │   │   ├── workflows/     # Workflow library & React Flow visual builder
│   │   │   ├── templates/     # Curated blueprint gallery with prerequisites
│   │   │   ├── executions/    # Execution timeline, variable viewer, step inspector & Stop Run
│   │   │   ├── integrations/  # Credential configuration modal & real health probes
│   │   │   ├── schedules/     # Timezone-aware cron manager (Pause, Resume, Edit, Delete)
│   │   │   ├── analytics/     # Real-time throughput and duration charts (Recharts)
│   │   │   └── settings/      # Profile & live SSRF Egress Sandbox (/settings/security)
│   │   └── api/               # 29 REST Route Handlers (Workflows, Executions, Cancel, AI, Integrations)
│   ├── components/
│   │   ├── layout/            # Sidebar, Topbar, CommandPalette (Ctrl/Cmd+K)
│   │   ├── workflow/          # Custom React Flow nodes, node palette, config drawer
│   │   └── ui/                # Accessible design system primitives (Card, Badge, Button, Input)
│   └── lib/
│       ├── auth.js            # JWT session cookies & bcrypt password hashing
│       ├── crypto.js          # Authenticated AES-256-GCM credential encryption
│       ├── db.js              # Prisma Client singleton
│       ├── handlers/          # Real API adapters (YouTube, Telegram, GitHub, Email, File, HTTP, AI)
│       ├── integrations/      # Centralized integration registry & status probes
│       └── workflow/          # Kahn's DAG validator, topological executor, cancel engine & token interpolator
├── storage/
│   └── sandbox/               # Securely isolated filesystem directory for safe file I/O
├── tests/
│   └── runner.test.js         # Automated test suite (13/13 Passed: Kahn's DAG, SSRF, APIs, Cancel, Schedules)
├── PROJECT_REPORT.md          # Comprehensive Academic Project Submission Report & Viva Guide
└── package.json               # Dependencies & build scripts
```

---

## 🚀 Quick Start & Local Setup

### Prerequisites
- **Node.js**: v18.x, v20.x, or v22.x
- **npm**: v9+ or v10+

### 1. Install Dependencies
```bash
npm install
```

### 2. Start PostgreSQL & Configure Environment Variables
Start PostgreSQL via Docker Compose (or provide any hosted PostgreSQL `DATABASE_URL`):
```bash
docker compose up -d postgres
```
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Ensure the database and security keys are set:
```env
DATABASE_URL="postgresql://postgres:postgrespassword@localhost:5432/aetherflow?schema=public"
JWT_SECRET="aetherflow_jwt_secret_change_in_production_key_32chars"
ENCRYPTION_KEY="0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
PORT=3000

# Optional live services (if left blank, Test Run Mode works out-of-the-box):
GEMINI_API_KEY=""
RESEND_API_KEY=""
```

### 3. Initialize Database & Seed Demo Data
Push the Prisma PostgreSQL schema and seed the demo workspace:
```bash
npx prisma generate
npx prisma db push
node prisma/seed.js
```

### 4. Start Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🔑 Demo Account Credentials

For placement reviews and evaluator testing:
- **Email**: `demo@aetherflow.dev`
- **Password**: `password123`

*(You can also register a fresh account at `/signup` at any time).*

---

## 🧪 Representative Sample Workflows

When the database is seeded, three representative workflows are pre-configured:

### 1. YouTube Video Digest & Telegram Dispatch
- **Pipeline:** `Manual Trigger` $\to$ `YouTube Data API v3 (Get Video)` $\to$ `Gemini 2.5 Flash (AI Summary)` $\to$ `Telegram Bot (Markdown Message)`.
- **Variable Passing:** Passes `{{node-2.output.videoTitle}}` and `{{node-2.output.viewCount}}` into the AI prompt, then passes `{{node-3.output.text}}` and `{{node-2.output.latestVideoUrl}}` to Telegram.
- **Testing:** 
  - Click **"Test Run"** to evaluate variable passing without consuming YouTube quota or requiring a bot token.
  - Click **"Run Workflow"** to execute against the real YouTube and Telegram APIs (requires credentials in `/app/integrations`).

### 2. GitHub Repo Activity to Discord Digest
- **Pipeline:** `Manual Trigger` $\to$ `GitHub REST API (Get Repo: facebook/react)` $\to$ `Gemini AI (Momentum Analysis)` $\to$ `Discord Webhook (Rich Embed)`.
- **Live Capability:** Public GitHub repository lookup executes **live with zero credentials required**! Discord dispatch can be tested live with any Discord webhook URL or in Test Run mode.

### 3. Weekly Automated Digest & Local Sandboxed Backup
- **Pipeline:** `Schedule (0 9 * * 1)` $\to$ `HTTP Telemetry (Open-Meteo)` $\to$ `Gemini AI (Weekly Digest)` $\to$ `Sandboxed Local File Write (storage/sandbox/weekly-digest.json)` $\to$ `Resend Email Report`.
- **Security Demonstration:** Writes strictly to `storage/sandbox/` and triggers outbound HTTP protected by the SSRF Egress Guard.

---

## 🛡️ Live Demonstration Walkthrough for Evaluators

1. **Sign In**: Navigate to `/login` and enter `demo@aetherflow.dev` / `password123`.
2. **Command Studio**: At `/app`, review the **Automation Quick Start**, system health indicators, 100% success rate, and active pipelines.
3. **Natural Language Synthesis**: Enter in the prompt bar:
   > *"Every morning, check latest commits on facebook/react repository, generate an executive summary with AI, and write a backup to disk."*  
   Click **"Synthesize Pipeline"** to compile the DAG onto the visual canvas without triggering execution.
4. **Visual Graph Builder**: At `/app/workflows/[id]`, inspect the topologically arranged nodes, edit parameters in the slide-over drawer, and click **"Validate"** to run Kahn’s algorithm DAG cycle check.
5. **Test Run**: Click **"Test Run"** to flow data through all nodes safely. Inspect step durations, interpolated variables, and the `TEST RUN` badge.
6. **Execution Cancellation**: Run a workflow with delay/network steps and click **"Stop Run"** at `/app/executions/[id]`. Verify that in-flight requests abort and the run status transitions to `CANCELLED`.
7. **Schedule Management**: Go to `/app/schedules`. Click **"Resume"** to activate a schedule, click **Edit** to modify cron expressions (`0 9 * * 1`) or timezones, and click **Delete** with confirmation.
8. **Test the SSRF Egress Sandbox**: Navigate to **Settings $\to$ Security & Egress** (`/app/settings/security`). Click **"Test Loopback (127.0.0.1)"** or **"Test AWS Metadata (169.254.169.254)"** to observe the live firewall blocking dangerous egress.

---

## 🔬 Automated Engineering Test Suite

Run the standalone verification suite:
```bash
npm test
```

### Test Coverage (13/13 Passing):
1. **Graph Validation:** Valid acyclic workflow passes Kahn's sort.
2. **Cycle Detection:** Directed cycle ($N_1 \to N_2 \to N_3 \to N_2$) correctly identified and rejected.
3. **SSRF Guard:** Blocks `127.0.0.1` loopback and `169.254.169.254` cloud metadata endpoints.
4. **Sandboxed File I/O:** Performs safe writes and rejects path traversal (`../../etc/passwd`).
5. **GitHub API Handler:** Fetches public repository metadata from GitHub REST API.
6. **Telegram Handler:** Enforces required Bot Token and Chat ID without fake simulation.
7. **YouTube Handler:** Validates API Key / OAuth requirements.
8. **AI Synthesis Engine:** Validates Google Gemini 2.5 Flash and local fallback.
9. **Topological Multi-Step Engine:** Executes multi-step pipeline passing variables across nodes.
10. **Simulation Mode Engine:** Executes DAG in Test Run mode, tags outputs with `isSimulated: true`, and verifies token interpolation without external side effects.
11. **Workflow Controls:** Workflow creation defaults to Draft mode (`isPublished: false`) with zero automatic execution.
12. **Run Controls:** `cancelExecution` terminates in-flight execution, stops subsequent steps, and marks status as `CANCELLED`.
13. **Schedule Controls:** New schedules start inactive (`isActive: false`), enforcing explicit operator consent.

---

## 📦 Production Build & Cloud Deployment (Render + Vercel)

### 1. Deploy Backend & PostgreSQL on Render (`render.yaml`)
1. In Render Dashboard, click **New → Blueprint** and select this GitHub repository.
2. Render reads [`render.yaml`](render.yaml) to provision:
   - **`aetherflow-db`**: Managed PostgreSQL database
   - **`aetherflow-backend`**: Node.js web service (`buildCommand: npm install && npm run build`, `startCommand: npx prisma db push --skip-generate && node prisma/seed.js && npm start`, health check `/api/health`)
3. Optionally add `GEMINI_API_KEY`, `OPENAI_API_KEY`, `RESEND_API_KEY`, or SMTP variables in Render's Environment settings.
4. Copy your Render service URL (e.g., `https://aetherflow-backend.onrender.com`).

### 2. Deploy Frontend on Vercel (`vercel.json`)
1. In Vercel Dashboard, click **Add New → Project** and import this GitHub repository.
2. Under **Environment Variables**, add:
   - `BACKEND_URL` = `https://aetherflow-backend.onrender.com` (your Render URL, no trailing slash)
3. Click **Deploy**. [`next.config.mjs`](next.config.mjs) automatically proxies `/api/*` requests to Render via `beforeFiles` rewrites (preserving same-origin cookies and avoiding CORS).

To verify production compilation locally:
```bash
npm run build
npm start
```

---

## 📋 Honest Engineering Disclosures & Known Limitations

- **Default Database**: Uses SQLite for zero-dependency local evaluation. For enterprise high-concurrency deployments (>5,000 req/sec), PostgreSQL is supported via Prisma schema.
- **OAuth Callback Flow**: Integrations currently accept secure long-lived API tokens and webhooks. Full automated OAuth2 code exchange for Google accounts requires a public domain with HTTPS callback URLs.
- **Third-Party Rate Limits**: Unauthenticated GitHub public API requests are subject to GitHub's 60 req/hour IP limit; AetherFlow includes graceful rate-limit handling and cached fallbacks for continuous demonstration.

---

## 📄 Academic Project Report & Viva Voce Guide

A complete, 45KB+ formal academic project report formatted for college submission, capstone viva defense, and technical interviews is included:
👉 **[PROJECT_REPORT.md](file:///c:/Users/Yogesh%20Kumar/OneDrive/Documents/Desktop/Aether-Flow/PROJECT_REPORT.md)**

*Includes complete working explanation, architectural block diagrams, mathematical formulas, tech stack breakdown, and 15 in-depth Viva Voce Questions & Answers.*

---
*Built with modern software engineering principles, algorithmic rigor, and honest architectural design.*

---

## License

Licensed under the **Apache License 2.0** — Copyright 2026 Yogesh Kumar. See [LICENSE](LICENSE).
