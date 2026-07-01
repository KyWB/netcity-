# Changelog

All notable changes to NetLearn are recorded here.

## [Unreleased] — 2026-07-01

First end-to-end vertical slice: the complete **Subnetting** module (interactive
lecture + hands-on lab), playable from a module home screen.

### Data & types

- `types/topology.ts` — network topology schema (nodes, interfaces, links).
- `types/lesson.ts` — lesson block union (`text`, `animation`, `interaction`,
  `calculator`, `reveal`, `binary-octet`, `bit-boundary`), plus `Lab`,
  `Objective`/`ObjectiveResult` (function validator + optional declarative
  descriptor), and `Module`.
- `modules/subnetting/` — lesson content, lab definition (pre-built topology,
  four objective validators), and the composed `subnettingModule`.
- `modules/index.ts` — module registry + `findModule`.

### Lecture

- `LessonPlayer` — block-by-block player, segmented progress bar, gating on
  interactions, Back/Continue navigation, `onComplete`/`onExit`.
- Blocks: `TextBlock`, `AnimationBlock` (read-only React Flow), `CalculatorBlock`
  (live subnet calculator **with binary view**), `InteractionBlock`
  (multiple-choice with per-option feedback), `BinaryOctetBlock` and
  `BitBoundaryBlock` (interactive binary/bitshift widgets, with optional
  challenges), shared `BitField` visualization and `ChallengeStatus`.

### Lab

- `LabLayout` (responsive three-panel), `MissionPanel` (objectives + collapsible
  hints + reset), `TopologyCanvas` (interactive React Flow + inline interface
  config), `ConsolePanel` (simulated `ping` / `show ip route` / `show arp`).
- `store/labStore.ts` — live topology copy, objective results, `hasEdited`
  gating (objectives stay neutral until first edit).
- `lib/subnet.ts`, `lib/validation.ts`, `lib/console.ts` — pure engines.

### Platform

- `store/progressStore.ts` — lesson/lab completion persisted to localStorage
  (Supabase-ready behind the same interface).
- `HomeScreen` + `App` router (home → lesson → lab), progress badges.

### Tooling & quality

- Tailwind v4 wired via `@tailwindcss/vite`.
- Vitest unit tests (23) for subnet math, console sim, and lab validators.
- `.claude/skills/run-app` — Playwright driver that walks the full flow
  (15 checks) with screenshots.
- Accessibility: aria labels on bit toggles / bit field / console, keyboard
  focus-visible rings.

### Known gaps / next steps

- Persistence is localStorage only — wiring Supabase needs project credentials.
- Only one module exists; the registry + home screen are ready for more.
- Lab link-drawing is disabled; deeper mobile-canvas and a11y passes pending.
