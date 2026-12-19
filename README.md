# Yours · Cut 26

An animated short for Tell Violet. A phone drops from the sky, a violet grows, and a single line pulls a whole world into view.

## Preview

With Node.js 22 or newer installed, run `npm run serve` and open [the live animation](http://127.0.0.1:4470/animation/film.html). No package installation is needed. The browser preview is silent. Use [frame 357](http://127.0.0.1:4470/animation/film.html?still=357) to inspect the flower reveal, or [start at the rocket ride](http://127.0.0.1:4470/animation/film.html?from=804).

[Render with sound](#rendering) using the included stereo mix. The second command after creating the output folder generates the storyboard and frame controls.

The film runs for 1 minute 21.5 seconds at 24 fps, with 1,956 frames at 1920 × 1080. The review page reads the MP4 from the adjacent delivery folder. If moving the review copy, keep that folder beside the HTML.

## Timing

The first frame is 0. The last two digits of each timecode count frames.

| Timecode | Frame | Action |
| --- | ---: | --- |
| 00:00:00 | 0 | The meteor and the figure on the tiny planet |
| 00:00:20 | 20 | The phone enters the atmosphere |
| 00:10:09 | 249 | First cut on the centered stem |
| 00:13:00 | 312 | A finger touches the flower |
| 00:14:13 | 349 | The flower catches his hand |
| 00:14:20 | 356 | Last close drawing on the descent |
| 00:14:21 | 357 | Cut wide on the first landing |
| 00:27:00 | 648 | The house emerges |
| 00:33:12 | 804 | Rocket ride |
| 00:34:01 | 817 | Chatter above the garden |
| 00:35:11 | 851 | He calls out as the drawings appear |
| 00:36:14 | 878 | Continuous close-up through the drawings |
| 00:39:04 | 940 | Cut to the wide view |
| 00:40:23 | 983 | The line reaches full tension |
| 00:41:13 | 997 | Tether snaps and rider separates |
| 00:41:17 | 1001 | Close flight |
| 00:43:00 | 1032 | Impact |
| 00:50:00 | 1200 | The drawings take his weight |
| 00:50:22 | 1222 | The grip in close-up |
| 00:51:18 | 1242 | First of two smear drawings |
| 00:51:20 | 1244 | Cut inside the stretched wall |
| 00:54:12 | 1308 | The wall recoils |
| 00:55:05 | 1325 | Hips hit the floor, shoulders and heels follow |
| 00:56:00 | 1344 | The phone continues down to the second head |
| 00:59:13 | 1429 | Fingers reach the phone |
| 01:09:00 | 1656 | The two figures brace |
| 01:12:12 | 1740 | Burst |
| 01:15:00 | 1800 | Cut wide along the same falling path |
| 01:16:00 | 1824 | Mod the world appears on impact |
| 01:16:14 | 1838 | The pen starts writing tellviolet.com |
| 01:20:00 | 1920 | One last violet |

## Editing

- The four act files in `animation/` set the poses, paths and cuts. The drawing tools and body rig live in `animation/engine/`. The shot list in `animation/film.js` computes start times.
- In `animation/engine/motion.js`, `flow` carries velocity through intermediate positions. An optional third value at a key sets its speed per frame. Use `arcPose` for body angles and its last argument for delays in frames at each joint. The same timing drives the contact points in the character rig.
- The review page generator in `tools/animation-film-page.mjs` holds the storyboard captions and navigation. It extracts stills from the exported movie. If changing lengths, update frame references there and in the music.
- `mix26.wav` contains the finished stereo mix. `score26.wav` and `effects26.wav` are aligned to the first frame for remixing. Both stems have shared gain automation and sum to the master at unity gain within 16-bit rounding. All three are 48 kHz stereo.
- The clock in `sound/score.mjs` uses frames. The score in `sound/music.mjs` uses the macOS CoreAudio DLS bank and Logic percussion. The additional action cues live in `sound/action.mjs`. The included WAV files let you render the film without the library.

## Rendering

Run these commands in the repository root with Node 22, FFmpeg and Google Chrome installed. If Chrome lives elsewhere, set CHROME_PATH to its executable. The drawing tools start a temporary local server and a separate headless Chrome session.

```sh
mkdir -p delivery
node tools/animation-render.mjs delivery/yours-26-1080p.mp4 --crf 17 --sound mix26.wav
node tools/animation-film-page.mjs
```

For a quick check, draw a sheet or render selected frames. The end frame of the movie range is exclusive.

```sh
node tools/animation-cut.mjs film 349-357 flower.jpg --cols 3 --scale .3
node tools/animation-render.mjs recoil.mp4 --from 1296 --to 1344 --sound mix26.wav
```

To regenerate the audio on the original Mac, use the following command. The sampler uses the installed CoreAudio bank, Logic Alchemy recordings, sticks and SoCal kit. The instrument libraries are not bundled. Space Grotesk is distributed under the [SIL Open Font License](storyboard/fonts/OFL.txt).

```sh
node sound/score.mjs mix26.wav score26.wav effects26.wav
```
