# CareerCheck — AI Resume Analyzer

CareerCheck scores a resume against a job description using Google Gemini. It
extracts text from a PDF, asks the model for a structured ATS assessment, and
renders a readable report with matched/missing skills, strengths, weaknesses and
prioritized recommendations.

## Architecture

```
frontend/                    React 19 + Vite SPA
  src/Pages/                 Home, InputDate (upload), Result, NotFound
  src/Components/            Navbar, Hero, Upload form, Report, ErrorBoundary
  src/Api/resumeApi.js       Axios client + error normalization
backend/                     Express 5 API
  index.js                   App bootstrap, CORS, health check, error handlers
  routes/resumeRoute.js      POST /api/resume/analyze
  controllers/               Request validation + AI error mapping
  services/                  PDF extraction, Gemini client, response normalization
  middleware/                Multer upload + central error handler
```

- PDFs are processed **in memory** and never persisted.
- MongoDB is optional. The analyzer works when the database is unavailable;
  `/api/health` reports the connection state.
- Gemini model IDs are discovered at runtime, so retiring a model does not
  break analysis.

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env      # then fill in GEMINI_API_KEY
npm install
npm run dev               # http://localhost:5959
```

Environment variables:

| Variable         | Required | Description                                      |
| ---------------- | -------- | ------------------------------------------------ |
| `PORT`           | no       | API port (default `5959`)                        |
| `MONGO_URL`      | no       | Mongo connection string (health check only)      |
| `GEMINI_API_KEY` | yes      | Google AI Studio API key                         |
| `GEMINI_MODEL`   | no       | Force a specific model; otherwise auto-discovered |
| `CLIENT_ORIGIN`  | no       | Comma-separated allowed CORS origins             |

### 2. Frontend

```bash
cd frontend
cp .env.example .env      # VITE_API_URL=http://localhost:5959/api
npm install
npm run dev               # http://localhost:5173
```

## API

### `GET /api/health`

```json
{ "success": true, "status": "ok", "database": "connected", "uptime": 42 }
```

### `POST /api/resume/analyze`

`multipart/form-data`

| Field            | Type | Required | Notes                          |
| ---------------- | ---- | -------- | ------------------------------ |
| `resume`         | file | yes      | PDF, max 5 MB                  |
| `jobDescription` | text | no       | Max 8,000 chars                |

Success:

```json
{
  "success": true,
  "analysis": {
    "candidate_name": "John Doe",
    "ats_score": 78,
    "match_score": 86,
    "summary": "…",
    "skills": ["React"],
    "matched_skills": ["React"],
    "missing_skills": ["TypeScript"],
    "experience_summary": "…",
    "strengths": ["…"],
    "weaknesses": ["…"],
    "suggestions": [{ "title": "…", "detail": "…" }],
    "formatting_issues": ["…"],
    "analyzed_at": "2026-01-01T00:00:00.000Z"
  }
}
```

Errors always return `{ "success": false, "message": "…" }` with an appropriate
status code (`400`, `413`, `415`, `422`, `429`, `502`, `503`).

## Quality checks

```bash
cd frontend && npm run build && npx eslint .
cd backend  && node --check index.js
```

## Notes

- If the Mongo host cannot be resolved the API still starts and logs a warning.
- Scanned/image-only PDFs cannot be parsed; the API returns a clear `422`.
- `pdf-parse` page markers (`-- 1 of 2 --`) are stripped before analysis.
- The result page survives a refresh using `sessionStorage`.
