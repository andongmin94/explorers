// The fourteen protocols in rail order, without their lesson bodies: the rail,
// the toolbar and the progress read only this; a lesson body loads when it opens.
export interface ProtocolEntry {
  id: string;
  name: string;
  full: string;
  group: "core" | "application" | "security";
  /** The lesson's step count, so progress needs no lesson body (a test keeps it in step). */
  steps: { length: number };
}
export const protocolCatalog: ProtocolEntry[] = [
  {
    id: "http",
    steps: { length: 5 },
    name: "HTTP",
    full: "Hypertext Transfer Protocol",
    group: "application",
  },
  {
    id: "https",
    steps: { length: 6 },
    name: "HTTPS",
    full: "HTTP Secure",
    group: "security",
  },
  {
    id: "tcp",
    steps: { length: 6 },
    name: "TCP",
    full: "Transmission Control Protocol",
    group: "core",
  },
  {
    id: "udp",
    steps: { length: 5 },
    name: "UDP",
    full: "User Datagram Protocol",
    group: "core",
  },
  {
    id: "ip",
    steps: { length: 5 },
    name: "IP",
    full: "Internet Protocol",
    group: "core",
  },
  {
    id: "dns",
    steps: { length: 5 },
    name: "DNS",
    full: "Domain Name System",
    group: "application",
  },
  {
    id: "dhcp",
    steps: { length: 6 },
    name: "DHCP",
    full: "Dynamic Host Configuration",
    group: "application",
  },
  {
    id: "icmp",
    steps: { length: 6 },
    name: "ICMP",
    full: "Internet Control Message",
    group: "core",
  },
  {
    id: "smtp",
    steps: { length: 6 },
    name: "SMTP",
    full: "Simple Mail Transfer Protocol",
    group: "application",
  },
  {
    id: "pop3",
    steps: { length: 5 },
    name: "POP3",
    full: "Post Office Protocol v3",
    group: "application",
  },
  {
    id: "imap",
    steps: { length: 5 },
    name: "IMAP",
    full: "Internet Message Access",
    group: "application",
  },
  {
    id: "ftp",
    steps: { length: 6 },
    name: "FTP",
    full: "File Transfer Protocol",
    group: "application",
  },
  {
    id: "ssh",
    steps: { length: 6 },
    name: "SSH",
    full: "Secure Shell",
    group: "security",
  },
  {
    id: "tls",
    steps: { length: 6 },
    name: "TLS/SSL",
    full: "Transport Layer Security",
    group: "security",
  },
];
