import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_INPUT,
  PRESETS,
  draftOf,
  queryOf,
  readInput,
  validate,
  type Draft,
} from "../custom-input.ts";
import { ALGORITHMS, shortestTotal, simulate, ticksFor } from "../engine.ts";
import { buildLesson } from "../lessons.ts";
import type { Algorithm } from "../types.ts";

const draft = (patch: Partial<Draft>): Draft => ({ ...draftOf(DEFAULT_INPUT), ...patch });

test("first-pick feedback includes LOOK when it chooses the distractor", () => {
  const lesson = buildLesson("custom", "?head=50&q=90,45,10&dir=down&algs=fcfs,look");
  const q = lesson.recapFor("fcfs").recall.find((r) => r.id === "custom-first-fcfs")!;
  assert.match(q.choices.find((c) => c.label === "45")!.why, /45번.*LOOK.*90번/);
});

test("same request order still compares SCAN's trip to the edge with LOOK", () => {
  const lesson = buildLesson("custom", "?head=50&q=40,60&dir=down&algs=scan,look");
  for (const alg of lesson.algorithms) {
    const recap = lesson.recapFor(alg).points.join(" ");
    assert.match(recap, /순서는 같습니다.*SCAN 110칸, LOOK 30칸.*80칸 덜/);
    assert.doesNotMatch(recap, /갈리는 입력/);
  }
});

test("comparison and recap describe only the turns taken on this input", () => {
  for (const algs of ["scan,cscan", "look,scan"]) {
    const lesson = buildLesson("custom", `?head=50&q=55,75,80&dir=up&algs=${algs}`);
    for (const alg of lesson.algorithms) {
      assert.equal(lesson.runs[alg].total, 30);
      assert.equal(lesson.scenes[alg][2].preview, "큰 이동");
      const story = lesson.compareStory[alg]!;
      assert.match(story, /80번에서 모든 요청을 마쳤습니다/);
      assert.ok(lesson.recapFor(alg).points[0].includes(story));
    }
  }
  const turns = buildLesson("custom", "?head=50&q=60,40&dir=up&algs=scan,cscan");
  assert.match(turns.compareStory.scan!, /199.*방향을 바꿨습니다/);
  assert.match(turns.compareStory.cscan!, /199.*0으로 복귀했습니다/);
  const look = buildLesson("custom", "?head=50&q=60,40&dir=up&algs=look,scan");
  assert.match(look.compareStory.look!, /60번에서 바로/);
});

test("validate: Korean messages per field", () => {
  assert.ok(validate(draftOf(DEFAULT_INPUT)).ok);
  const bad = (patch: Partial<Draft>) => {
    const r = validate(draft(patch));
    assert.equal(r.ok, false);
    return r.ok ? {} : r.errors;
  };
  assert.match(bad({ max: "5" }).max!, /19부터 999까지/);
  assert.match(bad({ head: "300" }).head!, /0부터 199까지/);
  assert.match(bad({ requests: "" }).requests!, /하나 이상/);
  assert.match(bad({ requests: "10, abc" }).requests!, /‘abc’는 0부터 199까지의 정수가 아닙니다/);
  assert.match(bad({ requests: "1,2,3,4,5,6,7,8,9,10,11,12,13" }).requests!, /12개까지/);
  assert.match(bad({ requests: "10, 20, 10" }).requests!, /10번 실린더가 두 번/);
  assert.match(bad({ requests: "01, 1, 79" }).requests!, /1번 실린더가 두 번/);
  assert.match(bad({ a: "sstf", b: "sstf" }).pair!, /서로 다른 두 방식/);
});

test("the URL query round-trips; a broken query falls back with a reason", () => {
  for (const p of PRESETS) assert.deepEqual(readInput(queryOf(p.input)).input, p.input);
  const broken = readInput("?lesson=custom&head=900&q=1,2");
  assert.deepEqual(broken.input, DEFAULT_INPUT);
  assert.match(broken.problem!, /기본 입력으로 엽니다/);
  assert.match(readInput("?lesson=custom&algs=foo,look").problem!, /두 방식/);
  assert.match(readInput("?lesson=custom&dir=sideways").problem!, /진행 방향/);
  assert.equal(readInput("?lesson=custom&q=1,2,3").problem, null);
  assert.equal(readInput("?lesson=custom").problem, null);
});

test("SSTF explains equal distances in arrival order, including after a reversal", () => {
  for (const requests of [
    [60, 40],
    [40, 60],
  ]) {
    const lesson = buildLesson("custom", `?head=50&q=${requests.join(",")}&algs=sstf,fcfs`);
    assert.ok(lesson.predictionFor("fcfs", 1).prompt.includes(requests.join(" → ")));
    const q = lesson.predictionFor("sstf", 1);
    assert.ok(q.prompt.includes(requests.join(" → ")));
    assert.match(q.prompt, /거리가 같으면 먼저 도착/);
    assert.equal(q.choices.find((c) => c.correct)!.label, String(requests[0]));
    assert.match(q.choices.find((c) => !c.correct)!.why, /나중에 도착/);
    assert.match(
      lesson.recapFor("sstf").recall.find((r) => r.id === "custom-first-sstf")!.question,
      /먼저 도착/,
    );
  }
  const lesson = buildLesson("custom", "?head=53&q=50,60,40&algs=sstf,fcfs");
  assert.match(lesson.takeawayAt("sstf", 2), /먼저 도착/);
  assert.match(lesson.lessonAt("sstf", 2).body, /먼저 도착한 60번/);
  const atHead = buildLesson("custom", "?head=50&q=50,49,48&dir=down&algs=sstf,fcfs");
  assert.doesNotMatch(atHead.takeawayAt("sstf", 2), /방향이 바뀌/);
  const reversal = buildLesson("custom", "?head=50&q=49,52,45&algs=sstf,fcfs");
  assert.match(reversal.takeawayAt("sstf", 2), /방향이 바뀌/);
});

test("at either boundary a C-SCAN return and a SCAN reversal need no intermediate cylinder", () => {
  for (const [head, other, dir] of [
    [0, 199, "down"],
    [199, 0, "up"],
  ] as const) {
    const lesson = buildLesson(
      "custom",
      `?head=${head}&q=${other},60,30&dir=${dir}&algs=cscan,scan`,
    );
    const wrap = lesson.runs.cscan.steps[1];
    assert.equal(wrap.jump, 0);
    assert.deepEqual(wrap.path, [head, other]);
    assert.match(lesson.lessonAt("cscan", 1).body, /복귀.*그 자리에서/);
    assert.match(lesson.takeawayAt("cscan", 1), /복귀/);
    const answer = lesson.predictionFor("cscan", 1).choices.find((c) => c.correct)!;
    assert.equal(answer.label, String(other));
    assert.match(answer.why, /복귀/);
    assert.match(
      lesson.misconceptions.find((m) => m.id === "custom-cscan-return")!.check,
      /복귀 199칸/,
    );
    assert.match(lesson.takeawayAt("scan", 1), /이미 끝/);
    assert.match(lesson.misconceptions.find((m) => m.id === "custom-scan-edge")!.check, /이미 끝/);
  }
  const afterEdge = buildLesson("custom", "?head=40&q=0,199,60&dir=down&algs=cscan,scan");
  assert.match(afterEdge.lessonAt("cscan", 2).body, /복귀/);
  assert.match(afterEdge.takeawayAt("scan", 2), /이미 끝/);
});

test("custom lessons run any pair and keep the generic text true", () => {
  const inputs = [
    ...PRESETS.map((p) => p.input),
    {
      requests: [5],
      head: 0,
      max: 19,
      direction: "up" as const,
      pair: ["fcfs", "cscan"] as [Algorithm, Algorithm],
    },
    {
      requests: [400, 10, 999, 500],
      head: 500,
      max: 999,
      direction: "up" as const,
      pair: ["look", "cscan"] as [Algorithm, Algorithm],
    },
  ];
  for (const input of inputs)
    for (const a of ALGORITHMS)
      for (const b of ALGORITHMS) {
        if (a === b) continue;
        const lesson = buildLesson("custom", queryOf({ ...input, pair: [a, b] }));
        assert.deepEqual(lesson.algorithms, [a, b]);
        for (const alg of [a, b]) {
          const run = lesson.runs[alg];
          assert.equal(run.total, simulate(alg, input.requests, input.head, input).total);
          assert.ok(run.total >= shortestTotal(input.requests, input.head) || alg === "cscan");
          const n = run.steps.length - 1;
          for (let i = 0; i <= n; i++) {
            const texts = [lesson.takeawayAt(alg, i), lesson.lessonAt(alg, i).body];
            if (i > 0)
              texts.push(
                ...(["select", "seek", "arrive"] as const).map(
                  (k) => lesson.phaseText(k, run.steps[i], alg).body,
                ),
              );
            for (const t of texts)
              assert.doesNotMatch(t, /undefined|NaN|\[object/, `${a}/${b} ${alg} ${i}`);
            if (i < n) {
              const q = lesson.predictionFor(alg, i + 1);
              assert.equal(q.choices.filter((c) => c.correct).length, 1);
              assert.ok(q.choices.length <= 6);
              for (const choice of q.choices) {
                if (!choice.why.includes("의 선택입니다.")) continue;
                const methods = choice.why.split("의 선택입니다.")[0].split("·");
                assert.equal(new Set(methods).size, methods.length, choice.why);
              }
            }
          }
          const recap = lesson.recapFor(alg);
          for (const r of recap.recall) {
            assert.ok(r.choices.length > 1, r.id);
            assert.equal(r.choices.filter((c) => c.correct).length, 1, r.id);
          }
          assert.equal(lesson.scenes[alg][0].n, 0);
          assert.equal(lesson.scenes[alg].at(-1)!.n, n);
        }
        assert.ok(lesson.misconceptions.length >= 1 && lesson.misconceptions.length <= 4);
        assert.doesNotMatch(lesson.compareNote(), /undefined|NaN/);
      }
});

test("the shortest path omits a stop at the starting cylinder", () => {
  for (const [q, route] of [
    ["50", "50"],
    ["40", "50 → 40"],
    ["50,60,70", "50 → 70"],
    ["60,30", "50 → 60 → 30"],
  ]) {
    const lesson = buildLesson("custom", `?head=50&q=${q}&algs=sstf,fcfs`);
    assert.ok(lesson.compareNote().includes(`칸(${route})`), lesson.compareNote());
  }
});

test("the shortest total is the LOOK-like sweep, and ticks end at the last cylinder", () => {
  assert.equal(shortestTotal([98, 183, 37, 122, 14, 124, 65, 67], 53), 208);
  assert.equal(shortestTotal([10, 20], 30), 20);
  assert.deepEqual(ticksFor(199), [0, 50, 100, 150, 199]);
  for (const max of [19, 59, 99, 299, 999]) assert.equal(ticksFor(max).at(-1), max);
});
