// What a shared link to an explorer page shows: its own <title> and
// description, and the card scripts/share-cards.mjs drew. vite.config.ts
// writes these tags into every explorer page.
import type { Explorer } from "./explorers.ts";

const SITE = "https://explorers.andongmin.com";

/** `path` is the page's file, e.g. "/cpu/index.html"; `html` its source. */
export function shareTags({ slug, label }: Explorer, path: string, html: string) {
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? label;
  const description = /name="description"\s+content="([^"]*)"/.exec(html)?.[1] ?? "";
  // Cloudflare serves /a/index.html as /a/ and /a/b.html as /a/b.
  const url = SITE + path.replace(/(\/)index\.html$|\.html$/, "$1");
  const meta = (attrs: Record<string, string>) => ({
    tag: "meta",
    attrs,
    injectTo: "head" as const,
  });
  return [
    { tag: "link", attrs: { rel: "canonical", href: url }, injectTo: "head" as const },
    meta({ property: "og:type", content: "website" }),
    meta({ property: "og:site_name", content: label }),
    meta({ property: "og:locale", content: "ko_KR" }),
    meta({ property: "og:title", content: title }),
    meta({ property: "og:description", content: description }),
    meta({ property: "og:url", content: url }),
    meta({ property: "og:image", content: `${SITE}/${slug}/og.png` }),
    meta({ property: "og:image:type", content: "image/png" }),
    meta({ property: "og:image:width", content: "1200" }),
    meta({ property: "og:image:height", content: "630" }),
    meta({ property: "og:image:alt", content: `${label}의 이름과 장면` }),
    meta({ name: "twitter:card", content: "summary_large_image" }),
  ];
}
