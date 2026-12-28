# Story card

The Instagram story video for a new entry in the media log.

```
python tools/story-card/design.py "attack of the clones" --type movie
```

The video and a still go to `~/Videos/media-cards` (change with `--out` or `STORY_CARD_OUT`).
Nothing is written into the repo.

## Setup (Windows)

1. `ffmpeg` on PATH, and `pip install -r tools/story-card/requirements.txt`.
2. LLVM (`scoop install llvm`).
3. A [Bloodshot](https://github.com/anomalyco/bloodshot) checkout at
   `~/Documents/bloodshot-src/bloodshot` (or set `BLOODSHOT_DIR`), with its toolchain installed.
   On Windows, clone with `core.autocrlf=false`, and drop `-m 700` from
   `scripts/install-toolchain.sh` if it fails on NTFS.
4. `bash tools/story-card/build.sh`, again after any change to `film/main.blood`.

Sound is keyboard thocks cut at render time from the MechvibesDX `cherrymx-black-abs` soundpack
(set `THOCK_PACK` to another pack folder of the same format). The audio is not stored here;
without the pack the video is silent.

Fonts in `fonts/` are Inter and M PLUS 1p, under the SIL Open Font License.
