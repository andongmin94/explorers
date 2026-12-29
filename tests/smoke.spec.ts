import { expect, test } from "@playwright/test";
import { watchErrors } from "./watch-errors.ts";

test(
  "protocol: the start screen shows the lesson's network at rest, and reset returns to it",
  { tag: ["@core", "@phone"] },
  async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/protocol/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("main").first()).toBeVisible();
    const shown = () =>
      page.evaluate(() =>
        [...document.querySelectorAll<SVGGElement>("svg.network .node")]
          .filter((node) => getComputedStyle(node).opacity === "1")
          .map((node) => node.dataset.node)
          .sort(),
      );
    const cables = () =>
      page.evaluate(
        () =>
          [...document.querySelectorAll<SVGGElement>("svg.network .link")].filter(
            (link) => link.style.visibility !== "hidden",
          ).length,
      );
    const lesson = ["client", "dns", "internet", "router", "web"];
    await expect.poll(shown).toEqual(lesson);
    await expect.poll(cables).toBeGreaterThanOrEqual(4);
    await page.locator('[data-action="toggle"]').click();
    await page.waitForTimeout(600);
    await page.locator('[data-action="reset"]').click();
    await expect.poll(shown, { timeout: 5_000 }).toEqual(lesson);
    await expect.poll(cables).toBeGreaterThanOrEqual(4);
    expect(errors).toEqual([]);
  },
);

test.describe("CPU lesson", () => {
  test("resumes a move after reload and pauses at a guided stop @core", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/cpu/");
    const clock = page.locator("#clock");
    const play = page.locator('[data-action="play"]');
    await expect(clock).toHaveText("0");
    await page.locator('[data-speed="0.5"]').click();
    await page.locator('[data-action="step"]').click();
    // The arrival moves P1 to the queue, then to the CPU.
    const mover = page.locator(".cpu-token.is-moving");
    await expect(mover).toBeVisible();
    await play.click();
    const position = () => mover.evaluate((el) => getComputedStyle(el).transform);
    await page.waitForFunction(() =>
      document
        .querySelector(".cpu-token.is-moving")
        ?.getAnimations()
        .some((a) => a.playState === "paused" && !a.pending),
    );
    const held = await position();
    await page.reload();
    await expect(mover).toBeVisible();
    await expect.poll(position).toBe(held);
    await expect(play).toHaveAttribute("aria-label", "이어서 재생");
    await page.locator('[data-speed="2"]').click();
    await play.click();
    await expect(page.locator("#status-text")).toHaveText(/P1 실행 중/, { timeout: 10_000 });
    await page.locator('[data-action="step"]').click();
    await expect(clock).toHaveText("1");
    // Play (once the move has landed): the guided switch stops at the next 핵심 장면 (2 ms).
    await expect(play).toHaveAttribute("aria-label", "이어서 재생", { timeout: 10_000 });
    await play.click();
    await expect(clock).toHaveText("2", { timeout: 15_000 });
    await expect(page.locator('[data-action="play"]')).toHaveAttribute(
      "aria-label",
      "이어서 재생",
      { timeout: 15_000 },
    );
    await expect(page.locator("#explanation")).toContainText("핵심 장면 2/7");
    expect(errors).toEqual([]);
  });

  test("keyboard: → steps, ← steps back, R resets", async ({ page }) => {
    await page.goto("/cpu/");
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#clock")).toHaveText("1", { timeout: 10_000 });
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("#clock")).toHaveText("0");
    await page.keyboard.press("r");
    await expect(page.locator('[data-action="play"]')).toHaveAttribute("aria-label", "학습 시작");
  });

  test("a prediction hides the answer until it is given", async ({ page }) => {
    await page.goto("/cpu/");
    await page.locator('[data-action="predict"]').click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toContainText("2 ms, 다음 CPU는 누구에게 돌아갈까요?");
    await expect(sheet).not.toContainText("정답");
    await sheet.locator('[data-answer="P2"]').click();
    await expect(sheet).toContainText("맞았습니다.");
    await sheet.locator('[data-number="1"]').click();
    await sheet.locator('[data-action="quiz-continue"]').click();
    await expect(sheet).toBeHidden();
    await expect(page.locator("#clock")).toHaveText("2", { timeout: 10_000 });
  });

  test("the comparison opens and switches method", async ({ page }) => {
    await page.goto("/cpu/?lesson=sjf");
    await page.locator('header [data-action="compare"]').click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toContainText("SJF의 평균 대기가 3 ms 짧습니다");
    await sheet.locator('[data-action="try-other"]').click();
    await expect(page.locator("#algo-tag")).toHaveText("SJF · 비선점");
  });
});
