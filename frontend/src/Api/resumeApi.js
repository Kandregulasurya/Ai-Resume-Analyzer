import axios from "axios";

const DEV_API_URL = "http://localhost:5959/api";
const PROD_API_URL = "https://ai-resume-analyzer-1-63gl.onrender.com/api";

/**
 * The backend mounts every route under /api (for example
 * POST /api/resume/analyze). Accept both a full API URL
 * (https://host/api) and a bare service URL (https://host) so a missing
 * "/api" in the deployment environment cannot cause a 404 route mismatch.
 */
const normalizeApiBaseUrl = (value) => {
  const fallback = import.meta.env.PROD ? PROD_API_URL : DEV_API_URL;
  const base = (value?.trim() || fallback).replace(/\/+$/, "");

  return /\/api$/i.test(base) ? base : `${base}/api`;
};

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  // The backend stops itself well before this, so this only guards against a
  // genuinely stalled connection.
  timeout: 120_000,
  headers: { Accept: "application/json" },
});

/**
 * Turn any axios/backend error into a single readable message.
 */
export const getApiErrorMessage = (error) => {
  if (error?.code === "ECONNABORTED" || /timeout/i.test(error?.message || "")) {
    return "The analysis took longer than expected. Please check your internet connection and try again.";
  }

  if (!error?.response) {
    if (
      error?.message &&
      !/network error|failed to fetch|fetch failed/i.test(error.message)
    ) {
      return error.message;
    }
    return `Can't reach the server at ${API_BASE_URL}. Make sure the backend is running.`;
  }

  const data = error.response.data;
  if (typeof data === "string" && data.trim()) return data;
  if (data?.message) return data.message;
  if (data?.error) return data.error;

  if (error.response.status === 413) return "File is too large (max 5 MB).";
  if (error.response.status === 415) return "Only PDF files are supported.";

  return "Something went wrong while analyzing your resume. Please try again.";
};

/**
 * Upload a resume + optional job description for analysis.
 */
export const analyzeResume = async (file, jobDescription = "") => {
  const formData = new FormData();
  formData.append("resume", file);
  formData.append("jobDescription", jobDescription);

  const response = await api.post("/resume/analyze", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  if (!response.data?.success || !response.data?.analysis) {
    throw new Error(
      response.data?.message || "The server returned an unexpected response."
    );
  }

  return response.data.analysis;
};

export default api;
