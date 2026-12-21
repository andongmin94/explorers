// Korean for strings only the ip lesson uses (see locales/ko.ts).
const strings: Record<string, string> = {
  "Addressing & Routing": "주소 지정과 라우팅",
  "Outgoing packet": "나가는 패킷",
  "IP gives every device an address and moves packets from network to network. Each router looks only at the destination address to choose the next hop. IP is best effort: it doesn’t promise delivery or order. TCP adds those on top.":
    "IP는 모든 장치에 주소를 주고 패킷을 네트워크에서 네트워크로 옮깁니다. 각 라우터는 목적지 주소만 보고 다음 홉을 고릅니다. IP는 최선형(best effort)이라 전달도 순서도 약속하지 않습니다. 그것은 위에서 TCP가 더해 줍니다.",
  "Lowered by 1 at each router": "라우터마다 1씩 줄어듦",
  "Best effort": "최선형(best effort)",
  "There and back": "갔다가 돌아옴",
  "Twelve routers each way": "한 방향에 라우터 열두 개",
  "The laptop sent the packet to its router, which swapped in its public address. Twelve routers in all passed it along by destination address alone, and the reply found its way back the same way. Press REPLAY to watch it again.":
    "노트북이 패킷을 라우터로 보내자 라우터는 자신의 공인 주소로 바꿔 넣었습니다. 모두 열두 개의 라우터가 오직 목적지 주소만 보고 이를 넘겼고, 응답도 같은 방식으로 돌아왔습니다. 다시 보려면 ‘다시 보기’를 누르세요.",
  "12 each way (1 home + 11)": "한 방향에 12개(집 1개 + 11개)",
  "TTL at server": "서버에서의 TTL",
  "116 (sent with 128)": "116(128로 보냄)",
  "Rewritten by NAT": "NAT가 다시 씀",
  "Source out, destination back": "갈 때는 출발지, 올 때는 목적지",
  "IPv4 (IPv6 works alike)": "IPv4(IPv6도 같은 방식)",
  "Local or Not?": "로컬인가, 아닌가?",
  "Compare the address with the subnet": "주소를 서브넷과 비교",
  "The laptop is 192.168.1.10 with a /24 mask, so its own network is 192.168.1.0 to 192.168.1.255. The server, 203.0.113.10, is outside that range, so the packet has to go to the default gateway: the home router.":
    "노트북은 /24 마스크의 192.168.1.10이므로 자기 네트워크는 192.168.1.0부터 192.168.1.255까지입니다. 서버 203.0.113.10은 그 범위 밖이므로 패킷은 기본 게이트웨이, 즉 집의 라우터로 가야 합니다.",
  "Local range": "로컬 범위",
  "Find the Router": "라우터 찾기",
  "ARP turns an IP into a MAC": "ARP가 IP를 MAC으로 바꿈",
  "On the local network, frames are delivered by MAC address. If the router’s MAC isn’t in the laptop’s ARP cache, it broadcasts “who has 192.168.1.1?” and the router answers with its MAC address.":
    "로컬 네트워크에서는 프레임이 MAC 주소로 전달됩니다. 라우터의 MAC이 노트북의 ARP 캐시에 없으면, 노트북은 “192.168.1.1을 가진 장치는?” 하고 브로드캐스트하고, 라우터가 자신의 MAC 주소로 답합니다.",
  Asks: "묻는 것",
  "Who has 192.168.1.1?": "192.168.1.1을 가진 장치는?",
  "Everyone (broadcast)": "모두(브로드캐스트)",
  Learns: "알게 되는 것",
  "Router’s MAC address": "라우터의 MAC 주소",
  "who has 192.168.1.1?": "192.168.1.1을 가진 장치는?",
  "tell 192.168.1.10": "192.168.1.10에 알려 주세요",
  "Send the Packet": "패킷 보내기",
  "Addresses, TTL and protocol": "주소, TTL, 프로토콜",
  "The IP header carries the source and destination addresses, a TTL and the protocol inside. Here it holds a TCP SYN to port 443. Windows starts the TTL at 128 (Linux and macOS use 64).":
    "IP 헤더에는 출발지와 목적지 주소, TTL, 안에 든 프로토콜이 들어 있습니다. 여기서는 443번 포트로 가는 TCP SYN이 들어 있습니다. Windows는 TTL을 128에서 시작합니다(Linux와 macOS는 64).",
  "From → to": "출발 → 도착",
  "TTL 128 · protocol TCP": "TTL 128 · 프로토콜 TCP",
  "NAT, Then Hop by Hop": "NAT, 그다음 홉마다",
  "The router rewrites and forwards": "라우터가 다시 써서 전달",
  "The router swaps the private source for its public address 198.51.100.7 (and here port 52344 for 40112), notes the mapping, and lowers the TTL to 127. Then 11 routers on the internet each choose the next hop by destination and lower the TTL again.":
    "라우터는 사설 출발지를 자신의 공인 주소 198.51.100.7로(여기서는 포트 52344도 40112로) 바꾸고, 그 대응 관계를 기록한 뒤 TTL을 127로 줄입니다. 그다음 인터넷의 라우터 11개가 각각 목적지를 보고 다음 홉을 고르며 TTL을 다시 줄입니다.",
  "New source": "새 출발지",
  "Leaves home": "집을 나섬",
  "At the server": "서버에서",
  "TTL 116 (11 more hops)": "TTL 116(11홉 더)",
  "TTL 127 · after NAT": "TTL 127 · NAT 후",
  "The Reply Comes Back": "응답이 돌아옴",
  "NAT translates it for the laptop": "NAT가 노트북을 위해 변환",
  "The server answers the address it saw, 198.51.100.7:40112. The router looks that up in its NAT table, rewrites the destination back to 192.168.1.10:52344 and passes it on. The reply started at TTL 64 and arrives with 52.":
    "서버는 자신이 본 주소 198.51.100.7:40112로 응답합니다. 라우터는 이를 NAT 테이블에서 찾아 목적지를 192.168.1.10:52344로 되돌려 쓰고 전달합니다. 응답은 TTL 64로 출발해 52로 도착합니다.",
  "Delivered to": "전달 대상",
  "TTL 52 · after NAT": "TTL 52 · NAT 후",
  "TTL 127 · 40112 → 443 [SYN] (after NAT)": "TTL 127 · 40112 → 443 [SYN](NAT 후)",
  "TTL 52 · 443 → 52344 [SYN, ACK] (after NAT)": "TTL 52 · 443 → 52344 [SYN, ACK](NAT 후)",
  "The laptop sent this packet with TTL 128. Forwarding through the home router reduced it to 127.":
    "노트북이 TTL 128로 보낸 패킷입니다. 집 라우터가 다음 홉으로 전달하면서 127로 줄였습니다.",
};
export default strings;
