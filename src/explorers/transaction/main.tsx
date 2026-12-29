// index.html: lessons 01, 03 and 04 (?lesson=…). Lesson 02 lives on
// deadlock.html (deadlock-main.tsx); ?lesson=deadlock forwards there.
import "@/styles/app.css";
import "./transaction.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { mountIsoDefs } from "@/lib/iso/index.ts";
import { currentLesson, lessonHref } from "@/lib/lesson-rail.ts";
import { App } from "./app.tsx";
import { isolationPage } from "./isolation.tsx";
import { LESSONS } from "./lessons.ts";
import { lostUpdatePage } from "./lost-update.tsx";

const lesson = currentLesson(LESSONS);
if (lesson.href) {
  const url = new URL(lessonHref(LESSONS, lesson), location.href);
  url.search = location.search;
  url.searchParams.delete("lesson");
  url.hash = location.hash;
  location.replace(url);
} else {
  const page =
    lesson.id === "lost-update"
      ? lostUpdatePage
      : isolationPage(lesson.id as "repeatable-read" | "write-skew");
  // The iso gradients are document-level SVG defs.
  mountIsoDefs();

  createRoot(document.getElementById("app")!).render(
    <StrictMode>
      <App page={page} />
    </StrictMode>,
  );
}
