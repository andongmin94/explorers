// Lesson 02 scene: the same two laptops and database. The row table on the
// database top holds rows A and B, each with its committed stock (LCD cell),
// an uncommitted write (token in the writer's colour) and its lock owner (LOCK
// cell and row LED in the owner's colour). A blocked UPDATE waits in its
// pocket of the WAIT tray, and the wait-for relation is drawn on the floor as
// a lit path from the waiting transaction's laptop to the one it waits for.
// Two such paths close the cycle; the rollback of T2 removes its write, its
// lock and its waiting request, and the cycle opens.
import { floorPath, topText, type Point } from "@/lib/iso/kit.ts";
import { eul, eun, ga } from "@/lib/josa.ts";
import {
  getDeadlockPresentationState,
  type DeadlockState,
  type DeadlockStep,
  type RowId,
} from "./deadlock-engine.ts";
import {
  COLORS,
  PARK,
  LAPTOPS,
  PHONE,
  ROUTES,
  createMoves,
  createRunner,
  mountScene,
  placeAt,
  sceneSvg,
  setLock,
  setScreen,
  setStatus,
  setVerdict,
  setWaiting,
  sqlToken,
  type PhaseReport,
  type TxScene,
  type Verdict,
} from "./stage.ts";
import type { ClientId } from "./types.ts";

const IDS: ClientId[] = ["T1", "T2"];
const STATUS = {
  idle: "IDLE",
  active: "ACTIVE",
  waiting: "WAITING",
  committed: "COMMITTED",
  aborted: "ABORTED",
};
const other = (id: ClientId): ClientId => (id === "T1" ? "T2" : "T1");
// Wait-for edges run on the floor in front of the database, laptop to
// laptop: T1's edge points at T2, T2's (a little further forward) at T1.
const { T1: L1, T2: L2 } = LAPTOPS;
// On a phone the names stand below the laptops: the edges end short of them.
const IN = PHONE ? 1.1 : 0;
const EDGES: Record<ClientId, Point[]> = {
  T1: [
    [L1.x + 3.6 + IN, L1.y + 5.0 - IN],
    [L2.x + 5.4 - IN, L2.y + 2.8 + IN],
  ],
  T2: [
    [L2.x + 6.0 - IN, L2.y + 3.4 + IN],
    [L1.x + 4.2 + IN, L1.y + 5.6 - IN],
  ],
};
// The WAIT-FOR caption sits on the floor between the two edges.
const MARK = [(L1.x + L2.x) / 2 + 7.3, (L1.y + L2.y) / 2 + 5.1];

const floorMarks = `
  ${(Object.entries(EDGES) as [ClientId, Point[]][])
    .map(
      ([id, route]) =>
        `<g class="tx-edge" data-edge="${id}" style="--edge:${COLORS[id]}">${floorPath(route, { gap: 0.6 })}</g>`,
    )
    .join("")}
  ${topText({ x: MARK[0], y: MARK[1], z: 0.01, text: "WAIT-FOR", size: 13, weight: 700, fill: "var(--label-2)", cls: "tx-floor-mark" })}
`;

function completedTitle(step: DeadlockStep) {
  const s = step.state;
  const who = step.client!;
  const row = step.row!;
  switch (step.action) {
    case "initial":
      return step.order === "same"
        ? "T1과 T2 모두 A→B 순서로 두 행을 줄이려 합니다"
        : "T1은 A→B, T2는 B→A 순서로 두 행을 줄이려 합니다";
    case "begin":
      return `${who} 트랜잭션을 시작했습니다`;
    case "write":
    case "resume":
      return `${ga(who)} ${row} 잠금 보유 · 미확정 ${s.rows[row].pending!.value}`;
    case "wait":
      return s.deadlocked
        ? "순환 대기 · T1과 T2가 서로의 잠금을 기다립니다"
        : `${ga(who)} ${row} 잠금 해제를 기다립니다`;
    case "detect":
      return `DB가 순환을 감지 · ${eul(s.victim!)} 중단 대상으로 선택`;
    case "rollback":
      return `${who} 중단·롤백 · ${row}의 미확정 값·잠금과 A 대기 요청 취소`;
    case "commit":
      return `${who} 커밋 · A ${s.rows.A.committed}, B ${s.rows.B.committed} 확정`;
  }
  return "";
}

/** Both transactions ended: whose work is in the stock? */
function verdictOf(state: DeadlockState): Verdict | null {
  const { clients, rows } = state;
  if (!IDS.every((id) => ["committed", "aborted"].includes(clients[id].status))) return null;
  const aborted = IDS.find((id) => clients[id].status === "aborted");
  return aborted
    ? { ok: false, aborted: true, text: `${aborted} 중단 · ${other(aborted)}만 반영` }
    : { ok: true, text: `A ${rows.A.committed} · B ${rows.B.committed} · 두 주문 모두 반영` };
}

export function createDeadlockScene(
  host: HTMLElement,
  { onPhase = () => {} }: { onPhase?: (report: PhaseReport<DeadlockState>) => void } = {},
): TxScene {
  const scene = sceneSvg({
    label: "두 클라이언트가 재고 행 A와 B의 잠금을 서로 기다리는 장면",
    rows: [
      { id: "A", name: "A" },
      { id: "B", name: "B" },
    ],
    valueHeader: "STOCK",
    floorMarks,
    framePoints: [
      ...EDGES.T1,
      ...EDGES.T2,
      [MARK[0] + 2.2, MARK[1] + 0.6],
      [MARK[0] - 1.8, MARK[1] + 0.6],
    ],
    screens: ["HOLD", "WAIT"],
    dbSub: "ROWS A · B",
  });
  const mounted = mountScene(host, scene);
  const svg = mounted.svg;
  const AT = scene.at;
  const runner = createRunner(svg);
  const moves = createMoves(svg, runner);
  const $ = <E extends Element = SVGGElement>(s: string) => svg.querySelector<E>(s)!;
  const mobile = matchMedia("(max-width: 759px)");
  let painted: DeadlockState | null = null;

  function paint(
    state: DeadlockState,
    {
      hideParked = null,
      keepEdges = false,
    }: { hideParked?: ClientId | null; keepEdges?: boolean } = {},
  ) {
    painted = state;
    setVerdict(svg, verdictOf(state));
    for (const id of IDS) {
      const c = state.clients[id];
      setScreen(svg, id, [c.held.join("·") || "—", c.waitingFor ?? "—"]);
      const victim = state.detected && state.victim === id && c.status !== "aborted";
      setStatus(svg, id, victim ? "TO ABORT" : STATUS[c.status]);
      $(`[data-client="${id}"]`).dataset.status = victim ? "aborted" : c.status;
    }
    const pending = $(".tx-pending");
    for (const row of Object.keys(AT) as RowId[]) {
      const r = state.rows[row];
      $(`[data-lcd="${row}"] text`).textContent = String(r.committed);
      setLock(svg, AT, row, r.owner);
      const key = r.pending ? `${r.pending.client}:${r.pending.value}` : "";
      const token = pending.querySelector<SVGGElement>(`[data-pend="${row}"]`);
      if (token?.dataset.key === key) continue;
      token?.remove();
      if (!key) continue;
      pending.insertAdjacentHTML(
        "beforeend",
        `<g class="tx-pend" data-pend="${row}" data-key="${key}">${sqlToken({ text: r.pending!.value, color: COLORS[r.pending!.client], w: 1.15, d: 0.72, h: 0.3 })}</g>`,
      );
      placeAt(pending.lastElementChild as SVGGElement, AT[row].pending);
    }
    const parked = $(".tx-parked");
    const waiting = IDS.filter((id) => state.clients[id].waitingFor && id !== hideParked);
    setWaiting(svg, waiting);
    parked.innerHTML = waiting
      .map((id) => {
        const row = state.clients[id].waitingFor!;
        return `<g class="tx-park ${state.rows[row].owner ? "is-blocked" : "is-ready"}" data-park="${id}" clip-path="url(#tx-well)">${sqlToken({ text: `UPD ${row}`, color: COLORS[id], w: 2.4, d: 0.96 })}</g>`;
      })
      .join("");
    for (const g of parked.children as HTMLCollectionOf<SVGGElement>)
      placeAt(g, PARK[g.dataset.park as ClientId]);
    // Wait-for edges: lit while the waiter's row is held by the other transaction.
    for (const id of IDS) {
      const row = state.clients[id].waitingFor;
      const on = Boolean(row && state.rows[row].owner === other(id));
      const edge = $(`[data-edge="${id}"]`);
      if (!keepEdges) edge.classList.toggle("is-on", on);
      edge.classList.toggle("is-cycle", state.deadlocked);
      edge.classList.toggle("is-detected", state.deadlocked && state.detected);
    }
  }

  const phase = (title: string, body = "") => onPhase({ title, body, snapshot: painted });
  const slotOf = (row: string) => AT[row].pending;

  async function update(
    step: DeadlockStep,
    previous: DeadlockStep | null = null,
    {
      animate = true,
      speed = 1,
      times,
    }: { animate?: boolean; speed?: number; times?: number[] } = {},
  ) {
    runner.cancel();
    moves.reset();
    if (!animate || !previous || runner.reduced || step.index === 0) {
      paint(getDeadlockPresentationState(step, "complete"));
      phase(completedTitle(step));
      return;
    }
    if (mobile.matches) host.scrollIntoView({ block: "nearest", behavior: "instant" });
    runner.start(speed, times);
    const id = step.client!;
    const { action } = step;
    const row = step.row!;
    paint(getDeadlockPresentationState(step, "request"));

    switch (action) {
      case "begin":
      case "write":
      case "wait":
      case "commit": {
        const label = action === "begin" ? "BEGIN" : action === "commit" ? "COMMIT" : `UPD ${row}`;
        phase(
          action === "begin"
            ? `${id} → DB · 트랜잭션 시작 요청`
            : action === "commit"
              ? `${id} → DB · COMMIT 요청`
              : `${id} → DB · ${row} 재고 감소 요청`,
          action === "begin"
            ? "BEGIN만으로 재고 행 잠금을 얻지는 않습니다."
            : action === "commit"
              ? "커밋이 도착하면 이 트랜잭션의 미확정 값이 확정되고 잠금이 풀립니다."
              : step.state.rows[row].owner === id
                ? `${row} 행에 잠금이 없으면 UPDATE가 잠금을 얻고 stock − 1을 계산합니다.`
                : `${row} 행은 ${ga(step.before.rows[row].owner!)} 잠갔습니다. 이 UPDATE는 DB의 WAIT 칸에서 기다립니다.`,
        );
        if (!(await moves.send(id, label, ROUTES[id]))) return;
        if (action === "wait") {
          if (!(await moves.rise(id, PARK[id]))) return;
          moves.reset();
          paint(getDeadlockPresentationState(step, "database"));
          phase(
            step.state.deadlocked
              ? "순환 대기 · 서로가 가진 잠금을 기다립니다"
              : step.state.clients[id].held.length
                ? `${eun(id)} ${row} 잠금을 기다리며 ${step.state.clients[id].held.join("·")} 잠금을 유지합니다`
                : `${eun(id)} 아무 잠금 없이 ${row} 잠금을 기다립니다`,
            step.state.deadlocked
              ? "T1은 B를 가진 T2를, T2는 A를 가진 T1을 기다립니다. 둘 다 잠금을 놓지 않아 진행할 수 없습니다."
              : step.state.clients[id].held.length
                ? "기다리는 동안 먼저 얻은 잠금과 미확정 쓰기는 유지됩니다."
                : `${eun(id)} 아직 아무 행도 잠그지 않았습니다.`,
          );
          if (!(await runner.hold(step.state.deadlocked ? 700 : 420))) return;
          break;
        }
        if (action === "write") {
          if (!(await moves.rise(id, slotOf(row)))) return;
          paint(getDeadlockPresentationState(step, "database"));
        } else if (action === "commit") {
          moves.reset();
          phase(
            `${id} 커밋 · 두 행의 미확정 값을 확정`,
            `${id}의 A·B 쓰기가 함께 확정되고 두 행 잠금이 해제됩니다.`,
          );
          const merges = [...svg.querySelectorAll<SVGGElement>(".tx-pend")].map((el) =>
            moves.merge(el, slotOf(el.dataset.pend!), AT[el.dataset.pend!].lcd),
          );
          if (!(await Promise.all(merges)).every(Boolean)) return;
          paint(getDeadlockPresentationState(step, "database"));
        } else {
          moves.reset();
          if (!(await moves.flashDatabase())) return;
          paint(getDeadlockPresentationState(step, "database"));
        }
        phase(
          `DB → ${id} · 처리 완료`,
          action === "write"
            ? `${row}의 미확정 값은 ${step.state.rows[row].pending!.value}입니다. 확정 재고는 그대로입니다.`
            : "클라이언트에 처리 결과를 알립니다.",
        );
        if (!(await moves.respond(id, "OK"))) return;
        break;
      }
      case "detect": {
        phase(
          "DB가 대기 관계의 순환을 확인합니다",
          "deadlock_timeout(기본 1초) 동안 기다린 뒤 검사합니다. 기다림의 방향을 따라가면 원래 트랜잭션으로 돌아옵니다.",
        );
        if (!(await moves.flashDatabase(3))) return;
        paint(getDeadlockPresentationState(step, "database"));
        phase(
          `${eul(step.state.victim!)} 중단 대상으로 선택`,
          "아직 롤백 전이므로 잠금과 미확정 값은 그대로입니다.",
        );
        if (!(await runner.hold(500))) return;
        break;
      }
      case "rollback": {
        phase(
          `${id} 중단·롤백 · 미확정 쓰기와 잠금을 버립니다`,
          `${id}의 B 미확정 값과 B 잠금이 사라지고, A를 기다리던 UPDATE가 오류로 끝납니다.`,
        );
        const mine = [...svg.querySelectorAll<SVGGElement>(".tx-pend")].filter((el) =>
          el.dataset.key!.startsWith(`${id}:`),
        );
        const fades = mine.map((el) =>
          runner.animate(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 520, fill: "forwards" }),
        );
        if (!(await Promise.all(fades)).every(Boolean)) return;
        const state = getDeadlockPresentationState(step, "database");
        paint(state, { hideParked: null });
        // The parked request goes back to T2 as an error, not as a new SQL.
        phase(
          `DB → ${id} · ERROR: deadlock detected (40P01)`,
          "A를 기다리던 T2의 UPDATE가 이 오류로 끝납니다. T2는 중단됐고, 앱이 ROLLBACK해야 합니다.",
        );
        if (!(await moves.respond(id, "ERROR", PARK[id]))) return;
        break;
      }
      case "resume": {
        phase(
          `${id} · 대기하던 ${row} UPDATE를 이어서 실행`,
          "새 SQL을 보내지 않고 DB에 대기 중이던 UPDATE가 이어집니다.",
        );
        paint(getDeadlockPresentationState(step, "request"), { hideParked: id });
        if (!(await moves.unpark(id, `UPD ${row}`, slotOf(row)))) return;
        paint(getDeadlockPresentationState(step, "database"));
        phase(
          `DB → ${id} · 처리 완료`,
          `${row}의 미확정 값 ${eun(step.state.rows[row].pending!.value)} ${ga(id)} 새로 만든 값입니다.`,
        );
        if (!(await moves.respond(id, "OK"))) return;
        break;
      }
    }
    paint(getDeadlockPresentationState(step, "complete"));
    phase(completedTitle(step));
    runner.end();
  }

  return {
    update: update as TxScene["update"],
    motionTimes: runner.motionTimes,
    pause: runner.pause,
    resume: runner.resume,
    setSpeed: runner.setSpeed,
    destroy() {
      runner.cancel();
      mounted.destroy();
    },
  };
}
