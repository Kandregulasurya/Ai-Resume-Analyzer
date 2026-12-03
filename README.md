# CareerCheck — AI Resume Analyzer

CareerCheck is a full-stack ATS (Applicant Tracking System) analyzer. Upload a
PDF resume, paste the job description you are targeting, and get a structured
report with an ATS score, job-match percentage, matched and missing keywords,
strengths, weaknesses, and prioritized AI recommendations.

PDFs are parsed **in memory** and never stored. There is no account, database
write, or sign-up.

> Built with React 19 + Vite on the frontend and Express 5 + Google Gemini on the
> backend.

---

## Table of contents

- [Features](#features)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [API reference](#api-reference)
- [Analysis response model](#analysis-response-model)
- [AI reliability and performance](#ai-reliability-and-performance)
- [Responsive design and animations](#responsive-design-and-animations)
- [Privacy and security](#privacy-and-security)
- [Quality checks](#quality-checks)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)
- [License](#license)

---

## Features

- **PDF resume parsing** — extracts clean, readable text from text-based PDFs
  (up to 5 MB).
- **Job-specific ATS score** — the score is calculated against the role you
  provide, not generic advice.
- **Job-description required** — enforced in both the UI and the API, because
  the match score depends on it.
- **Skill gap analysis** — separates skills found in the resume from matched and
  missing requirements.
- **AI recommendations** — concrete actions with a title and explanation.
- **ATS formatting checks** — flags structure and parseability problems.
- **Downloadable report** — export the full analysis as a `.txt` file.
- **Refresh-safe results** — the report survives a reload via `sessionStorage`.
- **Fast by default** — typically ~2–5 seconds per analysis.
- **Fully responsive** — dedicated mobile navigation and layouts for phone,
  tablet, and desktop.
- **Animated UI** — page transitions, scroll reveals, animated score ring,
  progress steps, and reduced-motion support.
- **Graceful failure** — clear, mapped error messages for bad input, rate
  limits, network issues, and retired AI models.

## How it works

```
Browser                         API                         Google Gemini
   │                             │                                │
   │  PDF + job description      │                                │
   ├────────────────────────────►│                                │
   │                             │  1. Validate input             │
   │                             │  2. Extract PDF text           │
   │                             │  3. Build structured prompt    │
   │                             ├───────────────────────────────►│
   │                             │                                │
   │                             │  4. JSON analysis              │
   │                             │◄───────────────────────────────┤
   │                             │  5. Normalize response         │
   │  6. JSON analysis           │                                │
   │◄────────────────────────────┤                                │
   │                             │                                │
   │  7. Render report, store    │                                │
   │     in sessionStorage       │                                │
```

1. The user uploads a PDF and pastes the target job description.
2. The frontend validates the file (PDF, ≤ 5 MB) and the description
   (30–8,000 characters).
3. The backend extracts text from the PDF with `pdf-parse`.
4. Gemini receives a strict JSON schema prompt containing the resume and JD.
5. The response is parsed and normalized into a predictable shape, so a slightly
   off-format model reply cannot crash the UI.
6. The frontend renders the report and keeps a copy in `sessionStorage`.

## Tech stack

**Frontend**

| Package | Purpose |
| --- | --- |
| React 19 | UI |
| Vite 7 | Dev server and build |
| React Router 7 | Client-side routing |
| Axios | API client with timeouts and error normalization |
| React Icons | Icons |
| IntersectionObserver + CSS | Scroll reveals and motion |

**Backend**

| Package | Purpose |
| --- | --- |
| Express 5 | HTTP API |
| Multer | In-memory multipart uploads |
| pdf-parse 2 | PDF text extraction |
| @google/generative-ai | Gemini SDK |
| Mongoose 9 | Optional MongoDB health check |
| dotenv | Environment configuration |
| cors | Configurable allowed origins |

## Project structure

```
Ai reasume analyzer/
├── backend/
│   ├── controllers/
│   │   └── resumeController.js   Validation, error mapping, response
│   ├── database/
│   │   └── db.js                 Optional MongoDB connection
│   ├── middleware/
│   │   ├── errorHandler.js       Central JSON error handler
│   │   └── upload.js             Multer memory upload + PDF filter
│   ├── routes/
│   │   └── resumeRoute.js        POST /api/resume/analyze
│   ├── services/
│   │   ├── geminiService.js      Model fallback, prompt, normalization
│   │   ├── normalizeAnalysis.js  Standalone normalizer utility
│   │   └── resumeParser.js       PDF → text
│   ├── .env.example
│   ├── index.js                  Server bootstrap
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── logo.png
│   ├── src/
│   │   ├── Api/
│   │   │   └── resumeApi.js      Axios client + readable errors
│   │   ├── Components/
│   │   │   ├── Ats-score/        Report page (Ats.jsx + Ats.css)
│   │   │   ├── Input/            Upload form (Input.jsx + Input.css)
│   │   │   ├── Poster/           Landing hero
│   │   │   ├── navbar/           Responsive navigation + mobile menu
│   │   │   └── ErrorBoundary.jsx
│   │   ├── Pages/
│   │   │   ├── Home.jsx          Landing page
│   │   │   ├── InputDate.jsx     Analyzer page wrapper
│   │   │   ├── Result.jsx        Result page wrapper
│   │   │   └── NotFound.jsx
│   │   ├── hooks/
│   │   │   └── useScrollReveal.js
│   │   ├── images/
│   │   ├── App.jsx
│   │   ├── App.css               Design tokens + global styles
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
│
├── AI resume analyzer UI designs.png
├── README.md
└── .gitignore
```

> `AI resume analyzer UI designs.png` is the visual design reference used for the
> interface.

## Getting started

### Prerequisites

- Node.js **20 or newer**
- A Google AI Studio API key — <https://aistudio.google.com/app/apikey>
- Optional: a MongoDB instance (only used by the health check)

### 1. Clone the repository

```bash
git clone https://github.com/Kandregulasurya/Ai-Resume-Analyzer.git
cd Ai-Resume-Analyzer
```

### 2. Start the backend

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
```

Open `backend/.env` and set your key:

```env
GEMINI_API_KEY=your_api_key_here
```

Then run:

```bash
npm run dev                 # nodemon, http://localhost:5959
# or
npm start                   # plain node
```

Health check: <http://localhost:5959/api/health>

### 3. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run dev                 # http://localhost:5173
```

The frontend reads `VITE_API_URL`. Development defaults to
`http://localhost:5959/api`; production defaults to the Render API at
`https://ai-resume-analyzer-1-63gl.onrender.com/api`. The API base always
includes the `/api` prefix, so the analyze request resolves to
`POST /api/resume/analyze`.

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5959` | API port |
| `GEMINI_API_KEY` | **Yes** | — | Google AI Studio key |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Force one model; automatic fallbacks still apply |
| `MONGO_URL` | No | — | MongoDB URI, used only for `GET /api/health` |
| `CLIENT_ORIGIN` | No | all origins | Comma-separated allowed CORS origins |

Example with CORS locked down:

```env
PORT=5959
GEMINI_API_KEY=your_api_key_here
CLIENT_ORIGIN=http://localhost:5173
```

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `http://localhost:5959/api` (dev), `https://ai-resume-analyzer-1-63gl.onrender.com/api` (prod) | Base URL of the API; include `/api` |

`frontend/.env.production` points production builds at the Render backend. The
API client also adds `/api` automatically when a deployment sets `VITE_API_URL`
to a bare host such as `https://ai-resume-analyzer-1-63gl.onrender.com`.

## API reference

Base URL: `http://localhost:5959/api`

### `GET /api/health`

Reports server and database status. Never depends on the database.

```json
{
  "success": true,
  "status": "ok",
  "database": "connected",
  "uptime": 42
}
```

`database` is `"disconnected"` when MongoDB is unavailable. The analyzer still
works.

### `POST /api/resume/analyze`

`Content-Type: multipart/form-data`

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `resume` | file | Yes | PDF only, max 5 MB |
| `jobDescription` | text | **Yes** | 30–8,000 characters |

**Success — `200 OK`**

```json
{
  "success": true,
  "analysis": {
    "candidate_name": "John Doe",
    "ats_score": 90,
    "match_score": 92,
    "summary": "Senior frontend engineer with 7 years of experience…",
    "skills": ["React", "TypeScript", "Node.js"],
    "matched_skills": ["React", "TypeScript"],
    "missing_skills": ["GraphQL"],
    "experience_summary": "7 years across fintech and e-commerce…",
    "strengths": ["Strong measurable impact", "Modern stack"],
    "weaknesses": ["Limited testing detail"],
    "suggestions": [
      {
        "title": "Add metrics",
        "detail": "Quantify performance and business impact in each role."
      }
    ],
    "formatting_issues": ["Multi-column layout may confuse parsers"],
    "analyzed_at": "2026-01-01T00:00:00.000Z"
  }
}
```

**Error shape**

```json
{ "success": false, "message": "Human-readable explanation." }
```

| Status | Meaning |
| --- | --- |
| `400` | Missing resume, missing/too-short/too-long JD |
| `413` | File larger than 5 MB |
| `415` | File is not a PDF |
| `422` | PDF contains no extractable text (e.g. scanned image) |
| `429` | Gemini quota / rate limit |
| `502` | Invalid API key or upstream AI failure |
| `503` | AI service unreachable or temporarily busy |
| `500` | Unexpected server error |

### Example request

```bash
curl -X POST http://localhost:5959/api/resume/analyze \
  -F "resume=@resume.pdf;type=application/pdf" \
  -F "jobDescription=Senior Frontend Engineer. React, TypeScript, GraphQL required."
```

## Analysis response model

| Field | Type | Notes |
| --- | --- | --- |
| `candidate_name` | `string \| null` | Extracted from the resume |
| `ats_score` | `number` | 0–100, parseability and keyword coverage |
| `match_score` | `number \| null` | 0–100, alignment with the JD |
| `summary` | `string` | 2–3 sentence professional summary |
| `skills` | `string[]` | Skills explicitly present in the resume |
| `matched_skills` | `string[]` | JD requirements present in the resume |
| `missing_skills` | `string[]` | Important JD requirements not found |
| `experience_summary` | `string` | Short evaluation of experience |
| `strengths` | `string[]` | Evidence-backed strengths |
| `weaknesses` | `string[]` | Gaps and improvement areas |
| `suggestions` | `{ title, detail }[]` | Prioritized actions |
| `formatting_issues` | `string[]` | ATS parseability problems |
| `analyzed_at` | ISO date | Generation timestamp |

All values are normalized server-side, so missing or malformed model fields
become safe defaults instead of breaking the UI.

## AI reliability and performance

Gemini model IDs change and get retired. The backend is built to tolerate that:

- **Fast preferred models first** — `gemini-3.5-flash-lite`,
  `gemini-flash-lite-latest`, then other flash fallbacks.
- **Runtime discovery** — the live model list is fetched once and cached as a
  safety net for retired IDs.
- **Low reasoning effort** — Gemini 3 models run with `thinkingLevel: "low"`,
  which keeps JSON quality high while cutting latency.
- **Strict time budget** — 22 s per model attempt and 50 s for the whole
  analysis, so the API always responds before the 120 s client timeout.
- **No pointless retries** — `429`/`503` models are skipped immediately instead
  of being retried; only network errors get one quick retry.
- **Single normalization pass** — the model output is parsed, repaired if it is
  wrapped in markdown, and normalized once.
- **Honest errors** — failures throw mapped HTTP errors instead of returning a
  fake 0-score report.

Typical measured latency: **2–5 seconds** for a one-page resume and a normal job
description.

## Responsive design and animations

- Breakpoints tuned for phones (~390 px), tablets (~768 px), and desktop.
- Mobile navigation with an animated dropdown, backdrop, Escape-to-close, and
  scroll lock.
- Fluid typography and spacing via `clamp()`.
- Scroll-reveal animations on cards, panels, FAQ items, and sections.
- Animated score ring (count-up) and job-match progress bar.
- Live analysis panel with rotating steps, elapsed timer, and progress bar.
- All motion respects `prefers-reduced-motion`.

## Privacy and security

- Resume PDFs are processed **in memory** and discarded after the request.
- No resume content is written to MongoDB or disk.
- The only persistent browser storage is `sessionStorage` for the latest report.
- `backend/.env` is git-ignored; only `.env.example` is committed.
- API keys are never sent to the frontend.
- CORS can be restricted with `CLIENT_ORIGIN`.

> If you expose this project publicly, rotate your Gemini key and set
> `CLIENT_ORIGIN` to your deployed frontend domain.

## Quality checks

```bash
# Frontend
cd frontend
npm run lint
npm run build

# Backend syntax
cd ../backend
node --check index.js
node --check controllers/resumeController.js
node --check services/geminiService.js
```

## Troubleshooting

**`The AI service rejected the API key`**
Check `GEMINI_API_KEY` in `backend/.env` and confirm the Generative Language API
is enabled for the key.

**`The AI service is rate-limited` (429)**
The free tier has per-minute limits. Wait a moment and retry.

**`The AI service is busy` (503)**
The fallback chain also failed. Retry in a few seconds; if it persists, set
`GEMINI_MODEL` to another available model.

**`Couldn't read any text from this PDF` (422)**
The PDF is a scanned image. Upload a text-based PDF or run OCR first.

**Frontend says it cannot reach the server**
Start the backend on port `5959`, or set `VITE_API_URL` to the correct URL
(including `/api`). When deploying, configure `CLIENT_ORIGIN` on the backend.

**`Route not found: POST /resume/analyze`**
The request omitted the `/api` prefix. The frontend now normalizes the API base
and calls `POST /api/resume/analyze`; make sure `VITE_API_URL` points at the
Render service (with or without `/api`).

**CORS error**
Add the frontend origin to `CLIENT_ORIGIN` (comma-separated) and restart the API.

**MongoDB warning on startup**
Mongo is optional. The analyzer works without it; `/api/health` will report
`"database": "disconnected"`.

**`gemini-2.5-flash` returns 404**
That model is retired for new API keys. The app already prefers `3.5-flash-lite`,
so leave `GEMINI_MODEL` unset unless you want to force a specific model.

## Roadmap

- [ ] DOCX resume support
- [ ] Multi-role comparison (one resume vs several job descriptions)
- [ ] Resume rewrite suggestions with before/after text
- [ ] Shareable report links
- [ ] PDF export of the report
- [ ] User accounts and analysis history

## License

This project is available for personal and educational use. Add a license file
(for example MIT) if you plan to distribute it.

---

**Author:** [Kandregulasurya](https://github.com/Kandregulasurya)
