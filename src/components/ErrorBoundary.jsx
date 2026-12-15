import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error("[Nebula OS] crashed:", error);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="error-fallback error-fallback--full" role="alert">
        <div className="error-fallback__icon" aria-hidden="true">
          !
        </div>
        <h2>Something went wrong</h2>
        <p className="hint">Please reload the page.</p>
        <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
          Reload page
        </button>
      </div>
    );
  }
}
