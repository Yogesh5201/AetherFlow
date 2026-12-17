# AetherFlow — AI-Powered Workflow Automation Platform
## Comprehensive Academic Project Report & System Architecture Specification

---

### **Project Metadata**
- **Project Title:** AetherFlow: Intelligent Workflow Automation Platform with Topological DAG Execution, In-Flight Cancellation, and Defense-in-Depth Architecture
- **Tagline:** *"Your work, on autopilot."*
- **Technology Stack:** Pure Modern JavaScript (ES6+ / JSX), Node.js (v18+ / v22 LTS), Next.js `14.2.15` (App Router), React `18.3.1`, Prisma ORM `5.21.1`, PostgreSQL (`16+`), Tailwind CSS `3.4.14`, `@xyflow/react` `12.3.5`, Recharts `2.13.0`, Google Gemini `2.5 Flash`, Resend API / Nodemailer `10.2.1`
- **Cloud Deployment Topology:** Frontend Proxy on **Vercel** (`vercel.json` + `next.config.mjs` `beforeFiles` `/api/*` rewrites) + Backend & Managed PostgreSQL on **Render** (`render.yaml` Blueprint with `/api/health` readiness probe)
- **Academic Domain:** Distributed Systems, Software Engineering, Cloud Computing, Artificial Intelligence
- **Implementation Policy:** **Strictly Pure JavaScript (Zero TypeScript)** — Designed for transparent code review, instant local compilation, and zero-friction evaluator inspection.

---

## Executive Summary / Abstract

Modern knowledge workers and engineering teams interact with dozens of disparate cloud applications daily, spending an estimated 30–40% of their time performing repetitive glue tasks: fetching repository metrics, polling video feeds, summarizing updates, and dispatching notifications. Existing workflow automation tools (e.g., Zapier, Make, n8n) often require manual node-by-node wiring, opaque proprietary pricing tiers, or heavy boilerplate before proving automation correctness. Furthermore, traditional builders lack **natural-language-to-graph synthesis**, forcing users to construct multi-parameter graphs manually.

**AetherFlow** solves this paradigm by delivering an end-to-end, full-stack workflow orchestration platform engineered around five core pillars:
1. **Natural Language Synthesis:** Users describe workflows in plain English (e.g., *"Every day at 10 PM check my latest YouTube video, generate an AI summary, and send it to Telegram"*). AetherFlow translates this intent into a validated **Directed Acyclic Graph (DAG)** Abstract Syntax Tree (AST) via Google Gemini 2.5 Flash or its deterministic local semantic synthesizer.
2. **Full-Bleed Visual DAG IDE:** Graphs render inside a dedicated canvas powered by `@xyflow/react` v12 (`#0B0D12` obsidian canvas, custom Trigger/Action/Logic nodes, animated edges, slide-out node palette, and collapsible inspector drawer).
3. **Algorithmic Topological Execution & Resilient Interpolation:** The engine computes node in-degrees using **Kahn’s Topological Sorting Algorithm** ($\mathcal{O}(V + E)$), detects and rejects circular dependencies prior to execution, and executes nodes topologically with upstream-aware, case-insensitive runtime variable interpolation (`{{node-2.output.latestVideoTitle}}`, `{{node-3.output.text}}`).
4. **Explicit Consent, Auth Gate & Run Controls:** The Command Studio enforces strict JWT cookie verification (`/api/auth/me`) without auto-login bypasses or prefilled demo passwords. Workflows and cron schedules default to an **inactive/draft state** (`isPublished: false`, `isActive: false`). Running tasks can be stopped in real-time via **"Stop Run"**, aborting outbound HTTP calls through `AbortController` and halting subsequent DAG nodes.
5. **Defense-in-Depth Security & Verified Vault:** Integration credentials are whitespace-sanitized, verified live against official endpoints (with on-demand **Ping** diagnostics and actionable error feedback) prior to authenticated **AES-256-GCM** encryption in PostgreSQL. Outbound HTTP requests pass through an **SSRF Egress Firewall**, and local file operations are isolated inside `storage/sandbox/`.

The system passes **13/13 automated engineering verification tests** (`tests/runner.test.js`) and compiles cleanly across all **38 Next.js App Router routes** (`28/28` prerendered static pages + server-rendered API/dynamic routes).

---

## Table of Contents
1. [AetherFlow in Plain English (The Easy Way)](#1-aetherflow-in-plain-english-the-easy-way)
2. [Technology Stack & Engineering Design System](#2-technology-stack--engineering-design-system)
3. [System Architecture & Execution Lifecycle](#3-system-architecture--execution-lifecycle)
4. [Local Setup & Production Cloud Deployment (Vercel + Render)](#4-local-setup--production-cloud-deployment-vercel--render)
5. [Core Functional Modules](#5-core-functional-modules)
6. [Security & Defense-in-Depth Architecture](#6-security--defense-in-depth-architecture)
7. [Database Design & PostgreSQL Schema](#7-database-design--postgresql-schema)
8. [Algorithmic & Mathematical Foundations](#8-algorithmic--mathematical-foundations)
9. [Verification, Quality Assurance & Build Audit](#9-verification-quality-assurance--build-audit)
10. [Viva Voce & Technical Interview Guide (22 In-Depth Q&As)](#10-viva-voce--technical-interview-guide-22-in-depth-qas)
11. [Limitations & Future Scope](#11-limitations--future-scope)
12. [Conclusion & Academic References](#12-conclusion--academic-references)

---

## 1. AetherFlow in Plain English (The Easy Way)

### 1.1 The Restaurant Kitchen Analogy
To understand AetherFlow without getting lost in distributed-systems terminology, imagine an automated commercial kitchen:
- **The Customer's Request (Natural Language):** You say: *"Check my latest YouTube upload every evening, write a short summary, and message me on Telegram."* You don't write boilerplate REST wrappers or cron daemons manually.
- **The Head Chef / AI Synthesizer:** Google Gemini 2.5 Flash (or the built-in local synthesizer) compiles your request into a clear recipe:
  1. *Step 1 (Trigger):* Scheduled daily trigger fires at the chosen time.
  2. *Step 2 (Action):* Fetch latest channel upload title and URL via YouTube Data API v3 / official RSS feed.
  3. *Step 3 (Action):* Summarize the video metadata using Gemini AI.
  4. *Step 4 (Action):* Format and send the message via the Telegram Bot API.
- **The Recipe Board (Full-Bleed DAG Canvas):** The workflow is rendered visually with directional dependency edges showing exact data flow from trigger to delivery.
- **The Rule of No Loops (Acyclic Graph):** You cannot deliver a dish before cooking it, and you cannot cook an ingredient with itself. Kahn's Algorithm mathematically guarantees zero circular loops before execution starts.
- **Passing Ingredients (Variable Interpolation):** Upstream outputs (such as `{{node-2.output.latestVideoTitle}}` and `{{node-3.output.text}}`) are dynamically resolved at runtime and injected into downstream parameters.
- **The Emergency "Stop Cooking" Bell (In-Flight Cancellation):** Ringing **"Stop Run"** broadcasts an `AbortController` signal that cancels active network requests and stops remaining downstream steps.
- **The Safe Pantry (Security Sandbox):** Local file operations are strictly confined to `storage/sandbox/`, and credential secrets are locked with AES-256-GCM inside PostgreSQL.

### 1.2 In Short
AetherFlow allows engineers and operators to write automations in plain English, edit them on a visual node-graph IDE, verify DAG acyclicity with Kahn's Algorithm, dry-run logic without spending quota, and execute real cloud APIs with real-time cancellation, persistent PostgreSQL observability, and split Vercel/Render cloud deployment.

---

## 2. Technology Stack & Engineering Design System

### 2.1 Core Stack Breakdown
Every layer of AetherFlow is constructed using pure modern JavaScript standards verified directly against [`package.json`](file:///c:/Users/Yogesh%20Kumar/OneDrive/Documents/Desktop/Aether-Flow/package.json):

| Layer | Technology | Version | Purpose & Rationale |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | **Next.js (App Router)** | `14.2.15` | Unified hybrid SSR, static generation, API Route Handlers, and `beforeFiles` reverse-proxy rewrites. |
| **UI Library** | **React** | `18.3.1` | Declarative component architecture with client hooks (`useState`, `useEffect`) and fast reconciliation. |
| **Language Policy** | **Pure JavaScript (ES6+)** | `ES2022+` | **Zero TypeScript**. Zero transpile boilerplate, transparent source review, fast builds. |
| **Styling & Design** | **Tailwind CSS** | `3.4.14` | Utility-first layout backed by HSL + CSS custom property tokens in `globals.css`. |
| **Visual Node Canvas** | **`@xyflow/react`** | `12.3.5` | Interactive node-graph IDE with custom dark nodes, smoothstep edges, minimap, and zoom controls. |
| **Motion & UI Utils** | **`framer-motion` / `clsx`** | `11.11.9` | Subtle interface transitions and accessible component class composition (`class-variance-authority`, `tailwind-merge`). |
| **Icons & Charts** | **`lucide-react` / `recharts`** | `0.453.0` / `2.13.0` | Crisp SVG developer iconography and interactive execution latency/throughput charts. |
| **ORM & Database** | **Prisma ORM + PostgreSQL** | `5.21.1` / `PG 16+` | Relational persistence (`User`, `Workflow`, `WorkflowVersion`, `Schedule`, `Integration`, `Execution`, `ExecutionStep`, `AuditLog`). |
| **Artificial Intelligence**| **Google Gemini 2.5 Flash** | `REST v1beta` | Natural-language DAG generation and text synthesis with OpenAI / local deterministic fallback. |
| **Authentication** | **JWT + bcryptjs + Cookie** | `9.0.2` / `2.4.3` | Stateless HTTP-only `aetherflow_session` cookies and salted password hashing (10 rounds). |
| **Validation** | **Zod + Hook Form** | `3.23.8` / `7.53.1` | Strict schema validation for DAG definitions and client/server forms. |
| **Cryptography** | **Node.js `crypto`** | `Built-in` | Authenticated **AES-256-GCM** encryption with 12-byte random IV and 16-byte auth tags. |
| **Email & Messaging** | **Resend + Nodemailer** | `REST` / `10.2.1` | Live HTML-formatted email delivery (Resend HTTP API & SMTP fallback), plus Telegram, Discord, Slack bots. |
| **Testing Harness** | **Node.js `assert` Runner** | `Built-in` | Zero-dependency automated suite (`tests/runner.test.js`) validating engine, graph math, security, and APIs. |

### 2.2 Neutral Dark Engineering Design System
In the December UI redesign, AetherFlow transitioned from generic black-and-bright-purple SaaS templates to a purpose-built developer platform aesthetic (`src/app/globals.css`), combining Linear's typography restraint, Vercel's monochrome clarity, and n8n's workflow canvas prominence:

| Surface / Token | Hex Value | Usage |
| :--- | :--- | :--- |
| **Main Canvas (`--af-bg`)** | `#0B0D12` | Primary workspace canvas and marketing/auth obsidian backdrop |
| **Sidebar (`--af-sidebar`)** | `#10131A` | Fixed left navigation rail and Studio header surfaces |
| **Card Surface (`--af-surface`)** | `#171B24` | Standard cards, DAG nodes, execution timeline containers |
| **Elevated Panel (`--af-elevated`)** | `#1D2330` | Popovers, dropdowns, inspector drawers, modal dialogs |
| **Structural Border (`--af-border`)** | `#303849` | Hairline component and table separators (`1px`) |
| **Primary / Secondary Ink** | `#F5F7FF` / `#A3AEC1` | High-contrast labels, headings, and muted technical metadata |
| **Primary / Cyan Accents** | `#8B7CFF` / `#45B8D5` | Active states, primary actions, selected DAG nodes, edge flow highlights |
| **Semantic Status** | `#35C995` / `#F0B45E` / `#F47782` | `SUCCEEDED` emerald, `WARNING`/`TEST RUN` amber, `FAILED` rose |

Key architectural UI upgrades across routes:
- **Asymmetric Split Landing Page (`/`)**: Pairs developer-focused hero typography with an interactive live DAG workflow preview centerpiece.
- **Split Auth Architecture (`/login`, `/signup`)**: Removes prefilled credentials and unauthenticated "instant studio" bypasses; the workspace layout (`src/app/app/layout.jsx`) actively verifies `/api/auth/me` before rendering `/app/*`.
- **Command Studio (`/app`)**: Integrates the natural-language workflow synthesizer prompt bar directly alongside compact pipeline metrics, quick-start onboarding, active pipelines, and recent runs.
- **Full-Bleed DAG IDE (`/app/workflows/[id]`, `/app/workflows/new`)**: Removes padded scrolling containers on editor routes (`isEditorRoute` in `src/app/app/layout.jsx`) so the React Flow canvas fills the viewport edge-to-edge with a slide-out node palette and docked property inspector.

---

## 3. System Architecture & Execution Lifecycle

### 3.1 Architectural Flowchart
```mermaid
flowchart TD
    User["Operator (Natural Language / DAG IDE)"] --> Prompt["Prompt: 'Check latest YouTube upload, summarize, alert Telegram'"]
    Prompt --> Synthesizer["AI Synthesizer (Gemini 2.5 Flash / Local AST)"]
    Synthesizer --> AST["Validated Graph Definition (Nodes & Edges + Source Tracking)"]
    AST --> Canvas["Full-Bleed Visual Canvas (@xyflow/react)"]
    
    Canvas --> Validation{"Kahn's DAG Validation"}
    Validation -- "Cycle Detected" --> Reject["Reject with Cycle Error (O(V+E))"]
    Validation -- "Valid Acyclic DAG" --> SaveDraft["Persist Draft in PostgreSQL (isPublished: false)"]
    
    SaveDraft --> TriggerRun{"Operator Triggers Execution"}
    TriggerRun -- "Test Run (Simulation)" --> SimEngine["Execute Realistic Fixtures (isSimulated: true)"]
    TriggerRun -- "Run Workflow (Live)" --> SideEffectCheck{"External Side-Effects?"}
    
    SideEffectCheck -- "Yes" --> ConfirmModal["Operator Explicit Confirmation"]
    ConfirmModal --> ExecEngine["Topological Executor (executor.js)"]
    SideEffectCheck -- "No" --> ExecEngine
    
    ExecEngine --> Debounce["Idempotency Debounce Check (2s)"]
    Debounce --> DecryptCreds["Decrypt User Vault Keys (AES-256-GCM)"]
    DecryptCreds --> KahnSort["Topological Sort Sequence (Kahn's Algorithm)"]
    KahnSort --> AbortSetup["Register AbortController in activeExecutionSignals"]
    
    AbortSetup --> NodeLoop["For Each Node in Topological Order"]
    NodeLoop --> AbortCheck{"Cancelled by Operator?"}
    AbortCheck -- "Yes" --> MarkCancelled["Mark CANCELLED & Abort HTTP Requests"]
    MarkCancelled --> TerminateRun["Execution Status -> CANCELLED"]
    
    AbortCheck -- "No" --> Interpolate["Interpolate Tokens ({{node-k.output.*}} + Case-Insensitive Fallbacks)"]
    Interpolate --> Dispatch["Dispatch to Real Adapter (YouTube, AI, Telegram, GitHub, Email, HTTP, File)"]
    Dispatch --> SSRFGuard{"SSRF & Sandbox Egress Filter"}
    SSRFGuard -- "Private IP / Traversal" --> Block["Throw Security Exception"]
    SSRFGuard -- "Permitted" --> API["Execute External Service / Sandbox I/O"]
    API --> PersistStep["Persist ExecutionStep Payload & Latency in PostgreSQL"]
    PersistStep --> NodeLoop
    
    NodeLoop -- "All Steps Done" --> Complete["Execution Status -> SUCCEEDED"]
    Complete --> Telemetry["Update Execution Trace & Recharts Analytics"]
```

### 3.2 End-to-End 7-Step Lifecycle
1. **Intent Ingestion & Source-Aware AST Compilation:**
   The operator enters an English prompt or composes nodes in the visual canvas. `src/lib/workflow/ai-generator.js` compiles nodes and directed edges into JSON, explicitly tracking producer node IDs (`youtubeNodeId`, `aiNodeId`) so downstream notification nodes reference exact upstream metadata (`{{node-2.output.latestVideoTitle}}`, `{{node-2.output.latestVideoUrl}}`, `{{node-3.output.text}}`).
2. **Mathematical Cycle Verification (Kahn's Algorithm):**
   `src/lib/workflow/validator.js` runs Zod schema checks (`WorkflowDefinitionSchema`), requires at least one Trigger node, builds adjacency/in-degree maps, and rejects any cycle ($A \to B \to C \to A$) in $\mathcal{O}(V + E)$ time.
3. **Draft Storage & Auth Gate Enforcement:**
   New workflows save with `isPublished: false` and schedules with `isActive: false`, preventing unintended background dispatch. Only authenticated users passing JWT session checks (`getSessionUser()`) access Studio endpoints.
4. **Live Credential Verification & AES-256-GCM Decryption:**
   When executing live workflows, `executor.js` decrypts the owner's saved credentials from PostgreSQL via `src/lib/crypto.js` and injects them into `telegram`, `youtube`, `email`, and `ai` execution configs alongside environment defaults.
5. **Topological Execution & Case-Insensitive Variable Resolution:**
   `interpolateVariables()` resolves direct mustache paths (`{{node-2.output.latestVideoTitle}}`) and falls back case-insensitively across prior `stepOutputs` (`latestVideoTitle`, `videoTitle`, `title`, `items[0].title`, `latestVideoUrl`, `url`, `items[0].url`, `text`) so even legacy workflow definitions interpolate reliably without leaving literal `{{...}}` tokens.
6. **Real-Time In-Flight Cancellation:**
   `POST /api/executions/[id]/cancel` triggers `cancelExecution()`, calling `controller.abort()` on the registered `AbortController`. Active `fetch` calls terminate immediately, the execution loop halts remaining steps, and status transitions to `CANCELLED`.
7. **Persistent Auditing & Execution Inspector:**
   Every node records exact start/completion timestamps, `durationMs`, interpolated `input` JSON, `output` JSON, and any error diagnostics in PostgreSQL for inspection on `/app/executions/[id]` and `/app/analytics`.

---

## 4. Local Setup & Production Cloud Deployment (Vercel + Render)

### 4.1 Local Evaluation Setup (PostgreSQL + Next.js)
1. **Start Local PostgreSQL Container:**
   ```bash
   docker compose up -d postgres
   ```
   (`docker-compose.yml` provisions `postgres:16-alpine` on port `5432` with database `aetherflow` and optional `redis:7-alpine` on port `6379`.)
2. **Install Dependencies & Configure `.env`:**
   ```bash
   npm install
   cp .env.example .env
   ```
   Required `.env` entries:
   ```env
   DATABASE_URL="postgresql://postgres:postgrespassword@localhost:5432/aetherflow?schema=public"
   JWT_SECRET="aetherflow_jwt_secret_change_in_production_key_32chars"
   ENCRYPTION_KEY="0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
   PORT=3000
   ```
3. **Sync Schema, Seed Workspace & Run Locally:**
   ```bash
   npx prisma generate
   npx prisma db push
   node prisma/seed.js
   npm run dev
   ```
   Access the Studio at **`http://localhost:3000`**.

### 4.2 Production Cloud Deployment Architecture (Render + Vercel)
AetherFlow ships ready for separated cloud hosting with zero CORS issues or cross-origin cookie breakage:

1. **Backend & Managed PostgreSQL on Render (`render.yaml` Blueprint):**
   - Provisions **`aetherflow-db`**: Render Managed PostgreSQL (`databaseName: aetherflow`, `user: aetherflow`).
   - Provisions **`aetherflow-backend`**: Node.js web service built via `npm install --include=dev && npm run build` (keeping `tailwindcss`, `postcss`, `autoprefixer`, and `prisma` available in production builds), started via `npx prisma db push --skip-generate && node prisma/seed.js && npm start`.
   - Exposes `GET /api/health` (`src/app/api/health/route.js`), which executes `SELECT 1` via Prisma and returns HTTP `200` (`status: "ok", database: "connected"`) or `503` if PostgreSQL is unreachable.
   - Auto-generates cryptographic secrets (`JWT_SECRET`, `ENCRYPTION_KEY`) via Render Blueprint `generateValue: true`.
2. **Frontend Proxy on Vercel (`vercel.json` + `next.config.mjs`):**
   - Vercel deploys the Next.js App Router frontend configured with `BACKEND_URL=https://<your-render-service>.onrender.com`.
   - `next.config.mjs` defines a `beforeFiles` rewrite routing all `/api/:path*` browser traffic seamlessly to `${BACKEND_URL}/api/:path*`, keeping `aetherflow_session` cookies same-origin on the Vercel domain while persisting database records and running DAG executions on Render.

---

## 5. Core Functional Modules

### 5.1 Natural Language Workflow Synthesizer
- **Files:** `src/lib/workflow/ai-generator.js`, `src/app/api/ai/generate/route.js`
- Compiles plain-English prompts into typed Trigger, Logic, and Action nodes.
- Uses Gemini 2.5 Flash when configured, falling back automatically to deterministic pattern synthesis with explicit upstream node ID tracking (`youtubeNodeId`, `aiNodeId`) so multi-step templates interpolate accurately out of the box.

### 5.2 Visual DAG IDE & Config Inspector
- **Files:** `src/app/app/workflows/[id]/page.jsx`, `src/app/app/workflows/new/page.jsx`, `src/components/workflow/*`
- Full-bleed `@xyflow/react` v12 editor supporting node drag/connect, real-time cycle validation (**Validate**), explicit **Test Run** simulation vs. confirmed **Run Workflow** live execution, and slide-over node configuration.

### 5.3 Topological Executor & Variable Engine
- **Files:** `src/lib/workflow/executor.js`, `src/app/api/executions/[id]/cancel/route.js`, `src/app/api/executions/[id]/retry/route.js`
- Runs Kahn's topological execution order, supports retry/backoff (`maxAttempts = 2`), honors real-time cancellation (`activeExecutionSignals`), merges decrypted integration credentials cleanly into node execution context, and interpolates nested variables with case-insensitive upstream fallback matching.

### 5.4 Verified Integration Vault & Ping Diagnostics
- **Files:** `src/app/api/integrations/route.js`, `src/lib/integrations/registry.js`, `src/app/app/integrations/page.jsx`, `src/lib/handlers/*`
- **Live Verification Before Persistence:** On `SAVE`, `POST /api/integrations` trims all whitespace from input credentials (`sanitizeCredentials`), checks required fields, executes `reg.checkStatus(cleanCredentials)` against the real external provider (e.g., Telegram `getMe`, YouTube Data API v3, Gemini `generateContent`, Resend/SMTP, GitHub, Discord, Slack), returns clear HTTP `400` diagnostic errors if invalid, and only then encrypts and persists the credential in PostgreSQL.
- **On-Demand Ping (`TEST`) & Disconnect:** Operators can click **Ping** on any connected integration to re-verify live API reachability on demand, or **Disconnect** to remove stored credentials.
- **10 Modular Action Handlers (`src/lib/handlers/`):**
  `ai.js` (Gemini / OpenAI / local), `youtube.js` (Data API v3 + public XML RSS fallback on search `401`), `telegram.js` (Bot API `sendMessage`), `github.js` (REST v3 repo/issues), `email.js` (Resend API + Nodemailer SMTP + styled HTML templating), `discord.js`, `slack.js`, `http.js` (SSRF-protected egress), `file.js` (sandboxed filesystem I/O), and `browser.js`.

---

## 6. Security & Defense-in-Depth Architecture

### 6.1 Server-Side Request Forgery (SSRF) Egress Defense
In `src/lib/handlers/http.js` and tested interactively at `/app/settings/security` (`/api/security/test-ssrf`):
- Blocks loopback targets (`localhost`, `127.0.0.1`, `::1`).
- Blocks private RFC 1918 IP ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`).
- Blocks link-local cloud metadata endpoints (`169.254.169.254`).

### 6.2 Authenticated AES-256-GCM Credential Encryption
Implemented in [`src/lib/crypto.js`](file:///c:/Users/Yogesh%20Kumar/OneDrive/Documents/Desktop/Aether-Flow/src/lib/crypto.js):
- Normalizes `ENCRYPTION_KEY` via hex decoding (when 64 hex characters are provided) or SHA-256 key derivation.
- Encrypts every integration credential payload using `aes-256-gcm` with a cryptographically random 12-byte IV (`crypto.randomBytes(12)`) and 16-byte authentication tag (`ivHex:authTagHex:cipherHex`). Any database ciphertext tampering causes authentication-tag verification failure.

### 6.3 Sandboxed Filesystem Isolation
Implemented in `src/lib/handlers/file.js`:
- Confines all `LOCAL_FILE_WRITE`, `LOCAL_FILE_READ`, and `LOCAL_FILE_APPEND` operations inside `<project-root>/storage/sandbox/`.
- Normalizes paths via `path.resolve()` and rejects directory traversal payloads (`../../etc/passwd`) with an immediate security exception.

### 6.4 Authentication & Session Protection
Implemented in [`src/lib/auth.js`](file:///c:/Users/Yogesh%20Kumar/OneDrive/Documents/Desktop/Aether-Flow/src/lib/auth.js) and [`src/app/app/layout.jsx`](file:///c:/Users/Yogesh%20Kumar/OneDrive/Documents/Desktop/Aether-Flow/src/app/app/layout.jsx):
- Salted password hashing with `bcryptjs` (10 salt rounds) and strict email/password validation on both client forms and `/api/auth/signup` / `/api/auth/login`.
- Signed JWTs stored in `httpOnly`, `sameSite: "lax"`, `secure: production` cookies (`aetherflow_session`) with 7-day expiry.
- Mandatory Studio route guard (`AppLayout` verifies `/api/auth/me`, redirecting unauthenticated visitors to `/login`).

---

## 7. Database Design & PostgreSQL Schema

Verified against [`prisma/schema.prisma`](file:///c:/Users/Yogesh%20Kumar/OneDrive/Documents/Desktop/Aether-Flow/prisma/schema.prisma) (`datasource db { provider = "postgresql" }`):

```mermaid
erDiagram
    User ||--o{ Workflow : owns
    User ||--o{ Integration : configures
    User ||--o{ AuditLog : generates
    Workflow ||--o{ WorkflowVersion : versions
    Workflow ||--o{ Schedule : scheduled_by
    Workflow ||--o{ Execution : triggers
    Execution ||--o{ ExecutionStep : contains

    User {
        String id PK
        String email UK
        String passwordHash
        String name
        String role
        DateTime createdAt
        DateTime updatedAt
    }

    Workflow {
        String id PK
        String title
        String description
        Boolean isPublished
        String triggerType
        String definition
        String userId FK
    }

    WorkflowVersion {
        String id PK
        String workflowId FK
        Int versionNumber
        String definition
        String changelog
    }

    Schedule {
        String id PK
        String workflowId FK
        String cronExpression
        String timezone
        Boolean isActive
        DateTime nextRunAt
        DateTime lastRunAt
    }

    Integration {
        String id PK
        String userId FK
        String provider
        String name
        String credentials
        String status
        DateTime lastSyncAt
    }

    Execution {
        String id PK
        String workflowId FK
        String workflowTitle
        String status
        String triggeredBy
        Int durationMs
        String inputData
        String outputData
        String errorMessage
        DateTime startedAt
        DateTime completedAt
    }

    ExecutionStep {
        String id PK
        String executionId FK
        String nodeId
        String nodeName
        String nodeType
        String status
        Int durationMs
        String input
        String output
        String errorMessage
    }

    AuditLog {
        String id PK
        String userId FK
        String action
        String resourceType
        String resourceId
        String metadata
    }
```

---

## 8. Algorithmic & Mathematical Foundations

### 8.1 Directed Acyclic Graph (DAG) Formulation
A workflow is formalized as a directed graph $G = (V, E)$, where vertices $V$ denote Trigger, Logic, and Action nodes and edges $E = \{(u, v) \mid u, v \in V\}$ represent sequential execution dependencies. A workflow definition is valid iff $G$ contains at least one Trigger node and zero directed cycles:
$$\forall v \in V, \quad \nexists \text{ non-empty path } v \to \dots \to v$$

### 8.2 Kahn's Algorithm Pseudocode & Complexity
Implemented in [`src/lib/workflow/validator.js`](file:///c:/Users/Yogesh%20Kumar/OneDrive/Documents/Desktop/Aether-Flow/src/lib/workflow/validator.js) (104 lines):
```text
Algorithm: Kahn's Topological Sort & Cycle Detection
Input: Graph G = (V, E)
Output: Validated topological sequence or CycleError

1. Validate JSON schema via Zod (WorkflowDefinitionSchema)
2. Verify |triggerNodes| >= 1
3. Compute in-degree deg^-(v) for each v in V and build adjacency list adj[u]
4. Initialize Queue Q with all v in V where deg^-(v) == 0
5. Initialize visitedCount = 0
6. While Q is not empty:
     u = Q.shift()
     visitedCount = visitedCount + 1
     For each neighbor w in adj[u]:
         deg^-(w) = deg^-(w) - 1
         If deg^-(w) == 0:
             Q.push(w)
7. If visitedCount < |V|:
     Report "Workflow contains a cycle or loop dependency. Workflows must be acyclic."
8. Emit disconnected-node warnings for isolated nodes when |V| > 1
```
- **Time Complexity:** $\mathcal{O}(|V| + |E|)$ — Each node enters the queue at most once and each edge decrements one in-degree counter once.
- **Space Complexity:** $\mathcal{O}(|V| + |E|)$ — Stores vertex set, adjacency list, and in-degree map.

---

## 9. Verification, Quality Assurance & Build Audit

### 9.1 Automated Engineering Test Suite (`npm test`)
Executed cleanly after all fixes against the live PostgreSQL instance (`13 Passed, 0 Failed`):

```text
> aetherflow@1.0.0 test
> node tests/runner.test.js

🧪 Starting AetherFlow Engineering Test Suite (Pure JavaScript)...
  ✅ PASS: Graph Validation: Valid Acyclic Workflow passes
  ✅ PASS: Graph Validation: Cycle Detection with Kahn's Algorithm
  ✅ PASS: Security: SSRF Guard blocks localhost and metadata endpoints
  ✅ PASS: Security: Sandboxed File I/O blocks path traversal and performs safe writes
  ✅ PASS: Integration: GitHub API fetches public repository metadata
  ✅ PASS: Integration: Telegram Handler strictly enforces required Bot Token & Chat ID
  ✅ PASS: Integration: YouTube Handler strictly requires valid API key or OAuth
  ✅ PASS: Action Handler: AI Synthesis generation (Gemini / Local)
  ✅ PASS: Execution Engine: Topologically executes multi-step pipeline passing variables across nodes
  ✅ PASS: Execution Engine: Dry Run / Simulation Mode passes variables without external API credentials
  ✅ PASS: Workflow Controls: Creation defaults to Draft mode (isPublished: false) with zero automatic execution
  ✅ PASS: Run Controls: cancelExecution stops running workflow and transitions to CANCELLED
  ✅ PASS: Schedule Controls: New schedules require explicit activation (isActive: false by default)

========================================
Test Results: 13 Passed, 0 Failed
========================================
```

### 9.2 Route Compilation Audit (`npm run build`)
Verified production bundle output (`prisma generate && next build`) across all **38 App Router routes** (`28/28` prerendered static pages, zero errors):

```text
✓ Compiled successfully
✓ Generating static pages (28/28)

Route (app)                              Size     First Load JS
┌ ○ /                                    47.3 kB         149 kB
├ ○ /_not-found                          876 B          88.3 kB
├ ƒ /api/ai/generate                     0 B                0 B
├ ƒ /api/analytics                       0 B                0 B
├ ƒ /api/auth/login                      0 B                0 B
├ ƒ /api/auth/me                         0 B                0 B
├ ƒ /api/auth/signup                     0 B                0 B
├ ƒ /api/demo/reset                      0 B                0 B
├ ƒ /api/executions                      0 B                0 B
├ ƒ /api/executions/[id]                 0 B                0 B
├ ƒ /api/executions/[id]/cancel          0 B                0 B
├ ƒ /api/executions/[id]/retry           0 B                0 B
├ ƒ /api/health                          0 B                0 B
├ ƒ /api/integrations                    0 B                0 B
├ ƒ /api/schedules                       0 B                0 B
├ ƒ /api/security/test-ssrf              0 B                0 B
├ ƒ /api/workflows                       0 B                0 B
├ ƒ /api/workflows/[id]                  0 B                0 B
├ ƒ /api/workflows/[id]/run              0 B                0 B
├ ƒ /api/workflows/[id]/toggle           0 B                0 B
├ ○ /app                                 7.41 kB         109 kB
├ ○ /app/analytics                       100 kB          195 kB
├ ○ /app/executions                      3.81 kB         106 kB
├ ƒ /app/executions/[id]                 6.21 kB         108 kB
├ ○ /app/integrations                    6.05 kB         108 kB
├ ○ /app/schedules                       5.17 kB         107 kB
├ ○ /app/settings                        4.05 kB         106 kB
├ ○ /app/settings/security               4.13 kB         106 kB
├ ○ /app/templates                       5.74 kB         100 kB
├ ○ /app/workflows                       4.05 kB         106 kB
├ ƒ /app/workflows/[id]                  696 B           177 kB
├ ○ /app/workflows/new                   642 B           177 kB
├ ○ /docs                                6.96 kB         109 kB
├ ○ /features                            6.16 kB         108 kB
├ ○ /integrations                        5.85 kB         108 kB
├ ○ /login                               4.02 kB         106 kB
├ ○ /pricing                             4.47 kB         106 kB
└ ○ /signup                              4.19 kB         105 kB
```

---

## 10. Viva Voce & Technical Interview Guide (22 In-Depth Q&As)

### Q1: What is AetherFlow in one concise paragraph?
**Answer:** AetherFlow is a Pure JavaScript AI workflow automation platform powered by Next.js, Prisma, PostgreSQL, and `@xyflow/react`. Operators describe automations in plain English, edit the compiled Directed Acyclic Graph (DAG) inside a full-bleed canvas IDE, validate acyclicity via Kahn's Algorithm ($\mathcal{O}(V+E)$), and run workflows across verified integrations (YouTube, Gemini AI, Telegram, GitHub, Resend/SMTP, Discord, Slack) with real-time cancellation controls, AES-256-GCM encrypted credentials, and SSRF protection.

### Q2: Why did you choose Kahn’s Algorithm over Depth-First Search (DFS) for topological sorting?
**Answer:** Both run in $\mathcal{O}(V + E)$ time, but Kahn's algorithm uses an iterative in-degree BFS loop rather than recursion, avoiding call-stack overflow on deep workflows in Node.js while detecting cycles automatically whenever `visitedCount < nodes.length`.

### Q3: How do you detect and handle cyclical dependencies (loops)?
**Answer:** `validateWorkflow()` in `src/lib/workflow/validator.js` calculates each node's in-degree from directed edges and peels zero-in-degree vertices iteratively. Any cycle ($A \to B \to C \to A$) keeps non-zero in-degrees, causing `visitedCount < nodes.length` and immediately aborting with an explicit cycle error before execution.

### Q4: What is Server-Side Request Forgery (SSRF) and how does AetherFlow prevent it?
**Answer:** SSRF exploits server-side HTTP calls to reach internal loopback or cloud metadata services. `src/lib/handlers/http.js` parses and validates destination URLs before egress, blocking loopback addresses (`localhost`, `127.0.0.1`, `::1`), RFC 1918 private networks, and cloud metadata IPs (`169.254.169.254`). Evaluators can test this live on `/app/settings/security`.

### Q5: How are third-party credentials protected in PostgreSQL?
**Answer:** Credentials are encrypted in `src/lib/crypto.js` using authenticated **AES-256-GCM** with a unique 12-byte cryptographic random IV and a 16-byte integrity auth tag (`ivHex:authTagHex:cipherHex`). Secrets are also trimmed and verified live against external APIs before persistence so broken keys fail fast with clear error messages.

### Q6: How does variable passing between nodes work — and how do you handle mismatched upstream node IDs or casing?
**Answer:** `src/lib/workflow/executor.js` maintains a `stepOutputs` dictionary indexed by node ID. `interpolateVariables()` first checks direct paths (`{{node-2.output.latestVideoTitle}}`). If a token targets an intermediate node (such as an AI summary node sitting between YouTube and Telegram) or uses mismatched casing, case-insensitive fallbacks scan upstream `stepOutputs` for `latestVideoTitle`, `videoTitle`, `title`, `items[0].title`, `latestVideoUrl`, `url`, `items[0].url`, and synthesized `text`. Additionally, `src/lib/workflow/ai-generator.js` explicitly binds YouTube metadata references to the YouTube producer node ID.

### Q7: What is the difference between "Test Run" and "Run Workflow"?
**Answer:** **Test Run** executes the DAG in simulation mode (`isSimulation: true`), passing realistic structured payloads between nodes to verify graph ordering and variable interpolation without spending external API quotas or dispatching real messages. **Run Workflow** executes live external HTTP/API handlers using encrypted user vault credentials and fails honestly if credentials are missing or invalid.

### Q8: How does in-flight execution cancellation work?
**Answer:** Each live run registers an `AbortController` inside `activeExecutionSignals`. Clicking **"Stop Run"** calls `POST /api/executions/[id]/cancel` -> `cancelExecution()`, firing `controller.abort()`. Active HTTP dispatches abort immediately, the topological loop stops before launching subsequent steps, and PostgreSQL persists the `CANCELLED` state.

### Q9: Why did you build this in Pure JavaScript rather than TypeScript?
**Answer:** Pure Modern JavaScript (ES6+ with React JSX + Zod runtime schemas) lets examiners inspect source modules directly, avoids type-transpile overhead during deployment builds, and keeps local/CI execution deterministic.

### Q10: How does AetherFlow handle database persistence across local development and cloud production?
**Answer:** `prisma/schema.prisma` targets **PostgreSQL** (`provider = "postgresql"`). Locally, `docker-compose.yml` launches `postgres:16-alpine` on port 5432; in production on Render, `render.yaml` provisions managed `aetherflow-db` and injects `DATABASE_URL` automatically while running `prisma db push` and idempotent seeding on startup.

### Q11: How does Natural Language workflow synthesis work when Gemini API is offline or unconfigured?
**Answer:** `src/lib/workflow/ai-generator.js` queries Google Gemini 2.5 Flash using strict JSON DAG instructions when a Gemini key (env or saved Integration Vault key) is available. If unconfigured or rate-limited, an automatic **Local Semantic Synthesizer** compiles prompts deterministically using intent extraction and explicit producer-node wiring.

### Q12: How do you prevent duplicate executions from double-clicks?
**Answer:** `src/app/api/workflows/[id]/run/route.js` checks PostgreSQL for any active `RUNNING` execution created within the last 2 seconds for the same `workflowId` and returns `409 Conflict` if detected.

### Q13: How does the Cron Scheduler enforce explicit user consent?
**Answer:** Newly created schedules default to `isActive: false`. They never fire automatically until an operator explicitly activates them via **Resume** in `/app/schedules`.

### Q14: How does AetherFlow handle transient external API failures?
**Answer:** `executor.js` executes each action inside a bounded retry loop (`maxAttempts = 2`) with exponential delay while aborting immediately if `abortController.signal.aborted` becomes true.

### Q15: How does user authentication work and how is the Control Studio protected?
**Answer:** `src/lib/auth.js` hashes passwords with `bcryptjs` (10 rounds) and issues signed JWTs inside `httpOnly`, `sameSite: "lax"` cookies (`aetherflow_session`). Both `/login` and `/signup` have no prefilled passwords or auto-login shortcuts, and `src/app/app/layout.jsx` verifies `/api/auth/me` before rendering any `/app/*` workspace route.

### Q16: What is the time and space complexity of Kahn's Algorithm?
**Answer:** Both time and space complexity are $\mathcal{O}(|V| + |E|)$, where $|V|$ is vertex count and $|E|$ is directed edge count.

### Q17: How does the filesystem sandbox prevent path traversal attacks?
**Answer:** `src/lib/handlers/file.js` resolves target paths relative to `storage/sandbox/` via `path.resolve()` and throws a security error if the resolved path leaves the sandbox prefix.

### Q18: How does Integration verification & Ping work?
**Answer:** In `src/app/api/integrations/route.js`, `POST` trims every credential value and executes `reg.checkStatus()` against the provider API *before* saving to PostgreSQL, preventing broken tokens from showing `CONNECTED`. Clicking **Ping** runs a live health check on demand.

### Q19: How are Login and Signup inputs validated?
**Answer:** React client forms sanitize emails (trim + lowercase) and validate email regex and password rules cleanly, while `/api/auth/login` and `/api/auth/signup` enforce server-side validation and `bcryptjs` verification so API callers cannot bypass constraints.

### Q20: How does YouTube integration handle Google's 401 search-endpoint API-key restriction?
**Answer:** In `src/lib/handlers/youtube.js`, if YouTube Data API search returns HTTP 401 ("API keys not supported on search"), the handler falls back to the channel's official public YouTube RSS/Atom XML feed (`https://www.youtube.com/feeds/videos.xml?channel_id=...`), extracting authentic video titles, IDs, and links reliably.

### Q21: Why do you deploy Frontend on Vercel and Backend on Render instead of keeping everything on one server?
**Answer:** Vercel serves edge-cached static Next.js frontend assets globally, while Render runs a persistent Node.js server connected to Managed PostgreSQL (`aetherflow-db`) for long-lived DAG runs and database connection stability. Using Next.js `beforeFiles` rewrites in `next.config.mjs` forwards `/api/*` from Vercel to Render seamlessly, preserving same-origin session cookies without CORS headaches.

### Q22: If the examiner asks to open one core algorithmic file and explain it, which file should I open?
**Answer:** Open **`src/lib/workflow/validator.js`** (104 lines). Its `validateWorkflow()` function cleanly implements **Kahn's Topological Sort & Cycle Detection** ($\mathcal{O}(V + E)$) over real workflow DAG definitions.

---

## 11. Limitations & Future Scope

1. **Dedicated Queue Workers (`BullMQ` / Redis):** `docker-compose.yml` already provisions Redis 7 (`redis:7-alpine`), enabling future offloading of high-concurrency background DAG runs from Next.js route handlers to distributed worker processes.
2. **Full OAuth2 Authorization Code Flow:** Integrations currently authenticate via validated API keys, Bot tokens, App Passwords (SMTP), and Webhooks. Adding browser OAuth2 consent callbacks for Google Workspace / Slack workspaces is planned when a fixed custom domain is attached.
3. **Conditional Branching Nodes:** Adding `IF / ELSE` expression router nodes to skip or fork execution branches dynamically at runtime.

---

## 12. Conclusion & Academic References

AetherFlow connects natural-language intent cleanly to deterministic, observable workflow execution. By combining AI/heuristic DAG synthesis, Kahn's topological validation, case-insensitive runtime variable interpolation, live credential verification, authenticated AES-256-GCM encryption, SSRF egress filtering, and a separated PostgreSQL/Render/Vercel cloud topology, the platform satisfies both university capstone academic rigor and production deployment standards.

### Academic & Technical References:
1. **Kahn, A. B. (1962).** *"Topological sorting of large networks."* Communications of the ACM, 5(11), 558–562.
2. **National Institute of Standards and Technology (NIST).** *Special Publication 800-38D: Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM).*
3. **OWASP Foundation.** *OWASP Top 10: Server-Side Request Forgery (SSRF).* https://owasp.org/Top10/A10_2021-Server-Side_Request_Forgery_%28SSRF%29/
4. **Google DeepMind / AI Studio.** *Gemini 2.5 Flash Model Documentation & REST API.* https://ai.google.dev/
5. **Prisma Technologies.** *Prisma ORM Architecture & PostgreSQL Connector.* https://www.prisma.io/docs
6. **xyflow / React Flow.** *Custom Node Graphs & Interactive DAG Canvas Documentation.* https://reactflow.dev/

---
*Updated report synchronized with commit history through `35b1608` (PostgreSQL + Render/Vercel cloud topology, Neutral Dark Engineering UI redesign, Auth Guard, Integration Vault Ping & live verification, and YouTube/Telegram interpolation fixes).*
