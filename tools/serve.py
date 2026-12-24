# 开发用的本地服务器：不让浏览器缓存，改完代码刷新就是新的。
# 用法：python3 tools/serve.py [目录] [端口]，默认当前目录、8791。然后打开 http://localhost:8791/
# 另外接收 POST /bake?book=…&theme=…：把浏览器里画好的贴图存到 build/baked-<book>[-<theme>].json，给打包用。
import http.server, functools, sys, os, re
from urllib.parse import urlparse, parse_qs
D = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
    def do_POST(self):
        u = urlparse(self.path)
        if u.path != '/bake': self.send_error(404); return
        q = parse_qs(u.query); safe = lambda v: re.sub(r'[^a-z0-9_-]', '', (v or [''])[0].lower())
        name = 'baked-' + (safe(q.get('book')) or 'default') + ('-' + safe(q.get('theme')) if safe(q.get('theme')) else '') + '.json'
        n = int(self.headers.get('Content-Length', 0)); body = self.rfile.read(n)
        os.makedirs(os.path.join(D, 'build'), exist_ok=True)
        with open(os.path.join(D, 'build', name), 'wb') as f: f.write(body)
        self.send_response(200); self.end_headers(); self.wfile.write(name.encode())
http.server.ThreadingHTTPServer.request_queue_size = 256  # the default of 5 drops connections on a busy machine
http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[2]) if len(sys.argv) > 2 else 8791), functools.partial(H, directory=D)).serve_forever()
