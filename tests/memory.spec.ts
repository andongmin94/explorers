import { expect, test } from "@playwright/test";
import { watchErrors } from "./watch-errors.ts";

// The memory explorer's learning flows (React port of memory/).

const LESSONS = [
  "/memory/",
  "/memory/?lesson=opt",
  "/memory/?lesson=belady",
  "/memory/?lesson=clock",
];

test.use({ contextOptions: { reducedMotion: "reduce" } });

for (const path of LESSONS) {
  test(`${path} steps to the end without errors`, { tag: "@phone" }, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(path);
    await expect(page.locator("#lcd-step")).toContainText("0");
    const next = page.locator('[data-action="next"]');
    while (await next.isEnabled()) await next.click();
    await expect(page.locator("[data-conclusion]")).toBeVisible();
    await expect(page.locator("#now-pages")).toContainText("확인 문제");
    expect(errors).toEqual([]);
  });
}

test("OPT marks both pages with no future use correct, then plays the tie-break @core", async ({
  page,
}) => {
  await page.goto("/memory/?lesson=custom&refs=ABCDA&frames=3&policies=opt,fifo");
  for (let i = 0; i < 3; i++) await page.locator('[data-action="next"]').click();
  await page.locator('[data-action="predict"]').click();
  const sheet = page.getByRole("dialog");
  await sheet.locator('[data-answer="C"]').click();
  await expect(sheet).toContainText("맞았습니다");
  await expect(sheet).toContainText("먼저 적재된 페이지 B");
  for (const id of ["B", "C"])
    await expect(sheet.locator(`[data-answer="${id}"]`)).toContainText("정답");
  await expect(sheet).not.toContainText("null");
  await sheet.locator('[data-action="quiz-continue"]').click();
  await expect(page.locator("#lcd-step")).toContainText("4");
});

test("the access stages and play key fit a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/memory/");
  const stages = page.locator("#stages");
  await expect(stages).toContainText("CPU 읽기");
  await page.evaluate(() => document.fonts.ready);
  await expect(stages.locator("li").last()).toBeInViewport({ ratio: 1 });
  await expect(page.locator('[data-action="play"]')).toBeInViewport({ ratio: 1 });
});

test("the last row of the frame history fits short consoles with four or six frames", async ({
  page,
}) => {
  for (const path of [
    "/memory/?lesson=belady",
    "/memory/?lesson=custom&frames=6&refs=ABCDEFGHABCDEFGH",
  ]) {
    await page.goto(path);
    if (path.includes("belady")) await page.locator('[data-mode="f4"]').click();
    await page.locator('[data-plate="deck"] input[type="range"]').press("End");
    const result = page.locator("#record-history tbody tr").last();
    await expect(result).toContainText("부재");
    for (const [width, height] of [
      [1280, 720],
      [1100, 700],
      [1366, 768],
    ]) {
      await page.setViewportSize({ width, height });
      await expect(result).toBeInViewport({ ratio: 1 });
    }
  }
});

test("lesson 01: steps, guided stop, keyboard", async ({ page }) => {
  await page.goto("/memory/");
  const step = page.locator("#lcd-step");
  await page.locator('[data-action="next"]').click();
  await expect(step).toContainText("1");
  await expect(page.locator("#status-text")).toHaveText(/1번째 A 접근 완료/);
  await expect(page.locator("#eyebrow")).toHaveText("핵심 장면 2/6 · FIFO");
  // Play stops at the next 핵심 장면 (4번째).
  await page.locator('[data-action="play"]').click();
  await expect(step).toContainText("4", { timeout: 15_000 });
  await expect(page.locator('[data-action="play"]')).toHaveAttribute("aria-label", "재생");
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("ArrowLeft");
  await expect(step).toContainText("3");
  await page.keyboard.press("ArrowRight");
  await expect(step).toContainText("4");
  await page.keyboard.press("r");
  await expect(step).toContainText("0");
  await expect(page.locator('[data-action="play"]')).toContainText("학습 시작");
});

test("the first fault follows the selected mode and one frame needs no victim quiz", async ({
  page,
}) => {
  await page.goto("/memory/");
  await page.locator('[data-mode="lru"]').click();
  await page.locator('[data-action="next"]').click();
  const note = page.locator('[data-misconception="fault-error"]');
  await expect(note).toContainText("LRU의 첫 접근까지 부재 1회");
  await page.locator('[data-plate="deck"] input[type="range"]').press("End");
  await expect(note).toContainText("LRU의 부재 6회");
  await page.goto("/memory/?lesson=custom&refs=ABABA&frames=1&policies=fifo,lru");
  await page.locator('[data-action="next"]').click();
  await expect(note).toContainText("FIFO의 첫 접근까지 부재 1회");
  await expect(page.locator('[data-action="predict"]')).toHaveCount(0);
  await expect(page.locator('[data-action="next"]')).toBeEnabled();
});

test("lesson 01: a victim prediction hides the answer until it is given", async ({ page }) => {
  await page.goto("/memory/?lesson=fifo-lru");
  await page.locator('#record-history button[data-seek="4"]').click();
  await expect(page.locator("#lcd-step")).toContainText("4");
  // The next access asks for the victim: no rank marks, no "다음 교체" sentence.
  await expect(page.locator("#memory-scene .mem-rank text")).toHaveCount(0);
  await page.locator('[data-tab="frames"]').click();
  await expect(page.locator("#frames-note")).toHaveText(
    "예측을 마치면 다음 교체 순서를 표시합니다.",
  );
  await page.locator('[data-tab="now"]').click();
  await page.locator('[data-action="predict"]').click();
  const sheet = page.getByRole("dialog");
  await expect(sheet).toContainText("5번째 접근은 페이지 D입니다. 어느 페이지를 내보낼까요?");
  await expect(sheet).not.toContainText("적재 1번째");
  await sheet.locator('[data-answer="B"]').click();
  await expect(sheet).toContainText("정답은 페이지 A입니다.");
  await expect(sheet).toContainText("적재 1번째");
  await sheet.locator('[data-action="quiz-continue"]').click();
  await expect(page.locator("#lcd-step")).toContainText("5");
  await expect(page.locator("#memory-scene .mem-rank text").first()).toBeAttached();
});

test("lesson 01: the outcome prediction masks what is in RAM", async ({ page }) => {
  await page.goto("/memory/");
  await page.locator('#record-history button[data-seek="5"]').click();
  await page.locator('[data-action="predict"]').click();
  await expect(page.getByRole("dialog")).toContainText("결과와 그 이유는?");
  await expect(page.locator("#memory-scene")).toHaveAttribute("data-masked", "true");
  await expect(page.locator("#memory-scene .mem-tokens")).toBeHidden();
  await page.getByRole("dialog").locator('[data-answer="fault-first"]').click();
  await expect(page.getByRole("dialog")).toContainText("맞았습니다.");
  await expect(page.locator("#memory-scene")).not.toHaveAttribute("data-masked", "true");
  await page.keyboard.press("Escape");
  await page.locator('[data-action="predict"]').click();
  await expect(page.locator("#memory-scene .mem-tokens")).toBeHidden();
});

test("comparison: same numbers, replays a condition, returns to the fork", async ({ page }) => {
  await page.goto("/memory/?lesson=belady");
  await page.locator('[data-action="compare"]').first().click();
  const sheet = page.getByRole("dialog");
  await expect(sheet).toContainText("9부재");
  await expect(sheet).toContainText("10부재");
  await sheet.locator('[data-action="try-other"]').click();
  await expect(page.locator('[data-mode="f4"]')).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("#memory-scene .mem-slot[data-slot]")).toHaveCount(4);
  await page.locator('[data-action="compare"]').first().click();
  await page.getByRole("dialog").locator('[data-action="fork"]').click();
  await expect(page.locator("#lcd-step")).toContainText("6");
});

test("clock: the hand and reference bits show in the scene", async ({ page }) => {
  await page.goto("/memory/?lesson=clock");
  await page.locator('#record-history button[data-seek="4"]').click();
  await expect(page.locator("#memory-scene .mem-hand")).toBeVisible();
  await expect(page.locator("#memory-scene")).toHaveAttribute("aria-label", /바늘은 프레임 1/);
});

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("one access plays through its sub-stages and lands", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/memory/?lesson=clock");
    await page.locator('#record-history button[data-seek="3"]').click();
    await page.locator('[data-action="next"]').click();
    await expect(page.locator("#eyebrow")).toHaveText("4번째 접근 · 처리 중 · 클럭");
    await expect(page.locator('#stages [aria-current="step"]')).toBeAttached();
    await expect(page.locator("#status-text")).toHaveText(/참조 비트 1 → 0/, { timeout: 10_000 });
    await expect(page.locator("#status-text")).toHaveText(/4번째 D 접근 완료/, { timeout: 20_000 });
    await expect(page.locator("#lcd-counts")).toContainText("4부재");
    expect(errors).toEqual([]);
  });
});

test("오개념 바로잡기: the note shows at its 핵심 장면 and again in 정리", async ({ page }) => {
  await page.goto("/memory/");
  await page.locator('#record-history button[data-seek="6"]').click();
  const note = page.locator('#now-pages [data-misconception="fifo-recent"]');
  await expect(note).toBeAttached();
  await expect(note).toContainText("LRU의 성질");
  // Not at an access that is no 핵심 장면.
  await page.locator('#record-history button[data-seek="7"]').click();
  await expect(page.locator("#now-pages [data-misconception]")).toHaveCount(0);
});

test("직접 실험: runs the learner's input and keeps it in the URL @core", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/memory/?lesson=custom");
  await page.locator('header [data-action="custom"]').click();
  const sheet = page.getByRole("dialog");
  const refs = sheet.locator('[data-custom="refs"]');
  await refs.fill("A B Z");
  await expect(sheet.getByRole("alert")).toContainText("A부터 H까지만");
  await expect(sheet.locator('[data-action="custom-run"]')).toBeDisabled();
  await refs.fill("ABCDHGAB");
  await sheet.locator('[data-custom="policy-1"] [data-policy="opt"]').click();
  await sheet.locator('[data-action="custom-run"]').click();
  await expect(page).toHaveURL(/refs=ABCDHGAB/);
  await expect(page.locator("#memory-scene")).toBeFocused();
  await expect(page).toHaveURL(/policies=fifo%2Copt|policies=fifo,opt/);
  await expect(page.locator("#lcd-step")).toContainText("8");
  await expect(page.locator('[data-mode="opt"]')).toBeAttached();
  await expect(page.locator("#memory-scene [data-original]")).toHaveCount(6);
  const next = page.locator('[data-action="next"]');
  while (await next.isEnabled()) await next.click();
  await expect(page.locator("#now-pages")).toContainText("확인 문제");
  // A broken shared link runs the defaults and says why.
  await page.goto("/memory/?lesson=custom&refs=XYZ&frames=3&policies=fifo,lru");
  await expect(page.getByRole("dialog")).toContainText("기본 조건으로 실행했습니다");
  await page.keyboard.press("Escape");
  await expect(page).not.toHaveURL(/refs=XYZ/);
  expect(errors).toEqual([]);
});

test("memory term pages give wrapped definitions enough space", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/memory/");
  await page.locator('[data-tab="scope"]').click();
  await page.evaluate(() => document.fonts.ready);
  const next = page.getByRole("button", { name: "다음 용어" });
  await expect(next).toBeVisible();
  const seen: string[] = [];
  for (;;) {
    const rows = await page.locator("#terms > div:visible").evaluateAll((items) =>
      items.map((row) => ({
        key: row.getAttribute("data-key")!,
        fits: [...row.children].every(
          (cell) => cell.getBoundingClientRect().bottom <= row.getBoundingClientRect().bottom + 1,
        ),
      })),
    );
    for (const row of rows) {
      expect(row.fits, row.key).toBe(true);
      seen.push(row.key);
    }
    if (await next.isDisabled()) break;
    await next.click();
  }
  expect(new Set(seen).size).toBe(await page.locator("#terms dt").count());
});
