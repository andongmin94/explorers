import { expect, test, type Page } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

const progress = (page: Page) => page.locator('[data-slot="progress"]:visible');
const seek = (page: Page) => page.locator('[data-plate="deck"] input[type=range]').last();

for (const [slug, field, invalid] of [
  ["cpu", "bursts", "-7"],
  ["memory", "refs", "ZZZ"],
]) {
  test(`${slug}: discarding an edit restores the running experiment`, async ({ page }) => {
    await page.goto(`/${slug}/?lesson=custom`);
    const edit = page.locator('header [data-action="custom"]');
    const sheet = page.getByRole("dialog");
    const input = sheet.locator(`[data-custom="${field}"]`).first();
    const run = sheet.locator('[data-action="custom-run"]');
    await edit.click();
    const initial = await input.inputValue();
    for (const close of ["취소", "Escape"]) {
      await input.fill(invalid);
      await expect(run).toBeDisabled();
      if (close === "Escape") await page.keyboard.press("Escape");
      else await sheet.getByRole("button", { name: "취소", exact: true }).click();
      await expect(sheet).toBeHidden();
      await edit.click();
      await expect(input).toHaveValue(initial);
      await expect(run).toBeEnabled();
    }
  });
}

for (const [slug, input, other, algorithm, condition] of [
  ["cpu", "jobs=0:4,1:3,2:1&q=3&methods=rr,srtf", "sjf", "srtf", "jobs"],
  ["memory", "refs=FGHFGH&frames=3&policies=clock,opt", "clock", "opt", "refs"],
  ["disk", "head=50&max=199&q=55,60,80&dir=up&algs=scan,cscan", "cscan", "cscan", "q"],
]) {
  test(`${slug}: the rail resumes the most recent input, progress, method and position @core`, async ({
    page,
  }) => {
    await page.goto(`/${slug}/?lesson=custom&${input}`);
    const method = page.locator(
      `[data-plate="deck"] [data-${slug === "memory" ? "mode" : "algorithm"}="${algorithm}"]`,
    );
    await method.click();
    await seek(page).press("End");
    const link = page.locator('a[data-lesson="custom"]');
    await expect(link).toContainText(/\d+%/);
    const percent = (await link.innerText()).match(/\d+%/)![0];
    const last = await seek(page).inputValue();
    await page.locator(`a[data-lesson="${other}"]`).click();
    await expect(link).toContainText("직접 실험 이어하기");
    await expect(link).toContainText(percent);
    const defaults = page.getByRole("link", { name: "기본 조건으로 열기" });
    await expect(defaults).toHaveAttribute("href", "./?lesson=custom");
    await link.click();
    await expect(method).toBeChecked();
    await expect(seek(page)).toHaveValue(last);
    expect(new URL(page.url()).searchParams.get(condition)).toBe(
      new URLSearchParams(input).get(condition),
    );
    await expect(link).toContainText(percent);
    const otherTab = await page.context().newPage();
    await otherTab.goto(`/${slug}/?lesson=${other}`);
    const resume = otherTab.locator('a[data-lesson="custom"]');
    await expect(resume).toHaveAttribute("href", new RegExp(`step=${last}$`));
    await seek(page).press("ArrowLeft");
    await expect(seek(page)).toHaveValue(String(Number(last) - 1));
    await expect(resume).toHaveAttribute("href", new RegExp(`step=${Number(last) - 1}$`));
    await resume.click();
    await expect(seek(otherTab)).toHaveValue(String(Number(last) - 1));
    await page.reload();
    await expect(seek(page)).toHaveValue(String(Number(last) - 1));
  });
}

async function recall(page: Page, id: string, choice: number) {
  await page.locator('[data-action="recall"]:visible').click();
  await page.locator(`[data-recall="${id}"] [data-choice="${choice}"]`).click();
}

test("memory: an older tab sees and preserves the other tab's progress", async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  await page.goto("/memory/");
  await other.goto("/memory/");
  const current = 'a[aria-current="page"]';
  await expect(other.locator(current)).toBeVisible();
  for (let i = 0; i < 10; i++) await page.locator('[data-action="next"]').click();
  await expect(page.locator(current)).toContainText("67%");
  await expect(other.locator(current)).toContainText("67%");
  await other.locator('[data-action="next"]').click();
  await other.locator('header [data-action="compare"]').click();
  await expect(progress(page)).toContainText("비교 완료");
  await page.reload();
  await expect(page.locator(current)).toContainText("78%");
});

test("memory: running the same conditions restarts playback and keeps saved answers", async ({
  page,
}) => {
  await page.goto("/memory/?lesson=custom");
  await seek(page).press("End");
  await recall(page, "custom-better", 0);
  await expect(progress(page)).toContainText("확인 문제 1/2");
  await page.locator('header [data-action="custom"]').click();
  await page.locator('[data-action="custom-run"]').click();
  await expect(seek(page)).toHaveValue("0");
  await seek(page).press("End");
  await expect(progress(page)).toContainText("확인 문제 1/2");
});

test("memory: a new frame count gets its own verdict and the old input keeps its answers @core", async ({
  page,
}) => {
  await page.goto("/memory/?lesson=custom");
  await seek(page).press("End");
  await recall(page, "custom-better", 0);
  await recall(page, "custom-cold", 0);
  await expect(progress(page)).toContainText("확인 문제 2/2");
  await page.locator('header [data-action="custom"]').click();
  await page.locator('[data-preset="belady"]').click();
  await page.locator('[data-action="custom-run"]').click();
  await expect(page).toHaveURL(/frames=4/);
  await seek(page).press("End");
  await expect(progress(page)).toContainText("확인 문제 0/2");
  await recall(page, "custom-better", 0);
  await expect(progress(page)).toContainText("확인 문제 0/2");
  await page.goto("/memory/?lesson=custom&refs=ABCDABEABCDE&frames=3&policies=fifo,lru");
  await seek(page).press("End");
  await expect(progress(page)).toContainText("확인 문제 2/2");
});

test("disk: switching algorithms never carries answers into another queue comparison", async ({
  page,
}) => {
  const url = "/disk/?lesson=custom&head=50&q=90,45,10&algs=";
  await page.goto(url + "fcfs,sstf&step=3");
  await recall(page, "custom-first-fcfs", 2);
  await recall(page, "custom-less", 2);
  await recall(page, "custom-first-sstf", 1);
  await expect(progress(page)).toContainText("확인 문제 3/3");
  await page.goto(url + "scan,look&step=3");
  await expect(progress(page)).toContainText("확인 문제 0/3");
  await recall(page, "custom-first-scan", 1);
  await expect(progress(page)).toContainText("확인 문제 1/3");
});

test("disk: each logged distance includes the path through the edges @core", async ({ page }) => {
  for (const [algo, path, distance] of [
    ["scan", "40 → 0 → 60", "100칸"],
    ["cscan", "40 → 0 → 199 → 60", "378칸"],
  ]) {
    await page.goto(
      `/disk/?lesson=custom&head=50&q=40,60&dir=down&algs=scan,cscan&algo=${algo}&step=2&record=log`,
    );
    const cells = page.locator('#log-table tr[data-seek-row="2"] td');
    await expect(cells.nth(2)).toHaveText(path);
    await expect(cells.nth(3)).toHaveText(distance);
  }
});

for (const [slug, path, tab, label, last] of [
  ["git", "?lesson=rebase", "log", "사건", 12],
  [
    "disk",
    "?lesson=custom&head=50&q=44,33,62,26,105,80,46,55,120,79,87,92&dir=down&algs=scan,cscan",
    "log",
    "요청",
    12,
  ],
  [
    "memory",
    "?lesson=custom&refs=ABCDEFGHABCDEFGH&frames=3&policies=clock,opt",
    "events",
    "접근",
    16,
  ],
] as const) {
  test(`${slug}: paging older records leaves the current scene in place @core`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/${slug}/${path}&step=${last}`);
    await page.locator(`[data-record="${tab}"]`).click();
    const log = page.locator('[data-plate="records"] [role="tabpanel"]:visible tbody');
    const rows = log.locator("tr");
    const previous = page.getByRole("button", { name: `이전 ${label} 기록 쪽` });
    await expect(rows.last()).toBeInViewport({ ratio: 1 });
    await expect(previous).toBeEnabled();
    while (await previous.isEnabled()) await previous.click();
    await expect(previous).toBeFocused();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(rows.first()).toBeInViewport({ ratio: 1 });
    await expect(rows.last()).toBeHidden();
    await expect(seek(page)).toHaveValue(String(last));
    await seek(page).press("ArrowLeft");
    await expect(log.locator('tr[aria-current="true"]')).toBeInViewport({ ratio: 1 });
    await expect(seek(page)).toHaveValue(String(last - 1));
  });
}

test("transaction: reloading keeps the lock order, completed event, log and progress @core", async ({
  page,
}) => {
  await page.goto("/transaction/?lesson=deadlock&record=log");
  const same = page.locator('[data-order="same"]');
  const log = page.locator('[data-record="log"]');
  await expect(log).toHaveAttribute("aria-selected", "true");
  await same.click();
  await seek(page).press("End");
  await expect(page).toHaveURL(
    ({ searchParams }) =>
      searchParams.get("mode") === "same" &&
      searchParams.get("step") === "9" &&
      searchParams.get("record") === "log",
  );
  await page.reload();
  await expect(same).toBeChecked();
  await expect(seek(page)).toHaveValue("9");
  await expect(log).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('#record-log [data-row-seek="9"]')).toBeVisible();
  await expect(progress(page)).toContainText("핵심 장면 1/5");
  await page.locator('a[data-lesson="lost-update"]').click();
  await expect(page.locator('a[data-lesson="deadlock"]')).toHaveAttribute(
    "href",
    "deadlock.html?mode=same",
  );
  await seek(page).press("End");
  await page.locator('[data-slot="recap-actions"] a').click();
  await expect(same).toBeChecked();
  await page.locator('[data-order="opposite"]').click();
  await expect(seek(page)).toHaveValue("0");
  await expect(page).not.toHaveURL(/mode=|step=/);
});

test("disk: a link to the last request agrees with its progress line on first paint @core", async ({
  page,
}) => {
  await page.goto("/disk/?algo=sstf&step=8");
  await expect(page.locator("#eyebrow")).toContainText("정리");
  await expect(page.locator("#lesson-title")).toHaveText("모든 요청 완료 · 236칸");
  await expect(page.locator('[data-action="compare"][data-conclusion]')).toBeVisible();
  await expect(page.locator("#eyebrow")).toContainText("FCFS 0/4 · SSTF 2/5");
  await expect(progress(page)).toContainText("핵심 장면 2/9");
  await expect(page.locator('a[aria-current="page"]')).toContainText("15%");
});

test("disk: the scene link restores the algorithm, queue and last request after comparison", async ({
  page,
}) => {
  await page.goto("/disk/?lesson=custom&head=50&q=40,60&dir=down&algs=scan,look&step=2");
  await expect(page.locator("#lcd-total")).toHaveText(/^110/);
  await page.locator('header [data-action="compare"]').click();
  await page.locator('[data-action="try-other"]').click();
  await expect(seek(page)).toHaveValue("0");
  await expect(page).toHaveURL(/algo=look/);
  await seek(page).press("End");
  await expect(page).toHaveURL(/step=2/);
  await page.reload();
  await expect(page.locator('[data-algorithm="look"]')).toBeChecked();
  await expect(page.locator("#lcd-total")).toHaveText(/^30/);
});

test("git: the scene link restores the new resolution and result after comparison @core", async ({
  page,
}) => {
  await page.goto("/git/?lesson=conflict&step=12&choice=ours");
  await page.locator('header [data-action="compare"]').click();
  await page.locator('[data-compare="theirs"]').click();
  await expect(page).toHaveURL(/choice=theirs/);
  await seek(page).press("End");
  await page.locator('[data-record="result"]').click();
  await expect(page).toHaveURL(/record=result/);
  await page.reload();
  await expect(page.locator("#step-count")).toHaveText("12");
  await expect(page.locator('[data-plate="records"]')).toContainText("feature/title 문장 선택");
});

test("disk and git: invalid step links open at the start without awarding a scene", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const step of [1.5, 999]) {
    await page.goto(`/disk/?step=${step}`);
    await expect(seek(page)).toHaveValue("0");
    await expect(page.locator('[data-lesson="fcfs-sstf"] [data-status]')).toHaveAttribute(
      "data-status",
      "new",
    );
    await page.goto(`/git/?lesson=conflict&step=${step}`);
    await expect(page.locator("#step-count")).toHaveText("00");
    await expect(page.locator('[data-lesson="conflict"] [data-status]')).toHaveAttribute(
      "data-status",
      "new",
    );
  }
  expect(errors).toEqual([]);
});

test("cpu: SRTF gives the arrival and scores the numeric follow-up separately @core", async ({
  page,
}) => {
  await page.goto("/cpu/?lesson=custom&jobs=0:6,1:7,2:1&q=2&methods=srtf,sjf");
  await page.locator('[data-action="predict"]').click();
  await page.locator('[data-answer="P1"]').click();
  await expect(page.locator("#quiz-follow")).toContainText("2 ms에 P3 도착, CPU 1 ms");
  await page.locator('[data-number="2"]').click();
  await expect(page.locator("#quiz-follow-feedback")).toContainText("정답은 1 ms");
  await page.locator('[data-action="quiz-continue"]').click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await seek(page).press("End");
  await expect(progress(page)).toContainText("배정 예측 1/1 · 숫자 예측 0/1");
  await page.reload();
  await seek(page).press("End");
  await expect(progress(page)).toContainText("배정 예측 1/1 · 숫자 예측 0/1");
});

test("cpu: only stops on the selected scheduling path count toward its total", async ({ page }) => {
  await page.goto("/cpu/");
  const next = page.locator('[data-action="next-scene"]');
  const fcfs = page.locator('[data-algorithm="fcfs"]');
  await fcfs.click();
  for (let i = 0; i < 5; i++) await next.click();
  await expect(progress(page)).toContainText("핵심 장면 5/5");
  await page.locator('[data-algorithm="rr"]').click();
  for (const time of [13, 17, 20]) {
    await page.locator('[data-tab="scenes"]').click();
    await page.locator(`[data-milestone][data-time="${time}"]`).click();
  }
  await expect(progress(page)).toContainText("핵심 장면 3/7");
  await fcfs.click();
  await seek(page).press("End");
  await expect(progress(page)).toContainText("핵심 장면 5/5");
  await page.goto("/cpu/?lesson=srtf");
  await expect(page.locator('a[data-lesson="rr"]')).toHaveAttribute("href", "./?algo=fcfs");
  await page.locator('[data-algorithm="srtf"]').click();
  for (let i = 0; i < 6; i++) await next.click();
  await expect(progress(page)).toContainText("핵심 장면 6/6");
});

test("cpu: the quantum changes the saved experiment, form and shared URL together", async ({
  page,
}) => {
  await page.goto("/cpu/?lesson=custom");
  await seek(page).press("End");
  await recall(page, "custom-wait", 1);
  await expect(progress(page)).toContainText("확인 문제 1/2");
  const quantum = page.locator('[data-plate="deck"] input[type=range]').first();
  await quantum.press("End");
  await expect(page).toHaveURL(/q=5/);
  await expect(quantum).toBeFocused();
  await page.locator('header [data-action="custom"]').click();
  const sheet = page.getByRole("dialog");
  await expect(sheet.locator("input[type=range]")).toHaveValue("5");
  await sheet.locator('[data-custom="bursts"]').first().fill("-5");
  await expect(sheet.locator('[data-action="custom-run"]')).toBeDisabled();
  await page.reload();
  await expect(quantum).toHaveValue("5");
  await seek(page).press("End");
  await expect(progress(page)).toContainText("확인 문제 0/2");
});

test("git: replay keeps the selected merge and credits its four scenes", async ({ page }) => {
  await page.goto("/git/");
  await page.locator('[data-speed="2"]').click();
  await page.locator('[data-action="guided"]').click();
  await page.locator('header [data-action="compare"]').click();
  await page.locator('[data-action="try-other"]').click();
  const play = page.locator('[data-action="play"]');
  await expect(play).toHaveAccessibleName("다시 재생", { timeout: 15000 });
  await expect(page.locator("#lesson-title")).toContainText("병합 커밋 C2");
  await play.click();
  await expect(play).toHaveAccessibleName("일시정지");
  await expect(play).toHaveAccessibleName("다시 재생", { timeout: 15000 });
  await expect(page.locator("#lesson-title")).toContainText("병합 커밋 C2");
  await expect(progress(page)).toContainText("핵심 장면 4/4");
});

test("protocol: recall opens from scenes and the next lesson starts on its explanation @core", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/protocol/");
  await page.locator('[data-speed="2"]').click();
  await page.locator('[data-action="guided"]').click();
  await seek(page).press("End");
  const recallKey = page.locator('[data-action="recall"]');
  await expect(recallKey).toBeVisible({ timeout: 15000 });
  await page.locator('[data-tab="steps"]').click();
  await recallKey.click();
  await expect(page.locator("[data-recall] [data-choice]").first()).toBeFocused();
  await page.locator('[data-tab="steps"]').click();
  await page.locator('[data-next-lesson="https"]').click();
  await expect(page).toHaveTitle(/^HTTPS ·/);
  await expect(page.locator('[data-tab="lesson"]')).toHaveAttribute("aria-selected", "true");
});

test("protocol: layer names fit and fields, bytes and packets share one selection @core", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/protocol/");
  await page.locator('[data-speed="2"]').click();
  await page.locator('[data-action="guided"]').click();
  await seek(page).press("End");
  await page
    .locator("tr[data-packet]")
    .filter({ hasText: "HTTP/1.1 200 OK" })
    .click({ timeout: 15000 });
  const inspector = page.locator(".pe-inspector");
  const layers = inspector.locator("button[data-layer] b");
  await expect(layers).toHaveText(["Ethernet", "IPv4", "TCP", "HTTP"]);
  await page.evaluate(() => document.fonts.ready);
  expect(
    await layers.evaluateAll((labels) =>
      labels.every((label) => label.clientWidth > 0 && label.scrollWidth <= label.clientWidth + 1),
    ),
  ).toBe(true);
  const field = inspector.locator("[data-field]").filter({ hasText: "헤더 체크섬" });
  const next = inspector.getByRole("button", { name: "다음 필드 쪽" });
  while (!(await field.isVisible()) && (await next.isEnabled())) await next.click();
  await field.hover();
  const note = inspector.locator('.pe-ins-tree > p[aria-live="polite"]');
  await expect(note).toContainText("TTL");
  await expect(inspector.locator('[data-i="24"][data-lit]').first()).toBeAttached();
  await inspector.locator('button[data-layer="eth"]').click();
  await expect(note).not.toContainText("TTL");
  await expect(inspector.locator("[data-lit]")).toHaveCount(0);
  await inspector.locator('[data-tab="hex"]').click();
  await inspector.locator('.pe-hx[data-i="24"]').hover();
  await expect(note).toContainText("TTL");
  await inspector.locator('[data-tab="tree"]').click();
  await expect(field).toBeVisible();
  await expect(note).toContainText("TTL");
  expect(
    await note.evaluate(
      (el) => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1,
    ),
  ).toBe(true);
  await inspector.locator('button[data-layer="eth"]').click();
  await inspector.locator('[data-tab="hex"]').click();
  await inspector.locator('.pe-hx[data-i="0"]').hover();
  await expect(note).not.toContainText("TTL");
  await expect(inspector.locator(".pe-hx[data-lit]")).toHaveCount(6);
  await inspector.locator('[data-tab="tree"]').click();
  while (!(await field.isVisible()) && (await next.isEnabled())) await next.click();
  await field.focus();
  await expect(note).toContainText("TTL");
  await expect(inspector.locator('[data-i="24"][data-lit]').first()).toBeAttached();
  await test.step("HTTP byte paging preserves the selected field page", async () => {
    await inspector.getByRole("button", { name: /^HTTP/ }).click();
    while (await next.isEnabled()) await next.click();
    const length = inspector.locator("[data-field]").filter({ hasText: "Content-Length" });
    await expect(length).toBeVisible();
    await length.hover();
    await inspector.locator('[data-tab="hex"]').click();
    const cells = inspector.locator(".pe-hx");
    const start = Number(await cells.first().getAttribute("data-i"));
    const after = Number(await cells.last().getAttribute("data-i")) + 1;
    expect(start).toBeGreaterThan(0);
    await inspector.getByRole("button", { name: "다음 바이트 쪽" }).click();
    await expect(cells.first()).toHaveAttribute("data-i", String(after));
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(cells.first()).not.toHaveAttribute("data-i", String(after));
    await expect(inspector.locator(`.pe-hx[data-i="${after}"]`)).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(cells.first()).toHaveAttribute("data-i", String(after));
    await cells.first().hover();
    await inspector.getByRole("button", { name: "이전 바이트 쪽" }).click();
    await expect(cells.first()).toHaveAttribute("data-i", String(start));
    await inspector.locator('[data-tab="tree"]').click();
    await expect(length).toBeVisible();
    await expect(next).toBeDisabled();
  });
  const prev = inspector.locator('[data-ins="prev"]');
  await prev.click();
  await expect(prev).toBeFocused();
  await expect(note).not.toContainText("TTL");
  await expect(inspector.locator("[data-lit]")).toHaveCount(0);
});

test("protocol: navigation, shared links and reloads preserve the inspected packet and its flight", async ({
  browser,
  page,
}) => {
  await page.goto("/protocol/");
  await page.locator('button[data-lesson="https"]').click();
  await expect(page).toHaveTitle(/^HTTPS ·/);
  await page.goBack();
  await expect(page).toHaveTitle(/^HTTP ·/);
  await page.goForward();
  await expect(page).toHaveTitle(/^HTTPS ·/);
  await page.locator('[data-speed="0.5"]').click();
  await page.locator('[data-action="guided"]').click();
  await seek(page).press("End");
  await seek(page).press("ArrowLeft");
  const packet = page.locator(".packet-layer .packet");
  await expect(packet).toHaveAttribute("transform", /scale\(1\.000\)/);
  const previous = page.getByRole("button", { name: "이전 패킷 기록 쪽" });
  await expect(previous).toBeEnabled();
  while (await previous.isEnabled()) await previous.click();
  await expect(page.locator('tr[data-packet="0"]')).toBeVisible();
  await page.getByRole("button", { name: "다음 패킷 기록 쪽" }).click();
  const row = page.locator("tr[data-packet]:visible").first();
  const index = Number(await row.getAttribute("data-packet"));
  await row.click();
  const inspector = page.locator("section.pe-inspector");
  await page.locator('[data-ins="next"]').click();
  await expect(inspector).toHaveAttribute("data-index", String(index + 1));
  await page.keyboard.press("ArrowLeft");
  await expect(inspector).toHaveAttribute("data-index", String(index));
  await page.keyboard.press("ArrowRight");
  await expect(inspector).toHaveAttribute("data-index", String(index + 1));
  await page.keyboard.press("Escape");
  await expect(inspector).toBeHidden();
  const active = page.locator(`tr[data-packet="${index + 1}"]`);
  await expect(active).toBeFocused();
  for (const control of ['button[data-tab="hex"]', "button[data-layer]"]) {
    await active.press("Enter");
    await inspector.locator(control).first().click();
    await page.keyboard.press("Escape");
    await expect(inspector).toBeHidden();
    await expect(active).toBeFocused();
  }
  await active.press("Enter");
  await inspector.locator('[data-ins="prev"]').click();
  await inspector.locator('[data-ins="prev"]').click();
  await inspector.locator('[data-ins="close"]').click();
  const earlier = page.locator(`tr[data-packet="${index - 1}"]`);
  await expect(earlier).toBeFocused();
  await expect(earlier).toBeInViewport();
  await expect(page).not.toHaveURL(/packet=/);
  await earlier.press("Space");
  await expect(inspector).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(`tr[data-packet="${index}"]`)).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(earlier).toBeFocused();
  await expect(page).toHaveURL(new RegExp(`[?&]packet=${index}(&|$)`));
  const step = await seek(page).inputValue();
  const position = await packet.getAttribute("transform");
  // Open the address with no storage or history from the sender.
  const recipient = await browser.newPage({
    viewport: page.viewportSize(),
    reducedMotion: "reduce",
  });
  try {
    await recipient.goto(page.url());
    await expect(recipient.locator("section.pe-inspector")).toHaveAttribute(
      "data-index",
      String(index - 1),
    );
    await expect(seek(recipient)).toHaveValue(step);
    await expect(recipient.locator(".packet-layer .packet")).toHaveAttribute(
      "transform",
      position!,
    );
    await expect(recipient.locator('[data-plate="deck"]')).toHaveAttribute("data-moving", "false");
  } finally {
    await recipient.close();
  }
  await page.reload();
  await expect(inspector).toHaveAttribute("data-index", String(index - 1));
  await expect(seek(page)).toHaveValue(step);
  await expect(packet).toHaveAttribute("transform", position!);
  await page.keyboard.press("Escape");
  await page.locator('[data-action="toggle"]').click();
  await expect(packet).not.toHaveAttribute("transform", position!);
});

for (const [mode, prediction, next] of [
  ["naive", "09", "10"],
  ["locked", "07", "08"],
]) {
  test(`transaction: the ${mode} stock prediction and the next scene are both reachable`, async ({
    page,
  }) => {
    await page.goto("/transaction/");
    await page.locator(`[data-mode="${mode}"]`).click();
    const goToSix = async () => {
      await page.locator('[data-tab="scenes"]').click();
      await page.locator('[data-milestone][data-seek="6"]').click();
      await page.locator('[data-tab="lesson"]').click();
    };
    await goToSix();
    await page.locator('[data-action="predict-ahead"]').click();
    await expect(page.locator("#step-count")).toHaveText(prediction);
    await expect(page.getByRole("dialog")).toContainText("최종 확정 재고");
    await page.keyboard.press("Escape");
    await goToSix();
    await page.locator('[data-action="next-scene"]').click();
    await expect(page.locator("#step-count")).toHaveText(next);
    await expect(page.getByRole("dialog")).toBeHidden();
  });
}

test("protocol: font loading cannot cancel the selected lesson", async ({ page }) => {
  const fonts = Promise.withResolvers<void>();
  const lesson = Promise.withResolvers<void>();
  await page.route(/\.woff2(\?|$)/, async (route) => {
    await fonts.promise;
    await route.continue();
  });
  await page.route(/\/(https\.ts|https-[\w-]+\.js)(\?|$)/, async (route) => {
    await lesson.promise;
    await route.continue();
  });
  try {
    await page.goto("/protocol/", { waitUntil: "commit" });
    await page.locator('button[data-lesson="https"]').click();
    fonts.resolve();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    lesson.resolve();
    await expect(page).toHaveTitle(/^HTTPS ·/);
    await expect(page).toHaveURL(/lesson=https/);
  } finally {
    fonts.resolve();
    lesson.resolve();
  }
});
