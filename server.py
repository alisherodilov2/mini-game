# Small local server for the game. Close the window or press Ctrl+C to stop.
import functools, http.server, os, webbrowser
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "game")

class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".json": "application/json"}
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()
    def log_message(self, *args):
        pass

for port in range(8080, 8100):
    try:
        server = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Handler, directory=root))
        break
    except OSError:
        continue
else:
    raise SystemExit("No free port between 8080 and 8099.")
url = f"http://localhost:{port}"
print("Lantern Wardens is running at", url, "- keep this window open while you play.", flush=True)
webbrowser.open(url)
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
