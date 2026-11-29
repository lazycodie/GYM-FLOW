# GymFlow: exercise library and workout builder

A Next.js 15 app (App Router, TypeScript, Tailwind v4) with 870+ exercises, organised by muscle.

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
- Exercises, instructions and images come from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense, public domain). Images are served via the jsDelivr CDN.
- Curated videos are listed in `src/data/videos.ts` (exercise id → YouTube ID) and embedded with `youtube-nocookie.com`. Add more entries there.
- Programs are defined in `src/lib/programs.ts`.
