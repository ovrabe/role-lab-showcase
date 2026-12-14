// First: the language decides which content the other modules load.
import "./i18n/pageLocale";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { applyThemeChoice, loadThemeChoice } from "./components/ThemeToggle";

// Before the first render, so a saved theme does not flash in the other one first.
applyThemeChoice(loadThemeChoice());
import { trackScriptErrors } from "./ai/track";
import { startVercelInsights } from "./ai/vercelInsights";
import { startBotProtection } from "./ai/botProtection";
import "./index.css";
import "./phoneLayout.css";

trackScriptErrors();
void startVercelInsights();
void startBotProtection();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
