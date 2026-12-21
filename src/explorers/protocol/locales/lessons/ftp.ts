// Korean for strings only the ftp lesson uses (see locales/ko.ts).
const strings: Record<string, string> = {
  "Transferring Files": "파일 전송하기",
  "FTP command": "FTP 명령",
  "FTP reply": "FTP 응답",
  "File data": "파일 데이터",
  "FTP moves files between a client and a server. It is unusual in using two TCP connections: one for commands and replies, and a fresh one for each file or listing. It dates from the early 1970s and sends everything, passwords included, as plain text.":
    "FTP는 클라이언트와 서버 사이에서 파일을 옮깁니다. TCP 연결을 두 개 쓴다는 점이 특이한데, 하나는 명령과 응답용이고 다른 하나는 파일이나 목록마다 새로 엽니다. 1970년대 초에 나온 프로토콜로, 비밀번호를 포함한 모든 것을 평문으로 보냅니다.",
  "21 control, data varies": "21은 제어용, 데이터 포트는 그때그때 다름",
  Connections: "연결",
  "Control + one per transfer": "제어 + 전송마다 하나",
  "None (plain text)": "없음(평문)",
  "Safer options": "더 안전한 선택지",
  "File downloaded": "파일 내려받기 완료",
  "Two connections, no encryption": "연결 두 개, 암호화 없음",
  "Commands went over the control connection, the file over its own data connection, and closing that connection marked the end of the file. Anyone on the path could have read the password and the file, which is why SFTP or FTPS is used today.":
    "명령은 제어 연결로, 파일은 자기 데이터 연결로 오갔고, 그 연결이 닫히면서 파일의 끝을 알렸습니다. 경로에 있는 누구나 비밀번호와 파일을 읽을 수 있었을 것입니다. 오늘날 SFTP나 FTPS를 쓰는 이유가 이것입니다.",
  "2 (control + data)": "2(제어 + 데이터)",
  Password: "비밀번호",
  "Sent in plain text": "평문으로 전송",
  "Use instead": "대신 쓸 것",
  "Control Connection": "제어 연결",
  "Port 21, plain text": "포트 21, 평문",
  "The FTP app opens a TCP connection to ftp.example.com on port 21. This control connection carries commands and replies for the whole session. The server greets with 220. Like SMTP, every reply starts with a three-digit code.":
    "FTP 앱은 ftp.example.com의 21번 포트로 TCP 연결을 엽니다. 이 제어 연결이 세션 전체의 명령과 응답을 나릅니다. 서버는 220으로 인사합니다. SMTP처럼 모든 응답은 세 자리 코드로 시작합니다.",
  "USER and PASS, readable by anyone": "USER와 PASS, 누구나 읽을 수 있음",
  "The app sends USER, the server asks for the password with 331, and PASS sends it. Nothing is encrypted, so the user name and password cross every network on the way as readable text.":
    "앱이 USER를 보내면 서버는 331로 비밀번호를 요청하고, PASS가 이를 보냅니다. 아무것도 암호화되지 않으므로 사용자 이름과 비밀번호가 읽을 수 있는 텍스트 그대로 경로의 모든 네트워크를 지나갑니다.",
  "Visible to": "볼 수 있는 사람",
  "Anyone on the path": "경로에 있는 누구나",
  "Passive Mode": "패시브 모드",
  "The server names a data port": "서버가 데이터 포트를 알려 줌",
  "TYPE I asks for a byte-for-byte binary copy. PASV asks the server to open a port for the data connection. The reply encodes the address and port as six numbers: 195 × 256 + 149 = port 50069. The laptop connects out, which works through NAT.":
    "TYPE I는 바이트 그대로의 바이너리 사본을 요청합니다. PASV는 데이터 연결용 포트를 열어 달라고 서버에 요청합니다. 응답은 주소와 포트를 숫자 여섯 개로 나타냅니다. 195 × 256 + 149 = 포트 50069. 노트북 쪽에서 바깥으로 연결하므로 NAT를 거쳐도 동작합니다. 액티브 모드에서는 클라이언트가 PORT 명령으로 자기 주소와 포트를 알려 주고 서버가 20번 포트에서 클라이언트로 거꾸로 연결하므로, NAT나 방화벽에 막히기 쉽습니다.",
  "Data port": "데이터 포트",
  "Active mode": "액티브 모드",
  "Server dials in: NAT blocks": "서버가 안으로 연결: NAT가 차단",
  "Data Connection": "데이터 연결",
  "A second TCP connection": "두 번째 TCP 연결",
  "The app opens a second TCP connection, to port 50069, and asks for the file on the control connection with RETR. The server answers 150 there and starts sending the file over the new connection.":
    "앱은 50069번 포트로 두 번째 TCP 연결을 열고, 제어 연결에서 RETR로 파일을 요청합니다. 서버는 제어 연결로 150을 답하고 새 연결로 파일을 보내기 시작합니다.",
  "Data to": "데이터 목적지",
  "The File Arrives": "파일 도착",
  "Closing the connection ends it": "연결을 닫아 끝을 알림",
  "End of file": "파일의 끝",
  "Data connection closed": "데이터 연결 닫힘",
  "end of file:": "파일의 끝:",
  "data connection closed": "데이터 연결 닫힘",
  "Close the control connection": "제어 연결 닫기",
  "QUIT ends the session and the server says goodbye with 221. For anything sensitive, SFTP (a different protocol, run over SSH) or FTPS (FTP inside TLS) gives the same job encryption.":
    "QUIT으로 세션이 끝나고 서버는 221로 작별 인사를 합니다. 민감한 것이라면 SFTP(SSH 위에서 동작하는 다른 프로토콜)나 FTPS(TLS 안의 FTP)가 같은 일을 암호화해서 해 줍니다.",
  "Encrypted cousins": "암호화된 친척들",
  "FTP data": "FTP 데이터",
  "The file itself, unencrypted: anyone on the path could read it.":
    "파일 자체, 암호화되지 않음: 경로에 있는 누구나 읽을 수 있습니다.",
};
export default strings;
