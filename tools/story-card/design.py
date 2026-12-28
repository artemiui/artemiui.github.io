"""Story video for one media-log entry: white ground, black type, the blog's mascot as the character.

    python tools/story-card/design.py "attack of the clones" [--type movie] [--silent] [--out DIR]

Writes <slug>.mp4 (9.9 s, 1080x1920, 60 fps, keyboard thocks) and <slug>.png (the last frame) to
your Videos folder, never into the repo. See README.md for setup; run build.sh once first.

This file lays the card out and bakes the pictures; film/main.blood moves them.
"""
import argparse, json, math, os, pathlib, sys

sys.dont_write_bytecode = True
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import card  # noqa: E402  log, cover, date and wrapping logic

from PIL import Image, ImageDraw, ImageFont  # noqa: E402

CACHE = card.CACHE
OUT = pathlib.Path(os.environ.get("STORY_CARD_OUT") or pathlib.Path.home() / "Videos" / "media-cards")
FONTS = card.FONTS
CJK = FONTS / "MPLUS1p-Medium.ttf"
SHOT = pathlib.Path(os.environ.get("BLOODSHOT_DIR") or pathlib.Path.home() / "Documents/bloodshot-src/bloodshot") / "target"
FILM = CACHE / "card_mono.exe"
MASCOT = card.REPO / "public/videos/mascot.webp"
# Keyboard sounds are cut from a locally installed Mechvibes soundpack; they are not in the repo.
PACK = pathlib.Path(os.environ.get("THOCK_PACK")
                    or pathlib.Path.home() / "AppData/Local/Programs/MechvibesDX/soundpacks/keyboard/cherrymx-black-abs")
SFX = CACHE / "sfx"
KEYS = {"GENERIC_R0": "KeyA", "GENERIC_R1": "KeyS", "GENERIC_R2": "KeyD", "GENERIC_R3": "KeyJ",
        "GENERIC_R4": "KeyK", "SPACE": "Space", "ENTER": "Enter"}
MASCOT_FRAMES = 120                     # the site's whole loop, at its own 12 fps
ADDRESS = "artemiui.vercel.app/media"
DURATION_S = 9.9

MED = card.Metrics("Inter-Medium.ttf")
REG = card.Metrics("Inter-Regular.ttf")
SEMI = card.Metrics("Inter-SemiBold.ttf")
JP = card.Metrics(str(CJK))


def face_for(text, metric, slot):
    """(metrics, font slot): Inter, or the CJK face when Inter has no glyph."""
    if all(ord(c) in metric.cmap for c in text):
        return metric, slot
    return JP, 3


def mascot_frames():
    paths = []
    with Image.open(MASCOT) as im:
        for i in range(MASCOT_FRAMES):
            p = CACHE / f"mascot{i:02d}.png"
            paths.append(p)
            if not p.exists():
                im.seek(i)
                im.convert("RGBA").save(p)
    return paths


def bake_cover(path, title, w_pt, h_pt, radius_pt, out):
    """The cover at 2x its resting size with the card's corner radius baked in."""
    px = (round(w_pt * 2), round(h_pt * 2))
    if path:
        im = Image.open(path).convert("RGB")
        ratio = px[0] / px[1]
        if im.width / im.height > ratio:
            w = round(im.height * ratio)
            im = im.crop(((im.width - w) // 2, 0, (im.width - w) // 2 + w, im.height))
        else:
            h = round(im.width / ratio)
            im = im.crop((0, (im.height - h) // 2, im.width, (im.height - h) // 2 + h))
        im = im.resize(px, Image.LANCZOS).convert("RGBA")
    else:
        im = Image.new("RGBA", px, (10, 10, 10, 255))       # no cover: the title stands in for it
        m, _ = face_for(title, SEMI, 2)
        file = CJK if m is JP else FONTS / "Inter-SemiBold.ttf"
        font, lines = ImageFont.truetype(str(file), 52), card.wrap(title, m, 26.0, w_pt - 40, 5)
        draw = ImageDraw.Draw(im)
        for i, line in enumerate(lines):
            draw.text((px[0] / 2, px[1] / 2 + (i - (len(lines) - 1) / 2) * 68), line, font=font,
                      fill=(255, 255, 255, 255), anchor="mm")
    s = 4
    mask = Image.new("L", (px[0] * s, px[1] * s), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, px[0] * s - 1, px[1] * s - 1), radius_pt * 2 * s, fill=255)
    edge = Image.new("RGBA", mask.size, (0, 0, 0, 0))            # a hairline, so a white cover still has a shape
    ImageDraw.Draw(edge).rounded_rectangle((0, 0, mask.width - 1, mask.height - 1), radius_pt * 2 * s,
                                           outline=(10, 10, 10, 30), width=2 * s)
    im.alpha_composite(edge.resize(px, Image.LANCZOS))
    im.putalpha(mask.resize(px, Image.LANCZOS))
    im.save(out)


def bake_art(f, slug):
    """The flat shapes the film scales: square, disc, note bubble, stars."""
    art = {name: CACHE / f"{name}.png" for name in ("black", "disc", "star_full", "star_half", "star_empty")}
    art["bubble"] = CACHE / f"{slug}-bubble.png"
    ink, faint = (10, 10, 10, 255), (222, 222, 226, 255)
    Image.new("RGBA", (16, 16), ink).save(art["black"])
    disc = Image.new("RGBA", (1024, 1024), (10, 10, 10, 0))
    ImageDraw.Draw(disc).ellipse((0, 0, 1023, 1023), fill=ink)
    disc.resize((256, 256), Image.LANCZOS).save(art["disc"])
    points = [(512 + r * math.cos(math.radians(36 * i - 90)), 512 + r * math.sin(math.radians(36 * i - 90)))
              for i, r in ((i, 500 if i % 2 == 0 else 240) for i in range(10))]
    for name in ("star_full", "star_half", "star_empty"):
        fill = ink if name == "star_full" else faint
        star = Image.new("RGBA", (1024, 1024), fill[:3] + (0,))
        ImageDraw.Draw(star).polygon(points, fill=fill)
        if name == "star_half":
            solid = Image.new("RGBA", star.size, ink[:3] + (0,))
            ImageDraw.Draw(solid).polygon(points, fill=ink)
            star.paste(solid.crop((0, 0, 512, 1024)), (0, 0))
        star.resize((128, 128), Image.LANCZOS).save(art[name])
    w, h = (round(f.get(k, 40) * 8) for k in ("bubble_w", "bubble_h"))
    bubble = Image.new("RGBA", (w, h), (241, 241, 243, 0))
    ImageDraw.Draw(bubble).rounded_rectangle((0, 0, w - 1, h - 1), 160, fill=(241, 241, 243, 255))
    bubble.resize((w // 4, h // 4), Image.LANCZOS).save(art["bubble"])
    return art


def build(e, cover, slug):
    title = card.clean(e.get("title")) or "Untitled"
    kind = str(e.get("type") or "other").lower().strip()
    done, began = card.parse_date(e.get("completed")), card.parse_date(e.get("started"))
    if done:
        lead, when = f"I just {card.VERB.get(kind, 'Finished').lower()}", done
    elif began:
        lead, when = "I just started", began
    else:
        lead, when = "I just logged", ""
    pill = " ".join(when.split()[:2]) if when else "new"
    body = card.clean(card.re.sub(r"#[A-Za-z]+", " ", str(e.get("body") or "")))
    try:
        rating = min(float(e.get("rating") or 0), 5.0)
    except ValueError:
        rating = 0.0

    f = {}

    # opening line: the words and the date pill, laid out as one centred line
    words = lead.split()
    size = 36.0
    space = MED.width(" ", size)
    x = 0.0
    for i, w in enumerate(words):
        f[f"word{i}"], f[f"word{i}_x"], f[f"word{i}_w"] = w, round(x, 2), round(MED.width(w, size), 2)
        x += MED.width(w, size) + space
    pill_tw = SEMI.width(pill, 22)
    f.update({"words": len(words), "word_size": size, "pill": pill, "pill_tw": round(pill_tw, 2),
              "pill_x": round(x + 4, 2), "pill_w": round(pill_tw + 34, 2)})

    # title and the lines under it
    title_m, title_face = face_for(title, SEMI, 2)
    tsize, tlines = 32.0, card.wrap(title, title_m, 32.0, 452, 99)
    if len(tlines) > 2:
        tsize, tlines = 26.0, card.wrap(title, title_m, 26.0, 452, 3)
    tlead = round(tsize * 1.22)

    director, year = card.clean(e.get("director")), card.clean(e.get("released"))
    if director and kind in ("movie", "anime"):
        director = f"Dir. {director}"
    meta = f"{director} ({year})" if director and year else director or year
    meta_m, meta_face = face_for(meta, REG, 0)
    meta = card.wrap(meta, meta_m, 19, 452, 1)[0] if meta else ""

    note_m, note_face = face_for(body, REG, 0)
    notes = card.wrap(body, note_m, 18, 400, 3) if body else []

    under = 24 + len(tlines) * tlead + (34 if meta else 0) + (44 if rating > 0 else 0)
    under += (len(notes) * 26 + 24 + 16) if notes else 0

    # the cover takes what is left between the safe edges and the lockup
    TOP, BOTTOM = 130.0, 750.0
    ratio = 2 / 3
    if cover:
        with Image.open(cover) as im:
            ratio = min(max(im.width / im.height, 0.56), 1.5)
    ph = min(BOTTOM - TOP - under, (340.0 if ratio > 0.8 else 290.0) / ratio)
    pw = ph * ratio
    pw, ph = round(pw), round(ph)
    top = round(TOP + max(BOTTOM - TOP - ph - under, 0) / 2)
    bake_cover(cover, title, pw, ph, 20, CACHE / f"{slug}-cover.png")
    f.update({"card_x": 270 - pw / 2, "card_y": top, "card_w": pw, "card_h": ph})

    y = top + ph + 24
    f.update({"title_size": tsize, "title_face": title_face, "titles": len(tlines)})
    for i, line in enumerate(tlines):
        f[f"title{i}"], f[f"title{i}_x"], f[f"title{i}_y"] = line, round(270 - title_m.width(line, tsize) / 2, 2), y
        y += tlead
    if meta:
        f.update({"meta": meta, "meta_face": meta_face, "meta_x": round(270 - meta_m.width(meta, 19) / 2, 2),
                  "meta_y": y + 6})
        y += 34
    if rating > 0:
        f.update({"rating": rating, "stars_y": y + 24})
        y += 44
    if notes:
        bw = max(note_m.width(line, 18) for line in notes) + 40
        f.update({"notes": len(notes), "note_face": note_face, "bubble_x": round(270 - bw / 2, 2),
                  "bubble_y": y + 16, "bubble_w": round(bw, 2), "bubble_h": len(notes) * 26 + 24})
        for i, line in enumerate(notes):
            f[f"note{i}"] = line

    # lockup: mascot and address as one centred group
    addr_w = REG.width(ADDRESS, 20)
    mascot, gap = 76.0, 12.0
    left = 270 - (mascot + gap + addr_w) / 2
    f.update({"lock_cx": round(left + mascot / 2, 2), "lock_cy": 800, "lock_size": mascot,
              "addr": ADDRESS, "addr_x": round(left + mascot + gap, 2), "addr_y": 788})

    f["img_cover"] = (CACHE / f"{slug}-cover.png").as_posix()
    for i, p in enumerate(mascot_frames()):
        f[f"img_m{i}"] = p.as_posix()
    for name, p in bake_art(f, slug).items():
        f[f"img_{name}"] = p.as_posix()
    spec = CACHE / f"{slug}.card"
    spec.write_text("".join(f"{k}={v}\n" for k, v in f.items()), encoding="utf-8", newline="\n")
    return spec


def film_env(spec):
    fonts = ";".join(p.as_posix() for p in (FONTS / "Inter-Regular.ttf", FONTS / "Inter-Medium.ttf",
                                             FONTS / "Inter-SemiBold.ttf", CJK))
    return dict(os.environ, BLOODSHOT_CARD=spec.as_posix(), BLOODSHOT_FONTS=fonts,
                PATH=f"{SHOT / 'win/bin'}{os.pathsep}{os.environ['PATH']}")


def cues(spec):
    """(time in ms, sample, gain dB) for each keystroke, matched to the film's beats."""
    f = dict(line.split("=", 1) for line in spec.read_text(encoding="utf-8").splitlines() if "=" in line)
    words = int(f["words"])
    keys = [(1150, "SPACE", -5)]                                                 # the mascot settles
    keys += [(1650 + i * 260, f"GENERIC_R{i}", 0) for i in range(words)]        # one key a word
    keys += [(1770 + words * 260, "GENERIC_R3", -1),                            # date pill
             (3600, "ENTER", 0),                                                # the pill swells
             (5220, "SPACE", -2),                                               # the mascot lands
             (5400, "GENERIC_R1", -4)]                                          # title
    if "meta" in f:
        keys.append((5820, "GENERIC_R4", -7))
    stars = int(float(f.get("rating", 0)) + 0.75)
    keys += [(6380 + i * 160, f"GENERIC_R{i % 5}", -5) for i in range(stars)]
    if "notes" in f:
        keys.append((7120 if stars else 6780, "SPACE", -4))
    elif not stars:
        keys.append((6720, "GENERIC_R2", -6))                                   # address
    return keys


def cut_thocks():
    """Press and release of each key, cut from the soundpack once. False if the pack is missing."""
    if not (PACK / "config.json").exists():
        print(f"note: no sound, soundpack not found at {PACK}")
        return False
    keys = json.loads((PACK / "config.json").read_text(encoding="utf-8"))["definitions"]
    SFX.mkdir(parents=True, exist_ok=True)
    for name, key in KEYS.items():
        for kind, (start, end) in zip(("press", "release"), keys[key]["timing"]):
            out = SFX / f"{kind}-{name}.wav"
            if not out.exists():
                card.run(["ffmpeg", "-y", "-v", "error", "-i", PACK / "sound.ogg", "-af",
                          f"atrim={start / 1000}:{end / 1000},asetpts=PTS-STARTPTS", out])
    return True


def audio_args(spec):
    """ffmpeg inputs and filter graph: each keystroke is its press, then its release 90 ms later."""
    hits = []
    for at, name, gain in cues(spec):
        hits += [(at, SFX / f"press-{name}.wav", gain), (at + 90, SFX / f"release-{name}.wav", gain - 7)]
    inputs, chains = [], []
    for n, (at, path, gain) in enumerate(hits, 1):
        inputs += ["-i", path]
        chains.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={gain}dB,adelay={at}:all=1[a{n}]")
    mix = "".join(f"[a{n}]" for n in range(1, len(hits) + 1))
    chains.append(f"{mix}amix=inputs={len(hits)}:normalize=0,volume=6dB,alimiter=limit=0.89:level=false,"
                  f"apad=whole_dur={DURATION_S}[a]")
    return inputs, ";".join(chains)


def render(spec, slug, sound=True):
    OUT.mkdir(parents=True, exist_ok=True)
    env = film_env(spec)
    raw, video, still = CACHE / f"{slug}-raw.mp4", OUT / f"{slug}.mp4", OUT / f"{slug}.png"
    card.run([FILM, "--render", raw.as_posix(), "--backend", "ffmpeg", "--no-verify"], env=env, cwd=CACHE)
    inputs, maps = [], ["-map", "0:v", "-an"]
    if sound and cut_thocks():
        inputs, graph = audio_args(spec)
        maps = ["-filter_complex", graph, "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "192k"]
    card.run(["ffmpeg", "-y", "-v", "error", "-i", raw, *inputs, *maps, "-t", DURATION_S, "-c:v", "libx264",
              "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", video])
    card.run([FILM, "--still", still.as_posix(), "--at", f"f{int(DURATION_S * 60) - 2}"], env=env, cwd=CACHE)
    return video, still


def make(e, sound=True):
    CACHE.mkdir(parents=True, exist_ok=True)
    cover, err = card.fetch(str(e.get("cover_link") or ""))
    if err:
        print(f"note: using the plain black card ({err})")
    slug = f"{card.slugify(card.clean(e.get('title')))}-{card.slugify(str(e.get('type') or 'other'))}"
    return render(build(e, cover, slug), slug, sound)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="Story video for one media-log entry (mono design).")
    ap.add_argument("title", nargs="*")
    ap.add_argument("--type")
    ap.add_argument("--silent", action="store_true", help="leave the keyboard sounds out")
    ap.add_argument("--out", help="folder for the video and still (default: Videos/media-cards)")
    args = ap.parse_args()
    if args.out:
        globals()["OUT"] = pathlib.Path(args.out).resolve()
    if not FILM.exists():
        sys.exit(f"{FILM} is not built yet: run `bash tools/story-card/build.sh` first")
    db = json.loads(card.DB.read_text(encoding="utf-8"))
    e = card.pick(db, " ".join(args.title), args.type)
    video, still = make(e, sound=not args.silent)
    print(f"{e['title']}\n  {video}\n  {still}")


if __name__ == "__main__":
    main()
