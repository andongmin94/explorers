// Draws public/<slug>/og.png, the 1200 × 630 card shown when a page's link is
// shared: the explorer's own scene, a few steps in, beside its name. Run it
// again when a scene changes.
//
//   npm run build && npm run preview
//   node scripts/share-cards.mjs [cpu memory ...] [--base=http://127.0.0.1:4173]
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const args = process.argv.slice(2);
const base =
  args.find((a) => a.startsWith("--base="))?.slice("--base=".length) ?? "http://127.0.0.1:4173";
const only = args.filter((a) => !a.startsWith("--"));

// art: [left, width] of the scene, where it is not the usual 440 and 740.
const CARDS = {
  protocol: {
    name: ["프로토콜", "탐색기"],
    line: "패킷이 오가는 길을 한 단계씩",
    topics: ["HTTP", "TCP", "DNS", "TLS", "SSH"],
    steps: 0,
  },
  cpu: {
    name: ["CPU 스케줄링", "탐색기"],
    line: "세 작업이 하나의 CPU를 나누는 법",
    topics: ["라운드 로빈", "FCFS", "SJF", "SRTF"],
    steps: 4,
    art: [385, 850],
  },
  memory: {
    name: ["메모리", "탐색기"],
    line: "RAM이 꽉 차면 무엇을 내보낼까",
    topics: ["FIFO", "LRU", "OPT", "클럭"],
    steps: 3,
  },
  transaction: {
    name: ["트랜잭션", "탐색기"],
    line: "동시에 실행하면 왜 값이 사라질까",
    topics: ["갱신 유실", "격리 수준", "교착 상태"],
    steps: 4,
  },
  disk: {
    name: ["디스크 스케줄링", "탐색기"],
    line: "헤드를 덜 움직이는 순서 찾기",
    topics: ["FCFS", "SSTF", "SCAN", "LOOK"],
    steps: 3,
  },
  git: {
    name: ["Git", "탐색기"],
    line: "갈라진 브랜치를 다시 합치는 법",
    topics: ["fast-forward", "병합", "rebase"],
    steps: 4,
  },
};

const browser = await chromium.launch({ channel: "chrome" });
await Promise.all(
  Object.entries(CARDS)
    .filter(([slug]) => !only.length || only.includes(slug))
    .map(async ([slug, card]) => {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
        reducedMotion: "reduce",
        colorScheme: "light",
      });
      await page.goto(`${base}/${slug}/`);
      await page.locator('[data-plate="deck"]').waitFor();
      const next = page.locator('[data-action="next"], [data-action="step"]').first();
      for (let i = 0; i < card.steps; i++) {
        await next.click();
        await page.waitForTimeout(500);
      }
      await page.evaluate((c) => {
        const scene = [...document.querySelectorAll('[data-plate="stage"] svg')].find(
          (svg) => svg.getBoundingClientRect().width > 300,
        );
        const icon = document.querySelector("header [class*=rounded-full] svg");
        const make = (style, text = "") => {
          const el = document.createElement("div");
          el.style.cssText = style;
          el.textContent = text;
          return el;
        };
        // The scene stays in its own place in the page, whose styles it needs;
        // everything else goes under the card.
        const root = document.querySelector(".explorer-page");
        const sheet = make(
          "position:fixed;left:0;top:0;width:1200px;height:630px;z-index:999;overflow:hidden",
        );
        sheet.className = "backdrop-wash";
        root.append(sheet);
        const words = make(
          "position:absolute;z-index:1;left:64px;top:0;height:630px;width:420px;display:flex;flex-direction:column;justify-content:center;gap:20px",
        );
        const mark = make(
          "width:68px;height:68px;border-radius:20px;display:grid;place-items:center;background:var(--accent);color:#fff",
        );
        const drawn = icon?.cloneNode(true);
        if (drawn) {
          drawn.removeAttribute("class");
          drawn.style.cssText = "width:40px;height:40px;color:#fff";
          mark.append(drawn);
        }
        const title = make(
          "font-size:58px;line-height:1.14;font-weight:800;letter-spacing:-.02em;white-space:pre",
          c.name.join("\n"),
        );
        const line = make(
          "font-size:27px;line-height:1.4;font-weight:500;color:var(--label-2);word-break:keep-all",
          c.line,
        );
        const chips = make("display:flex;flex-wrap:wrap;gap:8px;margin-top:4px");
        for (const topic of c.topics)
          chips.append(
            make(
              "font-size:19px;font-weight:600;padding:6px 14px;border-radius:99px;background:color-mix(in srgb,var(--label) 8%,transparent)",
              topic,
            ),
          );
        words.append(mark, title, line, chips);
        const art = make(
          `position:absolute;left:${c.art?.[0] ?? 440}px;top:40px;width:${c.art?.[1] ?? 740}px;height:550px`,
        );
        scene.style.cssText =
          "position:absolute;inset:0;width:100%;height:100%;max-height:none;overflow:visible";
        art.append(scene);
        sheet.append(art, words);
      }, card);
      await page.waitForTimeout(400);
      mkdirSync(`public/${slug}`, { recursive: true });
      await page.screenshot({
        path: `public/${slug}/og.png`,
        clip: { x: 0, y: 0, width: 1200, height: 630 },
      });
      console.log(`public/${slug}/og.png`);
    }),
);
await browser.close();
