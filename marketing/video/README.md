# agenxy demo video

Source of the product demo (about 2:24, 1920x1080, 30 fps). Everything is rendered locally.

| Path | What it holds |
|---|---|
| `script/` | Narration, one paragraph per entry |
| `voice/` | One recording per paragraph |
| `src/` | Page that draws every frame, timing, sound and renderer |
| `assets/` | Font, logo, icons and screen cards |
| `footage/`, `out/` | Screen recordings and renders, not in git |
| `preview/` | Temporary stills for review, to be deleted |

```bash
python3 src/timing.py          # out/timeline.json + out/voice.wav
python3 src/audio.py           # out/audio.wav (needs numpy, scipy)
node src/render.mjs video      # out/picture.mp4 (needs Chrome; PLAYWRIGHT_FROM = package.json next to playwright-core)
```

The company, its name and its numbers are fictional. Supplier names are blurred in all footage and cards.
