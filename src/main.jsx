import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { initSettings } from "./services/settingsService";
import "./styles.css";

// Apply persisted theme/preferences before mounting so UI doesn't flash
initSettings();

// In dev, unregister any stale service worker left over from a previous
// session — a cached SW can serve an old app shell and render a blank page
// after a refactor. The PWA SW is only needed for production builds.
if (import.meta.env.DEV && "serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((r) => r.unregister());
  });
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
