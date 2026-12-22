// What every explorer shares: the page before its script runs, files that do
// not arrive, one-line play rows and the next-scene foot.
import { expect, test } from "@playwright/test";

const pages = ["protocol", "cpu", "memory", "transaction", "disk", "git"];

test("a lesson that cannot be fetched at first leaves a message and a retry @phone", async ({
  page,
}) => {
  await page.route(/lessons\/http\.ts/, (route) => route.abort());
  await page.goto("/protocol/");
  await expect(page.locator("#boot-failed")).toBeVisible();
  await page.unroute(/lessons\/http\.ts/);
  await page.getByRole("button", { name: "다시 시도" }).click();
  await expect(page.locator('[data-plate="deck"]')).toBeVisible();
  await expect(page.locator("#boot")).toHaveCount(0);
});

test("a lesson that cannot be fetched on a switch says so and can be retried", async ({ page }) => {
  await page.route(/lessons\/ssh\.ts/, (route) => route.abort());
  await page.goto("/protocol/");
  await page.locator('button[data-lesson="ssh"]').click();
  const notice = page.locator('[data-notice="load-failed"]');
  await expect(notice).toContainText("SSH 수업을 불러오지 못했습니다");
  await page.unroute(/lessons\/ssh\.ts/);
  await notice.getByRole("button", { name: "다시 시도" }).click();
  await expect(page).toHaveURL(/lesson=ssh/);
  await expect(page.locator('button[data-lesson="ssh"]')).toHaveAttribute("aria-current", "true");
  await expect(notice).toHaveCount(0);
});

for (const slug of pages) {
  test(`${slug}: the play row stays on one line`, async ({ page }) => {
    for (const width of [1100, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/${slug}/`);
      const guided = await page.locator('[data-action="guided"]').boundingBox();
      const speed = await page.locator('[data-action="speed"]').boundingBox();
      expect(speed!.y, `${width}px`).toBeLessThan(guided!.y + guided!.height);
    }
  });
}

for (const slug of pages.slice(1)) {
  test(`${slug}: the next scene is always in view and keeps the keyboard`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${slug}/`);
    const next = page.locator('[data-action="next-scene"]');
    await expect(next).toBeVisible();
    const total = Number(/\/(\d+)/.exec((await next.textContent())!)![1]);
    for (let i = 0; i <= total && (await next.count()); i++) {
      await expect(next).toBeInViewport({ ratio: 1 });
      const before = await next.textContent();
      await next.focus();
      await page.keyboard.press("Enter");
      await expect.poll(() => next.textContent({ timeout: 200 }).catch(() => "")).not.toBe(before);
      const kept = page.locator('[data-action="next-scene"]:focus, [role="tabpanel"]:focus');
      await expect(kept).toHaveCount(1);
    }
    await expect(next).toHaveCount(0);
  });
}

test("cpu: the time marker stands on its number at every width", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/cpu/");
    for (let i = 0; i < 3; i++) await page.locator('[data-action="step"]').first().click();
    const now = page.locator('#timeline [data-time][aria-current="true"]');
    await expect(now).not.toHaveText("0");
    const number = (await now.boundingBox())!;
    const marker = (await page.locator("#timeline i.bg-accent[aria-hidden]").last().boundingBox())!;
    const off = marker.x + marker.width / 2 - (number.x + number.width / 2);
    expect(Math.abs(off), `${width}px`).toBeLessThan(2);
  }
});

test("git: branch tags and HEAD stay inside the scene on a phone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/git/");
  const scene = (await page.locator("#git-scene").boundingBox())!;
  for (let i = 0; i < 6; i++) {
    for (const tag of await page
      .locator("#git-scene .git-head-tag, #git-scene .git-ref-pill")
      .all()) {
      const box = await tag.boundingBox();
      if (box)
        expect(box.x + box.width, `event ${i}`).toBeLessThanOrEqual(scene.x + scene.width - 8);
    }
    await page.locator('[data-action="next"], [data-action="step"]').first().click();
    await page.waitForTimeout(200);
  }
});

test("protocol: nothing is animated while the lesson waits", async ({ page }) => {
  await page.goto("/protocol/");
  await expect(page.locator('[data-plate="deck"]')).toBeVisible();
  // The cables are drawn before their pulses are counted.
  await expect(page.locator(".iso-cable-pulse").first()).toBeAttached();
  await expect
    .poll(() =>
      page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length),
    )
    .toBe(0);
});

const EXPLORERS = {
  protocol: "HTTP · 프로토콜 탐색기",
  cpu: "RR과 FCFS · CPU 스케줄링 탐색기",
  memory: "FIFO와 LRU · 메모리 탐색기",
  transaction: "갱신 유실 · 트랜잭션 탐색기",
  disk: "FCFS와 SSTF · 디스크 스케줄링 탐색기",
  git: "Fast-forward · Git 탐색기",
};
for (const [slug, title] of Object.entries(EXPLORERS)) {
  test(`${slug}: the play key is on the first screen, and the tab names the lesson`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${slug}/`);
    await expect(page).toHaveTitle(title);
    const play = page.locator('[data-plate="deck"] button').filter({ hasText: "학습 시작" });
    for (const [width, height] of [
      [375, 553],
      [390, 664],
      [667, 375],
      [844, 390],
      [820, 1180],
      [1024, 768],
      [1280, 620],
    ]) {
      await page.setViewportSize({ width, height });
      await expect
        .poll(async () => {
          const box = (await play.boundingBox())!;
          return box.y + box.height;
        }, `${width}x${height}`)
        .toBeLessThanOrEqual(height);
    }
  });
}

for (const path of [
  "cpu/",
  "transaction/",
  "git/",
  "git/?lesson=auto-merge",
  "git/?lesson=conflict",
  "git/?lesson=rebase",
])
  test(`${path}: the comparison's words stay inside their buttons on a phone`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/${path}`);
      await page.locator('[data-action="compare"]').first().click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      const spilled = await dialog.locator("button").evaluateAll((buttons) =>
        buttons.flatMap((button) => {
          const words = document.createRange();
          words.selectNodeContents(button.querySelector(".lq-button-state[data-current]")!);
          const over = words.getBoundingClientRect().width - button.getBoundingClientRect().width;
          return over > 0 ? [`${button.textContent} +${over}`] : [];
        }),
      );
      expect(spilled, `${width}px`).toEqual([]);
    }
  });

test("the sitemap at the root lists every page", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("/sitemap.xml");
  const map = await (await request.get("/sitemap.xml")).text();
  for (const slug of Object.keys(EXPLORERS)) expect(map).toContain(`.com/${slug}/</loc>`);
});
