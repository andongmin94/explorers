// Korean for strings only the http lesson uses (see locales/ko.ts).
const strings: Record<string, string> = {
  "Web Communication": "웹 통신",
  "HTTP is the protocol of the web: a client asks for a resource, such as an HTML page, and the server answers with a status code, headers and usually a body. Every exchange is one request and one response, written as readable text in HTTP/1.1.":
    "HTTP는 웹의 프로토콜입니다. 클라이언트가 HTML 페이지 같은 리소스를 요청하면, 서버는 상태 코드와 헤더, 그리고 대개 본문으로 응답합니다. 모든 교환은 요청 하나와 응답 하나로 이루어지며, HTTP/1.1에서는 읽을 수 있는 텍스트로 쓰입니다.",
  "Data Format": "데이터 형식",
  "Text (headers + optional body)": "텍스트(헤더 + 선택적 본문)",
  "Common Methods": "주요 메서드",
  "Page delivered": "페이지 전달 완료",
  "One request, one response": "요청 하나, 응답 하나",
  "In under a tenth of a second the laptop looked up an address, opened a TCP connection and exchanged one HTTP request and response, all of it readable by anyone on the path. Press REPLAY to watch it again.":
    "노트북은 0.1초도 안 되어 주소를 찾고, TCP 연결을 열고, HTTP 요청과 응답을 한 번씩 주고받았습니다. 이 모든 내용은 경로에 있는 누구나 읽을 수 있었습니다. 다시 보려면 ‘다시 보기’를 누르세요.",
  "Page size": "페이지 크기",
  "Client Request": "클라이언트 요청",
  "Browser prepares the request": "브라우저가 요청을 준비",
  "You open http://www.example.com. The browser will send a GET request, but packets travel to IP addresses, not names, so first it needs the server’s address. (Browsers now try https:// first; this is the plain version.)":
    "http://www.example.com을 엽니다. 브라우저는 GET 요청을 보내려 하지만, 패킷은 이름이 아니라 IP 주소로 전달되므로 먼저 서버의 주소가 필요합니다. (요즘 브라우저는 https://를 먼저 시도합니다. 여기서는 암호화하지 않은 방식을 보여 줍니다.)",
  "DNS Resolution": "DNS 조회",
  "Finds the server’s IP address": "서버의 IP 주소를 찾음",
  "The laptop asks the DNS server it was given by DHCP, 8.8.8.8, for the address of www.example.com. The query goes over UDP port 53 and the answer is an A record with the IPv4 address. (On a network with IPv6 it would also ask for an AAAA record.)":
    "노트북은 DHCP로 받은 DNS 서버 8.8.8.8에 www.example.com의 주소를 묻습니다. 쿼리는 UDP 53번 포트로 가고, 답은 IPv4 주소가 담긴 A 레코드입니다. (IPv6를 쓰는 네트워크라면 AAAA 레코드도 요청합니다.)",
  "TCP Connection": "TCP 연결",
  "Establishes a reliable link": "신뢰할 수 있는 연결을 맺음",
  "HTTP runs on top of TCP. Before any page data moves, the laptop and the server open a connection to port 80 with a three-way handshake: SYN, SYN-ACK, ACK.":
    "HTTP는 TCP 위에서 동작합니다. 페이지 데이터가 오가기 전에 노트북과 서버는 3방향 핸드셰이크(SYN, SYN-ACK, ACK)로 80번 포트에 연결을 엽니다.",
  "HTTP Exchange": "HTTP 교환",
  "Request and response messages": "요청 및 응답 메시지",
  "Browser displays the content": "브라우저가 내용을 표시",
  "The browser parses the HTML and paints the page. Linked CSS, images and scripts would each start more requests just like this one, reusing the open connection where they can.":
    "브라우저는 HTML을 해석해 페이지를 그립니다. 연결된 CSS, 이미지, 스크립트도 각각 이와 같은 요청을 시작하며, 가능하면 열려 있는 연결을 재사용합니다.",
  "Kept open for reuse": "재사용을 위해 열어 둠",
};
export default strings;
