---
name: run-app
description: Launch and drive the NetLearn app end to end (lesson → lab) in a headless browser with Playwright, capturing screenshots. Use to verify the subnetting module renders, the lesson advances/gates correctly, and the lab canvas + console + live validation work.
---

# Running / verifying the NetLearn app

NetLearn is a Vite + React 18 + TypeScript SPA (browser-driven). "Running" it
means booting the dev server and driving the real UI in a browser — not unit
tests. This skill uses Playwright (Chromium) to walk the whole subnetting
module and screenshot each step.

## One-time setup

Playwright is already a devDependency. The Chromium browser binary is per-user
and may not be present in a fresh environment — install it once:

```bash
pnpm exec playwright install chromium
```

## Run it

The driver ([drive.mjs](drive.mjs)) expects a running dev server and takes
`[baseUrl] [shotsDir]`. Use a non-default port so it won't collide with a dev
server you already have open. From the repo root:

```bash
SHOTS="./playwright-shots"
pnpm dev --port 5178 > /tmp/netlearn-dev.log 2>&1 &
# wait for the server to answer, then drive it
for i in $(seq 1 30); do curl -s http://localhost:5178/ >/dev/null 2>&1 && break; sleep 0.5; done
node .claude/skills/run-app/drive.mjs http://localhost:5178 "$SHOTS"
echo "EXIT=$?"
pkill -f 'vite.*5178' 2>/dev/null
```

The driver prints `PASS`/`FAIL` per check and exits non-zero if any fail. It
also fails the run if the page logs any runtime error (`pageerror` /
`console.error`).

## Look at the screenshots

Passing DOM checks is necessary but not sufficient — **open the screenshots**
in `$SHOTS` and confirm the UI actually looks right (Tailwind applied, no blank
frames):

- `00-home` — the module home screen
- `01-lesson-intro`, `02-binary-octet`, `03-bit-boundary` — early lesson blocks
- `05-calculator-binary` — the subnet calculator with its live binary view
- `04-interaction-correct` — the multiple-choice gate after answering
- `06-lab` — the three-panel lab layout on first load
- `07-lab-config` — after clicking R1 and configuring an interface
- `08-console` — console output (`show ip route`, `ping`)

## What the driver covers

Home: lists modules, opens the subnetting module.
Lesson: intro text → binary foundation → interactive octet (toggles a bit, checks the challenge goal) →
bit-boundary visualizer (slider borrows bits) → animation (steps via Next) →
subnet calculator (asserts the binary view + live recompute on prefix change) →
multiple-choice (asserts Continue is gated, then unlocked
by the correct answer) → bridge text → **Finish**. Lab: asserts the lesson→lab swap, the
three panels (mission + `.react-flow` canvas + console), clicking a node opens
the config panel, and the console reflects the live topology after editing an
interface.

## Notes / gotchas

- Tailwind v4 is wired via `@tailwindcss/vite` in `vite.config.ts`; `index.css`
  is just `@import "tailwindcss";`. If the UI renders unstyled, that wiring is
  the first thing to check.
- Text selectors use `{ exact: true }` where a phrase (e.g. "Network address")
  also appears as a substring in nearby prose — otherwise Playwright strict
  mode throws on multiple matches.
- Screenshots default to `./playwright-shots`; pass a scratch dir to keep them
  out of the repo. They are not meant to be committed.
