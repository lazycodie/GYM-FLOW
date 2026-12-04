# GymFlow: exercise library and workout builder

A Next.js 15 app (App Router, TypeScript, Tailwind v4) with 900+ exercises, organised by muscle and shown picture-first:
line-art drawings, picture-card steps, an anatomical body map and printable visual workout cards.

## Design references
- **Darebee**: line-art figures and printable workout cards with reps under each move and a "what it works" muscle map.
- **workout.lol**: 3-step builder (equipment icons → tap muscles on an anatomical body → exercises).
- **SmartWorkout**: media-first exercise page with numbered steps, primary/secondary muscles, tips and related exercises.
- **Gym Workout Tracker (Gym Log)**: anatomy pictures for each focus area and illustrated exercise thumbnails.

## Features
- **Interactive body map** (front and back): click any of 17 muscles to see the exercises that target it.
- **Muscle-group pages**: Chest, Back, Shoulders, Arms, Core, Legs, Glutes and Neck, with sub-muscle tabs.
- **Library filters**: search, equipment chips, level, type, sort, and "has video".
- **Exercise pages**:
  - Animated movement demo that cross-fades between the start and finish photos, with play/pause, step, three tempos and a side-by-side view.
  - Step-by-step guide with a guided mode that auto-advances, plus optional read-aloud using the browser's speech synthesis.
  - Video tutorial: curated YouTube form videos for 20 key lifts. On any exercise you can attach your own YouTube link, or search YouTube.
  - Muscles-worked diagram showing primary and secondary muscles, recommended sets, reps and rest, coaching cues, and alternatives.
- **Workout builder**: pick a goal, muscles, equipment and level to generate a session. You can then swap, reorder and edit exercises.
- **Workout player**: set and rep logging, a rest timer with beep and vibration, a progress bar and an elapsed-time clock.
- **Programs**: 9 ready-made templates, including Push, Pull, Legs, Home Full Body, Dumbbell Only, HIIT and Mobility.
- **Saved and Log**: favourites, workout history, day streak, weekly count, total volume and a 4-week activity grid.

Favourites, your own videos, drafts and history are stored in `localStorage`. There is no account or backend.

## Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Data and media
- 231 exercises have Everkinetic line drawings (stretched and contracted pose). `scripts/build-illustrations.py` matches them to the dataset and adds 38 extra illustrated moves; rerun it with a checkout of [everkinetic/data](https://github.com/everkinetic/data) to regenerate `src/data/illustrations.json`. Drawings are CC BY-SA 4.0 and served from jsDelivr, pinned to a commit.
- The anatomical body map (`src/data/body.json`) is adapted from [workout.lol](https://github.com/Vincenius/workout-lol) (MIT, © 2023 Vincent Will).
- Step pictures: `src/lib/steps.ts` reads each instruction to decide whether it shows the start or the far end of the rep.
- Exercises, instructions and images come from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense, public domain). Images are served via the jsDelivr CDN.
- Curated videos are listed in `src/data/videos.ts` (exercise id → YouTube ID) and embedded with `youtube-nocookie.com`. Add more entries there.
- Programs are defined in `src/lib/programs.ts`.

## Colour illustrations (RepDB)

708 exercises use full-colour start/peak illustrations and grey-anatomy muscle close-ups from the
[RepDB free tier](https://github.com/sergei-argutin/exercise-dataset) ("Exercise data by RepDB (repdb.co)").
Its licence allows in-app use with attribution but **not** redistributing the dataset, so it is never committed:
`scripts/repdb.mjs` runs before `dev`/`build`, downloads the pinned dataset, matches it to the existing catalogue
(177 matches) and adds the rest (531 new exercises) into the gitignored `src/data/repdb.json`. Images load from jsDelivr.
