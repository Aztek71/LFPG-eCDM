import time, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
URL = "https://api.ivao.aero/v2/tracker/whazzup"
cache = [0, b""]
class H(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            if time.time() - cache[0] >= 15:
                cache[0] = time.time()
                req = urllib.request.Request(URL, headers={"User-Agent": "lfpg-ecdm"})
                cache[1] = urllib.request.urlopen(req, timeout=10).read()
            code = 200 if cache[1] else 502
        except Exception as e:
            print(e); cache[1] = b""; code = 502
        self.send_response(code)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(cache[1])
ThreadingHTTPServer(("127.0.0.1", 8777), H).serve_forever()
