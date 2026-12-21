// Korean for strings only the pop3 lesson uses (see locales/ko.ts).
const strings: Record<string, string> = {
  "Downloading Email": "이메일 내려받기",
  "POP3 command": "POP3 명령",
  "POP3 reply": "POP3 응답",
  "Post Office Protocol, version 3": "우체국 프로토콜 버전 3",
  "POP3 lets a mail app download messages from a mailbox on a server. It was designed for one device that fetches mail and then removes it from the server. Commands are short words, and every reply starts with +OK or -ERR.":
    "POP3는 메일 앱이 서버의 메일함에서 메시지를 내려받게 해 줍니다. 한 장치가 메일을 가져온 뒤 서버에서 지우는 방식을 위해 만들어졌습니다. 명령은 짧은 단어이며, 모든 응답은 +OK 또는 -ERR로 시작합니다.",
  "Download, then delete": "내려받은 뒤 삭제",
  "Mail downloaded": "메일 내려받기 완료",
  "And gone from the server": "그리고 서버에서 사라짐",
  "Bob’s app logged in, saw two messages, downloaded the first and deleted it, which the server carried out at QUIT. That message now lives only on this laptop, which is why POP3 suits one device and IMAP suits several.":
    "Bob의 앱은 로그인해 메시지 두 개를 확인하고, 첫 번째를 내려받아 삭제했으며, 서버는 QUIT 시점에 삭제를 실행했습니다. 그 메시지는 이제 이 노트북에만 있습니다. POP3가 장치 하나에, IMAP이 여러 장치에 맞는 이유가 이것입니다.",
  "2 waiting, 1 downloaded": "2개 대기, 1개 내려받음",
  "At QUIT (UPDATE state)": "QUIT 시점(UPDATE 상태)",
  "Best for": "알맞은 경우",
  "A single device": "장치 하나",
  "Bob’s mail app connects to pop.example.org on port 995, where TLS starts right away. Inside it, the server greets with +OK. (On port 110 the session starts in plain text and is upgraded with the STLS command.)":
    "Bob의 메일 앱은 995번 포트로 pop.example.org에 연결하며, 거기서 TLS가 곧바로 시작됩니다. 그 안에서 서버가 +OK로 인사합니다. (110번 포트에서는 세션이 평문으로 시작하고 STLS 명령으로 전환합니다.)",
  "USER, then PASS": "USER, 그다음 PASS",
  "The app sends the user name with USER and the password with PASS. Each command gets its own +OK. Because the session is inside TLS, the password isn’t readable on the way.":
    "앱은 USER로 사용자 이름을, PASS로 비밀번호를 보냅니다. 명령마다 각각 +OK가 돌아옵니다. 세션이 TLS 안에 있으므로 비밀번호는 도중에 읽히지 않습니다.",
  "Protected by": "보호 수단",
  "Check the Mailbox": "메일함 확인",
  "STAT and LIST": "STAT과 LIST",
  "STAT returns the number of messages and their total size: 2 messages, 5120 bytes. LIST gives each message’s number and size, ending with a line holding just a dot.":
    "STAT은 메시지 수와 전체 크기를 돌려줍니다. 메시지 2개, 5120바이트. LIST는 각 메시지의 번호와 크기를 알려 주고, 점 하나만 있는 줄로 끝납니다.",
  "Message 1": "메시지 1",
  Download: "내려받기",
  "RETR 1 asks for the first message. The server answers +OK with its size, then the message and a closing dot: 1904 bytes plus the reply line, two TCP segments.":
    "RETR 1은 첫 번째 메시지를 요청합니다. 서버는 크기와 함께 +OK로 답한 뒤 메시지와 마지막 점을 보냅니다. 1904바이트에 응답 줄을 더해 TCP 세그먼트 두 개입니다.",
  "Delete & Quit": "삭제와 종료",
  "Deleted only at QUIT": "QUIT 시점에야 삭제",
  "DELE 1 only marks the message. The server removes it when the app says QUIT: if the connection dropped before that, nothing would be deleted. Many apps offer “leave a copy on the server”, which skips DELE.":
    "DELE 1은 메시지에 표시만 합니다. 서버는 앱이 QUIT라고 말할 때 메시지를 지웁니다. 그 전에 연결이 끊기면 아무것도 지워지지 않습니다. 많은 앱이 ‘서버에 사본 남기기’ 옵션을 제공하며, 이때는 DELE를 건너뜁니다.",
  "Marks message 1": "메시지 1에 표시",
  Removed: "삭제됨",
  "Leave a copy on server": "서버에 사본 남기기",
  "PASS (password)": "PASS(비밀번호)",
  "+OK 1904 octets, the 1,904-byte message, then a line holding only “.”":
    "+OK 1904 octets, 1,904바이트 메시지, 이어서 ‘.’만 있는 줄",
};
export default strings;
