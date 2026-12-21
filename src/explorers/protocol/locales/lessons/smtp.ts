// Korean for strings only the smtp lesson uses (see locales/ko.ts).
const strings: Record<string, string> = {
  "Sending Email": "이메일 보내기",
  "SMTP command": "SMTP 명령",
  "SMTP reply": "SMTP 응답",
  "SMTP moves email: from your mail app to your provider’s server, and from that server to the recipient’s. It is a conversation of short text commands, each answered with a three-digit reply code. Reading mail is a different job, done with IMAP or POP3.":
    "SMTP는 이메일을 나릅니다. 내 메일 앱에서 메일 서비스 제공업체의 서버로, 그리고 그 서버에서 받는 사람의 서버로. 짧은 텍스트 명령으로 이루어진 대화이며, 명령마다 세 자리 응답 코드가 돌아옵니다. 메일을 읽는 것은 다른 일이며 IMAP이나 POP3가 맡습니다.",
  "465/587 submit, 25 relay": "465/587 제출, 25 중계",
  "TCP, usually with TLS": "TCP, 보통 TLS 사용",
  "2xx ok, 3xx go on, 4/5xx error": "2xx 성공, 3xx 계속, 4/5xx 오류",
  "Mail delivered": "메일 배달 완료",
  "Two hops, one message": "두 구간, 메시지 하나",
  "Alice’s provider found Bob’s mail server in DNS and relayed the message over TLS. The receiving server returned 250 after queuing the message and took responsibility for delivery. In this example its local delivery service then stored the message in Bob’s mailbox.":
    "Alice의 메일 서버는 DNS로 Bob의 메일 서버를 찾아 TLS로 메시지를 중계했습니다. 수신 서버는 메시지를 대기열에 넣고 배달 책임을 인수했다는 250 응답을 보냈습니다. 이 예시에서는 이어서 로컬 배달 서비스가 Bob의 메일함에 메시지를 저장했습니다.",
  "Laptop → provider → Bob’s": "노트북 → 제공업체 → Bob의 서버",
  Submission: "제출",
  "Port 465, TLS, login": "포트 465, TLS, 로그인",
  "Port 25, STARTTLS": "포트 25, STARTTLS",
  "Checks at Bob’s": "Bob 쪽의 검사",
  "Alice presses Send. Her mail app connects to her provider’s submission server, smtp.example.com, on port 465. On this port TLS starts immediately, so the whole SMTP conversation, including her password, is encrypted.":
    "Alice가 보내기를 누릅니다. 메일 앱은 제공업체의 제출 서버 smtp.example.com의 465번 포트로 연결합니다. 이 포트에서는 TLS가 곧바로 시작되므로, 비밀번호를 포함한 SMTP 대화 전체가 암호화됩니다.",
  "SMTP inside TLS": "TLS 안의 SMTP",
  "Greeting & Login": "인사와 로그인",
  "EHLO, then AUTH": "EHLO, 그다음 AUTH",
  "The server greets with code 220. The app says EHLO and the server lists what it supports, including AUTH. The app logs in with AUTH PLAIN (user name and password, base64-encoded) and gets 235: authenticated.":
    "서버는 코드 220으로 인사합니다. 앱이 EHLO라고 말하면 서버는 AUTH를 포함해 지원하는 기능을 나열합니다. 앱은 AUTH PLAIN(사용자 이름과 비밀번호를 base64로 인코딩)으로 로그인하고 235(인증 성공)를 받습니다. base64는 암호화가 아니라 인코딩이라 누구나 되돌릴 수 있습니다. 비밀번호를 지키는 것은 바깥의 TLS입니다.",
  Capabilities: "지원 기능",
  "Login result": "로그인 결과",
  "user and password, base64": "사용자 이름과 비밀번호, base64 인코딩(암호화 아님)",
  "Send the Message": "메시지 보내기",
  "Envelope, then content": "봉투 먼저, 그다음 내용",
  "MAIL FROM and RCPT TO are the envelope: sender and recipient. PIPELINING lets all three commands share one packet. After 354 comes the message, ended by a line holding just a dot.":
    "MAIL FROM과 RCPT TO는 봉투, 즉 보내는 사람과 받는 사람입니다. PIPELINING 덕분에 세 명령이 패킷 하나에 함께 실릴 수 있습니다. 354 다음에 메시지가 오고, 점 하나만 있는 줄로 끝납니다.",
  Envelope: "봉투",
  "Content ends": "내용의 끝",
  "A line with only “.”": "‘.’만 있는 줄",
  "Find Bob’s Server": "Bob의 서버 찾기",
  "An MX lookup in DNS": "DNS에서 MX 조회",
  "Alice’s provider now has to deliver to example.org. It asks DNS for that domain’s MX record, which names the server that accepts its mail, then looks up that server’s address.":
    "이제 Alice의 제공업체는 example.org로 배달해야 합니다. DNS에 그 도메인의 MX 레코드, 즉 메일을 받는 서버의 이름을 묻고, 이어서 그 서버의 주소를 조회합니다.",
  "MX record": "MX 레코드",
  "Asked by": "물어본 쪽",
  "Alice’s provider": "Alice의 제공업체",
  "Server to Server": "서버에서 서버로",
  "Port 25, upgraded with STARTTLS": "포트 25, STARTTLS로 전환",
  "The provider connects to mx.example.org on port 25. This conversation starts in plain text: the greeting and EHLO reply advertise STARTTLS, the provider asks for it, gets 220 and both sides switch to TLS.":
    "제공업체는 25번 포트로 mx.example.org에 연결합니다. 이 대화는 평문으로 시작합니다. 인사와 EHLO 응답에서 STARTTLS를 알리면 제공업체가 이를 요청하고, 220을 받으면 양쪽이 TLS로 바꿉니다.",
  "Starts as": "시작 상태",
  "Plain text": "평문",
  "The same transaction again": "같은 절차를 한 번 더",
  "After STARTTLS, the provider repeats EHLO and sends the envelope and signed message. Bob’s server checks SPF, DKIM and DMARC, queues the message and replies 250. Its local delivery service then moves the queued message into Bob’s mailbox.":
    "STARTTLS 뒤에 송신 서버가 다시 EHLO를 보내고 봉투 정보와 서명된 메시지를 전송합니다. 메시지가 316바이트에서 1,316바이트로 커진 것은 제공업체가 DKIM 서명 헤더와 Received 같은 전달 기록 헤더를 덧붙였기 때문입니다. Bob의 서버는 SPF(보낸 서버의 IP가 그 도메인이 허용한 발신 서버인지), DKIM(헤더의 서명이 도메인의 공개 키로 검증되는지), DMARC(이 결과가 보낸 사람 주소의 도메인과 맞는지, 실패하면 어떻게 처리할지 정한 도메인 정책)를 확인하고 메시지를 대기열에 넣은 뒤 250으로 접수를 확인합니다. 다음으로 수신 서버의 로컬 배달 서비스가 Bob의 메일함에 저장합니다.",
  "Login needed": "로그인 필요 여부",
  "No (server to server)": "아니요(서버 간)",
  "1,316 bytes (signed)": "1,316바이트(서명됨)",
  "250 capabilities (PIPELINING, SIZE, AUTH …)": "250 지원 기능(PIPELINING, SIZE, AUTH …)",
  "AUTH PLAIN (credentials)": "AUTH PLAIN(자격 증명)",
  "MAIL FROM, RCPT TO, DATA (pipelined)": "MAIL FROM, RCPT TO, DATA(파이프라이닝)",
  "250 capabilities (PIPELINING, STARTTLS …)": "250 지원 기능(PIPELINING, STARTTLS …)",
  "250 capabilities (PIPELINING, SIZE …)": "250 지원 기능(PIPELINING, SIZE …)",
};
export default strings;
