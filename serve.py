"""Serve only the published pages under their production path."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
from functools import partial

from project import SITE, PREFIX
from urllib.parse import urlsplit

class Preview(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.bib':'application/x-bibtex', '.js':'text/javascript'}
    def send_head(self):
        route = urlsplit(self.path)
        if route.path in ('/', PREFIX.rstrip('/')):
            self.send_response(301)
            self.send_header('Location', PREFIX + ('?' + route.query if route.query else ''))
            self.end_headers()
            return None
        if not route.path.startswith(PREFIX):
            self.send_error(404)
            return None
        return super().send_head()
    def translate_path(self, path):
        return super().translate_path('/' + path.removeprefix(PREFIX))
    def end_headers(self):
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('X-Robots-Tag', 'noindex, nofollow')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()
    def list_directory(self, path):
        self.send_error(404)
    def send_error(self, code, message=None, explain=None):
        if code != 404:
            return super().send_error(code, message, explain)
        data = (SITE/'404.html').read_bytes()
        self.send_response(404)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(data)

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--host', default='127.0.0.1')
    parser.add_argument('--port', type=int, default=3000)
    opts = parser.parse_args()
    if not (SITE/'index.html').is_file():
        parser.error('Build the site first with python3 build.py')
    with ThreadingHTTPServer((opts.host, opts.port), partial(Preview, directory=str(SITE))) as server:
        server.serve_forever()
