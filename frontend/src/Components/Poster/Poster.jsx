import React from "react";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaWandMagicSparkles,
  FaCircleCheck,
  FaChartLine,
  FaShieldHalved,
} from "react-icons/fa6";
import posterImg from "../../images/poster-img.webp";
import "./poster.css";

export const Poster = () => {
  return (
    <section className="poster">
      <div className="poster-grid-bg" aria-hidden="true" />
      <div className="poster-blob blob-one" aria-hidden="true" />
      <div className="poster-blob blob-two" aria-hidden="true" />

      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="eyebrow">
            <FaWandMagicSparkles aria-hidden="true" />
            AI-powered resume intelligence
          </span>

          <h1 className="hero-title">
            Land more interviews with a{" "}
            <span className="text-gradient">stronger resume</span>
          </h1>

          <p className="hero-subtitle">
            Upload your resume, paste a job description, and get an instant ATS
            score, skill-match breakdown, and actionable AI suggestions — in
            seconds.
          </p>

          <div className="hero-actions">
            <Link to="/gathering-data" className="btn btn-primary hero-cta">
              Analyze my resume
              <FaArrowRight aria-hidden="true" />
            </Link>
            <Link to="/#how-it-works" className="btn btn-secondary">
              See how it works
            </Link>
          </div>

          <ul className="hero-points" aria-label="Key benefits">
            <li>
              <FaCircleCheck aria-hidden="true" /> Free ATS check
            </li>
            <li>
              <FaCircleCheck aria-hidden="true" /> No sign-up required
            </li>
            <li>
              <FaCircleCheck aria-hidden="true" /> Private &amp; ephemeral
            </li>
          </ul>
        </div>

        <div className="hero-visual">
          <div className="hero-image-card">
            <img
              src={posterImg}
              alt="AI assistant reviewing a resume with analytics"
            />
            <div className="hero-fade" aria-hidden="true" />

            <div className="floating-card floating-score">
              <div className="floating-icon">
                <FaChartLine aria-hidden="true" />
              </div>
              <div>
                <span className="floating-label">ATS score</span>
                <strong>92 / 100</strong>
              </div>
            </div>

            <div className="floating-card floating-match">
              <div className="floating-icon floating-icon-teal">
                <FaShieldHalved aria-hidden="true" />
              </div>
              <div>
                <span className="floating-label">Skill match</span>
                <strong>86% fit</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
