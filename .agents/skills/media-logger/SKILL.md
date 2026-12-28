---
name: media-logger
description: Log a movie, anime, game, manga or book to the media log (lib/media_database.json) and render its story-card video. Use for "log X", "I watched/played/read X", or edits to a log entry.
---

# Media Logger

Log the entry, check it, make its video. One file, used by both Antigravity and Claude Code.

## 1. Gather

| Field | Rule |
| :--- | :--- |
| `title` | Official title. Match how the series is already titled in the log. |
| `type` | `movie`, `anime`, `game`, `manga`, `light novel` or `book`. |
| `completed` / `started` | `DD-MM-YYYY`. No date given: use today and say so. |
| `rating` | `"0.5"` to `"5.0"`, only if the user gave one. |
| `body` | The user's own words only. Never write a review for them. |
| `director`, `released` | Optional facts, as strings. |
| `eps` / `total episodes`, `format`, `genre` | Optional. |
| `cover_link` | Direct image URL, see below. |

Omit anything unknown.

Covers:
- Movies: Letterboxd poster. The film page's HTML holds an `a.ltrbxd.com/resized/film-poster/...` URL; use its `-0-230-0-345-crop` size.
- Anime and manga: AniList (`s4.anilist.co/file/anilistcdn/...`).
- Games: IGDB (`images.igdb.com/igdb/image/upload/t_cover_big_2x/...`).

Open the URL and check it returns an image of the right work.

## 2. Insert

Search the log first so you don't add a duplicate (a rewatch updates the existing entry).
Insert into `lib/media_database.json` in alphabetical order by `title`. Edit only that spot; don't reformat the file.

## 3. Check

```
node -e "require('./lib/media_database.json')"
npm run build
```

## 4. Video

The renderer is in `tools/story-card` (setup in its README). Pass the exact title and type, from the repo root.

PowerShell:
```powershell
& "$HOME\Documents\media-cards\.venv\Scripts\python.exe" tools\story-card\design.py "<title>" --type <type>
```

Bash:
```bash
~/Documents/media-cards/.venv/Scripts/python tools/story-card/design.py "<title>" --type <type>
```

Any Python with `tools/story-card/requirements.txt` installed works too.

It writes a 9.9 s 1080x1920 60 fps `.mp4` and a `.png` to `~/Videos/media-cards` and prints both paths. Never put render output in the repo. A render takes about 3 minutes.

- Look at the PNG before reporting (right cover, title fits).
- Sounds are keyboard thocks only; never add chimes. `--silent` leaves them out.
- If it says the film is not built, run `bash tools/story-card/build.sh` first.
- If the renderer can't run on this machine, log the entry and say the video was skipped.

## 5. Commit and push

**Always commit and push a log automatically, without asking.** Do this once step 3 passes; a failed video render doesn't block it.

```
git add lib/media_database.json
git commit -m "Log <title>"
git push
```

Commit only the log file, so unrelated work in the tree stays out. If the build fails or the push is rejected, stop and report it; never force-push.

## 6. Report

Say what was logged (title, date, rating if any), anything you assumed, the video path, and whether the push went through.
