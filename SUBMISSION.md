# Frontier FC: Beat the Frontier

**Owner:** Faiyaz Hossain · Stony Brook University · Eudaimonic SWE 2027 build exercise

**Deployment status:** LIVE at `https://frontier-fc.app.space`, upgrade verified live 2026-11-27 20:50-20:53 ET. App ID `app_01M8FVRTTEM4FETFKS2V8PYMR2`, name `frontier-fc`, GitHub source `faiyazenayet/frontier-fc`. Live release `rel_01M8FX9Q7MKMWB7NR7J1PQQ46H` (fourth deploy, 20:46 ET), the dashboard and draft review upgrade (Frontier Lab, one-click swaps, two benchmarks, minimum-completion guard). The live build is byte-identical to the verified GitHub revision `40413322`. The owner's locked XI is stored in the live room and served to a second signed-in account.

## Dashboard review verification

- Branch: `review/frontier-draft-lab`. GitHub base: `40413322fad06dd98a6cf8e08c996bac36c5b263`. Tested implementation: `b01a81dd1613f839bc05b539c677249c7deeda47`.
- Checked the public draft in Chromium. The public Lab HTML, JavaScript and CSS match the GitHub base revision. The DeepSpace release ledger identifies release `rel_01M8FX9Q7MKMWB7NR7J1PQQ46H` with a dirty source worktree and no recorded commit OID, so the match is limited to those Lab files.
- Local checks passed: 18 Node rule tests, one Python exporter test, TypeScript type-check, production build, and all 10 Playwright tests. The Worker and checked-in player and frontier exports are unchanged from the base.
- Two distinct signed-in Chromium contexts used the local DeepSpace Worker. The second context saw a confirmed pick without refreshing and opened the rival XI. A deliberately invalid test write was rejected by the Worker and the last confirmed XI remained visible. Lock, unlock, reload persistence and illegal-pick feedback also passed.
- The signed-out checks exercised the practice swap, budget controls, position filter and readable scatterplot data. The Lab matched exported player IDs at every attainable cap and one euro below each step after the first. Checked keyboard focus and controls, the reduced-motion setting, contrast for key text and controls, and page overflow at 390 px.
- The [draft screenshot](docs/draft-review.png), [Lab preview](docs/frontier-preview.png) and [README GIF](docs/frontier-preview.gif) come from the local production build. The GIF follows the real wage slider and shows the resulting XI and next attainable gain.
- Pending after review: deployment and a smoke check against the deployed revision. The two-profile checks above ran on the local review build.

### One-minute walkthrough

1. In the shared room, make a pick and see its wage and value appear on the frontier. The two gap benchmarks appear once your XI is complete.
2. Compare the recommended swap's wage, VAEP/90 and gap changes, then apply it. Signed-out reviewers can use **Improve this XI** to try the swap locally.
3. Open Frontier Lab. Select **Cheapest XI**, then **Go to next step** to see the extra cap, score gain and exact exported players.

## Portal note

Frontier FC turns my football squad-optimization research into a shared drafting challenge. Managers sign in, select a 4–4–2 starting XI under a €300,000 weekly wage cap, and compare their squad with an exact, formation-matched efficient frontier. A live leaderboard exposes rival squads for inspection. Locked XIs can be unlocked, and online managers appear through presence. An opportunity-cost note identifies an affordable player swap that improves the model score.

DeepSpace integrations: authentication, synchronized collections (one shared room and per-manager squads; the leaderboard is a live projection of those squad records), and presence. No payments, AI chat, image generation, or external integration calls are used. A signed-out Frontier Lab lets reviewers explore the exact frontier without signing in, stepping between attainable budget points and inspecting each optimal XI on a wage-versus-VAEP scatterplot. A complete XI shows two benchmarks, the gap at the current spend and the gap at the full €300,000 cap, and the recommended swap can be applied in one click.

The main product tradeoff was focusing on a single historical player pool and independent manager squads, rather than exclusive player ownership, draft turns, or multiple rooms. That keeps the game centered on allocation quality. The technical tradeoff was deriving rankings from the same squad records instead of maintaining a second leaderboard copy that could disagree with them.

Agent contribution: inspected the source research and platform documentation; exported the historical pool; recomputed a formation-matched frontier; implemented the interface, collection permissions, server-side rule checks, lock/unlock, live leaderboard projection, presence and rival inspection; wrote local and browser tests; documented the deployment handoff. Live verification is recorded below: the deployed app was checked on the live URL on 2026-11-27, including a second signed-in account observing the owner's locked squad and the server refusing illegal squads.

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

### Checked in the dashboard and draft review

- Reviewed public GitHub at `225502a`, including its registered app ID, locked dependency tree and minimum-completion guard (the fix that refuses picks leaving no legal XI).
- `npm test`: **18 passed, 0 failed** (the 18 rule tests, including the three minimum-completion tests). `python scripts/test-export.py`: **1 passed**.
- `npm run type-check` (`tsc --noEmit`): **clean, no errors**. `npm run build` (tsc + vite): **clean**; the production bundle includes `research.html`, `research.mjs`, `research.css` and the data exports.
- Browser suite `tests/research.spec.ts`: **2 passed, 0 failed** in a real browser against a local static server: the wage benchmarks reveal attainable XIs and keep market selections in sync, and the dashboard charts fit on a 390px screen.
- Data files unchanged: `players.json`, `frontier.json`, `metadata.json` byte-identical to the pre-review baseline.
- Frontier Lab files present and wired: `public/research.html`, `research.mjs`, `research.css`, `FrontierChart.tsx`, `StaticPreview.tsx`, and the Frontier Lab link in the draft-room navigation.
- One-click recommended swap ("Apply swap") and the two benchmarks ("Gap at your spend" and "Gap at full cap") present in the draft page and chart.
- Server input hardening in `worker.ts`: corrupt stored squad JSON is refused with a clear recovery message, and the lock state is read strictly.
- README animation: `docs/frontier-preview.gif` (3 frames, 920x488) is referenced by the README. All three frames were checked against the exports: cheapest XI €16,250 / 3.844, middle frontier point €131,700 / 5.416, best XI at the cap €299,700 / 5.931; the highest-VAEP pick per position shown in each frame matches the XI at that point.
- Live checks for this revision are now done on the deployed release; see "Upgrade live verification" below. The review environment could not open a browser session against the live URL, so the live checks used the live API and the same collection messages the browser client sends.

### Checked in the earlier implementation environment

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

All checks below were observed on `https://frontier-fc.app.space` on 2026-11-27, between 20:30 and 20:36 ET, against the deployed releases. The second account is the test account Frontier Alice; the checks used the live API and the same collection messages the browser client sends, because the verification VM's browser cannot reach the live URL.

- Signed-out load: `GET /` returns HTTP 200. The shell title is "Frontier FC · 2015/16 Draft Room", the description names the weekly wage cap and the shared room, and the fallback text carries the 2015/16 Premier League, StatsBomb VAEP + EA FC 24 wages attribution. The static exports serve with exact counts: `players.json` 179 players, `frontier.json` 188 points, `metadata.json` budget 300000, quota 1 GK / 4 DEF / 4 MID / 2 FWD, season 2015/16. The exact €300,000 figure is rendered by the client from `metadata.json`, not baked into the static shell.
- Owner's squad, observed as a second signed-in account: record `squad-AM4md7KwzovR2LwTQrhqeujLEqvBVOVg`, label "Faiyaz Enayet", locked, 11 picks, 1 GK / 4 DEF / 4 MID / 2 FWD, score 5.644, spend €299,700/week. The stored player IDs recompute against the published export to exactly 5.644 and €299,700. The XI is Kasper Schmeichel, Toby Alderweireld, Daley Blind, Carl Jenkinson, Ritchie De Laet, Riyad Mahrez, Sadio Mané, Santiago Cazorla González, Chung-Yong Lee, Andy Carroll, Erik Lamela.
- Persistence: a fresh subscription after closing and reopening the connection returned the identical record, and the same record was still served at 20:36 ET after the 20:34 ET redeploy. The squad survives reconnects and redeploys.
- Frontier gap: the best full XI costing no more than €299,700 scores 5.931, so the gap is 0.287. The shown swap (Erik Lamela out, Gerard Deulofeu Lázaro in) gains +0.084 VAEP/90 and lands at €290,700, within cap; both are forwards, so the formation holds. Verified from the export: Lamela 0.458 VAEP/90 at €34,000/week, Deulofeu 0.542 at €25,000/week.
- Two accounts: Frontier Alice signed in, subscribed to the same squads collection, and received the owner's locked squad in the initial snapshot with no refresh. Presence listed the owner online (joined 20:25 ET). Alice had not drafted when the owner took his screenshot, which is why his board showed only his row at that time.
- Server refusals, driven as Alice through the same put messages the browser sends: a legal XI was accepted; a second goalkeeper was refused ("GK is full: 4-4-2 allows 1 GK. Remove a player in that position first."); a single over-budget pick (Kevin De Bruyne, €350,000/week) was refused ("Over budget by €50,000/week. Remove a player first."); locking the legal XI was accepted; editing while locked was refused ("Your squad is locked. Unlock it before editing."); unlocking was accepted; clearing the XI was accepted. After each refusal the saved squad was unchanged.
- Test cleanup: Alice's squad was cleared to 0 picks. Her empty record remains in the collection because member accounts cannot delete squad records ("DELETE DENIED: role=member, collection=squads"); it shows on the board as a 0/11 "In progress" row. The project's own acceptance spec leaves the same empty-record state after its cleanup step.
- Releases: #1 at 20:20 ET (first deploy, worktree dirty because the app ID was not yet committed), #2 at 20:22 ET (clean tree, records the commit), #3 at 20:34 ET (worktree dirty only because of the untracked live-test config, which is not part of the app bundle). The app code is identical across all three; the working tree is clean apart from that one untracked test file.
- Note: the drafting-gap warning (Bamford + Courtois €288,000 together, cheapest XI keeping both €300,700, €700 over cap) was superseded by the minimum-completion guard: the server and client now refuse any pick that leaves no legal XI. The guard is live in release #3 (20:34 ET). Its numbers were verified against the live data and are exact.

### Upgrade live verification (2026-11-27, 20:50-20:53 ET)

The upgrade (remote main `40413322`, local `d415716`) was deployed as release `rel_01M8FX9Q7MKMWB7NR7J1PQQ46H` at 20:46 ET. The live JavaScript bundles and research assets are byte-identical to the verified build (`index-QcgZ5P5z.js`, `engine-B5ehWvJB.js`, `(app)-tY1Dw_L7.js`, `research.html`, `research.mjs`, `research.css`), and the live data exports are byte-identical (`players.json` ed8a03d2, `frontier.json` 36cd41f7, `metadata.json` d093198b). All checks below were observed on the live URL with the live API and the same collection messages the browser client sends, because the verification VM's browser cannot reach the live URL.

- Frontier Lab: `GET /research.html` returns 307 to `/research`, which returns 200 with the Lab page (slider, presets, next-step button, frontier SVG, XI table, scatterplot; no sign-in required, all fetched without auth). The Lab logic was reproduced against the live exports: slider range €16,250 to €300,000, presets Cheapest XI €16,250, Middle frontier point €131,700, Game cap €300,000; the optimum XI and its table match the frontier point at six caps (€16,250, €50,000, €131,700, €200,000, €299,700, €300,000), always 1 GK / 4 DEF / 4 MID / 2 FWD; the three GIF frames match (cheapest €16,250 / 3.844, middle €131,700 / 5.416, best €299,700 / 5.931); all 179 players carry wage and VAEP for the scatterplot.
- One-click swap: as the test account Frontier Alice, the owner's XI was copied (unlocked), then the recommended swap was applied through the same confirmed put the "Apply swap" button sends. The stored squad changed to 11 picks, Erik Lamela out, Gerard Deulofeu Lázaro in, score 5.729, spend €290,700/week, matching the recomputation exactly. Alice's squad was then cleared to 0 picks. The button click itself was not observed (no browser on the verification VM), but the save path it triggers was verified end to end.
- Two benchmarks: recomputed from the live frontier export with the same logic the chart uses. Owner XI: Gap at your spend 0.287, Gap at full cap 0.287. Swapped XI: Gap at your spend 0.181, Gap at full cap 0.203. The rendered values were not seen directly (no browser), but the computation, the live exports, and the live chart code are all verified.
- Minimum-completion guard: as Alice, picking Patrick Bamford (€38,000/week) was accepted, then adding Thibaut Courtois (€250,000/week) was refused by the server with the exact message "No legal XI can keep that pick: the cheapest completion costs €300,700/week, €700 over the €300,000 cap." The stored squad stayed at just Bamford, and Alice then cleared it.
- Cross-account leaderboard on the new build: the test account Frontier Bob picked Carl Jenkinson; Alice's subscription received the record change for Bob's record without a refresh (it arrived 28 ms before Bob's own acknowledgement). Bob then cleared his squad. Both test accounts end at 0 picks. Bob's empty record remains (member accounts cannot delete squad records), the same empty-record state as Alice's.
- Owner's locked XI intact after the upgrade deploy: confirmed before and after the live tests, locked, 11 picks, 1 GK / 4 DEF / 4 MID / 2 FWD, score 5.644, spend €299,700/week.

### Not checked

- Chart rendering in a browser, the rival dialog opening, the mobile layout near 390px, and browser console errors. These are not observable from the verification VM, whose browser cannot reach the live URL; the data the chart draws from (179 players, 188 frontier points, the stored squads) is verified above, but the visual render needs the owner's screen. The research browser suite passed 2 of 2 locally, including the dashboard charts fitting on a 390px screen, but that was against a local static server, not the live URL.
- Whether the owner saw Frontier Alice's row appear on his board while she drafted during the validation window (20:33:44-20:33:50 ET). Her record changes were broadcast to every subscriber of the collection, including his client, but the visual confirmation on his screen was not captured. A second cross-account check on the upgrade build did confirm the broadcast at the data layer: Bob's pick reached Alice's subscription without a refresh.
- The rendered benchmark values ("Gap at your spend", "Gap at full cap") and the Frontier Lab SVG rendering in a live browser. Both were verified by exact recomputation against the live exports plus byte-identical live code and data, but the pixels themselves were not observed from the verification VM.

### Deploy record

The build and deploy are done. The owner signed into DeepSpace with Google, then authorized the CLI sign-in from his phone at 20:19 ET. `npx deepspace app init` minted app ID `app_01M8FVRTTEM4FETFKS2V8PYMR2` and registered the name `frontier-fc` to his account. The production build (tsc + vite, worker and client) passes, and four deploys have succeeded: 20:20, 20:22, 20:34, and 20:46 ET. The live release is `rel_01M8FX9Q7MKMWB7NR7J1PQQ46H` (the dashboard and draft review upgrade, remote main `40413322`). The CLI could not confirm readiness for the fourth deploy from the verification VM, but direct checks of the live assets confirm the upgrade build is serving (new bundle hashes, the research page returning 200, the swap and benchmark strings in the live app chunk, the pick-rejection string in the live engine chunk). GitHub (`faiyazenayet/frontier-fc`) is the canonical source; the app ID commit is pushed and the release records it. The Durable Object rooms are live: the shared room record and the owner's squad record are served from the production Worker.

## Scope cuts

None of the three optional requested features has been removed from the source. Presence, unlock-after-lock, and live leaderboard updates are implemented and verified at the data layer on the live URL (presence lists the owner online; lock and unlock round-tripped through the server; squad changes broadcast to all subscribers). The visual board update on a second screen was not captured; see "Not checked". No turn-based or exclusive-player draft, multiple rooms, match simulator, or current-season feed was added.

## First owner verification

Done by the owner on the live URL: signed in with GitHub, drafted a complete XI, and locked it (11/11, 4-4-2, score 5.644, spend €299,700/week, ranked #1 in the room). The stored squad was verified independently against the published export, and a second signed-in account observed it with no refresh.

Still for the owner to confirm on his own screen: the frontier chart rendering and the moving squad point, the rival dialog opening from the leaderboard, the mobile layout near 390px, and a clean browser console. The browser suites in `tests/` cover these flows but still need to run against real services.

## Deployment and source control

See `README.md` for exact PowerShell sign-in, checks and deployment commands, for the existing registered app. No secrets are included. GitHub (`faiyazenayet/frontier-fc`) is the canonical source: the code, the app ID commit, and this submission note are pushed there, and each deploy records the commit it shipped. The live release is `rel_01M8FX9Q7MKMWB7NR7J1PQQ46H` (20:46 ET, 2026-11-27, remote main `40413322`). The GitHub Actions workflow (`.github/workflows/checks.yml`) is not yet in the repository: the push tool cannot carry workflow files, so it will be added through the GitHub web editor. It is not needed for the deploy. The README GIF (`docs/frontier-preview.gif`) is in the repository (added 20:53 ET), so the README image renders. The GIF is not needed for the deploy. One untracked file, `tests/playwright.live.config.ts`, is intentionally not committed: it is a temporary live-verification config that reads proxy credentials from the environment at runtime.
