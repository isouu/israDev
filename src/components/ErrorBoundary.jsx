import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("Application error boundary caught:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-black-plum)] px-5">
          <div className="max-w-md rounded-[20px] border border-[color:var(--border-glass)]/55 bg-[rgba(20,5,34,0.7)] p-8 text-center backdrop-blur-xl">
            <h1 className="text-2xl font-semibold text-[color:var(--text-pure-white)]">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm text-[color:var(--text-soft-silver)]">
              An unexpected error occurred while loading this view. Please
              reload to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-button)] bg-[image:var(--gradient-primary)] px-6 py-2.5 text-sm font-medium text-[color:var(--text-pure-white)]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
