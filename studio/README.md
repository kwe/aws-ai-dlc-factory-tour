# The AI-DLC Factory

Open the parent folder’s `index.html` in a modern browser. It contains the presentation, Three.js, the typeface, Maya’s voiceover, timed captions and all 146 fallback frames. The three reference links in the chapter menu and review sheets open online sources.

## Presenting

Press Play to start the 2 minute 15 second narrated tour. Space toggles playback. M mutes Maya and C toggles captions. Arrow keys and Page Up or Page Down select a chapter. During playback, Maya starts the selected chapter immediately. Home and End jump to the first or final slide. F toggles fullscreen where supported. A horizontal swipe changes slides on touchscreens.

Documents, the chapter menu and hidden tabs temporarily pause both the audio and the animation. Escape closes a panel and resumes a playing tour. The parcel example, people and test results are illustrative.

## Editing

- Edit the story, review notes, links and scene descriptions in `slides.js`.
- Edit the 3D stations in `factory.js`, the characters in `team.js` and the reusable geometry in `parts.js`.
- Edit page structure and styling in `template.html` and `app.css`. Playback and scene selection live in `app.js`.

- The script in `narration/script.txt` uses blank lines to separate chapters. The British English female narration was generated locally with Kokoro v1 and the bf_emma voice. The finished MP3 is the master clock. `direction.js` links each cue to movements in the scene.
- Rebuilding the HTML uses the existing narration. To change the voiceover, provide a 24 kHz mono WAV for each line in a takes directory. Number from zero with chapter and line separated by a hyphen, starting with `0-0.wav`. Run `python narration/mix.py /path/to/takes` with NumPy, SoundFile and FFmpeg installed to update `maya.mp3` and `timing.json`. Adjust the poses in `direction.js` if line counts or timings change.

From this directory, run `npm ci` to install dependencies. For text and layout changes, run `npm run build`. If you edit the models or lighting, run `npm run render` first to regenerate fallback images. The render task uses Playwright with the Chromium executable at `/usr/bin/chromium`. Only `index.html` is needed to present.

## Narration files

The 35 original WAV files are in `narration/takes/`. To remix them from this directory, run `python narration/mix.py narration/takes` and then `npm run build`. Back up any changed master first.

To synthesise new lines, use `kokoro-onnx==0.6.1`, ONNX Runtime, NumPy and SoundFile. Put Kokoro v1 model and voice files named `kokoro.onnx` and `voices.bin` in your working directory. The model weights are external dependencies. Running `python ../generate.py 0-0` from `narration/takes/` replaces the first WAV. Omitting the line IDs regenerates all takes. Review pacing before remixing.

For video exports, see the [video guide](video/README.md).
