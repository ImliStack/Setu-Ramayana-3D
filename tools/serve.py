# Static file server for local preview that forbids caching (so edited modules always reload).
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

class NoCache(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        super().end_headers()
    def log_message(self, *a): pass

port, root = int(sys.argv[1]), sys.argv[2]
ThreadingHTTPServer(('127.0.0.1', port), partial(NoCache, directory=root)).serve_forever()
