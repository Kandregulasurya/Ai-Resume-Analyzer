const { GoogleGenerativeAI } = require("@google/generative-ai");

/**
 * Gemini models are retired and rate-limited over time, so we try a short,
 * ordered list of fast models. `GEMINI_MODEL` (env) always wins, then the
 * known-good fast models, then anything discovered live from the API.
 */
const PREFERRED_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash",
];

const MAX_CANDIDATES = 6;
const REQUEST_TIMEOUT_MS = 22_000; // per model attempt
const REQUEST_BUDGET_MS = 50_000; // whole analysis must finish under this
const NETWORK_RETRIES = 1; // retry the same model only on network errors

let client;
let discoveredModels = null;
let discoveryPromise = null;

const getApiKey = () => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    const error = new Error(
      "AI service is not configured. Add GEMINI_API_KEY to the backend .env file."
    );
    error.statusCode = 503;
    throw error;
  }
  return key;
};

const getClient = () => {
  if (!client) client = new GoogleGenerativeAI(getApiKey());
  return client;
};

const errorStatus = (error) =>
  error?.status || error?.statusCode || error?.response?.status;

const isModelNotFound = (error) =>
  errorStatus(error) === 404 ||
  /no longer available|not found|not supported/i.test(String(error?.message || ""));

const isNetworkError = (error) => {
  const message = String(error?.message || "");
  const code = String(error?.cause?.code || error?.code || "");
  return /fetch failed|network|socket hang up|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|timeout/i.test(
    `${message} ${code}`
  );
};

const isRetryableServerError = (error) => {
  const status = errorStatus(error);
  const message = String(error?.message || "");
  return (
    [429, 500, 502, 503, 504].includes(status) ||
    /high demand|overloaded|temporarily|rate limit|quota|unavailable/i.test(message)
  );
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Live model discovery — only used as a safety net for retired models. */
const discoverModels = () => {
  if (discoveryPromise) return discoveryPromise;

  discoveryPromise = (async () => {
    try {
      const { default: axios } = await import("axios");
      const response = await axios.get(
        "https://generativelanguage.googleapis.com/v1beta/models",
        { params: { key: getApiKey() }, timeout: 8_000 }
      );

      const available = (response.data?.models || [])
        .filter((model) =>
          model.supportedGenerationMethods?.includes("generateContent")
        )
        .map((model) => String(model.name || "").replace(/^models\//, ""))
        .filter(Boolean)
        .filter((name) => !/image|audio|tts|embedding|transcribe|robotics|computer-use|deep-research|lyria/i.test(name));

      const flash = available.filter((name) => /flash/i.test(name));
      discoveredModels = [...flash, ...available];
    } catch {
      // Allow a later request to retry discovery (e.g. server started offline).
      discoveredModels = [];
      discoveryPromise = null;
    }

    return discoveredModels;
  })();

  return discoveryPromise;
};

// Warm the cache in the background so the first request is not delayed.
discoverModels().catch(() => {});

const candidateModels = () => {
  const list = [];
  const add = (name) => {
    const cleaned = String(name || "").trim();
    if (cleaned && !list.includes(cleaned)) list.push(cleaned);
  };

  add(process.env.GEMINI_MODEL);
  PREFERRED_MODELS.forEach(add);
  (discoveredModels || []).forEach(add);

  return list.slice(0, MAX_CANDIDATES);
};

/** Build the Gemini prompt. The job description is required. */
const buildPrompt = (resumeText, jobDescription) => {
  const jd = String(jobDescription || "").trim();
  return `You are a senior technical recruiter and ATS (Applicant Tracking System) expert.
Analyze the resume against the job description and return a rigorous, honest assessment.

<job_description>
${jd}
</job_description>

<resume>
${resumeText}
</resume>

Rules:
- "ats_score" is 0-100 for parseability, keyword coverage, structure, and measurable impact.
- "match_score" is 0-100 for alignment with the job description.
- Base every claim only on the resume text. Never invent experience or skills.
- "skills" must list skills explicitly present in the resume.
- "matched_skills" are important requirements from the job description that are in the resume.
- "missing_skills" are important requirements from the job description that are not in the resume.
- Keep arrays concise (3-10 items). Do not return markdown, code fences, or commentary.
- Return ONLY valid JSON matching this schema:
{
  "candidate_name": string | null,
  "ats_score": number,
  "match_score": number,
  "summary": string,
  "skills": [string],
  "matched_skills": [string],
  "missing_skills": [string],
  "experience_summary": string,
  "strengths": [string],
  "weaknesses": [string],
  "suggestions": [{ "title": string, "detail": string }],
  "formatting_issues": [string]
}
`;
};

/** Turn the AI's raw text into a predictable shape (crash-proof). */
const normalizeAnalysis = (raw) => {
  const source = raw && typeof raw === "object" ? raw : {};
  const clamp = (value) =>
    Math.max(0, Math.min(100, Math.round(Number(value) || 0)));

  const toArray = (value) => {
    if (Array.isArray(value)) {
      return value
        .map((item) => (typeof item === "string" ? item.trim() : ""))
        .filter(Boolean);
    }
    if (typeof value === "string" && value.trim()) {
      return value
        .split(/\n|,|;/)
        .map((item) => item.trim())
        .filter(Boolean);
    }
    return [];
  };

  const toText = (value, fallback = "") => {
    if (typeof value === "string") return value.trim();
    if (value == null) return fallback;
    return String(value).trim();
  };

  const suggestions = Array.isArray(source.suggestions)
    ? source.suggestions
        .map((item) => {
          if (typeof item === "string") return { title: item.trim(), detail: "" };
          if (item && typeof item === "object") {
            const title = toText(item.title || item.suggestion || item.text);
            const detail = toText(item.detail || item.description);
            if (!title && !detail) return null;
            return { title: title || "Suggestion", detail };
          }
          return null;
        })
        .filter(Boolean)
    : [];

  return {
    candidate_name: source.candidate_name
      ? toText(source.candidate_name)
      : null,
    ats_score: clamp(source.ats_score),
    match_score:
      source.match_score === null || source.match_score === undefined
        ? null
        : clamp(source.match_score),
    summary: toText(source.summary, "No summary was generated."),
    skills: toArray(source.skills),
    matched_skills: toArray(source.matched_skills),
    missing_skills: toArray(source.missing_skills),
    experience_summary: toText(
      source.experience_summary || source.experience,
      "No experience summary."
    ),
    strengths: toArray(source.strengths),
    weaknesses: toArray(source.weaknesses),
    suggestions,
    formatting_issues: toArray(source.formatting_issues || source.formatting),
    analyzed_at: new Date().toISOString(),
  };
};

/** Parse model output even if it wraps JSON in markdown or stray prose. */
const parseJsonResponse = (text) => {
  const cleaned = String(text || "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  if (!cleaned) throw new Error("The AI service returned an empty response.");

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) {
      throw new Error("The AI service did not return valid JSON.");
    }
    return JSON.parse(cleaned.slice(start, end + 1));
  }
};

const friendlyFailure = (lastError) => {
  const status = errorStatus(lastError);

  if (status === 429 || /quota|rate limit/i.test(String(lastError?.message || ""))) {
    const error = new Error(
      "The AI service is rate-limited right now. Please wait a moment and try again."
    );
    error.statusCode = 429;
    return error;
  }

  if (status === 401 || status === 403) {
    const error = new Error(
      "The AI service rejected the API key. Please check GEMINI_API_KEY in the backend .env file."
    );
    error.statusCode = 502;
    return error;
  }

  const error = new Error(
    "The AI service is busy right now. Please try again in a few seconds."
  );
  error.statusCode = 503;
  return error;
};

/** Main entry point — tries fast models in order within a strict time budget. */
const analyzeResumeWithJD = async (resumeText, jobDescription) => {
  const genAI = getClient();
  const prompt = buildPrompt(resumeText, jobDescription);

  // Refresh the model list in the background; it is only a safety net.
  if (!discoveredModels?.length) discoverModels().catch(() => {});

  const candidates = candidateModels();
  const deadline = Date.now() + REQUEST_BUDGET_MS;

  if (!candidates.length) {
    const error = new Error(
      "No supported Gemini model is available for this API key. Check that the Generative Language API is enabled."
    );
    error.statusCode = 503;
    throw error;
  }

  let lastError;

  for (const modelName of candidates) {
    if (Date.now() >= deadline) break;

    // Gemini 3 models think by default. Keeping reasoning "low" makes the
    // structured analysis much faster without hurting JSON quality.
    const generationConfig = {
      temperature: 0.25,
      responseMimeType: "application/json",
      maxOutputTokens: 4096,
    };
    if (/gemini-3/i.test(modelName) && !/image/i.test(modelName)) {
      generationConfig.thinkingConfig = { thinkingLevel: "low" };
    }

    for (let attempt = 0; attempt <= NETWORK_RETRIES; attempt++) {
      const remaining = deadline - Date.now();
      if (remaining <= 500) break;

      try {
        const model = genAI.getGenerativeModel({ model: modelName, generationConfig });
        const result = await model.generateContent(prompt, {
          timeout: Math.min(REQUEST_TIMEOUT_MS, remaining),
        });
        const text = result?.response?.text?.();

        if (!text) throw new Error("The AI service returned an empty response.");

        return normalizeAnalysis(parseJsonResponse(text));
      } catch (error) {
        lastError = error;

        if (isModelNotFound(error)) break; // retired → next candidate
        if (isNetworkError(error) && attempt < NETWORK_RETRIES) {
          await sleep(500);
          continue; // same model, one quick retry
        }
        // Busy / rate-limited models will not recover instantly, so move on.
        if (isRetryableServerError(error)) break;
        break;
      }
    }
  }

  throw friendlyFailure(lastError);
};

module.exports = { analyzeResumeWithJD, normalizeAnalysis, buildPrompt };
