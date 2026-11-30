const clampScore = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(100, Math.round(number)));
};

const toStringArray = (value) => {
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

const toStringValue = (value, fallback = "") => {
  if (typeof value === "string") return value.trim();
  if (value == null) return fallback;
  return String(value).trim();
};

const normalizeSuggestions = (value) => {
  const list = Array.isArray(value) ? value : value ? [value] : [];

  return list
    .map((item) => {
      if (typeof item === "string") {
        return { title: item.trim(), detail: "" };
      }
      if (item && typeof item === "object") {
        const title = toStringValue(item.title || item.suggestion || item.text);
        const detail = toStringValue(item.detail || item.description);
        return title || detail ? { title: title || "Suggestion", detail } : null;
      }
      return null;
    })
    .filter(Boolean);
};

/**
 * Coerce the AI response into a predictable, crash-proof shape.
 * This keeps the UI resilient even if the model drifts from the schema.
 */
const normalizeAnalysis = (raw) => {
  const source = raw && typeof raw === "object" ? raw : {};

  const matchScore =
    source.match_score === null || source.match_score === undefined
      ? null
      : clampScore(source.match_score);

  return {
    candidate_name: source.candidate_name
      ? toStringValue(source.candidate_name)
      : null,
    ats_score: clampScore(source.ats_score),
    match_score: matchScore,
    summary: toStringValue(
      source.summary,
      "No summary was generated for this resume."
    ),
    skills: toStringArray(source.skills),
    matched_skills: toStringArray(source.matched_skills),
    missing_skills: toStringArray(source.missing_skills),
    experience_summary: toStringValue(
      source.experience_summary || source.experience,
      "No experience summary was generated."
    ),
    strengths: toStringArray(source.strengths),
    weaknesses: toStringArray(source.weaknesses),
    suggestions: normalizeSuggestions(source.suggestions),
    formatting_issues: toStringArray(
      source.formatting_issues || source.formatting
    ),
    analyzed_at: new Date().toISOString(),
  };
};

module.exports = { normalizeAnalysis };
