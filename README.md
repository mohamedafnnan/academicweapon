# Dr. Sreevidya P

[Portfolio](https://afnnan.dev/academicweapon/) · [Publications](https://afnnan.dev/academicweapon/publications/) · [Signal lab](https://afnnan.dev/academicweapon/lab/)

Dr. Sreevidya P is Associate Professor of Electronics and Instrumentation Engineering at the Federal Institute of Science and Technology in Kerala. This portfolio includes an interactive ECG recorder, 19 illustrated papers and a set of signal processing experiments.

## Run locally

Use Python 3.11 or later. The build and local server use only the Python standard library. All scripts, fonts, sound and artwork are served from this project.

```sh
python3 build.py
python3 check.py
python3 serve.py
```

Open [the local site](http://127.0.0.1:3000/academicweapon/). This server mimics the public project path and returns the custom 404 page. The optional browser checks use Python Playwright and Chromium at `/usr/bin/chromium`. Run `python3 integrated_checks.py` with the server active to exercise the illustrated papers and the lab.

Run `python3 river_checks.py` to check the four riverside scenes at ten screen sizes. Run `python3 practice_checks.py` to follow a tune from the menu, a beat pattern from the verandah, and a saved paper from the reader into the garden. The last two checks also accept a `PORTFOLIO_URL` environment variable ending in `/academicweapon/`.

## Deploy

GitHub Pages serves `/docs` on the `main` branch. After editing the source files, run the build and checks above. Commit the updated source and `docs/` together and push to `main`. Pages publishes the static files including the sitemap and the 404 page.

The site inherits the custom domain of the account’s GitHub Pages site. Keep this project’s custom domain field empty and omit a CNAME file. The public URL and project path are defined in `project.py`.

## Explore

- [Paint along](https://afnnan.dev/academicweapon/?ink=backwaters) opens a sketchbook of 11 illustrations. Choose a miniature or use the left and right arrows. Drag the timeline to study how the ink spreads. In **Paint by hand**, drag over the sketch to bring out its colours. With the canvas focused, move the brush with the arrow keys, press Space to dab, or hold Shift while moving. The download icon saves a PNG. Your strokes stay on each page until you close the sketchbook.
- **30s film** plays the illustrations with the portfolio’s instrumental score. The browser fetches the video only when you open it.

- [Interests](https://afnnan.dev/academicweapon/#interests) opens six illustrated pages. Try design questions from student projects, switch between technical papers, grow a bitter gourd, or adjust leaf angles in a succulent rosette. Play a phrase on seven strings or set accents in an eight-beat rhythm cycle. With the homepage sound on, focusing the six drawings plays six different notes.

- **[Follow the boat](https://afnnan.dev/academicweapon/#verandah)** · Change the accents of the eight beats. Take the pattern into the dance study or scroll to the garden. Slide across the magnified gourd to change the grip and inspect the corresponding voltage on the workbench. The teaching example uses a simulated 0.5 V per newton. At the oscilloscope, switch between the bells, the grip and a simulated ECG.
- **Menu strings** · Turn sound on and move across the seven navigation links. On a phone, open the menu and drag across the notes. [Music](https://afnnan.dev/academicweapon/interests/music/) plays back your last 16 notes. The menu phrase and dance accents stay in this tab when session storage is available.
- **ECG recorder** · Drag the model sideways, tap it, or use the Assemble and Separate controls. Select a labelled part to isolate it. The trace is a repeating synthetic signal at 72 beats per minute.
- **Scroll to assemble** · Scroll to fit the pieces together and bring the trace onto graph paper. Continue through [ECG compression](https://afnnan.dev/academicweapon/#pulse), [MRI](https://afnnan.dev/academicweapon/#cortex), [face and voice](https://afnnan.dev/academicweapon/#voices), [terrain](https://afnnan.dev/academicweapon/#terrain) and [papers](https://afnnan.dev/academicweapon/#papers). Each chapter also has navigation controls. Play film uses the same timeline, driven by a 24-second score. Scroll to take over.
- **[Illustrated index](https://afnnan.dev/academicweapon/#more)** · Open one of 19 figures. Each paper has a drawing with an annotated detail, an editorial explanation, citation links and an experiment. Open the question under a paper to compare feedback on two approaches. The prompts are original teaching exercises. Use Left and Right to page through the selection. Escape or browser Back returns to the page. The URL identifies the open paper. Try [the 2025 hybrid robot](https://afnnan.dev/academicweapon/?paper=quadruped-robot).
- **[Reading garden](https://afnnan.dev/academicweapon/?garden=1)** · Save a paper to grow a numbered succulent. Choose its pot to reopen the paper. Under Contents, choose Saved and export the selection as BibTeX. When persistent storage is blocked, the list lasts for this page visit. In the [publication archive](https://afnnan.dev/academicweapon/publications/), each title opens the full reference and each drawing opens the summary. Filter the list and export the matching records as BibTeX.
- **[Lab](https://afnnan.dev/academicweapon/lab/)** · Draw a waveform and listen to its harmonics, drive a simulated rover, align noisy signals or step through a magnetic cooling cycle. The sound panel can export a two-second WAV.
- **[Signal plotter](https://afnnan.dev/academicweapon/#plotter)** · Choose a curve, change the frequency ratio, bend it with a hand-drawn line and save the drawing as an SVG with 99 paths. Use Hear both tones to play both frequencies.
- **Other instruments** · Explore the [particle studies](https://afnnan.dev/academicweapon/particles/), [smoothing filter](https://afnnan.dev/academicweapon/research/#signal) and [imaging detector](https://afnnan.dev/academicweapon/teaching/#detector).

Animation stays enabled under both operating system motion preferences. Manual pause is available on the recorder, scroll chapters and particle studies. The site starts silent. The direct publication pages and archive provide a reading route outside the animated sequence.

## Sources and boundaries

Roles and education follow [FISAT](https://fisat.ac.in/faculty/ms-sreevidya-p/) and [ORCID](https://orcid.org/0000-0002-8479-181X). The [FISAT funding register](https://fisat.ac.in/college-research-cell/grants-and-funded-projects/) documents internal approval. The publication list covers selected work from 2015 to 2025. Names follow the respective sources. Seventeen entries have DOIs. The remaining two use journal or institutional records.

The recorder is an original teaching model. Figure 1 of the [Texas Instruments evaluation board guide](https://www.ti.com/lit/ug/slau384a/slau384a.pdf) informed the board layout. Electrocardiograms, scan effects, terrain and signal examples are synthetic. The generic face, template brain and illustrated vehicles show concepts. The six-wheel terrain animation is separate from the quadruped design in the paper and the funded rover project. The [credits](https://afnnan.dev/academicweapon/credits/) describe the distinctions.

The MediaPipe face mesh, Nilearn cortical surfaces, Three.js, Anek Latin, Hurricane and Newsreader have licence files under `assets/`.

The six personal interests come from the portfolio brief. First-person introductions are editorial copy. The illustrations are imagined scenes. The equal-tempered notes and eight-beat rhythmic cycle are demonstrations. They make no claim about the professor’s instruments, dance school, or repertoire.

## Editing

- `fieldbook.py`, `assets/river.js` and `assets/riverside.js` build the four scenes. `assets/swara.js` shares the musical scale, synthesizer and rhythm settings. `assets/cover-map.js` links the cover painting and its index.
- The paper reader uses `assets/fieldnotes.js` for drawing annotations, `assets/mentor.js` for question pairs and `assets/paper-garden.js` for the plants.

- `interests.py` defines the illustrations, captions and six pages. `assets/folio.css` sets the print styles. `assets/folio.js` handles the botanical transition and loads either `garden.js` or `cycle.js` for the interactive studies.

- `content/works.json` holds publication records in reverse chronological order. Keep the audit IDs, original author order and slugs stable. The associated summaries and instrument choices live in `content/destinations.json`. Each ID needs a corresponding drawing in `assets/plates.js`.
- `build.py` writes page templates, metadata, archive filters and citations. `landing.py` joins records to their summaries. `driftpage.py` defines chapters, links and paper controls. The index and chapter references are curated for this selection of 19. Update counts, indices, chapter links and tests if the selection changes. Use a fresh output directory when removing old routes.
- `assets/recorder.js` projects the trace and assembles four Blender passes using `projection.json`. `assets/drift.js` controls scroll, sound and chapter navigation. `assets/fieldwork.js` draws the anatomical subjects and terrain. `assets/workbench.js`, `catalog.js` and `reader.js` connect figures to the reading list.
- `assets/lab.js` implements the four experiments. `assets/print.js` drives the signal plotter. `assets/site.js` handles navigation, filtering, citation copy, sample inspection and detector loading.

## Optional media rebuilds

The source archive includes the rendered assets. The following commands only apply when changing the artwork or soundtrack.

- Run `sh tools/render.sh ../recorder-passes` with Blender and ImageMagick to regenerate the four passes. Rebuild and serve, run `python3 tools/standin.py 3000`, then rebuild again to refresh the fallback image.
- Run `python3 tools/clouds.py` and `python3 tools/cardiac.py` with NumPy and SciPy to generate the point sets. Each includes 76,000 positions with weighted normals.
- Run `python3 tools/score.py` with NumPy and SciPy to create `tools/mix.wav`. The live player uses `assets/drift.mp3`. To replace it, encode the mix with FFmpeg.
- The following commands use Python Playwright, Chromium at `/usr/bin/chromium`, and FFmpeg. Run them with the server active and a fresh frame directory.

```sh
python3 tools/film.py 3000 ../frames
ffmpeg -framerate 20 -i ../frames/%04d.jpg -i tools/mix.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart ../Inside-the-Signal.mp4
```

## How the paintings work

The illustrations come from three local WebP files. Each has its own sequence of timed brush paths in `assets/ink-engine.js` and `assets/brushwork.js`. A worker computes where the paper first absorbs pigment. The canvas draws graphite, wet ink, colour and the drying edge. The original artwork takes over when the last stroke finishes. It also works on its own if scripting or canvas is unavailable.

Run `python3 ink_checks.py` with the local server running to test the animations, touch controls, history, keyboard navigation, download and static fallbacks. Pass a local path to axe.js to run the accessibility audit too.

To render the short film, run `python3 tools/ink-film.py` with the same server running. This optional export needs Playwright, Chromium and FFmpeg with librubberband. The master and web copy go into `review/`. The hosted video is `assets/in-ink.mp4`.
