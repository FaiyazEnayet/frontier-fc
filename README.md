# Frontier FC

**Beat the Frontier.** A shared 2015/16 Premier League squad draft built for Faiyaz Hossain's Eudaimonic SWE 2027 exercise.

Historical scope: **2015/16 Premier League, StatsBomb VAEP + EA FC 24 wages**. The wages are modern game-data proxies, not historical contracts.

<p align="center">
  <a href="https://frontier-fc.app.space/">Play Frontier FC</a> ·
  <a href="public/research.html">Dashboard source</a> ·
  <a href="SUBMISSION.md">Data and verification</a>
</p>

## Explore the research dashboard

![Three benchmark XIs from the 2015/16 Premier League frontier](docs/frontier-preview.gif)

The animation replays three points from the committed frontier export. The interactive dashboard also shows a player-level wage/value scatterplot.

Open [Frontier Lab](https://frontier-fc.app.space/research.html) after deploying this revision. The dashboard reads the same versioned JSON exports as the draft. Move the wage cap to inspect an attainable 4–4–2 and filter the player market to see which picks the optimizer made at that cap. The optimizer may leave headroom at any cap between two attainable frontier steps.

## Current status

The owner reports a deployment at [frontier-fc.app.space](https://frontier-fc.app.space/). The reviewed GitHub revision `225502a` includes the registered app ID and rejects picks that leave too little money to finish an XI. The dashboard and draft improvements in this revision require a separate release. See [SUBMISSION.md](SUBMISSION.md) for verified checks and pending live checks.

## Run the checks

Use Node 24, npm 11.6 or later, and Python 3.12. From the checkout:

```powershell
npm ci
npm test
python scripts/test-export.py
npm run type-check
npm run build
```

For sign-in and real-time testing, use two separate usable DeepSpace test accounts in a development environment. The test accounts' squads are modified during the tests.

```powershell
npx deepspace auth whoami --json
npx deepspace test accounts list --usable
npx deepspace test run
npx deepspace test run all
```

## Release from the owner's checkout

1. Confirm the selected GitHub remote points to `FaiyazEnayet/frontier-fc` and the checked-in app ID matches the existing registered app.
2. Confirm `npx deepspace auth whoami --json` identifies the owner. If signed out, run `npx deepspace auth login` and complete browser OAuth.
3. Commit the reviewed changes and run `npx deepspace deploy` from the intended checkout.
4. Check the returned URL and complete the live acceptance checklist in [SUBMISSION.md](SUBMISSION.md).

Verify the signed-out page, public exports and dashboard in the deployed environment:

```powershell
$env:FRONTIER_LIVE_URL = 'https://frontier-fc.app.space'
npx playwright test smoke.spec.ts api.spec.ts research.spec.ts --config tests/playwright.config.ts
Remove-Item Env:FRONTIER_LIVE_URL
```

Use two separate browser profiles and distinct accounts for the live collaboration check.

## Design and rules

- One shared room; independent manager XIs. A player may appear in multiple managers' teams.
- Exactly 1 GK, 4 DEF, 4 MID and 2 FWD; €300,000 weekly cap.
- Server rejects invalid IDs, duplicates, over-budget or overfilled squads, incomplete locks, ownership spoofing and changes to locked players.
- Confirmed mutations; pick controls disable while saving or disconnected. UI totals update immediately, then reconcile with the server.
- The leaderboard derives its scores from live `squads` records and the bundled player export, not client-submitted totals. Equal scores break ties by lower wage, then stable record ID.
- `rooms` is immutable, `squads` is one-per-user-per-room, `users` keeps the platform's required schema. Anonymous visitors can read public squads but cannot write. Full profile data is private; the UI only exposes manager display names.
- Presence uses the DeepSpace presence room. No chat, payments, image generation or external integrations.
- Rival inspection, attainable step frontier, incomplete-squad distinction and opportunity-cost suggestions keep the focus on decisions rather than decorative statistics.

## Data regeneration and independent checks

```powershell
python scripts/export-data.py
npm test
python scripts/test-export.py
# Optional verification against the original repository solver:
python -m pip install numpy pandas scipy
python scripts/verify-repo-optimizer.py
```

The dependency-free exporter computes the exact 4–4–2 Pareto frontier. It has the same objective as the original repo optimizer, adapted from 23 players to eleven. This is documented explicitly rather than passing off the 23-player published frontier or a heuristic as the XI optimum. Source snapshot, budget evidence, pinned revision and SHA-256 are retained. See `public/data/metadata.json` and `SUBMISSION.md`.

## Project map

`worker.ts` holds verified identity routing, Durable Object bindings and squad-write validation. `src/schemas.ts` defines permissions and uniqueness. `src/pages/(app)/` supplies auth/record providers and the draft page. `src/lib/engine.ts` contains shared rules and arithmetic. `public/data/` is the inspectable static data contract. `tests/` contains deterministic checks and real-service Playwright suites.
