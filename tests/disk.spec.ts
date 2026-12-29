import { expect, test } from "@playwright/test";
import { watchErrors } from "./watch-errors.ts";

for (const path of ["/disk/", "/disk/?lesson=scan-look", "/disk/?lesson=cscan"]) {
  test(`${path} loads without errors`, { tag: "@phone" }, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("#disk-scene svg")).toBeVisible();
    await expect(page.locator("#lesson-title")).toHaveText(/\?$/);
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });
}

test.describe("disk lesson", () => {
  test("a zero-distance request stays on the wait chart baseline", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/disk/?lesson=custom&head=50&q=50&algs=sstf,fcfs&record=results&step=1");
    const results = page.locator("#record-results");
    await expect(results).toContainText("대기 0–0칸");
    await expect(results.locator('line[y1="100"]')).toHaveAttribute("y2", /^100(?:\.0+)?$/);
    expect(errors).toEqual([]);
  });

  test("clustered requests have distinct wait and cylinder labels", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    for (const [pair, head, count] of [
      ["sstf,fcfs", 0, 10],
      ["scan,cscan", 99, 15],
      ["cscan,scan", 99, 11],
    ] as const) {
      await page.goto(
        `/disk/?lesson=custom&head=${head}&q=100,101,102,103,104&algs=${pair}&record=results&step=5`,
      );
      const labels = page
        .locator("#record-results span")
        .filter({ hasText: /^(어느 위치든 )?\d+$/ });
      await expect(labels).toHaveCount(count);
      await page.evaluate(() => document.fonts.ready);
      const boxes = await labels.evaluateAll((els) =>
        els.map((el) => el.getBoundingClientRect().toJSON()),
      );
      for (const [i, a] of boxes.entries()) {
        for (const b of boxes.slice(i + 1)) {
          expect(
            a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top,
          ).toBe(true);
        }
      }
    }
  });

  test("plays one request through its four stages and lands", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/disk/");
    await expect(page.locator("#lcd-total")).toHaveText(/^0/);
    await page.locator('[data-action="next"]').click();
    await expect(page.locator("#eyebrow")).toHaveText(/처리 중/);
    await expect(page.locator("#status")).toHaveText("53 → 98 · 45칸 이동 완료", {
      timeout: 10_000,
    });
    await expect(page.locator("#lcd-head")).toHaveText(/^98/);
    await expect(page.locator("#lcd-total")).toHaveText(/^45/);
    await expect(page.locator("#log-count")).toHaveText("1");
    expect(errors).toEqual([]);
  });

  test("keyboard: → and ← move by a request, R resets", async ({ page }) => {
    await page.goto("/disk/?lesson=cscan&algo=cscan");
    await page.locator("body").click({ position: { x: 5, y: 5 } });
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    // C-SCAN: 14 → 0 → 199 → 183, the return counted.
    await expect(page.locator("#status")).toHaveText("14 → 0 → 199 → 183 · 229칸 이동 완료");
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("#lcd-head")).toHaveText(/^14/);
    await page.keyboard.press("r");
    await expect(page.locator("#lcd-head")).toHaveText(/^53/);
  });

  test("one remaining option skips prediction even through a direct link", async ({ page }) => {
    for (const query of ["q=40", "q=40,60&step=1"]) {
      await page.goto(`/disk/?lesson=custom&head=50&${query}&algs=sstf,fcfs&dialog=predict`);
      await expect(page.locator("#lesson-title")).toBeAttached();
      await expect(page.locator('[data-action="predict"]')).toHaveCount(0);
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(page.locator('[data-action="next"]')).toBeEnabled();
    }
  });

  test("a prediction hides the answer until it is given, then plays it @core", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/disk/?lesson=scan-look");
    await page.locator('[data-action="predict"]').click();
    const sheet = page.locator('[data-slot="dialog-content"]');
    await expect(sheet).toBeVisible();
    await expect(sheet.locator('[data-action="quiz-continue"]')).toHaveCount(0);
    await sheet.locator('[data-answer="3"]').click();
    await expect(sheet).toContainText("맞았습니다.");
    await sheet.locator('[data-action="quiz-continue"]').click();
    await expect(sheet).toHaveCount(0);
    await expect(page.locator("#status")).toHaveText("53 → 37 · 16칸 이동 완료", {
      timeout: 10_000,
    });
    expect(errors).toEqual([]);
  });

  test("the comparison shows both totals and switches method", async ({ page }) => {
    await page.goto("/disk/?lesson=cscan");
    await page.locator('[data-action="compare"]').first().click();
    const sheet = page.locator('[data-slot="dialog-content"]');
    await expect(sheet).toContainText("236");
    await expect(sheet).toContainText("386");
    await expect(sheet).toContainText("53 → 37 → 14 → (0) → (199) → 183");
    await sheet.locator('[data-action="try-other"]').click();
    await expect(page.locator('[data-algorithm="cscan"]')).toHaveAttribute("aria-checked", "true");
  });

  test("the FCFS recap names both scene counts and reaches all three questions", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/disk/");
    for (let i = 0; i < 8; i++) await page.locator('[data-action="next"]').click();
    await expect(page.locator("#eyebrow")).toContainText("FCFS 4/4 · SSTF 0/5");
    const recall = page.locator('[data-action="recall"]');
    for (const [id, choice] of [
      ["fcfs-first", 2],
      ["sstf-first", 1],
      ["sstf-starve", 0],
    ] as const) {
      await recall.click();
      await page.locator(`[data-recall="${id}"] [data-choice="${choice}"]`).click();
    }
    await expect(recall).toHaveAccessibleName("확인 문제 ✓");
    await expect(page.locator('[data-slot="progress"]')).toContainText("확인 문제 3/3");
  });

  test("a 핵심 장면 shows its 오개념 note in the 해설", async ({ page }) => {
    await page.goto("/disk/?lesson=cscan&algo=cscan&step=3");
    const note = page.locator('[data-misconception="cscan-return"]');
    await expect(note).toBeVisible();
    await expect(note).toContainText("229칸");
  });
});

test.describe("disk 직접 실험", () => {
  test("validates the input, applies it to the URL and runs it @core", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/disk/?lesson=custom");
    await expect(page.locator("#lesson-title")).toHaveText("SSTF와 LOOK, 어느 쪽이 덜 움직일까?");
    await page.locator('[data-action="edit-input"]').first().click();
    const sheet = page.locator('[data-slot="dialog-content"]');
    await expect(sheet).toBeVisible();
    const queue = sheet.getByLabel("요청 큐 (도착 순서)");
    await queue.fill("10, 300");
    await sheet.locator('[data-action="apply-input"]').click();
    await expect(sheet).toContainText("‘300’은 0부터 199까지의 정수가 아닙니다");
    await queue.fill("120, 90, 150, 70");
    await sheet.getByLabel("시작 헤드").fill("100");
    await sheet.locator('[data-pick="a-scan"]').click();
    await sheet.locator('[data-action="apply-input"]').click();
    await expect(page).toHaveURL(
      /lesson=custom&head=100&max=199&dir=down&q=120,90,150,70&algs=scan,look/,
    );
    await expect(page.locator("#lesson-title")).toHaveText("SCAN과 LOOK, 어느 쪽이 덜 움직일까?");
    await expect(page.locator("#lcd-head")).toHaveText(/^100/);
    await page.locator("body").click({ position: { x: 5, y: 5 } });
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#status")).toHaveText("100 → 90 · 10칸 이동 완료");
    expect(errors).toEqual([]);
  });

  test("a broken query explains the fallback without running the default input", async ({
    page,
  }) => {
    await page.goto(
      "/disk/?lesson=custom&head=50&q=10,10&step=8&record=results&play=next&dialog=compare",
    );
    const sheet = page.getByRole("dialog");
    await expect(sheet.getByRole("alert")).toContainText("10번 실린더가 두 번");
    await expect(page.locator("#lcd-head")).toHaveText(/^53/);
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/head=53&max=199&dir=down&q=98,183/);
    await expect(page.locator('[data-plate="deck"] input[type=range]')).toHaveValue("0");
    await expect(page.locator('[data-lesson="custom"] [data-status]')).toHaveAttribute(
      "data-status",
      "new",
    );
  });
});

test("SCAN shows direct candidate distances separately from the trip to the edge", async ({
  page,
}) => {
  await page.goto("/disk/?lesson=custom&head=50&q=100,120,180&dir=down&algs=scan,look&step=1");
  await page.getByRole("tab", { name: "거리" }).click();
  const last = page.locator('#remaining [data-key="last"]');
  await expect(last).toContainText("직선거리");
  await expect(last.locator("b + span")).toHaveText(["50칸", "70칸", "130칸"]);
  await expect(last).toContainText("실제 이동 50 → 0 → 100 · 150칸");
  await page.locator('[data-action="compare"]').first().click();
  const comparison = page.getByRole("dialog");
  await expect(comparison).toContainText("갈림길은 첫 이동");
  await comparison.locator('[data-action="fork"]').click();
  await expect(page).not.toHaveURL(/step=/);
});
