"""Just enough of Radarr's API for Vulgarr to sync one movie."""

import json
from http.server import BaseHTTPRequestHandler, HTTPServer

API_KEY = "test-key"
MOVIE = {
    "id": 1,
    "title": "Sample",
    "year": 2020,
    "hasFile": True,
    "movieFile": {"path": "/mnt/volumes/Media/Sample (2020)/Sample.mkv"},
    "images": [],
    "tags": [],
}
ROUTES = {"/api/v3/movie": [MOVIE], "/api/v3/movie/1": MOVIE, "/api/v3/tag": []}


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        body = ROUTES.get(self.path)
        status = 401 if self.headers.get("X-Api-Key") != API_KEY else 200 if body is not None else 404
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())


HTTPServer(("0.0.0.0", 7878), Handler).serve_forever()
