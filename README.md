# Pocket Terrarium

**Pocket Terrarium** is a cozy, tactile real-time ecosystem simulator tucked inside a glass apothecary jar. Built with React, TypeScript, Vite, Tailwind CSS, procedural HTML5 Canvas + SVG illustration, and synthesized Web Audio API sound effects—with zero external image or audio assets.

---

## How to Play

There are no scores, timers, or fail states—just experiment with the four switches below the jar and watch how the tiny world reacts in real time.

### 1. Flip the Four Ecosystem Switches

| Switch | When ON | When OFF |
| --- | --- | --- |
| **Warm Sun** | Shines gentle sunbeams so grass, berry bushes, and flowers grow tall and bloom. Also evaporates excess rain. | Dims the jar into cozy twilight with twinkling stars, glowing fireflies, and sleepy critters drifting off with floating `z`s. Plants slowly droop and wilt. |
| **Rain Cloud** | Summons a fluffy cloud that drops raindrops, keeps the soil hydrated, and sprouts cute spotted mushrooms. | Clears the sky and lets the sun slowly dry the soil. If left off too long, the moss turns dry and thirsty. |
| **Busy Bees** | Sends chubby bees buzzing between blooms with dashed flight trails, accelerating pollination and multiplying flowers. | Bees gently fly away and flowers spread much more slowly. |
| **Tiny Critters** | Brings in a sleepy-eyed **fox** and **bunny** that hop across the moss, nibble ripe berries for happy hearts, and trim excess flowers if the meadow gets overgrown. | Critters tuck away. Without them, sunny bee-pollinated meadows can become overgrown. |

### 2. Tap Inside the Jar

The jar itself is interactive:

- **Tap the fox or bunny** to make them hop happily with a floating heart and a soft chirp.
- **Tap any flower** to bounce it with a pollen puff and a gentle chime.
- **Tap the cork stopper** to give it a cozy wobble and sparkle pop.
- **Tap anywhere in the sky** for a burst of sparkles and a tiny music-box chime.

### 3. Read the Jar Mood Badge

At the top of the screen, the **Jar Mood** badge shows a custom reaction face and a short hint reflecting the live balance inside the jar:

- **Thriving**: Warm sun, comfortable soil moisture, and plenty of blooms.
- **Balanced**: A calm, healthy baseline jar humming along gently.
- **Sleepy**: Cozy twilight has settled with fireflies and napping critters.
- **Soggy**: Too much rain without sun has created puddles and damp, drooping plants.
- **Thirsty**: Soil moisture has dropped low—summon the Rain Cloud to perk everything back up.
- **Overgrown**: Flowers are everywhere with no critters around to trim them back.
- **Hungry**: Critters are looking for more sunny berries and blooms to nibble.

### 4. Fun Mini-Experiments to Try

- **Cozy Rainy Night**: Turn **Warm Sun** OFF and **Rain Cloud** ON to watch twilight fireflies glow above a rippling puddle while mushrooms sprout and critters snooze.
- **Wildflower Meadow**: Turn **Warm Sun** ON and **Busy Bees** ON with **Tiny Critters** OFF until the jar blooms into `Overgrown`.
- **Golden Recovery**: After making the jar `Soggy`, turn **Rain Cloud** OFF and **Warm Sun** ON to watch the puddle evaporate and the plants stand tall again.

### 5. Utility Controls

- **Sound button** (speaker icon): Mute or unmute synthesized toggle pops, bloom chimes, critter chirps, and gentle rain patter.
- **Reset Jar**: Restores the jar to its fresh, balanced starting meadow with a sparkle burst.

---

## Project Structure

```text
├── index.html                  # App metadata and Google Fonts (Fraunces + Plus Jakarta Sans)
├── package.json                # Dependencies and build scripts
├── vite.config.ts              # Vite + React + Tailwind v4 configuration
└── src/
    ├── main.tsx                # React entry point
    ├── index.css               # Theme tokens, pastel cream canvas styling, and tactile button motion
    ├── App.tsx                 # Top-level layout tying together header, mood badge, jar, and toggles
    ├── components/
    │   ├── MoodBadge.tsx       # Ecosystem mood display with procedural kawaii reaction faces
    │   ├── TerrariumJar.tsx    # Layered 60fps HTML5 Canvas + SVG apothecary jar frame and tap handling
    │   └── ToggleDeck.tsx      # Four chunky tactile switches with custom SVG icons
    └── simulation/
        ├── types.ts            # TypeScript interfaces for toggles, moods, entities, and render state
        ├── constants.ts        # Shared jar dimensions, SVG silhouette path, palettes, and math helpers
        ├── sound.ts            # Zero-asset Web Audio API synthesizer (pops, chimes, chirps, rain loop)
        ├── engine.ts           # Decoupled 60fps ecosystem simulation, mood evaluation, and interactions
        └── renderer.ts         # Stateless Canvas 2D storybook vector renderer
```

---

## Local Development

```bash
npm install
npm run dev
```

## Lint & Production Build

```bash
npm run lint
npm run build
npm run preview
```

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Vercel automatically detects **Vite**:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**.
