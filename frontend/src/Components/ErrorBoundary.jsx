import React from "react";
import { Link } from "react-router-dom";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("Unexpected UI error:", error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="state-page">
          <div className="state-card">
            <span className="state-badge" aria-hidden="true">!</span>
            <h1>Something went wrong</h1>
            <p>
              An unexpected error interrupted this page. Your data was not
              changed — you can reload or start a new analysis.
            </p>
            <div className="state-actions">
              <button className="btn btn-primary" onClick={this.handleReset}>
                Try again
              </button>
              <Link className="btn btn-secondary" to="/" onClick={this.handleReset}>
                Go to home
              </Link>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
