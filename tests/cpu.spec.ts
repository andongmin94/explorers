import { expect, test } from "@playwright/test";
import { watchErrors } from "./watch-errors.ts";

// The CPU explorer: 오개념 바로잡기, 직접 실험 and the reorganised deck.

test.use({ contextOptions: { reducedMotion: "reduce" } });

for (const path of ["/cpu/", "/cpu/?lesson=sjf", "/cpu/?lesson=srtf", "/cpu/?lesson=custom"]) {
  test(
    `${path} runs to the end with misconceptions in 정리`,
    { tag: "@phone" },
    async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(path);
      const event = page.locator('[data-action="event"]');
      while (await event.isEnabled()) await event.click();
      await expect(page.locator("[data-conclusion]")).toBeVisible();
      await expect(page.locator("#now-pages")).toContainText("핵심 정리");
      expect(errors).toEqual([]);
    },
  );
}

test("a long custom timeline keeps the time keys separate and jumps to the clicked ms", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(
    "/cpu/?lesson=custom&jobs=0:9-8-9,1:9-8-9,2:9-8-9,3:9-8-9,4:9-8-9&q=2&methods=rr,fcfs",
  );
  const keys = page.locator('#timeline button[aria-label$="밀리초로 이동"]');
  await keys.filter({ hasText: /^30$/ }).click();
  await expect(page.locator("#clock")).toHaveText("30");
  await page.locator('[data-action="step"]').click();
  await expect(page.locator('#timeline [aria-current="true"]')).toHaveText("31");
  for (const width of [1280, 1440, 390]) {
    await page.setViewportSize({ width, height: 720 });
    await expect
      .poll(() =>
        keys.evaluateAll((buttons) => {
          const rects = buttons.map((b) => b.getBoundingClientRect());
          return rects.every((r, i) => !i || rects[i - 1].right <= r.left);
        }),
      )
      .toBe(true);
  }
});

test("the CPU log pages through all completed events without changing the clock", async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(
    "/cpu/?lesson=custom&jobs=0:9-9-9-9-9,1:8-9-8-9-9,2:9-1-2-9-3,3:9-9-9-9-9,4:9-6-9-9-9&q=1&methods=rr,srtf",
  );
  await page.getByRole("slider", { name: "시뮬레이션 시각" }).press("End");
  await page.locator('[data-record="log"]').click();
  const log = page.locator("#event-log");
  const rows = log.locator("tr:visible");
  const next = page.getByRole("button", { name: "다음 사건 기록 쪽" });
  await expect(rows.first()).toContainText("120 ms");
  await expect(next).toBeEnabled();
  const seen = [];
  do {
    seen.push(...(await rows.allTextContents()));
    if (await next.isDisabled()) break;
    await next.click();
  } while (seen.length < 255);
  expect(seen).toHaveLength(255);
  expect(seen).toEqual(await log.locator("tr").allTextContents());
  await expect(page.locator("#clock")).toHaveText("120");
  await rows.last().getByRole("button").click();
  await expect(page.locator("#clock")).toHaveText("0");
  await expect(next).toBeHidden();
});

test("idle gaps between arrivals count even without I/O", async ({ page }) => {
  await page.goto("/cpu/?lesson=custom&jobs=0:1,5:1&q=2&methods=sjf,fcfs&step=3");
  await expect(page.locator("#current-events")).toContainText("다음 작업이 도착할 때까지");
  const clock = page.getByRole("slider", { name: "시뮬레이션 시각" });
  await clock.press("ArrowRight");
  await clock.press("ArrowRight");
  await expect(page.locator("#explanation")).toContainText("P2 실행 중");
  await clock.press("End");
  await expect(page.locator('[data-plate="records"]')).toContainText(
    "경과 6 ms · CPU 실행 2 ms · 유휴 4 ms",
  );
  await page.locator('[data-action="compare"]').first().click();
  const row = page.getByRole("dialog").getByRole("row").filter({ hasText: "CPU 활용률" });
  await expect(row.getByText("33.33%")).toHaveCount(2);
});

test("a single job has no prediction and the explanation follows the CPU", async ({ page }) => {
  for (const [job, description] of [
    ["0:1-3-1", "CPU가 쉽니다"],
    ["0:5", "같은 작업이 새 할당량을 받습니다"],
  ]) {
    await page.goto(`/cpu/?lesson=custom&jobs=${job}&q=2&methods=rr,fcfs`);
    await expect(page.locator('[data-action="custom-open"]')).toBeVisible();
    await expect(page.locator('[data-action="predict"]')).toHaveCount(0);
    const next = page.locator('[data-action="next-scene"]');
    await next.click();
    await expect(next).not.toContainText(/다른 작업 실행|차례 넘기기/);
    await next.click();
    await expect(page.locator("#now-pages")).toContainText(description);
  }
});

test("custom CPU: a malformed job opens the input errors instead of truncating a burst", async ({
  page,
}) => {
  await page.goto("/cpu/?lesson=custom&jobs=0:2:9,1:3&q=2&methods=rr,fcfs");
  await expect(page.getByRole("dialog")).toContainText(/기본 조건.*P1.*도착 시각:구간 길이/);
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL((url) => url.searchParams.get("jobs") !== "0:2:9,1:3");
});

test("a misconception shows at its 핵심 장면", async ({ page }) => {
  await page.goto("/cpu/");
  // P2 arrives at 1 ms and first runs at 2 ms: the 2 ms scene sets it right.
  await page.locator("#seek").focus();
  await page.locator('[data-time="2"]').first().click();
  await expect(page.locator('#now-pages [data-misconception="arrive-run"]')).toBeAttached();
});

test("the deck: primary transport, quiet speed and seek", async ({ page }) => {
  await page.goto("/cpu/");
  await page.locator('[data-action="speed"] [aria-label="2배속"]').click();
  await expect(page.locator('[data-action="speed"] [aria-label="2배속"]')).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(page.locator('[data-deck="secondary"] #seek')).toBeAttached();
});

test("직접 실험: edit jobs, validate, run and share @core", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/cpu/?lesson=custom");
  await page.locator('header [data-action="custom"]').click();
  const sheet = page.getByRole("dialog");
  await sheet.locator('[data-preset="convoy"]').click();
  const bursts = sheet.locator('[data-custom="bursts"]').first();
  await bursts.fill("4 2");
  await expect(sheet.getByRole("alert").first()).toContainText("CPU 구간으로 끝나야");
  await expect(sheet.locator('[data-action="custom-run"]')).toBeDisabled();
  await bursts.fill("4 2 1");
  await sheet.locator('[data-action="custom-add-job"]').click();
  await sheet.locator('[data-action="custom-run"]').click();
  await expect(page).toHaveURL(/jobs=0%3A4-2-1/);
  await expect(page.locator("#scene")).toBeFocused();
  await expect(page.locator("#scene")).toHaveAccessibleName(/^시작 전, 0밀리초/);
  await expect(page.locator('[role="radio"][data-algorithm="fcfs"]')).toBeAttached();
  await expect(page.locator('#scene [data-process="P5"]')).toBeAttached();
  expect(errors).toEqual([]);
});
