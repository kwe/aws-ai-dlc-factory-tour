# Rendering the factory tour

The two finished videos are in the repository root. Only follow these steps to regenerate them. The export script replaces both MP4s, the subtitle file and chapter metadata.

## Setup

Use Linux with Chromium at `/usr/bin/chromium`, Node.js, npm, Python 3, a C++17 compiler, FFmpeg with libx264, FFprobe and an EGL implementation supporting OpenGL 3.3. Mesa software rendering works without a dedicated GPU.

From the repository root, run

```sh
cd studio
npm ci
cd video
npm ci
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
bash render.sh
```

## How the export works

- `smaller.mjs` reduces the geometry of tiny details for the offline renderer. It writes copies under `work/` and leaves the interactive scenes intact.
- `prepare.mjs` renders text backgrounds and samples the same camera, pose and speech cues as the HTML presentation at 24 fps.
- `movie.py`, `compose.cpp` and `encode.py` draw, composite and encode the frames. FFmpeg makes the smaller version from the 1080p chapters.
- `finish.py` adds the audio, chapter markers and optional timed text. If the narration changes, revisit the sentence split times in that file.
- `verify.py` decodes the frames, checks the captions and chapter markers, and compares the audio in every cue with the MP3. The frame count and chapter count checks target this edition. Update them if the duration or structure changes.

Generated intermediates stay under `work/`, which Git ignores.
