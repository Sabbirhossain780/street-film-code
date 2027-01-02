# The code of "Can I rebuild my street with just my phone?"

Change the code, redraw, and you have a new film. Nothing here needs a video editor.

## Set it up once

You need Node.js, Python 3 and ffmpeg. Then, in this folder:

    npm install
    npx playwright install chromium
    pip install -r requirements.txt

## Everyday use

| You want to | Run |
|---|---|
| Slide through the film in your browser | `node make.js look`, then open the address it shows |
| Save one moment as a picture | `node make.js preview 1:24.3` |
| See the scenes and where they start | `node make.js list` |
| Redraw one scene as a short video | `node make.js scene help-eyes` |
| Remake only the sound | `node make.js sound` |
| Rebuild the whole film in 4K | `node make.js film` |

Results land in `out/`. Drawing remembers what it has done: it stops and continues, and redraws only scenes whose code, captions or colours changed. Add `--scale 1` for a quick 1080p version, `--workers 6` on a stronger computer, `--quality 18` for a bigger, sharper file. On a 4-core cloud computer without a graphics card the whole film takes about an hour, a short scene a few minutes. I have not tried it on Windows yet.

The slider page shows two clocks: film time, and in brackets the scene's own clock. Code and captions use the scene's own clock.

## Where things are

- **`film.json`**: scene order and length, every caption with its start and end, colours, text size. Start here.
- **`scenes/`**: what is drawn.
  - `1-numbers-to-fingerprint.js`: numbers, patches, corners, arrows, fingerprint
  - `1-help.js`: the three short helps in part 1
  - `2-photos-to-dots.js`: guesses, crossing lines, cameras, dots
  - `3-dots-to-painting.js`: walls, certainty colours, empty street, blocks, painting
  - `4-intro-rules-ending.js`: intro, sun, traffic, ten people, ending, two more helps
- **`world/`**: the corner. `place.js` is where things stand, `rules.js` is sun and traffic, `people.js` and `life.js` are the ten people, `blocks.js` is how it all looks.
- **`sound/`**: `instruments.py` makes each sound from sine waves and noise. The other files say when each one plays. `mix.py` joins them.
- **`data/`, `pictures/`**: what the computer found in the photos, and the blurred pictures. The unblurred originals are not here.
- **`how-the-data-was-made/`**: the Python that turned the photos into `data/`, for reading. It needs the original photos and has old paths, so it does not run from here.

## How a scene works

Each scene is one function that takes a time and draws the picture for that moment. It never depends on the picture before. So any moment can be drawn alone, and several can be drawn at once.

## Common edits

- **Change a caption:** edit its line in `film.json`, `[start, end, "words"]`.
- **Change a colour:** `colours` in `film.json`. `keep` is the yellow of good matches, `miss` the red of wrong ones.
- **Make a scene longer:** raise its `frames` (30 are one second). The scene holds its last moment only if its code allows it, so look first. Sound after it moves along by itself.
- **Move part of the rules chapter:** `rulesStartAt` in `film.json`, then the matching captions and `sound/intro-helps-rules.py`.
- **Use the new painted street:** replace the 120 pictures in `pictures/painted/` (the clip loops), and change the `120` in `clip` in `3-dots-to-painting.js` if there are more.
- **Change how people look:** the `human` function in `world/blocks.js`.

## Keep private things private

Use only pictures with faces, number plates and signs already blurred. The traffic speeds and all ten people are invented.

## Borrowed parts

`lib/three.min.js` is three.js (MIT licence). The fonts in `fonts/` are Instrument Sans and Baloo Da 2 (SIL Open Font License 1.1).

## Licence

The code is under the MIT licence: use it, change it and share it, and keep the copyright note. The pictures in `pictures/` and the photo data in `data/` are not part of that. You may use them to run this project yourself, but ask before any other use. See `pictures/LICENSE.txt`.

To make your own film, put your own photos there.
