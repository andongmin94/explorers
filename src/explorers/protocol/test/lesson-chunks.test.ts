// The page loads one lesson body and its strings at a time (lessons/load.ts):
// the catalog must agree with the bodies, and a lesson's own strings must be
// used by that lesson only, or another lesson would show untranslated text.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { protocolCatalog } from "../lessons/catalog.ts";
import { lessonsById } from "../lessons/index.ts";
import { learning } from "../lessons/learning.ts";
import { isLessonId, loadLesson } from "../lessons/load.ts";
import { getKeySteps } from "../quiz.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("the catalog's 핵심 장면 and 확인 문제 counts match the lessons", () => {
  for (const entry of protocolCatalog) {
    assert.equal(entry.scenes, getKeySteps(lessonsById[entry.id]!).length, entry.id);
    assert.equal(entry.recall, learning[entry.id].recall.length, entry.id);
    assert.ok(isLessonId(entry.id));
  }
  assert.equal(protocolCatalog.length, Object.keys(lessonsById).length);
});

test("a lesson loads on its own and is the same lesson", async () => {
  for (const { id } of protocolCatalog) assert.equal((await loadLesson(id)).id, id);
});

test("each lesson's strings appear in that lesson only", async () => {
  const seen = new Map<string, string>();
  for (const { id } of protocolCatalog) {
    const strings = (await import(`../locales/lessons/${id}.ts`)).default as Record<string, string>;
    const source = read(`../lessons/${id}.ts`);
    for (const key of Object.keys(strings)) {
      assert.ok(source.includes(key), `${id}: ${key}`);
      assert.ok(!seen.has(key), `${key} in ${id} and ${seen.get(key)}`);
      seen.set(key, id);
    }
  }
  assert.ok(seen.size > 0);
});
