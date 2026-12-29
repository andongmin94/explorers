// What every explorer shares: the page before its script runs, files that do
// not arrive, one-line play rows and the next-scene foot.
import { expect, test } from "@playwright/test";

import { watchErrors } from "./watch-errors.ts";

const EXPLORERS = {
  protocol: "HTTP · 프로토콜 탐색기",
  cpu: "RR과 FCFS · CPU 스케줄링 탐색기",
  memory: "FIFO와 LRU · 메모리 탐색기",
  transaction: "갱신 유실 · 트랜잭션 탐색기",
  disk: "FCFS와 SSTF · 디스크 스케줄링 탐색기",
  git: "Fast-forward · Git 탐색기",
};
const pages = Object.keys(EXPLORERS);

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

for (const [slug, title] of Object.entries(EXPLORERS)) {
  test(`${slug}: a new lesson has its title, play controls and empty progress @core`, async ({
    page,
  }) => {
    const errors = watchErrors(page);
    await page.goto(`/${slug}/`);
    await expect(page).toHaveTitle(title);
    const key = page.locator('[data-action="play"], [data-action="toggle"]').first();
    await expect(key).toHaveText(/학습 시작/);
    await expect(key).toHaveCSS("color", "rgb(255, 255, 255)");
    for (const width of [1100, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(key).toBeInViewport({ ratio: 1 });
      const guided = await page.locator('[data-action="guided"]').boundingBox();
      const speed = await page.locator('[data-action="speed"]').boundingBox();
      expect(speed!.y, `${width}px`).toBeLessThan(guided!.y + guided!.height);
    }
    const seen = await page.evaluate(() =>
      Object.values(
        JSON.parse(localStorage.getItem("explorers:progress:v1") ?? "{}") as Record<
          string,
          { scenes: string[] }
        >,
      ).flatMap((lesson) => lesson.scenes),
    );
    expect(seen, slug).toEqual([]);
    await key.click();
    await expect(key).not.toHaveCSS("color", "rgb(255, 255, 255)");
    expect(errors).toEqual([]);
  });
}

for (const slug of pages.slice(1)) {
  test(`${slug}: the next scene is always in view and keeps the keyboard @core`, async ({
    page,
  }) => {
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
  for (const width of [375, 390, 768, 1440]) {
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

for (const slug of pages) {
  test(`${slug}: the play key is on the first screen in short and narrow windows`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${slug}/`);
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
          // A resize can briefly leave the button without a layout box.
          const box = await play.boundingBox();
          return box ? box.y + box.height : Infinity;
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

// The learner reads the answer's evidence in the scene: the sheet never covers it.
// Open each prediction once per project, then check both sizes on that same scene.
for (const [slug, step] of [
  ["cpu", 0],
  ["memory", 4],
  ["disk", 0],
  ["git", 3],
  ["transaction", 9],
] as const)
  test(
    `${slug}: prediction beside the scene`,
    { tag: ["@core", "@phone"] },
    async ({ page, isMobile }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      // Only custom memory experiments accept a step in the URL.
      if (slug === "memory") {
        await page.goto("/memory/");
        const next = page.locator('[data-action="next"]');
        for (let i = 0; i < step; i++) await next.click();
      } else {
        await page.goto(`/${slug}/?step=${step}`);
      }
      await page
        .getByRole("button", { name: /맞혀보기/ })
        .first()
        .click();
      const sheet = page.getByRole("dialog");
      await expect(sheet).toBeVisible();
      const sizes = isMobile
        ? [
            [390, 844],
            [844, 390],
          ]
        : [
            [1440, 900],
            [1280, 720],
          ];
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await expect
          .poll(
            async () => {
              const a = (await sheet.boundingBox())!;
              const b = (await page
                .locator('[data-plate="stage"] :is(svg[role="img"], .cpu-scene-svg)')
                .first()
                .boundingBox())!;
              const x = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
              const y = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
              const inside = a.x >= 0 && a.y >= 0 && a.y + a.height <= height + 1;
              return inside && b.y > -60 && Math.min(x, y) <= 24;
            },
            { message: `${width}×${height}` },
          )
          .toBe(true);
      }
    },
  );

test("the stock scene says what was lost, and that locking loses nothing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/transaction/");
  const next = page.locator('[data-action="next"]');
  const verdict = page.locator(".tx-callout-db .iso-callout-sub");
  for (let i = 0; i < 11; i++) {
    await expect(verdict).toHaveText("INVENTORY · ID 1");
    await next.click();
  }
  await expect(verdict).toHaveText("8이어야 하는데 9 · 감소 1번 유실");
  await page.getByText("SELECT FOR UPDATE", { exact: true }).click();
  await expect(verdict).toHaveText("INVENTORY · ID 1");
  for (let i = 0; i < 11; i++) await next.click();
  await expect(verdict).toHaveText("10 − 1 − 1 = 8 · 두 번 모두 반영");
});

test("protocol: a held step still names the packet on the wire", async ({ page }) => {
  await page.goto("/protocol/");
  await page.locator('[data-action="next"]').click();
  await page.locator('[data-action="next"]').click();
  const side = page.locator('[data-plate="side"]');
  // The step's text holds the answer: it stays hidden from the start.
  await expect(side).toContainText("패킷이 곧 출발합니다");
  await expect(side).toContainText("지금 지나가는 패킷", { timeout: 10_000 });
  await expect(side).not.toContainText("203.0.113.10");
  await expect(side.locator("[data-packet-info]")).toContainText("DNS 쿼리");
});

test("protocol: 학습 시작 works before the fonts have arrived", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/*.woff2*", async (route) => {
    await held;
    await route.continue().catch(() => {});
  });
  await page.goto("/protocol/", { waitUntil: "commit" });
  const key = page.locator('[data-action="toggle"]');
  await key.click();
  await expect(key).toContainText("일시정지");
  release();
});

test("the end of a lesson shows what is left on its first page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/memory/");
  for (let i = 0; i < 10; i++) await page.locator('[data-action="next"]').click();
  const side = page.locator('[data-plate="side"]');
  const compare = side.locator('[data-action="compare"]');
  const recall = side.locator('[data-action="recall"]');
  await expect(side).toContainText("비교 전 · 확인 문제 0/2");
  await expect(compare).toBeVisible();
  await expect(side.getByRole("link", { name: /다음 레슨: OPT와 LRU/ })).toBeVisible();
  // The key turns to the first question not answered yet, then to the second.
  const questions = side.locator("[data-recall]");
  await expect(questions.nth(0)).toBeHidden();
  await recall.click();
  const option = questions.nth(0).locator("[data-choice]").first();
  await expect(option).toBeFocused();
  await page.setViewportSize({ width: 1100, height: 700 });
  await expect(option).toBeInViewport();
  await expect(option).toBeFocused();
  await questions.nth(0).locator('[data-choice="0"]').click();
  await recall.click();
  await expect(questions.nth(1)).toBeVisible();
  await questions.nth(1).locator('[data-choice="1"]').click();
  await expect(recall).toContainText("1/2");
  await recall.click();
  await expect(questions.nth(1)).toBeVisible();
  await questions.nth(1).locator('[data-choice="0"]').click();
  await expect(recall).toContainText("✓");
  await compare.click();
  await page.keyboard.press("Escape");
  await expect(compare).toHaveAccessibleName("결과 비교 ✓");
});

test("protocol: 정리 leads to its 확인 문제", async ({ page }) => {
  await page.goto("/protocol/?lesson=dhcp");
  const next = page.locator('[data-action="next"]');
  const recall = page.locator('[data-plate="side"] [data-action="recall"]');
  await expect(async () => {
    if (await next.isEnabled()) await next.click();
    await expect(recall).toBeVisible({ timeout: 300 });
  }).toPass({ timeout: 25_000 });
  await recall.click();
  await expect(page.locator("[data-recall]").first()).toBeVisible();
});

test("memory and git: the scene is drawn large enough to read on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // CSS px per scene unit.
  for (const [slug, least] of [
    ["memory", 0.6],
    ["git", 0.5],
  ] as const) {
    await page.goto(`/${slug}/`);
    const scene = page.locator('[data-plate="stage"] svg[role="img"]');
    await expect(scene).toBeVisible();
    await expect
      .poll(
        () =>
          scene.evaluate((el) => {
            const svg = el as unknown as SVGSVGElement;
            return svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
          }),
        { message: slug },
      )
      .toBeGreaterThan(least);
  }
});

test("disk: the first stop's label stays clear of the axis on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/disk/");
  await page.locator('[data-action="next"], [data-action="step"]').first().click();
  const stop = page.locator('#record-path button[data-seek="1"] span');
  await expect(stop).toBeVisible();
  const axis = page.locator("#record-path").getByText("100", { exact: true });
  const [label, tick] = [await stop.boundingBox(), await axis.boundingBox()];
  expect(label!.x).toBeGreaterThanOrEqual(tick!.x + tick!.width);
});

test("deadlock: the scene says whose work is in the stock", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/transaction/deadlock.html");
  const next = page.locator('[data-action="next"]');
  const verdict = page.locator(".tx-callout-db .iso-callout-sub");
  const toEnd = async () => {
    while (await next.isEnabled()) await next.click();
  };
  await expect(verdict).toHaveText("ROWS A · B");
  await toEnd();
  await expect(verdict).toHaveText("T2 중단 · T1만 반영");
  await page.getByText("같은 순서", { exact: true }).click();
  await expect(verdict).toHaveText("ROWS A · B");
  await toEnd();
  await expect(verdict).toHaveText("A 8 · B 18 · 두 주문 모두 반영");
});

test("git: the soft edge of the stage stays off the file panel", async ({ page }) => {
  for (const width of [1100, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/git/?lesson=conflict");
    await expect(page.locator("#well")).toBeVisible();
    const gap = await page.evaluate(() => {
      const stage = document.querySelector('[data-plate="stage"]')!;
      const right = (s: string) => document.querySelector(s)!.getBoundingClientRect().right;
      return {
        clear: stage.getBoundingClientRect().right - right("#well"),
        fade: parseFloat(getComputedStyle(stage).getPropertyValue("--stage-fade")),
        side: document.querySelector('[data-plate="side"]')!.getBoundingClientRect().left,
        well: right("#well"),
      };
    });
    expect(gap.clear).toBeGreaterThanOrEqual(gap.fade);
    expect(gap.well).toBeLessThan(gap.side);
  }
});

const COMPARISONS: [string, string[]][] = [
  ["/cpu/", ["fork", "try-other", "close-dialog"]],
  ["/memory/", ["fork", "try-other", "close-dialog"]],
  ["/disk/?lesson=scan-look", ["fork", "try-other", "close-dialog"]],
  ["/git/?lesson=rebase", ["fork", "try-other", "close-dialog"]],
  // One method only: Git always looks at the common ancestor.
  ["/git/?lesson=auto-merge", ["fork", "close-dialog"]],
  ["/transaction/", ["fork", "try-other", "close-dialog"]],
  ["/transaction/deadlock.html", ["fork", "try-other", "close-dialog"]],
];
for (const [url, actions] of COMPARISONS) {
  test(`comparison ${url}: conclusion first, the same actions, readable text @phone`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(url);
    await page.locator('[data-action="compare"]:visible').first().click();
    const sheet = page.getByRole("dialog");
    await expect(sheet.locator('[data-slot="conclusion"]')).toHaveText(/니다/);
    const shown = await sheet.evaluate((el) => {
      const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let smallest = Infinity;
      while (texts.nextNode()) {
        const holder = texts.currentNode.parentElement!;
        if (!texts.currentNode.nodeValue!.trim() || !holder.getClientRects().length) continue;
        smallest = Math.min(smallest, parseFloat(getComputedStyle(holder).fontSize));
      }
      const box = el.getBoundingClientRect();
      const keys = [...el.querySelectorAll<HTMLElement>("button[data-action]")].slice(1);
      return {
        smallest,
        actions: keys.map((k) => k.dataset.action),
        inside: keys.every((k) => {
          const r = k.getBoundingClientRect();
          const fits = k.scrollWidth <= k.clientWidth + 1;
          return fits && r.left >= box.left && r.right <= box.right && r.bottom <= box.bottom;
        }),
      };
    });
    expect(shown).toEqual({ smallest: expect.any(Number), actions, inside: true });
    expect(shown.smallest).toBeGreaterThanOrEqual(12);
    await sheet.locator('[data-action="fork"]').click();
    await expect(sheet).toBeHidden();
  });
}

test("protocol: progress counts the key scenes and the question, and the end shows the whole route", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/protocol/");
  const next = page.locator('[data-action="next"]');
  const recall = page.locator('[data-plate="side"] [data-action="recall"]');
  await expect(async () => {
    if (await next.isEnabled()) await next.click();
    await expect(recall).toBeVisible({ timeout: 300 });
  }).toPass({ timeout: 25_000 });
  const row = page.locator('button[data-lesson="http"]');
  await expect(row).toContainText("67%");
  await recall.click();
  await page.locator('[data-recall="http-order"] [data-choice="1"]').click();
  await expect(row).toContainText("67%");
  await recall.click();
  await page.locator('[data-recall="http-order"] [data-choice="0"]').click();
  await expect(recall).toContainText("✓");
  await expect(row).toContainText("완료");
  // Every device of the route stands inside the stage.
  const stage = (await page.locator('[data-plate="stage"]').boundingBox())!;
  for (const name of ["클라이언트", "라우터", "웹 서버"]) {
    const box = (await page
      .locator("svg.network")
      .getByText(name, { exact: true })
      .first()
      .boundingBox())!;
    expect(box.x, name).toBeGreaterThanOrEqual(stage.x);
    expect(box.x + box.width, name).toBeLessThanOrEqual(stage.x + stage.width);
  }
});

test("protocol: the next lesson starts at the top on a phone @phone-only", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/protocol/");
  await page.locator('[data-speed="2"]').click();
  await page.locator('[data-action="guided"]').click();
  await page.locator('[data-plate="deck"] input[type="range"]').press("End");
  await page.locator('button[data-next-lesson="https"]').click({ timeout: 15000 });
  await expect(page).toHaveURL(/lesson=https/);
  await expect(page.locator('[data-action="toggle"]')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('[data-plate="stage"]')).toBeInViewport({ ratio: 1 });
});

test("each phone prediction shows its explanation above the verify button @phone-only", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [slug, steps, answer] of [
    ["cpu", 0, 0],
    ["memory", 4, 1],
    ["transaction", 9, 0],
    ["disk", 0, 0],
    ["git", 3, 1],
    ["protocol", 0, 1],
  ] as const) {
    await page.goto(`/${slug}/`);
    for (let i = 0; i < steps; i++) await page.locator('[data-action="next"]').click();
    if (slug === "protocol") {
      await page.locator('[data-speed="2"]').click();
      await page.locator('[data-action="toggle"]').click();
    }
    await page.locator('[data-action="predict"], [data-action="quiz"]').click({ timeout: 15000 });
    const dialog = page.getByRole("dialog");
    await dialog.locator("[data-answer]").nth(answer).click();
    if (slug === "cpu") await dialog.locator("[data-number]").first().click();
    await expect(dialog.locator('[data-slot="note"]').last(), slug).toBeInViewport({ ratio: 0.99 });
    await expect(
      dialog.locator('[data-action="quiz-continue"], [data-action="verify"]'),
      slug,
    ).toBeInViewport({ ratio: 1 });
  }
});

test("git and protocol: the lesson column has tabs on a phone too @phone-only", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [slug, tabs] of [
    ["git", 4],
    ["protocol", 2],
  ] as const) {
    await page.goto(`/${slug}/`);
    const side = page.locator('[data-plate="side"]');
    await expect(side.getByRole("tab")).toHaveCount(tabs);
    await expect(side.getByRole("tabpanel")).toHaveCount(1);
    await side.getByRole("tab", { name: "장면" }).click();
    await expect(side.getByRole("tab", { name: "장면" })).toHaveAttribute("aria-selected", "true");
  }
});

test("transaction: the words on the devices are readable on a phone @phone-only", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const url of ["/transaction/", "/transaction/deadlock.html"]) {
    await page.goto(url);
    await expect(page.locator(".tx-screen-label").first()).toBeVisible();
    for (const [words, least] of [
      [".tx-screen-label", 9.5],
      [".tx-field", 7.5],
    ] as const) {
      const size = await page
        .locator(words)
        .first()
        .evaluate((el) => {
          const m = (el as unknown as SVGGraphicsElement).getScreenCTM()!;
          return parseFloat(getComputedStyle(el).fontSize) * Math.hypot(m.a, m.b);
        });
      expect(size, `${url} ${words}`).toBeGreaterThan(least);
    }
  }
});

test("the start key is one solid blue: hover and press darken it, never wash it out", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const slug of ["protocol", "cpu", "memory", "transaction", "disk", "git"]) {
    await page.goto(`/${slug}/`);
    const key = page.locator('[data-action="play"], [data-action="toggle"]').first();
    await expect(key).toContainText("학습 시작");
    const look = () =>
      key.evaluate((el) => {
        const canvas = document.createElement("canvas").getContext("2d", {
          willReadFrequently: true,
        })!;
        canvas.fillStyle = getComputedStyle(el).backgroundColor;
        canvas.fillRect(0, 0, 1, 1);
        const [r, g, b] = canvas.getImageData(0, 0, 1, 1).data;
        return { light: r + g + b, image: getComputedStyle(el).backgroundImage };
      });
    const rest = await look();
    expect(rest.image, slug).not.toContain("url(");
    await key.hover();
    await expect.poll(async () => (await look()).light, { message: slug }).toBeLessThan(rest.light);
    expect((await look()).image, slug).toBe(rest.image);
  }
});

test("protocol: every scene is drawn large on a phone and no two names overlap", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const lesson of ["http", "dns", "smtp", "ftp"]) {
    await page.goto(`/protocol/?lesson=${lesson}`);
    const scene = page.locator("svg.network");
    await expect(scene).not.toHaveClass(/is-booting/);
    // CSS px per scene unit.
    await expect
      .poll(
        () =>
          scene.evaluate((el) => {
            const svg = el as unknown as SVGSVGElement;
            return svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
          }),
        { message: lesson },
      )
      .toBeGreaterThan(0.48);
    const names = await scene.evaluate((svg) =>
      [...svg.querySelectorAll<SVGElement>(".node")]
        .filter((node) => getComputedStyle(node).opacity !== "0")
        .flatMap((node) => [...node.querySelectorAll('[data-layout="tall"] .iso-callout-label')])
        .map((label) => {
          const { left, right, top, bottom } = label.getBoundingClientRect();
          return { text: label.textContent!, left, right, top, bottom };
        }),
    );
    expect(names.length, lesson).toBeGreaterThanOrEqual(4);
    for (const [i, a] of names.entries()) {
      expect(a.left, `${lesson} ${a.text}`).toBeGreaterThanOrEqual(0);
      expect(a.right, `${lesson} ${a.text}`).toBeLessThanOrEqual(390);
      for (const b of names.slice(i + 1)) {
        const apart =
          a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
        expect(apart, `${lesson}: ${a.text} / ${b.text}`).toBe(true);
      }
    }
  }
});

test("protocol and cpu: the two next keys say how far each one goes @phone", async ({ page }) => {
  for (const [slug, near] of [
    ["protocol", "단계"],
    ["cpu", "1 ms"],
  ] as const) {
    await page.goto(`/${slug}/`);
    const deck = page.locator('[data-plate="deck"] [role="toolbar"]');
    await expect(deck.getByText(near, { exact: true })).toBeVisible();
    await expect(deck.getByText("사건", { exact: true })).toBeVisible();
    await expect(deck.getByRole("button", { name: "다음 사건" })).toBeEnabled();
    // The words leave the play key room for its longest label.
    expect(await deck.evaluate((el) => el.scrollWidth <= el.clientWidth), slug).toBe(true);
  }
});
