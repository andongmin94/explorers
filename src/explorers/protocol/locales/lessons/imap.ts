// Korean for strings only the imap lesson uses (see locales/ko.ts).
const strings: Record<string, string> = {
  "Mail That Stays in Sync": "동기화되는 메일",
  "IMAP command": "IMAP 명령",
  "IMAP response": "IMAP 응답",
  "Internet Message Access Protocol": "인터넷 메시지 접근 프로토콜",
  "IMAP lets mail apps work with a mailbox that stays on the server. Folders, read and flagged marks and deletions are kept there, so a phone, a laptop and webmail all see the same mailbox. The server can also tell an app about new mail as it arrives.":
    "IMAP은 메일 앱이 서버에 그대로 남아 있는 메일함을 다루게 해 줍니다. 폴더, 읽음과 플래그 표시, 삭제가 서버에 저장되므로 휴대폰, 노트북, 웹메일이 모두 같은 메일함을 봅니다. 서버는 새 메일이 도착하면 앱에 알려 줄 수도 있습니다.",
  "Mail stays on the server": "메일은 서버에 남음",
  Syncs: "동기화하는 것",
  "Folders and flags": "폴더와 플래그",
  "Mailbox in sync": "메일함 동기화됨",
  "Read once, read everywhere": "한 번 읽으면 어디서나 읽음",
  "2, then 3 (new mail)": "2개, 그다음 3개(새 메일)",
  "Read mark": "읽음 표시",
  "\\Seen, stored on server": "\\Seen, 서버에 저장",
  "New mail": "새 메일",
  "Pushed during IDLE": "IDLE 중에 알림",
  "Bob’s app connects to imap.example.org on port 993, where TLS starts right away. The server greets with an untagged “* OK” line that also lists its capabilities, such as IDLE.":
    "Bob의 앱은 993번 포트로 imap.example.org에 연결하며, 거기서 TLS가 곧바로 시작됩니다. 서버는 태그 없는 “* OK” 줄로 인사하는데, 이 줄에는 IDLE 같은 지원 기능도 나열됩니다.",
  "Commands carry tags": "명령에는 태그가 붙음",
  "Every command starts with a tag the app chooses, like a1, and the server ends its answer with the same tag. That way several commands can be in flight and each reply is matched up. Lines starting with * are untagged data.":
    "모든 명령은 앱이 고른 태그(예: a1)로 시작하고, 서버는 같은 태그로 답을 끝맺습니다. 그래서 명령 여러 개가 동시에 오가도 각 응답을 짝지을 수 있습니다. *로 시작하는 줄은 태그 없는 데이터입니다.",
  Tags: "태그",
  "Match replies to commands": "응답을 명령과 짝지음",
  "Open the Inbox": "받은편지함 열기",
  "SELECT a folder": "폴더 SELECT",
  "SELECT INBOX opens the folder. The server reports the message count, the flags it supports and the first unread message, then confirms the folder is open read-write.":
    "SELECT INBOX는 폴더를 엽니다. 서버는 메시지 수, 지원하는 플래그, 읽지 않은 첫 메시지를 알려 주고, 폴더가 읽기·쓰기 모드로 열렸음을 확인합니다. [UNSEEN] 응답 코드를 쓰는 이 예시는 IMAP4rev1(RFC 3501) 서버의 응답입니다.",
  "First unread": "첫 번째 안 읽은 메시지",
  "Read a Message": "메시지 읽기",
  "Flag set": "붙은 플래그",
  "\\Seen (on the server)": "\\Seen(서버에서)",
  "Wait for New Mail": "새 메일 기다리기",
  "IDLE: the server pushes": "IDLE: 서버가 알려 줌",
  "IDLE tells the server “let me know when something changes”. About 42 seconds later Alice’s message arrives and the server pushes “* 3 EXISTS” straight away. The app ends IDLE with DONE and can fetch the new mail.":
    "IDLE은 서버에 “무언가 바뀌면 알려 줘”라고 말합니다. 약 42초 뒤 Alice의 메시지가 도착하고, 서버는 곧바로 “* 3 EXISTS”를 보냅니다. 앱은 DONE으로 IDLE을 끝내고 새 메일을 가져올 수 있습니다.",
  "Server says": "서버의 알림",
  "* 3 EXISTS (new mail)": "* 3 EXISTS(새 메일)",
  "Ended by": "끝내는 방법",
  "a1 LOGIN (user and password)": "a1 LOGIN(사용자 이름과 비밀번호)",
};
export default strings;
