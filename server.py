from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse, quote
from urllib.request import Request, urlopen
import os
import re


class StockLineHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        if not self.path.startswith("/api/yahoo"):
            self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path != "/api/yahoo":
            return super().do_GET()

        symbol = parse_qs(parsed.query).get("symbol", [""])[0].upper().strip()
        if not re.fullmatch(r"[A-Z0-9.\-]{1,16}", symbol):
            self.send_error(400, "invalid symbol")
            return None

        yahoo_url = (
            "https://query1.finance.yahoo.com/v8/finance/chart/"
            + quote(symbol)
            + "?range=max&interval=1mo&events=history&includeAdjustedClose=true"
        )
        request = Request(yahoo_url, headers={"User-Agent": "Mozilla/5.0"})
        try:
            with urlopen(request, timeout=20) as response:
                payload = response.read()
        except Exception as exc:
            self.send_error(502, f"Yahoo request failed: {exc}")
            return None

        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "public, max-age=3600")
        self.end_headers()
        self.wfile.write(payload)
        return None


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer(("0.0.0.0", port), StockLineHandler)
    print(f"Serving Stock Line at http://localhost:{port}")
    server.serve_forever()
