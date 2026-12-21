// Korean for strings only the tls lesson uses (see locales/ko.ts).
const strings: Record<string, string> = {
  "Encryption Explained": "암호화의 원리",
  "From browser": "브라우저에서",
  "TLS puts a secure channel on top of TCP. In this connection the certificate authenticates the server, and the negotiated keys protect the application data. HTTPS and secure email use TLS. SSL was its predecessor.":
    "TLS는 TCP 위에 보안 채널을 만듭니다. 이 연결에서 브라우저는 인증서로 서버의 신원을 확인하고, 양쪽은 합의한 키로 애플리케이션 데이터를 보호합니다. HTTPS와 보안 메일이 TLS를 사용합니다. SSL은 TLS의 전신입니다.",
  Sits: "위치",
  "Between TCP and the app": "TCP와 앱 사이",
  "Often placed at 6": "흔히 6계층으로 분류",
  Retired: "퇴역",
  "SSL 2 and 3, TLS 1.0 and 1.1": "SSL 2와 3, TLS 1.0과 1.1",
  "The app’s own (443, 993 …)": "앱 자체의 포트(443, 993 …)",
  "Secure from start to finish": "처음부터 끝까지 안전",
  "One round trip to set up": "준비는 한 번의 왕복으로",
  "The hellos exchanged key shares in plaintext. The certificate and signature authenticated the server inside the encrypted handshake. TLS also protected the HTTP data and close_notify alert. The compatibility Change Cipher Spec (CCS) records travelled in plaintext.":
    "양쪽은 평문 Hello 메시지로 키 공유 값을 교환했습니다. 브라우저는 암호화된 핸드셰이크 안의 인증서와 서명을 검증해 서버의 신원을 확인했습니다. TLS는 HTTP 데이터와 종료 경고(close_notify)도 보호했습니다. 호환용 Change Cipher Spec(CCS) 레코드는 평문으로 오갔습니다.",
  "1 round trip": "왕복 1번",
  "After the TCP handshake the browser lists what it can do: TLS versions, cipher suites, and key shares for the groups it expects, including the post-quantum hybrid X25519MLKEM768. It also names the site (SNI) and the protocols it speaks (ALPN).":
    "TCP 핸드셰이크 뒤 브라우저는 자신이 할 수 있는 것을 나열합니다. TLS 버전, 암호 스위트, 그리고 서버가 고를 것으로 예상한 그룹의 키 공유 값입니다. 여기에는 포스트 양자 하이브리드인 X25519MLKEM768도 들어 있습니다. 사이트 이름(SNI)과 사용할 수 있는 프로토콜(ALPN)도 알립니다.",
  "versions, ciphers, key shares": "버전, 암호 스위트, 키 공유",
  "Choices made, keys computed": "선택 완료, 키 계산",
  "The server selects TLS 1.3 and sends its key share. Both sides derive handshake keys. The next handshake messages, including the certificate and Finished, are encrypted. This trace also includes a plaintext compatibility Change Cipher Spec (CCS) record, which does not change the keys.":
    "서버가 TLS 1.3을 선택하고 키 공유 값을 보냅니다. 양쪽이 핸드셰이크 키를 계산하면 이어지는 인증서와 Finished를 포함한 핸드셰이크 메시지가 암호화됩니다. 이 예시의 Change Cipher Spec(CCS)는 평문 호환용 레코드이며 키를 바꾸지 않습니다.",
  "Remaining handshake messages": "남은 핸드셰이크 메시지",
  "Who the server is, proven": "서버가 누구인지 증명",
  "Now encrypted, the flight continues: the chosen protocol (http/1.1), the certificate chain, a signature made with the certificate’s private key, and Finished.":
    "이제 암호화된 채로 전송이 이어집니다. 선택한 프로토콜(http/1.1), 인증서 체인, 인증서 공개 키에 짝이 되는 개인 키로 만든 서명, 그리고 Finished입니다.",
  Chain: "체인",
  "Site → intermediate → root": "사이트 → 중간 → 루트",
  "Proves the private key": "짝이 되는 개인 키 보유를 증명",
  "Name, dates, trusted root": "이름, 유효 기간, 신뢰하는 루트",
  "encrypted: http/1.1, certificates,": "암호화됨: http/1.1, 인증서,",
  "signature, Finished": "서명, Finished",
  "One round trip, then data": "왕복 한 번, 그다음 데이터",
  "The browser sends its own Finished: a check value over everything both sides said, keyed with the new secret, so any tampering with the hellos would show. TLS 1.3 needs one round trip before data flows; TLS 1.2 needed two.":
    "브라우저는 자신의 Finished를 보냅니다. 양쪽이 주고받은 모든 것에 대한 검증 값으로, 새 비밀을 키로 써서 계산하므로 hello가 조작되었다면 드러납니다. TLS 1.3은 데이터가 흐르기 전에 왕복 한 번이면 되지만, TLS 1.2는 두 번이 필요했습니다.",
  "The whole handshake": "핸드셰이크 전체",
  "Plaintext compatibility record": "호환을 위한 평문 레코드",
  "Encrypted Data": "암호화된 데이터",
  "Records, tags and tickets": "레코드, 태그, 티켓",
  "HTTP now travels in encrypted records, each with a 16-byte tag that exposes any change. The server also sends two session tickets: next time the browser can resume with one and skip the certificate.":
    "HTTP는 이제 암호화된 레코드에 담겨 이동하며, 레코드마다 어떤 변경이든 드러내는 16바이트 태그가 붙습니다. 서버는 세션 티켓도 두 장 보내므로, 다음번에 브라우저는 그중 하나로 세션을 재개해 인증서 단계를 건너뛸 수 있습니다.",
  "Per record": "레코드마다",
  "2, for resuming later": "2장, 나중에 재개용",
  "IPs, SNI, sizes, timing": "IP 주소, SNI, 크기, 타이밍",
  "2 session tickets": "세션 티켓 2장",
  "for resuming later": "나중에 재개용",
  "close_notify, then TCP": "close_notify, 그다음 TCP",
  "After 75 idle seconds the server closes the connection. It first sends a close_notify alert, encrypted like everything else, so the browser knows the data ended on purpose and wasn’t cut short by an attacker. Then TCP closes as usual.":
    "75초 동안 아무 활동이 없으면 서버가 연결을 닫습니다. 먼저 다른 모든 것처럼 암호화된 close_notify 경고를 보내므로, 브라우저는 데이터가 일부러 끝난 것이지 공격자가 중간에 자른 것이 아님을 압니다. 그다음 TCP가 평소처럼 닫힙니다. 규격상 브라우저도 자신의 close_notify를 보내야 하지만(RFC 8446 §6.1), 실제 브라우저는 이를 생략하고 TCP를 닫는 경우가 많아 이 예시에도 서버 쪽 close_notify만 있습니다.",
  "Shows nothing was cut off": "잘린 것이 없음을 보여 줌",
  "TCP FIN from both sides": "양쪽의 TCP FIN",
  "alert: close_notify": "경고: close_notify",
  "Server Hello, Change Cipher Spec (+ encrypted)":
    "Server Hello와 평문 CCS, 이어서 암호화된 핸드셰이크",
  "Encrypted handshake (continued)": "암호화된 핸드셰이크(계속)",
  "Encrypted handshake (certificate, verify, Finished)":
    "암호화된 핸드셰이크(인증서, 검증, Finished)",
  "Application Data (inside: close_notify alert)": "Application Data(안쪽: close_notify 경고)",
  "Alert: close_notify (the data ends here, on purpose)":
    "경고: close_notify(데이터가 여기서 일부러 끝남)",
};
export default strings;
