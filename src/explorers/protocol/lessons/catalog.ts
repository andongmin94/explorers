// The fourteen protocols in rail order, without their lesson bodies: the rail,
// the toolbar and the progress read only this; a lesson body loads when it opens.
export interface ProtocolEntry {
  id: string;
  name: string;
  full: string;
  group: "core" | "application" | "security";
  /** How many 핵심 장면 and 확인 문제 it has, so progress needs no lesson body (a test keeps them in step). */
  scenes: number;
  recall: number;
}
export const protocolCatalog: ProtocolEntry[] = [
  {
    id: "http",
    scenes: 2,
    recall: 1,
    name: "HTTP",
    full: "Hypertext Transfer Protocol",
    group: "application",
  },
  {
    id: "https",
    scenes: 2,
    recall: 1,
    name: "HTTPS",
    full: "HTTP Secure",
    group: "security",
  },
  {
    id: "tcp",
    scenes: 5,
    recall: 2,
    name: "TCP",
    full: "Transmission Control Protocol",
    group: "core",
  },
  {
    id: "udp",
    scenes: 1,
    recall: 1,
    name: "UDP",
    full: "User Datagram Protocol",
    group: "core",
  },
  {
    id: "ip",
    scenes: 2,
    recall: 1,
    name: "IP",
    full: "Internet Protocol",
    group: "core",
  },
  {
    id: "dns",
    scenes: 3,
    recall: 2,
    name: "DNS",
    full: "Domain Name System",
    group: "application",
  },
  {
    id: "dhcp",
    scenes: 5,
    recall: 1,
    name: "DHCP",
    full: "Dynamic Host Configuration",
    group: "application",
  },
  {
    id: "icmp",
    scenes: 2,
    recall: 1,
    name: "ICMP",
    full: "Internet Control Message",
    group: "core",
  },
  {
    id: "smtp",
    scenes: 3,
    recall: 1,
    name: "SMTP",
    full: "Simple Mail Transfer Protocol",
    group: "application",
  },
  {
    id: "pop3",
    scenes: 2,
    recall: 1,
    name: "POP3",
    full: "Post Office Protocol v3",
    group: "application",
  },
  {
    id: "imap",
    scenes: 2,
    recall: 1,
    name: "IMAP",
    full: "Internet Message Access",
    group: "application",
  },
  {
    id: "ftp",
    scenes: 2,
    recall: 1,
    name: "FTP",
    full: "File Transfer Protocol",
    group: "application",
  },
  {
    id: "ssh",
    scenes: 3,
    recall: 1,
    name: "SSH",
    full: "Secure Shell",
    group: "security",
  },
  {
    id: "tls",
    scenes: 4,
    recall: 1,
    name: "TLS/SSL",
    full: "Transport Layer Security",
    group: "security",
  },
];
