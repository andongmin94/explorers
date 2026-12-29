import { expect, test, type Page } from "@playwright/test";

/** Collect page errors and console errors while the test runs. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  return errors;
}

for (const path of [
  "/git/",
  "/git/?lesson=auto-merge",
  "/git/?lesson=conflict",
  "/git/?lesson=rebase",
]) {
  test(`${path} loads without errors and fits the window`, { tag: "@phone" }, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(path);
    await expect(page.locator("#lesson-title")).toHaveText(/\?$/);
    await page.waitForTimeout(500);
    const overflowX = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflowX).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}

test.describe("Git lessons", () => {
  test("commit history follows the deck when changing between stacked and desktop views", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 680 });
    await page.goto("/git/?lesson=conflict&step=12&choice=both&record=commits");
    const rows = page.locator("#commit-rows tr");
    await expect(rows.last()).toBeVisible();
    for (const height of [720, 680, 720]) {
      await page.setViewportSize({ width: 1280, height });
      if (height === 720) {
        await expect(rows.first()).toBeVisible();
        await expect(rows.last()).toBeInViewport({ ratio: 1 });
      } else await expect(page.locator('[data-plate="deck"]')).toBeVisible();
    }
  });

  test("commit history separates creation branches from current tips", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/git/?lesson=rebase&step=12");
    await page.locator('[data-record="commits"]').click();
    const rows = page.locator("#commit-rows tr");
    await expect(rows.locator("td:nth-child(3)")).toHaveText([
      "main",
      "feature/title",
      "main",
      "feature/title",
    ]);
    await expect(rows.locator("td:nth-child(4)")).toHaveText([
      "없음",
      "없음",
      "없음",
      "main · feature/title",
    ]);
    await expect(rows.last()).toBeInViewport({ ratio: 1 });
    await page.goto("/git/?lesson=conflict&choice=both&step=12");
    await page.locator('[data-record="commits"]').click();
    for (const width of [1100, 1280]) {
      await page.setViewportSize({ width, height: 700 });
      await expect(rows.last()).toBeInViewport({ ratio: 1 });
      await expect(rows.first()).toBeVisible();
    }
  });

  test("each conflict comparison action names its resolution", async ({ page }) => {
    await page.goto("/git/?lesson=conflict&step=9");
    await page.locator('header [data-action="compare"]').click();
    for (const label of ["두 의도를 합치기", "main 문장 유지", "feature/title 문장 선택"]) {
      const button = page
        .getByRole("dialog")
        .getByRole("button", { name: `이 해결안으로 · ${label}` });
      await expect(button).toBeVisible();
      await expect(button.locator(".lq-button-state[data-current]")).toHaveText("이 해결안으로");
    }
  });

  test("keyboard: → and ← move one event, R resets", async ({ page }) => {
    await page.goto("/git/");
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#step-count")).toHaveText("02");
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("#step-count")).toHaveText("01");
    await page.keyboard.press("r");
    await expect(page.locator("#step-count")).toHaveText("00");
    await expect(page.locator('[data-action="play"]')).toHaveAttribute("aria-label", "학습 시작");
  });

  test("a prediction hides the answer until it is given, then plays the event", async ({
    page,
  }) => {
    const errors = watchErrors(page);
    await page.goto("/git/?step=3");
    const next = page.locator('[data-action="next-scene"]');
    await expect(next).toHaveAttribute("title", "4번째 사건에서 확인");
    await page.locator('[data-tab="scenes"]').click();
    await expect(page.locator("#milestones")).not.toContainText(/main은 그대로|fast-forward/);
    await page.locator('[data-tab="now"]').click();
    await page.locator('[data-action="predict"]').click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toContainText("지금 git commit을 하면 main은 어느 커밋을 가리킬까요?");
    await expect(sheet).not.toContainText("정답");
    await sheet.locator('[data-answer="stay"]').click();
    await expect(sheet).toContainText("맞았습니다.");
    await sheet.locator('[data-action="verify"]').click();
    await expect(sheet).toBeHidden();
    await expect(page.locator("#step-count")).toHaveText("04");
    await expect(page.locator("#lesson-title")).toHaveText(/C1 생성/, { timeout: 15_000 });
    await page.locator('[data-tab="scenes"]').click();
    await expect(page.locator("#milestones")).toContainText("C1 · main은 그대로");
    expect(errors).toEqual([]);
  });

  test("the next scene brings the resolution choices into view on a short console", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/git/?lesson=conflict&step=9");
    const next = page.locator('[data-action="next-scene"]');
    await expect(next).toContainText("해결안 선택");
    await next.click();
    const both = page.locator('[data-resolution="both"]');
    await expect(both).toBeFocused();
    await expect(both).toBeInViewport({ ratio: 1 });
    await expect(page.locator("#step-count")).toHaveText("09");
    await both.press("Enter");
    await expect(page.locator("#step-count")).toHaveText("10");
  });

  test("rewinding a conflict keeps the same resolution for both navigation controls", async ({
    page,
  }) => {
    await page.goto("/git/?lesson=conflict&step=9");
    const play = page.locator('[data-action="play"]');
    await play.click();
    const ours = page.locator('[data-resolution="ours"]');
    await ours.click();
    for (const action of ["next", "next-scene"]) {
      await expect(page.locator("#lesson-title")).toHaveText("충돌 표시를 지운 파일");
      await page.locator('[data-action="back"]').click();
      await expect(ours).toHaveAttribute("aria-pressed", "true");
      await expect(play).not.toHaveAccessibleName("해결안 선택");
      await page.locator(`[data-action="${action}"]`).click();
      await expect(page.locator("#step-count")).toHaveText("10");
      await expect(page.locator("#chosen-label")).toHaveText("main 문장 유지");
    }
  });

  test("the conflict waits for a resolution, then shows git status @phone", async ({ page }) => {
    await page.goto("/git/?lesson=conflict&step=9");
    const play = page.locator('[data-action="play"]');
    await expect(play).toHaveAttribute("aria-label", "해결안 선택");
    await expect(page.locator('[data-action="next"]')).toBeDisabled();
    await play.click();
    await expect(page.locator('[data-resolution="both"]')).toBeFocused();
    await page.locator('[data-resolution="ours"]').click();
    await expect(page.locator("#step-count")).toHaveText("10");
    // Prediction 10 is open: nothing says the file is still unresolved.
    await expect(page.locator("#lesson-title")).toHaveText("충돌 표시를 지운 파일", {
      timeout: 15_000,
    });
    await expect(page.locator("#terminal")).toHaveCount(0);
    await page.locator('[data-action="predict"]').click();
    await page.getByRole("dialog").locator('[data-answer="add"]').click();
    await page.getByRole("dialog").locator('[data-action="verify"]').click();
    await expect(page.locator("#terminal")).toContainText("You have unmerged paths.");
    await expect(page.locator("#terminal")).toBeInViewport({ ratio: 1 });
  });

  test("the comparison replays the other method from the fork", async ({ page }) => {
    await page.goto("/git/?lesson=rebase");
    await page.locator('[data-action="compare"]').first().click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toContainText("rebase와 merge");
    await expect(sheet).toContainText("두 방식 모두 새 커밋");
    await sheet.locator('[data-action="try-other"]').click();
    await expect(sheet).toBeHidden();
    await expect(page.locator("#chosen-label")).toHaveText("merge (병합 커밋)", {
      timeout: 15_000,
    });
    await expect(page.locator("#eyebrow")).toContainText("merge 경로 · 핵심 장면 2/2");
    await expect(page.locator('[data-slot="progress"]:visible')).toContainText("rebase 기준");
    await page.getByRole("button", { name: "rebase 경로로 돌아가기" }).click();
    await expect(page.locator('[data-action="next-scene"]')).toHaveAttribute(
      "title",
      "10번째 사건에서 확인",
    );
  });

  test("the end shows 정리 with recall questions", async ({ page }) => {
    await page.goto("/git/?lesson=auto-merge&step=9");
    await expect(page.locator("#eyebrow")).toHaveText(/^정리 · /);
    const recall = page.locator('[data-recall="auto-lines"] [data-choice="0"]');
    // On the console the 정리 pages: step through until the question shows.
    for (let i = 0; i < 4 && !(await recall.isVisible()); i++)
      await page.getByRole("button", { name: "다음 해설 쪽" }).click();
    await recall.click();
    await expect(page.getByText(/^맞았습니다\./)).toBeVisible();
  });

  test("a 핵심 장면 shows its 오개념 note in the 해설", async ({ page }) => {
    await page.goto("/git/?lesson=auto-merge&step=4");
    const note = page.locator('[data-misconception="commit-is-diff"]');
    await expect(note).toBeVisible();
    await expect(note).toContainText("4줄 전체");
  });
});
