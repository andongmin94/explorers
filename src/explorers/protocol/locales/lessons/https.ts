// Korean for strings only the https lesson uses (see locales/ko.ts).
const strings: Record<string, string> = {
  "Secure Web": "안전한 웹",
  "HTTPS is HTTP sent through an encrypted TLS connection. TLS proves the server is who it claims to be with a certificate, agrees on fresh encryption keys, and then protects every request and response from being read or changed on the way.":
    "HTTPS는 암호화된 TLS 연결로 보내는 HTTP입니다. TLS는 인증서로 서버가 자신이 주장하는 그 서버임을 증명하고, 새 암호화 키를 합의한 뒤, 모든 요청과 응답을 도중에 누가 읽거나 바꾸지 못하게 보호합니다.",
  "Application (HTTP over TLS)": "응용(TLS 위의 HTTP)",
  "TLS 1.3 (1.2 still common)": "TLS 1.3(1.2도 여전히 흔함)",
  "Secure page delivered": "안전한 페이지 전달 완료",
  "HTTP requests and responses are encrypted": "HTTP 요청과 응답 암호화",
  "The browser looked up the address in plain DNS, opened a TCP connection, checked the server’s certificate and agreed on keys in one round trip. Every HTTP byte after that travelled encrypted. Press REPLAY to watch it again.":
    "브라우저는 암호화되지 않은 DNS로 주소를 찾고, TCP 연결을 열고, 한 번의 왕복으로 서버 인증서를 확인하고 키를 합의했습니다. 그 뒤의 HTTP 바이트는 모두 암호화되어 오갔습니다. 다시 보려면 ‘다시 보기’를 누르세요.",
  "Still visible": "여전히 보이는 것",
  "IPs, server name, sizes": "IP 주소, 서버 이름, 크기",
  "Secure Request": "보안 요청",
  "Browser asks for https://": "브라우저가 https://를 요청",
  "You type https://www.example.com. The “s” tells the browser to protect the connection with TLS, on port 443 by default. Before it can connect at all, it still has to find the server’s IP address.":
    "https://www.example.com을 입력합니다. ‘s’는 연결을 TLS로 보호하라고 브라우저에 알려 주며, 기본으로 443번 포트를 씁니다. 연결하기 전에 여전히 서버의 IP 주소를 찾아야 합니다.",
  "DNS Lookup": "DNS 조회",
  "Same lookup as HTTP, not encrypted": "HTTP와 같은 조회, 암호화 안 됨",
  "The lookup is exactly the same as for plain HTTP: a query to 8.8.8.8 over UDP port 53. It is not encrypted, so anyone on the path can see which name you asked for, unless the browser uses DNS over HTTPS.":
    "조회는 일반 HTTP와 똑같이 UDP 53번 포트로 8.8.8.8에 묻는 것입니다. 암호화되지 않으므로, 브라우저가 DNS over HTTPS를 쓰지 않는 한 경로에 있는 누구나 어떤 이름을 물었는지 볼 수 있습니다.",
  "No (plain DNS)": "아니요(일반 DNS)",
  "TCP Handshake": "TCP 핸드셰이크",
  "Opens a connection to port 443": "443번 포트로 연결을 엶",
  "TLS rides on TCP, so the same three-way handshake comes first, this time to port 443. Nothing is encrypted yet.":
    "TLS는 TCP 위에서 동작하므로 같은 3방향 핸드셰이크가 먼저 이루어집니다. 이번에는 443번 포트입니다. 아직 아무것도 암호화되지 않았습니다.",
  "TLS Handshake": "TLS 핸드셰이크",
  "Agrees on keys, checks the certificate": "키를 합의하고 인증서를 확인",
  "The browser and server exchange key shares in plaintext. The server then sends its certificate and Finished under the handshake keys. The browser verifies the certificate. The compatibility Change Cipher Spec (CCS) record between Server Hello and the encrypted handshake is plaintext.":
    "브라우저와 서버가 평문으로 키 공유 값을 교환합니다. 서버는 핸드셰이크 키로 Encrypted Extensions, 인증서, 서명(CertificateVerify), Finished를 보내고, 브라우저는 인증서 체인과 서명을 검증한 뒤 자신의 Finished를 보냅니다. Server Hello와 암호화된 핸드셰이크 사이에 보이는 Change Cipher Spec(CCS)는 옛 장비와의 호환을 위한 평문 레코드입니다. 메시지 하나하나는 TLS 레슨에서 자세히 다룹니다.",
  "X25519MLKEM768 (hybrid)": "X25519MLKEM768(하이브리드)",
  "Sent in clear (SNI)": "평문으로 전송(SNI)",
  "key shares: hybrid + x25519": "키 공유: 하이브리드 + x25519",
  "cipher: AES_128_GCM_SHA256": "암호: AES_128_GCM_SHA256",
  "then encrypted: cert, Finished": "이후 암호화: 인증서, Finished",
  "handshake complete (encrypted)": "핸드셰이크 완료(암호화됨)",
  "Encrypted Exchange": "암호화된 교환",
  "HTTP inside TLS records": "TLS 레코드 안의 HTTP",
  "The GET and 200 OK are the same HTTP messages as before, sealed in TLS records that look like random “application data” on the wire. The server also hands over two session tickets, so a later visit can skip part of the handshake.":
    "GET과 200 OK는 앞에서와 같은 HTTP 메시지지만, TLS 레코드에 봉인되어 회선에서는 무작위 ‘애플리케이션 데이터’처럼 보입니다. 서버는 세션 티켓도 두 장 건네므로, 나중에 다시 방문할 때 핸드셰이크 일부를 건너뛸 수 있습니다.",
  "GET / and 200 OK": "GET / 및 200 OK",
  "2, for faster reconnects": "2장, 더 빠른 재연결용",
  "outside: encrypted bytes": "바깥쪽: 암호화된 바이트",
  "Browser shows the padlock": "브라우저가 자물쇠를 표시",
  "The browser decrypts the response, paints the page and shows a padlock: the connection is private and the server proved its identity. The Strict-Transport-Security header tells it to use HTTPS for this site from now on.":
    "브라우저는 응답을 복호화해 페이지를 그리고 자물쇠를 표시합니다. 연결이 비공개이고 서버가 신원을 증명했다는 뜻입니다. Strict-Transport-Security 헤더는 앞으로 이 사이트에는 HTTPS를 쓰라고 브라우저에 알려 줍니다.",
  Remembers: "기억하는 것",
  "HTTPS only (HSTS), 1 year": "HTTPS만 사용(HSTS), 1년",
  "Server Hello + encrypted handshake, 3 segments":
    "Server Hello + 암호화된 핸드셰이크, 세그먼트 3개",
  "Everything the browser supports. Browsers vary a few details from one connection to the next.":
    "브라우저가 지원하는 모든 것. 브라우저는 연결마다 세부 사항을 조금씩 바꿉니다.",
  "App protocols (ALPN)": "애플리케이션 프로토콜(ALPN)",
  "The server’s choices and its half of the hybrid key exchange.":
    "서버의 선택과 하이브리드 키 교환의 서버 쪽 절반.",
  "Encrypted Extensions (ALPN: http/1.1), Certificate (the chain), Certificate Verify (the signature), Finished":
    "Encrypted Extensions(ALPN: http/1.1), Certificate(체인), Certificate Verify(서명), Finished",
  "New Session Ticket: lets a later visit resume":
    "New Session Ticket: 나중에 세션을 재개할 수 있게 함",
};
export default strings;
