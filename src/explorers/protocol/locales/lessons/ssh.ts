// Korean for strings only the ssh lesson uses (see locales/ko.ts).
const strings: Record<string, string> = {
  "Secure Remote Login": "안전한 원격 로그인",
  "Plain setup": "평문 준비 단계",
  "From laptop": "노트북에서",
  "Some packets not shown": "일부 패킷은 표시하지 않음",
  "SSH gives you an encrypted, authenticated connection to another computer, to run commands on it, copy files (SFTP, scp) or carry other connections. The server proves who it is with a host key; you prove who you are with a key pair or a password.":
    "SSH는 다른 컴퓨터로 가는 암호화되고 인증된 연결을 제공합니다. 그 컴퓨터에서 명령을 실행하고, 파일을 복사하고(SFTP, scp), 다른 연결을 실어 나를 수 있습니다. 서버는 호스트 키로 자신이 누구인지 증명하고, 나는 키 쌍이나 비밀번호로 내가 누구인지 증명합니다.",
  "Server proves": "서버가 증명하는 것",
  "Host key (known_hosts)": "호스트 키(known_hosts)",
  "You prove": "내가 증명하는 것",
  "Key pair or password": "키 쌍 또는 비밀번호",
  "Logged in securely": "안전하게 로그인됨",
  "Encrypted from the key exchange on": "키 교환 이후 모두 암호화",
  "The two sides agreed on algorithms, built shared keys with a post-quantum hybrid exchange, and the server proved its identity with its host key. Alice proved hers by signing with a private key that never left the laptop, then typed a command, one packet per key.":
    "양쪽은 알고리즘을 합의하고, 포스트 양자 하이브리드 교환으로 공유 키를 만들었으며, 서버는 호스트 키로 신원을 증명했습니다. Alice는 기기 밖으로 나간 적 없는 개인 키로 서명해 자신의 신원을 증명했고, 그다음 키마다 패킷 하나씩 명령을 입력했습니다.",
  "Ed25519 key, no password": "Ed25519 키, 비밀번호 없음",
  "Say Hello": "인사하기",
  "Versions, in plain text": "버전을 평문으로",
  "Alice runs “ssh alice@server.example.com”. After the TCP handshake on port 22, each side sends one line of plain text naming the SSH protocol version (2.0) and its software. Everything else in SSH is binary.":
    "Alice는 “ssh alice@server.example.com”을 실행합니다. 22번 포트에서 TCP 핸드셰이크를 마친 뒤, 양쪽은 SSH 프로토콜 버전(2.0)과 자기 소프트웨어를 적은 평문 한 줄씩을 보냅니다. SSH의 나머지는 모두 바이너리입니다.",
  "Agree on Algorithms": "알고리즘 합의",
  "KEXINIT lists, first match wins": "KEXINIT 목록, 첫 번째 일치가 채택됨",
  "Each side sends a KEXINIT listing every algorithm it supports, in order of preference, for key exchange, host keys, encryption, integrity and compression. In each category the first algorithm on the laptop’s list that the server also supports is chosen.":
    "양쪽은 각각 KEXINIT를 보내 키 교환, 호스트 키, 암호화, 무결성, 압축에 대해 지원하는 모든 알고리즘을 선호 순서대로 나열합니다. 각 분류에서 노트북 목록 가운데 서버도 지원하는 첫 번째 알고리즘이 선택됩니다.",
  "server’s algorithm lists": "서버의 알고리즘 목록",
  "in order of preference": "선호 순서대로",
  "laptop’s algorithm lists": "노트북의 알고리즘 목록",
  "Key Exchange": "키 교환",
  "Shared keys, and a host key check": "공유 키, 그리고 호스트 키 확인",
  "The laptop sends its half of a hybrid exchange: a Streamlined NTRU Prime key, chosen to resist future quantum computers, plus an X25519 key. The server answers with its half, its host key and a signature over the exchange. NEWKEYS switches encryption on.":
    "노트북은 하이브리드 교환에서 자기 몫의 절반을 보냅니다. 미래의 양자 컴퓨터에 견디도록 고른 Streamlined NTRU Prime 키와 X25519 키입니다. 서버는 자기 몫의 절반, 호스트 키, 그리고 교환 전체에 대한 서명으로 답합니다. NEWKEYS가 암호화를 켭니다.",
  Hybrid: "하이브리드",
  "Matches known_hosts": "known_hosts와 일치",
  "First visit": "첫 방문",
  "ssh asks you to confirm": "ssh가 확인을 요청",
  "public keys": "공개 키",
  "its half, its host key": "자기 몫의 절반, 호스트 키",
  "and a signature": "그리고 서명",
  "Log In with a Key": "키로 로그인",
  "Sign, don’t send a secret": "비밀을 보내지 않고 서명",
  "The server lists the login methods it accepts. The laptop offers Alice’s public key, and the server says it would accept it. The laptop then signs this session with the private key, which never leaves the laptop. The server checks the signature against authorized_keys.":
    "노트북이 먼저 ‘none’ 방식(인증 없이)으로 로그인을 시도하면, 서버는 실패와 함께 받아들이는 로그인 방식(publickey, password)을 나열합니다. 노트북이 Alice의 공개 키를 제시하면 서버는 받아들이겠다고(PK_OK) 답합니다. 그러면 노트북은 기기 밖으로 나가지 않는 개인 키로 이 세션에 서명합니다. 서버는 authorized_keys와 대조해 서명을 확인합니다.",
  "Ed25519, private stays here": "Ed25519, 개인 키는 여기 남음",
  "Checked with": "확인 기준",
  "alice’s public key": "alice의 공개 키",
  "would you accept it?": "이 키를 받아들이나요?",
  "yes, that key": "네, 그 키입니다",
  "is in authorized_keys": "authorized_keys에 있음",
  "same key, plus a signature": "같은 키에 서명을 더해",
  "made with the private key": "개인 키로 만듦",
  "Open a Session": "세션 열기",
  "Channels inside one connection": "연결 하나 안의 채널들",
  "One SSH connection can carry many channels: a shell, file transfers, forwarded ports. The laptop opens a session channel, then asks for a terminal and a shell (not shown), and the server sends its welcome text and a prompt.":
    "SSH 연결 하나는 셸, 파일 전송, 전달된 포트 등 여러 채널을 실어 나를 수 있습니다. 노트북은 세션 채널을 열고 이어서 터미널과 셸을 요청하며(표시하지 않음), 서버는 환영 문구와 프롬프트를 보냅니다.",
  Channel: "채널",
  "Then asks for": "그다음 요청",
  "A terminal and a shell": "터미널과 셸",
  "Also possible": "이것도 가능",
  "SFTP, port forwarding": "SFTP, 포트 포워딩",
  "open a channel:": "채널 열기:",
  "channel open": "채널 열림",
  "Type a Command": "명령 입력",
  "Every key is a packet": "키 하나가 패킷 하나",
  "Alice types pwd. Each key goes out at once in its own encrypted packet, and the server sends the character back to be shown (the echo). Since 9.5, OpenSSH sends keys on a 20 ms beat and adds decoy packets, so typing rhythm is harder to read from the timing.":
    "Alice가 pwd를 입력합니다. 키는 누를 때마다 자기만의 암호화된 패킷으로 곧바로 나가고, 서버는 화면에 표시하도록 그 문자를 돌려보냅니다(에코). OpenSSH는 9.5부터 키를 20 ms 박자에 맞춰 보내고 미끼 패킷을 섞어, 타이밍에서 타자 리듬을 읽어 내기 어렵게 합니다.",
  "Per key": "키마다",
  "Sent back by the server": "서버가 돌려보냄",
  "20 ms beat plus decoys": "20 ms 박자와 미끼 패킷",
  "Enter key": "Enter 키",
  "Client: KEX_ECDH_INIT (sntrup761x25519 public keys)":
    "Client: KEX_ECDH_INIT(sntrup761x25519 공개 키)",
  "Server: KEX_ECDH_REPLY (host key, its half, signature)":
    "Server: KEX_ECDH_REPLY(호스트 키, 자기 몫의 절반, 서명)",
  "SSH_MSG_USERAUTH_REQUEST (50): user “alice”, service “ssh-connection”, method “none”":
    "SSH_MSG_USERAUTH_REQUEST (50): 사용자 “alice”, 서비스 “ssh-connection”, 방식 “none”",
  "SSH_MSG_USERAUTH_FAILURE (51): methods that can continue: “publickey,password”":
    "SSH_MSG_USERAUTH_FAILURE (51): 계속할 수 있는 방식: “publickey,password”",
  "SSH_MSG_USERAUTH_REQUEST (50): method “publickey”, no signature, the ssh-ed25519 public key":
    "SSH_MSG_USERAUTH_REQUEST (50): 방식 “publickey”, 서명 없음, ssh-ed25519 공개 키",
  "SSH_MSG_USERAUTH_PK_OK (60): the same ssh-ed25519 key":
    "SSH_MSG_USERAUTH_PK_OK (60): 같은 ssh-ed25519 키",
  "SSH_MSG_USERAUTH_REQUEST (50): method “publickey-hostbound-v00@openssh.com”, the key, the server’s host key and a signature":
    "SSH_MSG_USERAUTH_REQUEST (50): 방식 “publickey-hostbound-v00@openssh.com”, 키, 서버의 호스트 키, 서명",
  "SSH_MSG_CHANNEL_OPEN (90): “session”, channel 0, window 2 MB, packets up to 32 KB":
    "SSH_MSG_CHANNEL_OPEN (90): “session”, 채널 0, 윈도 2 MB, 패킷 최대 32 KB",
  "SSH_MSG_CHANNEL_OPEN_CONFIRMATION (91): channel 0 is open":
    "SSH_MSG_CHANNEL_OPEN_CONFIRMATION (91): 채널 0 열림",
};
export default strings;
