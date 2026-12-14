import { track } from "../ai/track";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { t } from "../i18n";

type ErrorBoundaryState = { hasError: boolean };

// Without this, any error while rendering leaves a blank page. React catches render
// errors only in a class component with these two methods, hence the class here.
export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Rendering failed:", error, info.componentStack);
    track("client_error", "render");
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    const text = t().errorBoundary;
    return (
      <div role="alert" className="max-w-2xl mx-auto px-4 py-12 space-y-4">
        <h1>{text.title}</h1>
        <p>{text.body}</p>
        <p className="text-ink-muted">{text.persists}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-full bg-action text-action-contrast px-4 py-2 font-medium"
        >
          {text.reload}
        </button>
      </div>
    );
  }
}
