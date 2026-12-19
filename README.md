# Chernoff Faces

**[▶ Play it in your browser](https://chaolin99.github.io/chernoff-faces/)**

**Can you read a face made of numbers?** A small game and a data explorer built on [Chernoff faces](https://en.wikipedia.org/wiki/Chernoff_face) (Herman Chernoff, 1973): each data point becomes a cartoon face, and each variable sets one feature: the smile, the eyes, the eyebrows.

![Hero: a Chernoff face whose eyes follow the cursor](docs/hero.webp)

## What's inside

| Part | What you do | What it teaches |
|---|---|---|
| **Spot the odd face** | Find the one face whose data differs. The difference shrinks every round, and you get 10 seconds per round. | Faces make outliers pop. At the end you see which features *you* noticed. They are not equally visible, which is the classic weakness of Chernoff faces. |
| **Read the face** | One face, four bar charts: which data drew it? Also 10 seconds per round. | Faces are good for "which one is unusual", poor for "how much". |
| **Face lab** | Nine sliders, one face. Hover a slider to highlight its feature. | How each variable maps to a feature. |
| **Your data** | Drop a spending CSV (or use the synthetic sample). One face per day, week or month; remap categories to features, or shuffle them. | The same data tells a different story depending on the mapping. |

![Spot the odd face: after a pick, only the feature that changed stays highlighted](docs/game.webp)

![Explorer: mapping on the left, a crowd of days, and the numbers behind the selected face](docs/explorer.webp)

CSV files are parsed in the browser and never uploaded. The page makes no third-party requests (the smoke test fails if it does).

## CSV format

```csv
Date,Category,Amount
3/3/2025,Coffee,4.50
2025-03-03,Groceries,$62.10
```

Headers are case-insensitive. Dates may be `YYYY-MM-DD` or `M/D/YYYY`; amounts may include `$` and thousands commas. Signs are dropped (a refund counts as money moved), and `M/D` order is assumed. Rows that can't be read are skipped and counted. See [`src/data/sample-expenses.csv`](src/data/sample-expenses.csv) (synthetic data).

## How it works

```mermaid
flowchart LR
  CSV[CSV file] -->|parse.ts| Rows[Expense rows]
  Rows -->|aggregate.ts: group by day/week/month| Buckets
  Buckets -->|scale each category by its max| Params["Face params (0..1 per feature)"]
  Mapping[Category → feature mapping] --> Params
  Params --> Face[Face.tsx SVG]
  Game[game.ts rounds] --> Params
```

Everything visual is one pure component, [`Face.tsx`](src/components/Face.tsx): nine numbers in, an SVG out. The game, lab and explorer only differ in where the numbers come from.

## Run it

Requires Node 22+.

```bash
npm ci
npm run dev          # http://localhost:5173
npm run check        # lint + unit tests + type-check + build
npm run test:e2e     # Playwright + axe (run `npx playwright install chromium` once)
```

Built with React 19, TypeScript, Vite, Papa Parse, Vitest and Playwright.

## AI use

Built with help from Claude (see `Co-Authored-By` trailers). The author reviewed every change. Agent instructions live in [`AGENTS.md`](AGENTS.md).

## License

[MIT](LICENSE)
