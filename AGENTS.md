# AGENTS.md: Chernoff Faces

Agent instructions (`CLAUDE.md` is a symlink to this file). Budget: 60 lines, checked in CI. Only what the code does not tell you.

React 19 + TypeScript + Vite single-page app: a Chernoff-face game, a face lab, and a CSV spending explorer. No backend. CI (`.github/workflows/ci.yml`) runs lint, unit tests, build, Playwright + axe, and deploys `dist/` to GitHub Pages from `main`.

## Commands

```bash
npm ci
npm run dev                       # local preview on :5173
npm run check                     # lint + vitest + tsc + vite build
npm run test:e2e                  # needs a build first; npx playwright install chromium once
```

## Layout

- `src/lib/`: pure logic, no React. Parsing, grouping, game rounds. Logic changes come with a test in the `*.test.ts` beside it.
- `src/components/Face.tsx`: the only place faces are drawn. Nine params in `0..1`, `0.5` is neutral.
- `src/components/game|explorer/`: UI only; keep logic in `src/lib/`.

## Boundaries (stop and ask first)

- No backend, analytics, external fonts, CDNs or other third-party requests: the e2e test fails on any non-local request, and the README promises data never leaves the browser.
- No new runtime dependencies beyond `react`, `react-dom`, `papaparse`.
- Keep the sample CSV synthetic. Never commit anyone's real spending data.
- TypeScript stays on 5.x until `typescript-eslint` supports 7 (Dependabot ignores TS majors).

## Gotchas

- Adding a feature: update `FEATURE_IDS` (types.ts), `FEATURES` and `NEUTRAL_FACE` (features.ts), draw it in `Face.tsx` with class `part part-<id>`, and add its `[data-focus]` rule in `styles.css`, or the highlight-on-hover breaks.
- Pupils follow the cursor through CSS variables set in `useLookAt.ts`, not React state, so large galleries don't re-render on pointer moves. Keep it that way.
- The blush uses the SVG `opacity` attribute; the focus-dimming CSS uses `:not(.part-x)` so it never overrides it.
- Colours only from the variables at the top of `styles.css`. Text needs >= 4.5:1 contrast in light and dark; axe fails CI otherwise.
- Animations must respect `prefers-reduced-motion` (the block at the end of `styles.css`).
- `base: './'` in `vite.config.ts` keeps asset URLs relative for the Pages subpath.
- ESLint caps complexity at 12 and files at 250 lines: split instead of disabling.

## How to work

- Write the least code that does it; match existing components and styles. Comments explain why, not what.
- Done means `npm run check` and `npm run test:e2e` ran and passed; for visual changes, look at the page in light and dark.
- Commit and push only when asked. Changes reach `main` through a PR using the template: verification receipts, what was NOT checked, AI assistance.
- Report exact commands and results; say "not run" when not run.
