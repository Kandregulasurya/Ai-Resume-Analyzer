import React from "react";
import { Link } from "react-router-dom";
import {
  FaGaugeHigh,
  FaListCheck,
  FaLightbulb,
  FaArrowRight,
  FaFileArrowUp,
  FaWandMagicSparkles,
  FaChartSimple,
} from "react-icons/fa6";
import { Nav } from "../Components/navbar/Nav";
import { Poster } from "../Components/Poster/Poster";
import "./Home.css";

const features = [
  {
    icon: FaGaugeHigh,
    title: "ATS Score",
    text: "See exactly how applicant tracking systems read your resume and what is holding your score back.",
  },
  {
    icon: FaListCheck,
    title: "Skill Gap Analysis",
    text: "Match your skills against a real job description and surface the keywords recruiters look for.",
  },
  {
    icon: FaLightbulb,
    title: "AI Suggestions",
    text: "Get concrete, prioritized improvements for content, impact and formatting — not generic advice.",
  },
];

const steps = [
  {
    icon: FaFileArrowUp,
    title: "Upload your resume",
    text: "Drop in a text-based PDF (up to 5 MB). It is processed in memory and never stored.",
  },
  {
    icon: FaWandMagicSparkles,
    title: "Add the job description",
    text: "Paste the role you are targeting. The AI maps your experience to the requirements.",
  },
  {
    icon: FaChartSimple,
    title: "Review your report",
    text: "Get an ATS score, match percentage, matched and missing skills, and next-step actions.",
  },
];

const faqs = [
  {
    q: "Is my resume stored on your servers?",
    a: "No. Your PDF is parsed in memory for the duration of the request and discarded immediately. Nothing is saved to a database.",
  },
  {
    q: "What file types are supported?",
    a: "Text-based PDF files up to 5 MB. Scanned image PDFs cannot be parsed because they do not contain selectable text.",
  },
  {
    q: "Do I need a job description?",
    a: "Yes. Your ATS score, match percentage, matched skills and missing keywords are all calculated against the role you paste in. This keeps the feedback specific to the job you are applying for.",
  },
  {
    q: "How accurate is the ATS score?",
    a: "The score reflects parseability, keyword coverage, structure and measurable impact. Treat it as a strong directional signal and combine it with recruiter feedback.",
  },
];

export const Home = () => {
  return (
    <>
      <Nav />
      <main>
        <Poster />

        <section className="section" id="features" aria-labelledby="features-title">
          <div className="container">
            <div className="section-head" data-reveal>
              <span className="eyebrow">What you get</span>
              <h2 id="features-title">Everything you need to get past the filter</h2>
              <p>
                Three focused checks that mirror how real recruiters and
                applicant tracking systems evaluate your resume.
              </p>
            </div>

            <div className="feature-grid">
              {features.map(({ icon: Icon, title, text }, index) => (
                <article
                  className="feature-card"
                  key={title}
                  data-reveal
                  style={{ "--reveal-delay": `${index * 90}ms` }}
                >
                  <span className="feature-icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          className="section section-soft"
          id="how-it-works"
          aria-labelledby="how-title"
        >
          <div className="container">
            <div className="section-head" data-reveal>
              <span className="eyebrow">How it works</span>
              <h2 id="how-title">From upload to insight in seconds</h2>
              <p>No account, no setup, no clutter. Just three simple steps.</p>
            </div>

            <ol className="steps-grid">
              {steps.map(({ icon: Icon, title, text }, index) => (
                <li
                  className="step-card"
                  key={title}
                  data-reveal
                  style={{ "--reveal-delay": `${index * 90}ms` }}
                >
                  <span className="step-number">{index + 1}</span>
                  <span className="step-icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section" id="faq" aria-labelledby="faq-title">
          <div className="container faq-layout">
            <div className="faq-intro" data-reveal>
              <span className="eyebrow">FAQ</span>
              <h2 id="faq-title">Questions, answered</h2>
              <p>
                Still unsure about something? The analyzer is free to use, so
                the fastest way to understand your resume is to run it.
              </p>
              <Link to="/gathering-data" className="btn btn-primary">
                Analyze my resume
                <FaArrowRight aria-hidden="true" />
              </Link>
            </div>

            <div className="faq-list">
              {faqs.map(({ q, a }, index) => (
                <details
                  className="faq-item"
                  key={q}
                  data-reveal
                  style={{ "--reveal-delay": `${index * 60}ms` }}
                >
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-band">
          <div className="container cta-inner" data-reveal>
            <div>
              <h2>Ready to improve your resume?</h2>
              <p>Get your ATS score and a prioritized action plan in seconds.</p>
            </div>
            <Link to="/gathering-data" className="btn btn-primary cta-button">
              Start free analysis
              <FaArrowRight aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>CareerCheck</strong>
            <p>AI-powered resume analysis for better applications.</p>
          </div>
          <nav className="footer-links" aria-label="Footer navigation">
            <Link to="/#features">Features</Link>
            <Link to="/#how-it-works">How it works</Link>
            <Link to="/#faq">FAQ</Link>
            <Link to="/gathering-data">Analyze resume</Link>
          </nav>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} CareerCheck. All rights reserved.</span>
          <span>Built for job seekers who care about the details.</span>
        </div>
      </footer>
    </>
  );
};
