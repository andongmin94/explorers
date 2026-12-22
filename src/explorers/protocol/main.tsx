import "@/styles/app.css";
import "./protocol.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { mountIsoDefs } from "@/lib/iso/index.ts";
import { App } from "./app.tsx";
import { initialLessonId } from "./controller.ts";
import { loadLesson, prefetchLessons } from "./lessons/load.ts";

// The iso gradients are document-level SVG defs.
mountIsoDefs();

// Only the open lesson's chunk is needed to draw; the rest follow when idle.
loadLesson(initialLessonId()).then(
  (lesson) => {
    createRoot(document.getElementById("app")!).render(
      <StrictMode>
        <App lesson={lesson} />
      </StrictMode>,
    );
    prefetchLessons();
  },
  () => {
    // The frame from lib/boot-frame.ts is still up: it says so and offers a retry.
    document.documentElement.dataset.boot = "failed";
  },
);
