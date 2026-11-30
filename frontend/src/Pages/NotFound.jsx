import React from "react";
import { Link } from "react-router-dom";

export const NotFound = () => (
  <main className="state-page">
    <div className="state-card">
      <span className="eyebrow">404</span>
      <h1>Page not found</h1>
      <p>The page you are looking for doesn't exist or has been moved.</p>
      <div className="state-actions">
        <Link className="btn btn-primary" to="/">
          Back to home
        </Link>
        <Link className="btn btn-secondary" to="/gathering-data">
          Analyze a resume
        </Link>
      </div>
    </div>
  </main>
);
