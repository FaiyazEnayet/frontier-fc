# Frontier FC: Beat the Frontier

**Owner:** Faiyaz Hossain · Stony Brook University · Eudaimonic SWE 2027 build exercise

**Deployment status:** NOT DEPLOYED. No live URL has been verified. The intended first-choice address is `https://frontier-fc.app.space`; it is not a claimed working URL. If that name is unavailable, use `frontier-fc-draft`. The build is verified except for the production bundle step, which needs the server-minted app ID from `npx deepspace app init` under the owner's signed-in account.

## Portal note

Frontier FC turns my football squad-optimization research into a shared drafting challenge. Managers sign in, select a 4–4–2 starting XI under a €300,000 weekly wage cap, and compare their squad with an exact, formation-matched efficient frontier. A live leaderboard exposes rival squads for inspection. Locked XIs can be unlocked, and online managers appear through presence. An opportunity-cost note identifies an affordable player swap that improves the model score.

DeepSpace integrations: authentication, synchronized collections (one shared room and per-manager squads; the leaderboard is a live projection of those squad records), and presence. No payments, AI chat, image generation, or external integration calls are used.

The main product tradeoff was focusing on a single historical player pool and independent manager squads, rather than exclusive player ownership, draft turns, or multiple rooms. That keeps the game centered on allocation quality. The technical tradeoff was deriving rankings from the same squad records instead of maintaining a second leaderboard copy that could disagree with them.

Agent contribution: inspected the source research and platform documentation; exported the historical pool; recomputed a formation-matched frontier; implemented the interface, collection permissions, server-side rule checks, lock/unlock, live leaderboard projection, presence and rival inspection; wrote local and browser tests; documented the deployment handoff. Live verification is pending.

## Data and method

- Season: **2015/16 Premier League only**.
- Visible attribution: **2015/16 Premier League, StatsBomb VAEP + EA FC 24 wages**.
- Source repository: `https://github.com/FaiyazEnayet/efficient-frontier-fc`.
- Pinned revision: `f1abe1e5ff3fde0c75e78ce3eab6dcbb2dd7f8ca`.
- Player source: `runs/live/baseline_ratings_premier_league_v1.json`; 179 wage-matched players.
- Static exports: `public/data/players.json`, `frontier.json`, and `metadata.json`. Each displayed score and wage is a direct export value or arithmetic derived from those values.
- Budget: **€300,000/week**, the lowest published optimizer budget in `runs/five_leagues/results.json`; the original budget evidence is recorded in `data/budget-evidence.json`. The cap is applied to the requested XI game. A valid cheapest XI costs €16,250; the unconstrained highest-value XI costs €1,030,000, so the cap constrains optimization.
- Formation: exactly 1 GK, 4 DEF, 4 MID, 2 FWD.
- The ready-made default demo is Bundesliga across two seasons. It is excluded. The published EPL frontier is for 23-player squads and is also excluded from the game chart.
- XI frontier: 188 attainable Pareto points, computed by **exact Pareto dynamic programming**, with the same additive objective and binary player-selection constraints as the repository's MILP, specialized to 11 picks and exact 4–4–2 quotas. This is an explicitly documented implementation-method change from the requested repo-solver-or-greedy fallback: SciPy was unavailable, and an exact dependency-free solver preserves an accurate frontier. It is not a greedy approximation. The original repo optimizer is retained in `data/repo-optimizer.py`; `scripts/verify-repo-optimizer.py` can cross-check all values when SciPy is available. That cross-check has now been run and agrees on all 188 costs (worst difference 1.776e-15, float noise).
- Score: sum of player VAEP/90. It is not league-table points, expected match points, or current-season performance.
- Frontier gap: difference from the best full XI costing no more than the user's current spend. Shown only for a complete XI. No linear interpolation between attainable solutions.
- EA FC 24 wages are cross-era game-data proxies, not 2015/16 contracts. The pool is wage-matched, not a complete historical league roster. Tactical interactions and uncertainty are outside this score.

## Verification: exact record

### Checked locally

- Node v24.22.1; npm 11.21.3; DeepSpace CLI 0.44.2. The npm registry is reachable from the build environment.
- `npm install`: **351 packages installed clean**. The install scripts for esbuild and workerd were approved so their platform binaries install.
- `npm test`: **15 passed, 0 failed**. Covers source-value identity, source-file SHA-256, every exported frontier XI and its score/wage, formation caps, duplicate and unknown IDs, over-budget squads, size, incomplete lock, locked picks, live-total arithmetic, step lookup and partial-squad gap handling. Includes 1,000 deterministic sampled squad draws checked against the frontier where feasible.
- `python scripts/test-export.py`: **1 passed**, comparing the exporter's group solver with exhaustive subset enumeration for four group sizes on a small pool.
- `npm run type-check` (`tsc --noEmit`): **clean, no errors**.
- `python scripts/export-data.py`: produced 179 players and 188 frontier points.
- Data cross-check against an independent re-export from the pinned source revision: the project `players.json` is identical; the `frontier.json` points are identical (same 188 XIs, costs and values; only the field names differ); all 188 points reconstruct into valid XIs; all 179 player records match the source snapshot field for field; the ratings SHA-256 reproduces exactly.
- Original-solver cross-check, now run: the repository SciPy MILP agrees with the exported frontier on all 188 costs (worst difference 1.776e-15, float noise).
- Installed SDK inspection (deepspace 0.44.2): the server write-validation interception in `worker.ts` was checked against the real `RecordRoom` handler. Table names (`c_squads`, `_confirmed_writes`), column names, the `records.ack` failure format, the confirmed-write replay, and JSON array storage all match the installed SDK. There is no documented server-side validation hook, so the interception is the only way to enforce formation, budget and lock rules on the server. It is kept, not weakened.
- Inspected the repository metadata, original optimizer, player snapshot and budget evidence.

### Checked on the live URL

**Nothing. No deployment exists from this session, and no live acceptance criterion has been marked passed.**

### Not checked

- Production build (vite bundle step): blocked on the server-minted app ID; see below.
- Live signed-out load, OAuth sign-in, saved picks, server mutation refusals, lock/unlock persistence, frontier rendering or movement in a browser.
- Two distinct signed-in users observing updates without refresh; presence accuracy.
- Desktop/mobile visual rendering, keyboard operation and browser-console errors.
- Actual Worker startup against a live Durable Object.

### What still blocks the build and deploy

The production build stops at the app-ID gate: `wrangler.toml` holds the unset `__APP_ID__` placeholder, and the DeepSpace build plugin refuses to bundle without a valid server-minted ID. The ID is minted by `npx deepspace app init`, which needs the owner's signed-in DeepSpace account; no login has been performed from this environment. The earlier environment blockers are resolved here: the npm registry is reachable, dependencies install, and the CLI scaffold runs. The GitHub repository exists and is empty, ready for the push that must precede the first deployment. No login, account registration, app-name claim, or deployment has occurred.

## Scope cuts

None of the three optional requested features has been removed from the source: presence, unlock-after-lock and live leaderboard updates are implemented but unverified. No turn-based or exclusive-player draft, multiple rooms, match simulator, or current-season feed was added.

## First owner verification

After deployment, open the live URL in two **separate browser profiles** with two different accounts. Make a pick in the first and confirm its score and squad appear in the second without refresh. Two ordinary tabs in one browser profile share the same login and do not test two users.

Then complete an XI, attempt a second goalkeeper and an over-budget player, lock/unlock, reload, and compare the moving chart point and totals. Check the mobile layout and browser console. The browser suites in `tests/` cover these flows but still need to run against real services.

## Deployment and source control

See `README.md` for exact PowerShell sign-in, checks and deployment commands, including the fallback app name and commands to push after I create a GitHub repository. No secrets are included. A deploy without a GitHub remote permanently chooses DeepSpace as the deployment's source authority; a later GitHub push is a code copy. If GitHub should be the canonical source, create the remote and attach it before the first deploy.
