import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaArrowRight,
  FaCircleCheck,
  FaCircleXmark,
  FaLightbulb,
  FaDownload,
  FaTriangleExclamation,
  FaWandMagicSparkles,
  FaChartLine,
  FaBriefcase,
  FaThumbsUp,
  FaThumbsDown,
  FaFileLines,
} from "react-icons/fa6";
import "./Ats.css";

const RESULT_STORAGE_KEY = "careercheck:analysis";

const asArray = (value) => (Array.isArray(value) ? value.filter(Boolean) : []);

const scoreLabel = (score) => {
  if (score >= 85) return { label: "Excellent", tone: "high" };
  if (score >= 70) return { label: "Good", tone: "mid" };
  if (score >= 50) return { label: "Needs work", tone: "low" };
  return { label: "Critical", tone: "critical" };
};

const formatDate = (iso) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const buildReport = (data) => {
  const lines = [
    "CareerCheck — AI Resume Analysis",
    "=".repeat(40),
    data.candidate_name ? `Candidate: ${data.candidate_name}` : "",
    `ATS Score: ${data.ats_score}/100`,
    data.match_score != null ? `Job Match: ${data.match_score}%` : "",
    data.analyzed_at ? `Generated: ${formatDate(data.analyzed_at)}` : "",
    "",
    "SUMMARY",
    data.summary,
    "",
    "EXPERIENCE",
    data.experience_summary,
    "",
    `SKILLS (${asArray(data.skills).length})`,
    asArray(data.skills).join(", ") || "—",
    "",
  ];

  if (asArray(data.matched_skills).length) {
    lines.push("MATCHED SKILLS", asArray(data.matched_skills).join(", "), "");
  }
  if (asArray(data.missing_skills).length) {
    lines.push("MISSING SKILLS", asArray(data.missing_skills).join(", "), "");
  }

  lines.push(
    "STRENGTHS",
    ...(asArray(data.strengths).map((item) => `• ${item}`) || []),
    "",
    "WEAKNESSES",
    ...(asArray(data.weaknesses).map((item) => `• ${item}`) || []),
    "",
    "RECOMMENDATIONS",
    ...asArray(data.suggestions).map(
      (item, index) =>
        `${index + 1}. ${item.title}${item.detail ? ` — ${item.detail}` : ""}`
    ),
    ""
  );

  if (asArray(data.formatting_issues).length) {
    lines.push(
      "FORMATTING ISSUES",
      ...asArray(data.formatting_issues).map((item) => `• ${item}`)
    );
  }

  return lines.filter((line) => line !== undefined).join("\n");
};

/** Animated count-up used by the score ring. */
const useCountUp = (target, duration = 900) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const runDuration = reduced ? 0 : duration;

    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress =
        runDuration === 0 ? 1 : Math.min(1, (now - start) / runDuration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
};

const ScoreRing = ({ score, tone }) => {
  const safeScore = Math.max(0, Math.min(100, score));
  const display = useCountUp(safeScore);

  return (
    <div
      className={`score-ring tone-${tone}`}
      style={{ "--score": `${display}%` }}
      role="img"
      aria-label={`ATS score ${safeScore} out of 100`}
    >
      <div className="score-ring-inner">
        <strong>{display}</strong>
        <span>/ 100</span>
      </div>
    </div>
  );
};

const ResumeResult = () => {
  const { state } = useLocation();
  const [storedData, setStoredData] = useState(null);
  const [readStorage, setReadStorage] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(RESULT_STORAGE_KEY);
      if (raw) setStoredData(JSON.parse(raw));
    } catch {
      setStoredData(null);
    } finally {
      setReadStorage(true);
    }
  }, []);

  const data = state?.result || storedData;

  const report = useMemo(() => (data ? buildReport(data) : ""), [data]);

  if (!readStorage) return null;

  if (!data) {
    return (
      <main className="state-page">
        <div className="state-card">
          <span className="state-badge" aria-hidden="true">
            <FaFileLines />
          </span>
          <h1>No analysis yet</h1>
          <p>
            Upload a resume to generate your ATS score, skill match and
            recommendations.
          </p>
          <div className="state-actions">
            <Link className="btn btn-primary" to="/gathering-data">
              Analyze a resume
              <FaArrowRight aria-hidden="true" />
            </Link>
            <Link className="btn btn-secondary" to="/">
              Back to home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const ats = Number(data.ats_score) || 0;
  const atsInfo = scoreLabel(ats);
  const parsedMatch = Number(data.match_score);
  const matchScore =
    data.match_score === null || data.match_score === undefined || !Number.isFinite(parsedMatch)
      ? null
      : parsedMatch;
  const skills = asArray(data.skills);
  const matched = asArray(data.matched_skills);
  const missing = asArray(data.missing_skills);
  const strengths = asArray(data.strengths);
  const weaknesses = asArray(data.weaknesses);
  const suggestions = asArray(data.suggestions).map((item) =>
    typeof item === "string" ? { title: item, detail: "" } : item
  );
  const formatting = asArray(data.formatting_issues);

  const handleDownload = () => {
    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const name = (data.candidate_name || "resume")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    link.href = url;
    link.download = `careercheck-${name || "report"}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="result-page">
      <div className="container result-container">
        <header className="result-head" data-reveal>
          <div>
            <span className="eyebrow">
              <FaWandMagicSparkles aria-hidden="true" />
              Analysis complete
            </span>
            <h1>
              {data.candidate_name
                ? `${data.candidate_name}'s report`
                : "Your resume report"}
            </h1>
            {data.analyzed_at && (
              <p className="result-meta">Generated {formatDate(data.analyzed_at)}</p>
            )}
          </div>
          <div className="result-actions">
            <button className="btn btn-secondary" onClick={handleDownload}>
              <FaDownload aria-hidden="true" />
              Download report
            </button>
            <Link className="btn btn-primary" to="/gathering-data">
              Analyze another
              <FaArrowRight aria-hidden="true" />
            </Link>
          </div>
        </header>

        <section
          className="score-hero"
          aria-labelledby="score-title"
          data-reveal
          style={{ "--reveal-delay": "70ms" }}
        >
          <div className="score-main">
            <ScoreRing score={ats} tone={atsInfo.tone} />
            <div className="score-copy">
              <span className="score-kicker" id="score-title">
                ATS score
              </span>
              <div className={`score-badge tone-${atsInfo.tone}`}>
                {atsInfo.label}
              </div>
              <p>
                {ats >= 85
                  ? "Your resume is highly parseable and well optimized. Polish the details below to stay ahead."
                  : ats >= 70
                  ? "A solid foundation. A few focused changes will push this into the top tier."
                  : "There is meaningful room to improve. Start with the recommendations below."}
              </p>
            </div>
          </div>

          <div className="score-divider" aria-hidden="true" />

          <div className="match-block">
            <span className="score-kicker">Job match</span>
            {matchScore === null ? (
              <>
                <strong className="match-none">—</strong>
                <p className="match-hint">
                  Add a job description next time for a targeted match score.
                </p>
              </>
            ) : (
              <>
                <strong className="match-value">{matchScore}%</strong>
                <div
                  className="match-bar"
                  role="progressbar"
                  aria-valuenow={matchScore}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Job match"
                >
                  <span style={{ width: `${matchScore}%` }} />
                </div>
                <p className="match-hint">
                  {matched.length} matched · {missing.length} missing keywords
                </p>
              </>
            )}
          </div>
        </section>

        <div className="result-grid">
          <section className="panel panel-span" data-reveal aria-labelledby="summary-title">
            <div className="panel-head">
              <span className="panel-icon">
                <FaFileLines aria-hidden="true" />
              </span>
              <h2 id="summary-title">Professional summary</h2>
            </div>
            <p className="panel-text">{data.summary}</p>
          </section>

          {(matched.length > 0 || missing.length > 0) && (
            <section className="panel panel-span" data-reveal aria-labelledby="skills-title">
              <div className="panel-head">
                <span className="panel-icon">
                  <FaChartLine aria-hidden="true" />
                </span>
                <h2 id="skills-title">Skill match</h2>
              </div>

              {matched.length > 0 && (
                <div className="skill-group">
                  <h3>
                    <FaCircleCheck aria-hidden="true" /> Matched skills
                  </h3>
                  <ul className="chip-list">
                    {matched.map((skill) => (
                      <li className="chip chip-success" key={skill}>
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {missing.length > 0 && (
                <div className="skill-group">
                  <h3>
                    <FaCircleXmark aria-hidden="true" /> Missing keywords
                  </h3>
                  <ul className="chip-list">
                    {missing.map((skill) => (
                      <li className="chip chip-warning" key={skill}>
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          <section className="panel" data-reveal aria-labelledby="skills-all-title">
            <div className="panel-head">
              <span className="panel-icon">
                <FaWandMagicSparkles aria-hidden="true" />
              </span>
              <h2 id="skills-all-title">Skills found</h2>
            </div>
            {skills.length > 0 ? (
              <ul className="chip-list">
                {skills.map((skill) => (
                  <li className="chip" key={skill}>
                    {skill}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-note">No skills were detected in the resume.</p>
            )}
          </section>

          <section className="panel" data-reveal aria-labelledby="experience-title">
            <div className="panel-head">
              <span className="panel-icon">
                <FaBriefcase aria-hidden="true" />
              </span>
              <h2 id="experience-title">Experience</h2>
            </div>
            <p className="panel-text">{data.experience_summary}</p>
          </section>

          <section className="panel" data-reveal aria-labelledby="strengths-title">
            <div className="panel-head">
              <span className="panel-icon panel-icon-success">
                <FaThumbsUp aria-hidden="true" />
              </span>
              <h2 id="strengths-title">Strengths</h2>
            </div>
            {strengths.length > 0 ? (
              <ul className="bullet-list bullet-success">
                {strengths.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="empty-note">No strengths were returned.</p>
            )}
          </section>

          <section className="panel" data-reveal aria-labelledby="weaknesses-title">
            <div className="panel-head">
              <span className="panel-icon panel-icon-warning">
                <FaThumbsDown aria-hidden="true" />
              </span>
              <h2 id="weaknesses-title">Areas to improve</h2>
            </div>
            {weaknesses.length > 0 ? (
              <ul className="bullet-list bullet-warning">
                {weaknesses.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="empty-note">No improvement areas were returned.</p>
            )}
          </section>

          <section className="panel panel-span" data-reveal aria-labelledby="suggestions-title">
            <div className="panel-head">
              <span className="panel-icon panel-icon-warning">
                <FaLightbulb aria-hidden="true" />
              </span>
              <h2 id="suggestions-title">AI recommendations</h2>
            </div>
            {suggestions.length > 0 ? (
              <ol className="suggestion-list">
                {suggestions.map((item, index) => (
                  <li key={`${item.title}-${index}`}>
                    <span className="suggestion-index">{index + 1}</span>
                    <div>
                      <strong>{item.title}</strong>
                      {item.detail && <p>{item.detail}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="empty-note">No recommendations were returned.</p>
            )}
          </section>

          {formatting.length > 0 && (
            <section
              className="panel panel-span"
              data-reveal
              aria-labelledby="formatting-title"
            >
              <div className="panel-head">
                <span className="panel-icon panel-icon-warning">
                  <FaTriangleExclamation aria-hidden="true" />
                </span>
                <h2 id="formatting-title">ATS formatting checks</h2>
              </div>
              <ul className="bullet-list bullet-warning">
                {formatting.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="result-footer">
          <Link className="btn btn-primary" to="/gathering-data">
            Analyze another resume
            <FaArrowRight aria-hidden="true" />
          </Link>
          <Link className="btn btn-ghost" to="/">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
};

export default ResumeResult;
