"""Time a Transmute PNG to WebP round trip. Python 3.10+, standard library only."""
import csv
import getpass
import json
import statistics
import sys
import time
import uuid
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener


class NoRedirects(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def main():
    if len(sys.argv) != 3:
        sys.exit("Usage: python3 benchmark-webp.py http://localhost:3313 sample.png")
    base = sys.argv[1].rstrip("/")
    url = urlsplit(base)
    if url.scheme != "https" and not (url.scheme == "http" and url.hostname in ("localhost", "127.0.0.1", "::1")):
        sys.exit("Use HTTPS or a local loopback address.")
    png = Path(sys.argv[2]).read_bytes()
    if not png.startswith(b"\x89PNG\r\n\x1a\n"):
        sys.exit("Provide a PNG file.")
    key = getpass.getpass("Transmute API key: ")
    client = build_opener(NoRedirects())

    def request(path, data=None, content_type="application/json"):
        headers = {"Authorization": "Bearer " + key}
        if data is not None:
            headers["Content-Type"] = content_type
        req = Request(base + "/api/" + path, data=data, headers=headers)
        with client.open(req, timeout=120) as response:
            return response.read()

    writer = csv.writer(sys.stdout)
    writer.writerow(["run", "input_bytes", "output_bytes", "upload_ms", "convert_ms", "download_ms", "total_ms"])
    times = []
    for run in range(6):
        boundary = uuid.uuid4().hex
        body = (
            f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="sample.png"\r\n'
            'Content-Type: image/png\r\n\r\n'
        ).encode() + png + f"\r\n--{boundary}--\r\n".encode()
        start = time.perf_counter()
        upload = json.loads(request("files", body, "multipart/form-data; boundary=" + boundary))
        uploaded = time.perf_counter()
        payload = {"id": upload["metadata"]["id"], "output_format": "webp", "quality": "medium"}
        result = json.loads(request("conversions", json.dumps(payload).encode()))
        converted = time.perf_counter()
        webp = request("files/" + result["id"])
        end = time.perf_counter()
        if webp[:4] != b"RIFF" or webp[8:12] != b"WEBP":
            sys.exit("Expected WebP output.")
        if run:
            ms = [1000 * delta for delta in (uploaded-start, converted-uploaded, end-converted, end-start)]
            writer.writerow([run, len(png), len(webp), *(round(n, 2) for n in ms)])
            times.append(ms[-1])
    print(f"Median round trip: {statistics.median(times):.2f} ms", file=sys.stderr)


if __name__ == "__main__":
    main()
