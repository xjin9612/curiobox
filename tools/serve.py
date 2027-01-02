"""本機預覽：python3 tools/serve.py [埠號]。每次都確認檔案有沒有更新，改完重新整理就看得到"""

import functools
import http.server
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000


class Fresh(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


print(f"http://localhost:{PORT}/")
http.server.ThreadingHTTPServer(
    ("127.0.0.1", PORT), functools.partial(Fresh, directory=str(ROOT))
).serve_forever()
