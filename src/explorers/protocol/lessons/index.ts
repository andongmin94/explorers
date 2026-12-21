// Reconstructed from the distributed Protocol Explorer JavaScript.
import { addStrings } from "../i18n.ts";
import httpStrings from "../locales/lessons/http.ts";
import httpsStrings from "../locales/lessons/https.ts";
import tcpStrings from "../locales/lessons/tcp.ts";
import udpStrings from "../locales/lessons/udp.ts";
import ipStrings from "../locales/lessons/ip.ts";
import dnsStrings from "../locales/lessons/dns.ts";
import dhcpStrings from "../locales/lessons/dhcp.ts";
import icmpStrings from "../locales/lessons/icmp.ts";
import smtpStrings from "../locales/lessons/smtp.ts";
import pop3Strings from "../locales/lessons/pop3.ts";
import imapStrings from "../locales/lessons/imap.ts";
import ftpStrings from "../locales/lessons/ftp.ts";
import sshStrings from "../locales/lessons/ssh.ts";
import tlsStrings from "../locales/lessons/tls.ts";
import type { Lesson } from "../types.ts";
import { httpLesson } from "./http.ts";
import { httpsLesson } from "./https.ts";
import { tcpLesson } from "./tcp.ts";
import { udpLesson } from "./udp.ts";
import { ipLesson } from "./ip.ts";
import { dnsLesson } from "./dns.ts";
import { dhcpLesson } from "./dhcp.ts";
import { icmpLesson } from "./icmp.ts";
import { smtpLesson } from "./smtp.ts";
import { pop3Lesson } from "./pop3.ts";
import { imapLesson } from "./imap.ts";
import { ftpLesson } from "./ftp.ts";
import { sshLesson } from "./ssh.ts";
import { tlsLesson } from "./tls.ts";
// Every lesson at once, with its strings: for tests and tools (the page uses load.ts).
for (const strings of [
  httpStrings,
  httpsStrings,
  tcpStrings,
  udpStrings,
  ipStrings,
  dnsStrings,
  dhcpStrings,
  icmpStrings,
  smtpStrings,
  pop3Strings,
  imapStrings,
  ftpStrings,
  sshStrings,
  tlsStrings,
])
  addStrings(strings);
const lessonsById: Record<string, Lesson> = {
  http: httpLesson,
  https: httpsLesson,
  tcp: tcpLesson,
  udp: udpLesson,
  ip: ipLesson,
  dns: dnsLesson,
  dhcp: dhcpLesson,
  icmp: icmpLesson,
  smtp: smtpLesson,
  pop3: pop3Lesson,
  imap: imapLesson,
  ftp: ftpLesson,
  ssh: sshLesson,
  tls: tlsLesson,
};

export { lessonsById };
export { protocolCatalog, type ProtocolEntry } from "./catalog.ts";
