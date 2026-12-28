"""The media log, covers, dates and text wrapping for design.py."""
import hashlib, io, json, pathlib, re, subprocess, sys, unicodedata, urllib.request
from datetime import date, datetime

from fontTools.ttLib import TTFont
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent
REPO = ROOT.parents[1]
DB = REPO / "lib" / "media_database.json"
FONTS = ROOT / "fonts"
CACHE = pathlib.Path.home() / ".cache" / "story-card"        # covers, frames, the built film

VERB = {"movie": "Watched", "anime": "Watched", "game": "Played", "manga": "Read", "light novel": "Read", "book": "Read"}

def clean(s):
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", str(s or "")).replace("\xad", "")).strip()

class Metrics:
    def __init__(self, name):
        f = TTFont(FONTS / name)
        self.cmap, self.hmtx, self.upm = f.getBestCmap(), f["hmtx"], f["head"].unitsPerEm

    def width(self, s, size):
        total = 0
        for ch in s:
            g = self.cmap.get(ord(ch))
            total += self.hmtx[g][0] if g else self.upm      # fallback glyphs are wide
        return total * size / self.upm

def wrap(text, m, size, width, max_lines):
    words, lines, cur = text.split(" "), [], ""
    for w in words:
        trial = f"{cur} {w}".strip()
        if m.width(trial, size) <= width:
            cur = trial
            continue
        if cur:
            lines.append(cur)
        cur = w
        while m.width(cur, size) > width:                     # one unbroken word
            cut = len(cur)
            while m.width(cur[:cut], size) > width:
                cut -= 1
            lines.append(cur[:cut])
            cur = cur[cut:]
    if cur:
        lines.append(cur)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        last = lines[-1]
        while m.width(last + "…", size) > width:
            last = last[:-1]
        lines[-1] = last.rstrip(" ,.;:") + "…"
    return lines

def parse_date(s):
    s = str(s or "").strip().replace(" ", "0")
    for pat, order in ((r"(\d{2})-(\d{2})-(\d{4})", (2, 1, 0)), (r"(\d{4})-(\d{1,2})-(\d{1,2})", (0, 1, 2))):
        g = re.fullmatch(pat, s)
        if g:
            p = g.groups()
            try:
                d = date(int(p[order[0]]), int(p[order[1]]), int(p[order[2]]))
            except ValueError:
                return None
            return f"{d.day} {d:%b %Y}"
    return None

def candidates(url):
    """Larger rendition first, the logged URL as the fallback."""
    big = url
    if "ltrbxd.com" in url:
        big = url.replace("-0-230-0-345-crop", "-0-1000-0-1500-crop")
    elif "images.igdb.com" in url:
        big = re.sub(r"/t_[a-z0-9_]+/", "/t_1080p/", url)
    elif "anilist.co" in url:
        big = url.replace("/cover/medium/", "/cover/large/")
    elif "upload.wikimedia.org" in url and "/thumb/" in url:
        big = url.replace("/thumb/", "/").rsplit("/", 1)[0]
    elif "media-amazon.com" in url:
        big = re.sub(r"\._V1_.*(\.\w+)$", r"._V1_\1", url)
    return [big, url] if big != url else [url]

def fetch(url):
    """Returns (path, note). Cached by URL hash."""
    if not url.startswith("http"):
        return None, "no cover in log"
    path = CACHE / (hashlib.sha1(url.encode()).hexdigest()[:16] + ".img")
    if path.exists():
        return path, ""
    err = ""
    for u in candidates(url):
        try:
            req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (media-card renderer)"})
            data = urllib.request.urlopen(req, timeout=30).read()
            Image.open(io.BytesIO(data)).verify()
            path.write_bytes(data)
            return path, ""
        except Exception as e:
            err = f"{type(e).__name__}: {e}"
    return None, err

def slugify(title):
    s = unicodedata.normalize("NFKD", title).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:60] or "entry-" + hashlib.sha1(title.encode()).hexdigest()[:8]

def when(e):
    for key in ("completed", "started"):
        shown = parse_date(e.get(key))
        if shown:
            return datetime.strptime(shown, "%d %b %Y")
    return datetime.min

def pick(db, query, kind):
    if kind:
        db = [e for e in db if str(e.get("type") or "").lower().strip() == kind.lower()]
        if not db:
            sys.exit(f"no entries of type {kind!r}")
    if not query:
        newest = max(when(e) for e in db)
        tied = [e for e in db if when(e) == newest]
        if len(tied) > 1:
            print(f"note: {len(tied)} entries share {newest:%d %b %Y}; using the first. Also: "
                  + ", ".join(f'"{e["title"]}"' for e in tied[1:8]))
        return tied[0]
    q = clean(query).casefold()
    exact = [e for e in db if clean(e.get("title")).casefold() == q]
    found = exact or [e for e in db if q in clean(e.get("title")).casefold()]
    if len(found) == 1:
        return found[0]
    if not found:
        sys.exit(f"no entry matches {query!r}")
    sys.exit("several entries match, add more of the title or --type:\n  "
             + "\n  ".join(f'{e["title"]}  ({e.get("type")})' for e in found[:20]))

def run(cmd, **kw):
    r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, encoding="utf-8", errors="replace", **kw)
    if r.returncode:
        sys.exit(f"{pathlib.Path(str(cmd[0])).name} failed:\n{(r.stdout + r.stderr)[-2000:]}")
