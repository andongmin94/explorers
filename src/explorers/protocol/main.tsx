import "@/styles/app.css";
import "./protocol.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { mountIsoDefs } from "@/lib/iso/index.ts";
import { App } from "./app.tsx";

// The iso gradients are document-level SVG defs.
mountIsoDefs();

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
