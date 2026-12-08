// deadlock.html: lesson 02 · 교착 상태.
import "@/styles/app.css";
import "./transaction.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { mountIsoDefs } from "@/lib/iso/index.ts";
import { App } from "./app.tsx";
import { deadlockPage } from "./deadlock.tsx";

// The iso gradients are document-level SVG defs.
mountIsoDefs();

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <App page={deadlockPage} />
  </StrictMode>,
);
