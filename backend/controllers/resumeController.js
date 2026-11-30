const { extractResumeText } = require("../services/resumeParser");
const { analyzeResumeWithJD } = require("../services/geminiService");

const MAX_JD_LENGTH = 8000;
const MIN_JD_LENGTH = 30;

const mapAiError = (error) => {
  const message = String(error?.message || "");
  const status = error?.status || error?.statusCode;

  if (status === 401 || status === 403 || /api key/i.test(message)) {
    return {
      status: 502,
      message:
        "The AI service rejected the API key. Please check GEMINI_API_KEY in the backend .env file.",
    };
  }
  if (status === 429 || /quota|rate limit/i.test(message)) {
    return {
      status: 429,
      message:
        "The AI service is rate-limited right now. Please wait a moment and try again.",
    };
  }
  if (status === 400 && /safety|blocked/i.test(message)) {
    return {
      status: 422,
      message:
        "The request was blocked by the AI safety filter. Please try a different resume or job description.",
    };
  }
  if (
    /fetch failed|network|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN/i.test(message)
  ) {
    return {
      status: 503,
      message:
        "Couldn't reach the AI service. Check the server's internet connection and try again.",
    };
  }
  if (status && status >= 400 && status < 500) {
    return { status, message: message || "The analysis could not be completed." };
  }
  if (status === 503 || error?.statusCode === 503) {
    return {
      status: 503,
      message:
        message || "The AI service is busy right now. Please try again in a few seconds.",
    };
  }
  return null;
};

const analyzeResume = async (req, res, next) => {
  try {
    const { jobDescription } = req.body || {};
    const jd = typeof jobDescription === "string" ? jobDescription.trim() : "";

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a resume PDF.",
      });
    }

    if (!jd) {
      return res.status(400).json({
        success: false,
        message:
          "Please paste the job description. The ATS score and match are calculated against the role you are applying for.",
      });
    }

    if (jd.length < MIN_JD_LENGTH) {
      return res.status(400).json({
        success: false,
        message:
          "The job description is too short. Add the role requirements so the analysis has enough context.",
      });
    }

    if (jd.length > MAX_JD_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Job description is too long. Keep it under ${MAX_JD_LENGTH} characters.`,
      });
    }

    const resumeText = await extractResumeText(req.file.buffer);
    const analysis = await analyzeResumeWithJD(resumeText, jd);

    return res.status(200).json({
      success: true,
      analysis,
    });
  } catch (error) {
    const mapped = mapAiError(error);
    if (mapped) {
      return res.status(mapped.status).json({
        success: false,
        message: mapped.message,
      });
    }

    if (/couldn't read any text|Empty PDF/i.test(error.message || "")) {
      return res.status(422).json({
        success: false,
        message: error.message,
      });
    }

    return next(error);
  }
};

module.exports = { analyzeResume, MAX_JD_LENGTH };
