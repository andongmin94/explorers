// What an explorer page shows before its script has run: the window with its
// plates empty. vite.config.ts writes it into <div id="app">, and React's
// first render replaces it. When a script of the page cannot be fetched
// (<html data-boot="failed">, set below or by an entry), it says so and
// offers to load the page again. Its text is in the system font: asking for the
// web font here would hold up the scripts.
const plate = (area: string, size: string) =>
  `<div class="rounded-group bg-group" style="grid-area:${area};${size}"></div>`;

export const bootFrame = (name: string) => `<div id="app"><style>
      #boot-failed { display: none }
      [data-boot="failed"] #boot-failed { display: grid }
      [data-boot="failed"] #boot-wait { display: none }
    </style>
    <noscript><style>#boot { display: none }</style></noscript>
    <script>
      addEventListener("error", (event) => {
        if (event.target.type === "module") document.documentElement.dataset.boot = "failed";
      }, true);
    </script>
    <div id="boot" class="explorer-page bg-window text-label" style="font-family:system-ui,sans-serif">
      <div style="display:flex;align-items:center;min-height:var(--toolbar-h);margin-bottom:var(--console-gap);padding-inline:6px">
        <strong class="text-headline font-bold">${name}</strong>
      </div>
      <div class="console-grid">
        <div style="grid-area:stage;display:grid;place-items:center;min-height:min(75vw,460px)">
          <p id="boot-wait" role="status" class="m-0 text-caption text-label-2">불러오는 중</p>
          <div id="boot-failed" role="alert" class="justify-items-center gap-2.5 text-center text-control keep-all">
            <span>페이지를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.</span>
            <button type="button" onclick="location.reload()" style="font-family:inherit" class="min-h-9 cursor-pointer rounded-note border-0 bg-fill-2 px-4 font-semibold text-label">다시 시도</button>
          </div>
        </div>
        ${plate("deck", "min-height:200px")}
        ${plate("side", "min-height:300px;align-self:stretch")}
        ${plate("records", "min-height:200px")}
      </div>
    </div></div>`;
