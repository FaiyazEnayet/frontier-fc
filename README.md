<p align="center"><img src="docs/readme-banner.svg" alt="Frontier FC: Premier League squad draft under a weekly wage cap" width="1200"></p>

<h1 align="center">Frontier FC</h1>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-795b1b?labelColor=24292f" alt="License: MIT">
  <img src="https://img.shields.io/badge/Node-24-183f30?labelColor=24292f" alt="Node 24">
  <img src="https://img.shields.io/badge/TypeScript-built%20with-3178C6?labelColor=24292f" alt="Built with TypeScript">
  <a href="#run-locally"><img src="https://img.shields.io/badge/CI-checks-526554?labelColor=24292f" alt="CI checks"></a>
</p>

<p align="center">
  <a href="https://frontier-fc.app.space/"><img src="https://img.shields.io/badge/Open-Draft-795b1b?style=for-the-badge&labelColor=f4edda" alt="Open Draft"></a>
  <a href="https://frontier-fc.app.space/research.html"><img src="https://img.shields.io/badge/Explore-Frontier%20Lab-183f30?style=for-the-badge&labelColor=f4edda" alt="Explore Frontier Lab"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/Run-Locally-526554?style=for-the-badge&labelColor=f4edda" alt="Run Locally"></a>
</p>

Frontier FC turns football squad optimization into a shared draft. Build a 4–4–2 for the 2015/16 Premier League under a €300,000 weekly wage cap, then compare your XI with the best attainable squad and other managers on the live leaderboard. Frontier Lab lets you explore which players a bigger budget buys and how much value they add.

<p align="center"><a href="https://frontier-fc.app.space/"><img src="docs/frontier-preview.gif" alt="The cheapest, middle and game-cap XIs on the weekly wage frontier"></a></p>

## Explore

The draft room shows open positions, weekly spending, remaining budget, and summed VAEP/90. Each manager builds an independent XI in the same room. The leaderboard shows incomplete and locked squads, and you can inspect a rival’s picks. For a complete XI, compare your score with the best XI at your current spend and at the full cap. When a legal upgrade is available, preview it and apply the recommended swap in one click.

Frontier Lab opens without sign-in. Use the wage slider or a preset to inspect the optimal XI at that cap. The market scatterplot shows weekly wage against VAEP/90 by position. The draft and Lab use the same exported player and frontier data.

<p align="center"><a href="https://frontier-fc.app.space/research.html"><img src="docs/frontier-preview.png" alt="Frontier Lab preview"></a></p>

<p align="center"><a href="https://frontier-fc.app.space/"><img src="docs/draft-review.png" alt="Draft room screenshot"></a></p>

## Evaluation

2015/16 Premier League, StatsBomb VAEP + EA FC 24 wages. The wage-matched pool contains 179 players, and the exact frontier has 188 attainable points.

| Benchmark | Weekly wage | Summed VAEP/90 |
| --- | ---: | ---: |
| Cheapest XI | €16,250 | 3.844 |
| Middle frontier point | €131,700 | 5.416 |
| Best XI at the €300,000 cap | €299,700 | 5.931 |
| Locked example XI | €299,700 | 5.644 |

The minimum-completion guard checks whether the cheapest possible XI that keeps a proposed pick still fits under the cap.

| Picks to keep | Weekly wage |
| --- | ---: |
| Bamford | €38,000 |
| Courtois | €250,000 |
| Cheapest complete XI keeping both | €300,700 |
| Amount over the cap | €700 |

## Method

Exact Pareto dynamic programming maximizes summed VAEP/90 with one goalkeeper, four defenders, four midfielders, and two forwards. VAEP estimates how on-ball actions change the chances of scoring and conceding. The draft sums each player’s value per 90 minutes. Each step on the frontier is an attainable XI, and the optimizer can leave wages unused between steps.

DeepSpace handles sign-in, live squad records, and presence. The server checks formation, budget, and lock state before confirming a save. The leaderboard derives its totals from stored player IDs and the same player export used in the draft.

## Run locally

Use Node 24, npm 11.6 or later, and Python 3.12.

```sh
npm ci
npm test
python scripts/test-export.py
npm run type-check
npm run build
npm run dev
```

The rule suite contains 18 Node tests, and the exporter has one Python test. Use `npm run test:e2e` for the Playwright smoke, API, collaboration, and research suites.

## Code and data

| Path | What it contains |
| --- | --- |
| [src/lib/engine.ts](src/lib/engine.ts) | Squad validation, totals, and frontier lookup |
| [worker.ts](worker.ts) | Server-side rules and DeepSpace integration |
| [public/research.html](public/research.html) | Frontier Lab |
| [public/data/players.json](public/data/players.json) | Player IDs, clubs, positions, ratings, and weekly wage proxies |
| [public/data/frontier.json](public/data/frontier.json) | Attainable wage steps and exact XI player IDs |
| [public/data/metadata.json](public/data/metadata.json) | Formation, cap, and pinned research provenance |

## Limitations

EA FC 24 wages are proxies for weekly cost. The pool covers wage-matched players from one season and one league, and the optimizer uses a fixed 4–4–2.

## License

[MIT](LICENSE).
