// Each lesson body is its own chunk: the page loads only the open lesson and
// fetches the others once the browser is idle, so switching stays instant.
import { addStrings } from "../i18n.ts";
import type { Lesson } from "../types.ts";
import { protocolCatalog } from "./catalog.ts";

const loaders: Record<string, () => Promise<Lesson>> = {
  http: () =>
    Promise.all([import("./http.ts"), import("../locales/lessons/http.ts")]).then(
      ([m, ko]) => (addStrings(ko.default), m.httpLesson),
    ),
  https: () =>
    Promise.all([import("./https.ts"), import("../locales/lessons/https.ts")]).then(
      ([m, ko]) => (addStrings(ko.default), m.httpsLesson),
    ),
  tcp: () =>
    Promise.all([import("./tcp.ts"), import("../locales/lessons/tcp.ts")]).then(
      ([m, ko]) => (addStrings(ko.default), m.tcpLesson),
    ),
  udp: () =>
    Promise.all([import("./udp.ts"), import("../locales/lessons/udp.ts")]).then(
      ([m, ko]) => (addStrings(ko.default), m.udpLesson),
    ),
  ip: () =>
    Promise.all([import("./ip.ts"), import("../locales/lessons/ip.ts")]).then(
      ([m, ko]) => (addStrings(ko.default), m.ipLesson),
    ),
  dns: () =>
    Promise.all([import("./dns.ts"), import("../locales/lessons/dns.ts")]).then(
      ([m, ko]) => (addStrings(ko.default), m.dnsLesson),
    ),
  dhcp: () =>
    Promise.all([import("./dhcp.ts"), import("../locales/lessons/dhcp.ts")]).then(
      ([m, ko]) => (addStrings(ko.default), m.dhcpLesson),
    ),
  icmp: () =>
    Promise.all([import("./icmp.ts"), import("../locales/lessons/icmp.ts")]).then(
      ([m, ko]) => (addStrings(ko.default), m.icmpLesson),
    ),
  smtp: () =>
    Promise.all([import("./smtp.ts"), import("../locales/lessons/smtp.ts")]).then(
      ([m, ko]) => (addStrings(ko.default), m.smtpLesson),
    ),
  pop3: () =>
    Promise.all([import("./pop3.ts"), import("../locales/lessons/pop3.ts")]).then(
      ([m, ko]) => (addStrings(ko.default), m.pop3Lesson),
    ),
  imap: () =>
    Promise.all([import("./imap.ts"), import("../locales/lessons/imap.ts")]).then(
      ([m, ko]) => (addStrings(ko.default), m.imapLesson),
    ),
  ftp: () =>
    Promise.all([import("./ftp.ts"), import("../locales/lessons/ftp.ts")]).then(
      ([m, ko]) => (addStrings(ko.default), m.ftpLesson),
    ),
  ssh: () =>
    Promise.all([import("./ssh.ts"), import("../locales/lessons/ssh.ts")]).then(
      ([m, ko]) => (addStrings(ko.default), m.sshLesson),
    ),
  tls: () =>
    Promise.all([import("./tls.ts"), import("../locales/lessons/tls.ts")]).then(
      ([m, ko]) => (addStrings(ko.default), m.tlsLesson),
    ),
};

const loaded = new Map<string, Lesson>();
const pending = new Map<string, Promise<Lesson>>();

export function isLessonId(id: string | null | undefined): id is string {
  return Boolean(id && Object.hasOwn(loaders, id));
}

/** The lesson if its chunk has arrived, else undefined. */
export function loadedLesson(id: string): Lesson | undefined {
  return loaded.get(id);
}

export function loadLesson(id: string): Promise<Lesson> {
  const done = loaded.get(id);
  if (done) return Promise.resolve(done);
  let promise = pending.get(id);
  if (!promise) {
    // A dropped connection is often back a moment later: ask twice.
    promise = loaders[id]!()
      .catch(() => new Promise((go) => setTimeout(go, 800)).then(() => loaders[id]!()))
      .then((lesson) => {
        loaded.set(id, lesson);
        return lesson;
      });
    promise.catch(() => pending.delete(id));
    pending.set(id, promise);
  }
  return promise;
}

/** Fetch every other lesson once the page is idle. */
export function prefetchLessons() {
  const idle = globalThis.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 1500));
  idle(() => {
    for (const { id } of protocolCatalog) void loadLesson(id).catch(() => {});
  });
}
