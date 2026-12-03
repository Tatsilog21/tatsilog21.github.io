import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App";
import "./index.css";

// Locked file: the mount point belongs to the platform, not the site. Pages
// and routes live in src/routes.tsx and src/pages/.
const container = document.getElementById("root");
if (!container) {
  throw new Error("The page has no #root element to mount into.");
}

createRoot(container).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
