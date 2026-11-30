import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaBars, FaXmark } from "react-icons/fa6";
import logo from "../../images/logo.png";
import "./Nav.css";

const links = [
  { to: "/#features", label: "Features" },
  { to: "/#how-it-works", label: "How it works" },
  { to: "/#faq", label: "FAQ" },
];

export const Nav = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 860) setMenuOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    document.body.classList.add("menu-open");

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      document.body.classList.remove("menu-open");
    };
  }, [menuOpen]);

  return (
    <>
      <header className="Nav">
        <div className="nav-inner">
        <Link
          to="/"
          className="brand"
          aria-label="CareerCheck home"
          onClick={() => setMenuOpen(false)}
        >
          <img src={logo} alt="" width="40" height="40" />
          <span className="brand-name">CareerCheck</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {links.map(({ to, label }) => (
            <Link to={to} className="nav-link" key={to}>
              {label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <Link
            to="/gathering-data"
            className="btn btn-primary nav-cta"
            onClick={() => setMenuOpen(false)}
          >
            <span className="nav-cta-text">Analyze Resume</span>
            <span className="nav-cta-short">Analyze</span>
            <FaArrowRight aria-hidden="true" />
          </Link>
          <button
            type="button"
            className={`nav-toggle ${menuOpen ? "is-open" : ""}`}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <FaXmark aria-hidden="true" /> : <FaBars aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`mobile-menu ${menuOpen ? "is-open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <nav className="mobile-menu-links" aria-label="Mobile navigation">
          {links.map(({ to, label }, index) => (
            <Link
              to={to}
              className="mobile-menu-link"
              key={to}
              tabIndex={menuOpen ? 0 : -1}
              style={{ "--menu-delay": `${index * 45}ms` }}
              onClick={() => setMenuOpen(false)}
            >
              {label}
              <span aria-hidden="true">→</span>
            </Link>
          ))}
          <Link
            to="/gathering-data"
            className="btn btn-primary mobile-menu-cta"
            tabIndex={menuOpen ? 0 : -1}
            style={{ "--menu-delay": `${links.length * 45}ms` }}
            onClick={() => setMenuOpen(false)}
          >
            Analyze my resume
            <FaArrowRight aria-hidden="true" />
          </Link>
        </nav>
      </div>

      </header>

      {menuOpen && (
        <button
          type="button"
          className="menu-backdrop"
          aria-label="Close menu"
          tabIndex={-1}
          onClick={() => setMenuOpen(false)}
        />
      )}
    </>
  );
};
