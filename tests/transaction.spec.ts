import { expect, test, type Page } from "@playwright/test";

// The transaction explorer's flows (React port): stepping, the guided stops,
// the predictions that hide their answers, the comparison and the keyboard.

/** Collect page errors and console errors while the test runs. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  return errors;
}

/** Click 다음 사건 until the event counter reads `index`. */
async function stepTo(page: Page, index: number) {
  const count = page.locator("#step-count");
  for (let i = 0; i < 20; i++) {
    const now = Number(await count.textContent());
    if (now >= index) return;
    await page.locator('[data-action="next"]').click();
    await expect(count).toHaveText(String(now + 1).padStart(2, "0"), { timeout: 10_000 });
    await expect(page.locator('[data-action="next"]')).toBeEnabled({ timeout: 10_000 });
  }
}

test.use({ reducedMotion: "reduce" });

for (const path of [
  "/transaction/",
  "/transaction/deadlock.html",
  "/transaction/?lesson=repeatable-read",
  "/transaction/?lesson=write-skew",
]) {
  test(`${path} plays to the end without errors`, { tag: "@phone" }, async ({ page }) => {
    // A whole lesson at full speed; a busy machine needs longer than the default.
    test.setTimeout(90_000);
    const errors = watchErrors(page);
    await page.goto(path);
    await expect(page.locator("#eyebrow")).toContainText("시작 전");
    await page.locator('[data-action="guided"]').click();
    await page.locator('[data-action="play"]').click();
    await expect(page.locator("[data-conclusion]")).toBeVisible({ timeout: 75_000 });
    await expect(page.locator("#lesson-pages")).toContainText("핵심 정리");
    // 정리 lists the lesson's 오개념 바로잡기.
    expect(await page.locator("#lesson-pages [data-misconception]").count()).toBeGreaterThanOrEqual(
      2,
    );
    expect(errors).toEqual([]);
  });
}

test("non-SQL actions omit the empty event heading and keep the explanation", async ({ page }) => {
  await page.goto("/transaction/");
  await stepTo(page, 5);
  await expect(page.locator("#lesson-title")).toContainText("10 − 1 = 9");
  await expect(page.locator("#event-section")).toHaveCount(0);
  await stepTo(page, 6);
  await expect(page.locator("#current-sql")).toContainText("UPDATE");
  await page.goto("/transaction/deadlock.html");
  for (const event of [7, 8]) {
    await stepTo(page, event);
    await expect(page.locator("#lesson-title")).toContainText(event === 7 ? "순환" : "롤백");
    await expect(page.locator("#event-section")).toHaveCount(0);
  }
});

test("the event log pages back to an earlier error without rewinding the simulation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/transaction/?lesson=write-skew");
  await page.locator('[data-mode="ser"]').click();
  const seek = page.locator('[data-plate="deck"] input[type=range]').last();
  await seek.press("End");
  await page.locator('[data-record="log"]').click();
  const log = page.locator("#record-log");
  await expect(log.locator('[data-row-seek="14"]')).toBeVisible();
  const previous = page.getByRole("button", { name: "이전 사건 기록 쪽" });
  const error = log.locator('[data-row-seek="10"]');
  while (!(await error.isVisible()) && (await previous.isEnabled())) await previous.click();
  await expect(error).toBeVisible();
  await expect(error).toContainText("40001");
  await expect(seek).toHaveValue("14");
  await seek.press("ArrowLeft");
  await expect(log.locator('[data-row-seek="13"]')).toBeVisible();
});

test("the event log follows the latest completed event throughout a commit", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/transaction/");
  await page.locator('[data-record="log"]').click();
  const seek = page.locator('[data-plate="deck"] input[type=range]').last();
  await seek.press("End");
  await seek.press("ArrowLeft");
  const latest = page.locator('#record-log [data-row-seek="10"]');
  await expect(latest).toBeVisible();
  await page.locator('[data-action="next"]').click();
  await expect(seek).toHaveAttribute("aria-valuetext", /처리 중/);
  await expect(page.locator('#record-log [data-row-seek="1"]')).toBeHidden();
  await expect(latest).toBeVisible();
  await expect(page.locator('#record-log [data-row-seek="11"]')).toBeVisible({ timeout: 10000 });
});

test.describe("transaction lessons", () => {
  for (const [mode, from, stock] of [
    ["naive", 9, 9],
    ["locked", 7, 8],
  ] as const)
    test(`lost update: verify the final stock after T2 commits (${mode})`, async ({ page }) => {
      await page.goto("/transaction/");
      await page.locator(`[data-mode="${mode}"]`).click();
      await stepTo(page, from);
      await page.locator('[data-action="predict"]').click();
      const sheet = page.getByRole("dialog");
      await expect(sheet).toContainText("T2가 커밋한 뒤 최종 확정 재고는 몇 개일까요?");
      await expect(sheet).not.toContainText("정답");
      await sheet.locator(`[data-answer="${stock}"]`).click();
      await expect(sheet).toContainText("맞았습니다.");
      await sheet.locator('[data-action="quiz-continue"]').click();
      await expect(sheet).toBeHidden();
      await expect(page.locator("#step-count")).toHaveText("11", { timeout: 10_000 });
      await expect(page.locator("#lesson-title")).toContainText(`최종 ${stock}개`, {
        timeout: 10_000,
      });
      await expect(page.locator('[data-action="guided"]')).toBeChecked();
      await expect(page.locator('[data-action="play"]')).toContainText("다시 재생");
    });

  test("lost update: pausing a final stock reveal preserves the destination", async ({ page }) => {
    test.setTimeout(45_000);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/transaction/");
    await page.locator('[data-mode="locked"]').click();
    const seek = page.locator('[data-plate="deck"] input[type=range]').last();
    await seek.press("End");
    for (let i = 0; i < 4; i++) await seek.press("ArrowLeft");
    await page.locator('[data-action="predict"]').click();
    await page.locator('[data-answer="8"]').click();
    await page.locator('[data-action="quiz-continue"]').click();
    const play = page.locator('[data-action="play"]');
    await play.click();
    await expect(play).toHaveAccessibleName("재생");
    await expect(page.locator("#step-count")).toHaveText("08");
    await page.locator('[data-speed="2"]').click();
    await play.click();
    await expect(page.locator("#lesson-title")).toContainText("최종 8개", { timeout: 15000 });
    await expect(page.locator('[data-action="guided"]')).toBeChecked();
  });

  test("deadlock: viewing the same-order run cannot complete detection and rollback", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1680, height: 1050 });
    await page.goto("/transaction/deadlock.html");
    const progress = page.locator('[data-slot="progress"]');
    for (const [order, events] of [
      ["opposite", [4, 6, 10]],
      ["same", [6, 7, 9]],
      ["opposite", [10]],
    ] as const) {
      await page.locator(`[data-order="${order}"]`).click();
      await page.locator('[data-tab="scenes"]').click();
      for (const event of events)
        await page.locator(`[data-milestone][data-seek="${event}"]`).click();
      await page.locator('[data-tab="lesson"]').click();
      await expect(progress).toContainText("핵심 장면 3/5");
    }
  });

  test("lost update: the 핵심 장면 of the uncommitted write sets a misconception right", async ({
    page,
  }) => {
    await page.goto("/transaction/");
    await stepTo(page, 5);
    await expect(page.locator("[data-misconception]")).toHaveCount(0);
    await stepTo(page, 6);
    await expect(page.locator('[data-misconception="uncommitted-visible"]')).toBeAttached();
    await expect(page.locator('[data-misconception="uncommitted-visible"]')).toContainText(
      "확정 재고는 10개",
    );
  });

  test("deadlock: rollback, then T1's B is 19; same order commits both", async ({ page }) => {
    await page.goto("/transaction/deadlock.html");
    await stepTo(page, 8);
    await page.locator('[data-action="predict"]').click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toContainText("T1의 B UPDATE가 재개되면 B의 미확정 값은?");
    await sheet.locator('[data-answer="19"]').click();
    await expect(sheet).toContainText("맞았습니다.");
    await sheet.locator('[data-action="quiz-continue"]').click();
    await expect(page.locator("#status")).toHaveText("T1이 B 잠금 보유 · 미확정 19", {
      timeout: 10_000,
    });
    await page.locator('header [data-action="compare"]').click();
    await expect(page.getByRole("dialog")).toContainText("커밋 2 · 롤백 0");
    await page.getByRole("dialog").locator('[data-action="try-other"]').click();
    await expect(page.locator('[data-order="same"]')).toHaveAttribute("aria-checked", "true");
    await expect(page.locator("#step-count")).toHaveText("00");
  });

  test("repeatable read: the waiting UPDATE fails with 40001", async ({ page }) => {
    await page.goto("/transaction/?lesson=repeatable-read");
    await page.locator('[data-mode="rr"]').click();
    await expect(page.locator("#stage-tag")).toHaveText("REPEATABLE READ");
    await stepTo(page, 6);
    await page.locator('[data-record="log"]').click();
    const log = page.locator("#record-log");
    await expect(log.locator('[data-row-seek="5"]')).toContainText("미확정 9 · 확정 10");
    await expect(log.locator('[data-row-seek="6"]')).toContainText("T1 잠금 대기 · 확정 10");
    await stepTo(page, 8);
    await expect(page.locator("#lesson-title")).toHaveText("T2의 UPDATE가 40001 오류로 실패");
    await expect(log.locator('[data-row-seek="8"]')).toContainText("ERROR 40001");
    await page.locator('[data-mode="rc"]').click();
    await stepTo(page, 8);
    await page.locator('[data-record="log"]').click();
    await expect(log.locator('[data-row-seek="8"]')).toContainText(/SQL 재개.*미확정 8 · 확정 9/);
  });

  test("keyboard: → steps, ← steps back, R resets", async ({ page }) => {
    await page.goto("/transaction/");
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#step-count")).toHaveText("01");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#step-count")).toHaveText("02");
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("#step-count")).toHaveText("01");
    await page.keyboard.press("r");
    await expect(page.locator("#step-count")).toHaveText("00");
    await expect(page.locator('[data-action="play"]')).toHaveAttribute("aria-label", "재생");
  });
});
