import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaFileArrowUp,
  FaXmark,
  FaCircleCheck,
  FaSpinner,
  FaArrowRight,
  FaWandMagicSparkles,
  FaLock,
  FaTriangleExclamation,
  FaBrain,
  FaMagnifyingGlassChart,
  FaGaugeHigh,
  FaFileLines,
} from "react-icons/fa6";
import { analyzeResume, getApiErrorMessage } from "../../Api/resumeApi";
import "./Input.css";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_JD_LENGTH = 8000;
const MIN_JD_LENGTH = 30;
const RESULT_STORAGE_KEY = "careercheck:analysis";

const ANALYSIS_STEPS = [
  { icon: FaFileLines, label: "Reading your resume", hint: "Extracting text and sections from your PDF" },
  { icon: FaMagnifyingGlassChart, label: "Matching the job description", hint: "Comparing your skills with the role requirements" },
  { icon: FaGaugeHigh, label: "Calculating your ATS score", hint: "Checking keywords, structure and measurable impact" },
  { icon: FaBrain, label: "Writing recommendations", hint: "Prioritising the changes that matter most" },
];

const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const validateFile = (file) => {
  if (!file) return "Please choose a PDF file.";
  const isPdf =
    file.type === "application/pdf" || /\.pdf$/i.test(file.name || "");
  if (!isPdf) return "Only PDF files are supported.";
  if (file.size === 0) return "That file is empty. Please choose another PDF.";
  if (file.size > MAX_FILE_SIZE) return "File is too large. The maximum size is 5 MB.";
  return null;
};

const validateJobDescription = (value) => {
  const jd = value.trim();
  if (!jd) {
    return "Please paste the job description. The ATS score is calculated against the role you are applying for.";
  }
  if (jd.length < MIN_JD_LENGTH) {
    return "The job description is too short. Add the role requirements so the analysis has enough context.";
  }
  if (jd.length > MAX_JD_LENGTH) {
    return `Job description is too long. Keep it under ${MAX_JD_LENGTH} characters.`;
  }
  return null;
};

export const Input = () => {
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const fileInputRef = useRef(null);
  const progressRef = useRef(null);
  const navigate = useNavigate();

  // Rotate through the analysis steps + tick an elapsed timer while loading,
  // so the wait feels alive instead of frozen.
  useEffect(() => {
    if (!loading) {
      setStepIndex(0);
      setElapsed(0);
      return undefined;
    }

    const started = Date.now();
    const stepTimer = setInterval(() => {
      setStepIndex((current) =>
        current < ANALYSIS_STEPS.length - 1 ? current + 1 : current
      );
    }, 1800);
    const clockTimer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - started) / 1000));
    }, 1000);

    // Keep the live progress in view without yanking the page around.
    progressRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });

    return () => {
      clearInterval(stepTimer);
      clearInterval(clockTimer);
    };
  }, [loading]);

  const handleFile = (nextFile) => {
    if (!nextFile) return;
    const validationError = validateFile(nextFile);
    if (validationError) {
      setError(validationError);
      setFile(null);
      return;
    }
    setError("");
    setFile(nextFile);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (loading) return;
    handleFile(event.dataTransfer.files?.[0]);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    setSubmitted(true);

    const fileError = validateFile(file);
    if (fileError) {
      setError(fileError);
      return;
    }

    const jdError = validateJobDescription(jd);
    if (jdError) {
      setError(jdError);
      return;
    }

    setError("");
    setLoading(true);

    try {
      const analysis = await analyzeResume(file, jd.trim());
      try {
        sessionStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(analysis));
      } catch {
        // Storage can be unavailable in private mode; navigation state still works.
      }
      navigate("/result", { state: { result: analysis }, replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const jdInvalid = submitted && Boolean(validateJobDescription(jd));

  return (
    <main className="analyze-page">
      <div className="analyze-aurora" aria-hidden="true" />

      <div className="container analyze-shell">
        <header className="analyze-head" data-reveal>
          <span className="eyebrow">
            <FaWandMagicSparkles aria-hidden="true" />
            New analysis
          </span>
          <h1>Analyze your resume</h1>
          <p>
            Upload your resume and add the job description. Your ATS score and
            match are calculated against that exact role.
          </p>
        </header>

        <ol className="stepper" aria-label="Analysis progress" data-reveal style={{ "--reveal-delay": "80ms" }}>
          <li className="step is-active">
            <span className="step-dot">1</span>
            <span>Upload</span>
          </li>
          <li className="step-line" aria-hidden="true" />
          <li className={`step ${loading ? "is-active" : ""}`}>
            <span className="step-dot">2</span>
            <span>Analyze</span>
          </li>
          <li className="step-line" aria-hidden="true" />
          <li className={`step ${loading ? "" : "step-pending"}`}>
            <span className="step-dot">3</span>
            <span>Results</span>
          </li>
        </ol>

        <form
          className="analyze-card"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={loading}
          data-reveal
          style={{ "--reveal-delay": "140ms" }}
        >
          {error && (
            <div className="alert alert-error" role="alert">
              <FaTriangleExclamation aria-hidden="true" />
              <span>{error}</span>
              <button
                type="button"
                className="alert-close"
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                <FaXmark aria-hidden="true" />
              </button>
            </div>
          )}

          <section className="form-section">
            <div className="section-label">
              <h2>Upload resume</h2>
              <span className="required-tag">Required</span>
            </div>

            <div
              className={`dropzone ${dragging ? "is-dragging" : ""} ${
                file ? "has-file" : ""
              } ${submitted && !file ? "has-error" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                if (!loading) setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                id="resume-file"
                type="file"
                accept="application/pdf,.pdf"
                aria-label="Upload your resume as a PDF"
                className="sr-only"
                onChange={(e) => {
                  handleFile(e.target.files?.[0]);
                  setSubmitted(false);
                }}
                disabled={loading}
              />

              {file ? (
                <div className="file-chip">
                  <span className="file-chip-icon">
                    <FaCircleCheck aria-hidden="true" />
                  </span>
                  <div className="file-chip-meta">
                    <strong title={file.name}>{file.name}</strong>
                    <span>{formatFileSize(file.size)} · PDF</span>
                  </div>
                  <button
                    type="button"
                    className="file-remove"
                    onClick={handleRemoveFile}
                    aria-label={`Remove ${file.name}`}
                    disabled={loading}
                  >
                    <FaXmark aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <>
                  <span className="dropzone-icon" aria-hidden="true">
                    <FaFileArrowUp />
                  </span>
                  <h3>Drag &amp; drop your resume here</h3>
                  <p>or choose a file from your device</p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                  >
                    Choose file
                  </button>
                  <span className="dropzone-hint">PDF only · Max 5 MB</span>
                </>
              )}
            </div>
          </section>

          <section className="form-section">
            <div className="section-label">
              <h2 id="jd-label">Job description</h2>
              <span className="required-tag">Required</span>
            </div>
            <label className="sr-only" htmlFor="job-description">
              Job description (required)
            </label>
            <textarea
              id="job-description"
              className={`jd-textarea ${jdInvalid ? "has-error" : ""}`}
              placeholder="Paste the full job description here — responsibilities, required skills and qualifications. This is what your ATS score is measured against."
              value={jd}
              maxLength={MAX_JD_LENGTH}
              onChange={(e) => {
                setJd(e.target.value);
                if (error) setError("");
              }}
              disabled={loading}
              required
              aria-invalid={jdInvalid}
              aria-describedby="jd-help"
            />
            <div className="textarea-meta" id="jd-help">
              <span>Your ATS score, matched skills and missing keywords are based on this role.</span>
              <span className={jd.length >= MAX_JD_LENGTH ? "is-limit" : ""}>
                {jd.length} / {MAX_JD_LENGTH}
              </span>
            </div>
          </section>

          {loading && (
            <div
              className="analysis-progress"
              role="status"
              aria-live="polite"
              ref={progressRef}
            >
              <div className="analysis-progress-head">
                <span className="analysis-spinner" aria-hidden="true">
                  <FaSpinner className="spin" />
                </span>
                <div>
                  <strong>{ANALYSIS_STEPS[stepIndex].label}…</strong>
                  <p>{ANALYSIS_STEPS[stepIndex].hint}</p>
                </div>
                <span className="analysis-timer">{elapsed}s</span>
              </div>
              <div className="analysis-bar" aria-hidden="true">
                <span />
              </div>
              <ul className="analysis-steps">
                {ANALYSIS_STEPS.map(({ label, icon: StepIcon }, index) => (
                  <li
                    key={label}
                    className={
                      index < stepIndex
                        ? "is-done"
                        : index === stepIndex
                        ? "is-current"
                        : ""
                    }
                  >
                    <span className="analysis-step-dot" aria-hidden="true">
                      {index < stepIndex ? <FaCircleCheck /> : <StepIcon />}
                    </span>
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary submit-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <FaSpinner className="spin" aria-hidden="true" />
                Analyzing your resume…
              </>
            ) : (
              <>
                Analyze resume
                <FaArrowRight aria-hidden="true" />
              </>
            )}
          </button>

          <p className="privacy-note">
            <FaLock aria-hidden="true" />
            Your resume is processed in memory and never stored.
          </p>
        </form>

        <p className="back-home">
          <Link to="/">← Back to home</Link>
        </p>
      </div>
    </main>
  );
};
