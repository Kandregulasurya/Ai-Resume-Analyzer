import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://localhost:5959/api";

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
