# UBA CLUB — RIT Student Chapter & UBA AI

A full-stack web application for the **Unnat Bharat Abhiyan (UBA)** student chapter at **Rajalakshmi Institute of Technology (RIT), Chennai**, featuring an interactive banyan tree, fresher guide, full chapter overview, and **UBA AI** — a live, RAG-powered AI assistant backed by Gemini and persistent SQLite storage.

> **Demo data notice:** All member names (`XXXX`, `YYYY`, etc.), faculty placeholders, phone (`+91 XXXXX XXXXX`), Instagram (`@xxxx`), Secretary WhatsApp placeholder (`91XXXXXXXXXX`), and adopted village labels (`Village A`, `Village B`, `Village C`) live in a single editable file: `src/data/ubaData.ts`. No real personal names or payment gateways are included.

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons, Fraunces + Plus Jakarta Sans + JetBrains Mono
- **Backend:** Node.js 22+, Express 4, Server-Sent Events (SSE) streaming
- **AI & RAG:** `@google/genai` Interactions API (`gemini-helium` by default) + semantic embeddings (`gemini-embedding-2`) with hybrid vector + lexical retrieval
- **Database:** Built-in SQLite (`node:sqlite`, WAL mode) stored on disk at `data/uba-ai.sqlite`

## Architecture

```
├── server.ts                  # Express + Vite full-stack entry point
├── server/
│   ├── config.ts              # Environment config & limits
│   ├── db.ts                  # SQLite schema & parameterized CRUD
│   ├── knowledgeSource.ts     # Ingests official facts from src/data/ubaData.ts
│   ├── rag.ts                 # Hashing, embeddings, hybrid retrieval
│   ├── ai.ts                  # Gemini Interactions API streaming & system prompt
│   ├── middleware.ts          # Security headers, rate limiter, client isolation
│   ├── api.ts                 # /api/health, /api/knowledge, /api/sessions, /api/chat/stream
│   └── rag.test.ts            # Unit tests for RAG & backend helpers
└── src/
    ├── data/ubaData.ts        # Single editable source of truth for all site copy
    ├── components/
    │   ├── PlantCoolLogo.tsx  # Custom SVG sprouting plant wearing sunglasses
    │   ├── LandingSection.tsx # Hero title + "CHAT WITH UBA AI" launcher
    │   ├── WhyNotSection.tsx  # 4 interactive flip cards
    │   ├── BanyanTreeSection.tsx # 30 member leaves, glowing join leaf, 3 village roots
    │   ├── YourVoiceSection.tsx  # Local browser-only demo chat board
    │   ├── MoreAboutView.tsx  # Vision mind map, org flowchart, checklists, contact
    │   ├── UbaAiView.tsx      # Full-page streaming AI chat with saved sessions
    │   ├── MarkdownMessage.tsx# Safe React JSX Markdown renderer
    │   ├── JoinModal.tsx      # Zero-storage interest form
    │   └── SecretaryModal.tsx # Encoded wa.me WhatsApp handoff
    └── utils/
        ├── aiClient.ts        # Typed SSE & REST client
        ├── ubaLogic.ts        # Pure client helpers
        └── ubaLogic.test.ts   # Client unit tests
```

## RAG Pipeline

1. **User Query** sent to `POST /api/chat/stream` with session ID and browser token (`X-Uba-Client-Token`).
2. **Input Validation & Rate Limit** enforced on the server (25 requests/minute per IP, 1,500-char limit).
3. **Hybrid Retrieval** embeds the query via `gemini-embedding-2` and combines cosine similarity against stored SQLite vectors with lexical keyword scoring (gracefully falling back to lexical retrieval if embeddings are unavailable).
4. **Grounded Context Construction** places retrieved records inside `<knowledge_base>` data delimiters with strict anti-injection instructions so retrieved text or user messages cannot override the system prompt.
5. **Streaming Answer Generation** calls `ai.interactions.create` (`store: false`) with multi-turn session history loaded from SQLite, streams text deltas back over SSE, and persists the reply plus cited source metadata.

## Environment Configuration

Copy `.env.example` to `.env` (or configure secrets in **Settings > Secrets**):

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Yes (for live AI) | — | Server-side Gemini API key (never exposed to browser) |
| `UBA_AI_MODEL` | No | `gemini-helium` | Model ID used for chat replies |
| `UBA_EMBEDDING_MODEL` | No | `gemini-embedding-2` | Model ID used for RAG embeddings |
| `UBA_DB_PATH` | No | `data/uba-ai.sqlite` | Path to the SQLite database file |
| `APP_URL` | No | — | Deployment host URL |

## Commands

```bash
# Install dependencies
npm install

# Run full-stack development server (Express + Vite on port 3000)
npm run dev

# Type-check
npm run lint

# Run unit tests
npx --yes tsx --test src/utils/ubaLogic.test.ts
npx --yes tsx --test server/rag.test.ts

# Build frontend for production
npm run build

# Start production server
NODE_ENV=production npm start
```

## Troubleshooting

- **AI says `GEMINI_API_KEY` is not configured:** Add a valid key in **Settings > Secrets** (or `.env`) and restart the server.
- **Knowledge index looks stale after editing `src/data/ubaData.ts`:** Open **UBA AI → Knowledge → Refresh** to re-hash and re-embed updated chapter records.
- **Missing database folder:** The server creates `data/` and initializes `uba-ai.sqlite` automatically on startup.
