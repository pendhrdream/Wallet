import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found!");
}

console.log("Mounting React app...");

try {
  const root = createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  console.log("React app mounted successfully");
} catch (error) {
  console.error("Error mounting React app:", error);
  rootElement.innerHTML = `<div style="padding: 20px; color: red;">
    <h1>Error Loading App</h1>
    <pre>${error instanceof Error ? error.message : String(error)}</pre>
    <p>Check console for details.</p>
  </div>`;
}
