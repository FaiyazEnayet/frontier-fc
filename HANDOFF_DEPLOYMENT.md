# Frontier FC: implementation and deployment handoff

## Current owner update

The owner reports Frontier FC is deployed at [frontier-fc.app.space](https://frontier-fc.app.space). Public GitHub was inspected at `225502a`, which includes the registered app ID and the minimum-completion guard. This document preserves the original predeployment handoff below. For current verification status and the source repository, use `SUBMISSION.md` and `README.md`.

## Original handoff

You are taking over an **unfinished deployment task**, not a verified release. Finish and deploy the existing Frontier FC project under **Faiyaz Hossain's own DeepSpace account**. Do not spend the remaining deadline inventing a replacement product. Preserve the data provenance, rules and efficient frontier, resolve the platform integration, test with real services, and inspect the deployed URL before reporting success.

**Deadline:** Friday, November 27, 2026, **11:59 PM America/New_York (ET)**. This is Saturday, November 28, 2026, 04:59 UTC. Treat ET as the user-facing deadline.

**Project on this computer:** `C:\workspace\frontier-fc`

**Current state:** source files, historical exports, local rule tests and real-service browser specs exist. **Dependencies are not installed. The project has not compiled, started, rendered in a browser, authenticated a user, synchronized a real room, or deployed.** No live acceptance criterion has passed. Do not infer SDK compatibility from the successful dependency-free tests.

The project is a local Git repository on `main`, configured with author `Faiyaz Hossain <FaiyazEnayet@users.noreply.github.com>`. A local initial commit accompanies this handoff. Inspect `git log -1` and `git status` on arrival. **No remote exists; no GitHub repository was created.**

## Owner's requirements and decisions

Owner: Faiyaz Hossain, Stony Brook sophomore, CS + Applied Mathematics; GitHub `https://github.com/FaiyazEnayet`.

The owner wants an unusually distinctive, polished exercise with excellent execution. We compared directions in conversation and selected **Frontier FC / Beat the Frontier** for this deadline and platform. Its identity is a competitive allocation game built on his existing football research, with an honest optimization benchmark and visible rivals. Do not turn it into a generic fantasy dashboard or a static mock multiplayer demonstration.

The owner explicitly requested deployment **in his name and account**, no product or submission branding naming the coding assistant. The submission still honestly describes the generic agent contribution, as originally requested. Keep attribution to Faiyaz Hossain in the product.

Authorized work includes installing the DeepSpace skill and SDK, authenticating through the owner's GitHub OAuth, scaffolding, implementing, testing, deploying, local commits, and supplying later push commands. He will complete browser OAuth himself. **Never request a password, create an agent-owned hosting account, create a GitHub repository, put secrets in source, or send portal submissions on his behalf.** There are no payments, prizes, stakes or financial transactions in the game.

Required DeepSpace features: authentication, collections with live sync, presence. No payments, AI chat, image generation, or unrelated integrations. Use the documentation and actual installed types/CLI help as the authority.

App subdomain preference: `frontier-fc`, then `frontier-fc-draft` if taken. Neither is currently claimed by this session. Do not present `https://frontier-fc.app.space` as a working deployment until deploy returns it and it has been opened successfully.

## What blocked the first environment

These commands were actually attempted:

```text
npx -y skills@latest add deepdotspace/deepspace-skill -y
npx --yes --fetch-timeout=15000 --fetch-retries=0 skills@latest add deepdotspace/deepspace-skill -y
npx --yes --fetch-timeout=10000 --fetch-retries=0 deepspace auth whoami --json
npx --yes --fetch-timeout=10000 --fetch-retries=0 create-deepspace@latest frontier-fc --template public-board
```

The bounded attempts failed with:

```text
npm error code ENOTFOUND
npm error syscall getaddrinfo
npm error network ... getaddrinfo ENOTFOUND registry.npmjs.org
```

`npm run build` was also attempted before dependencies existed; it failed with `vite is not recognized`. The build script has since been strengthened to run `tsc --noEmit && vite build`, but it has not been run successfully. Do not call this a production build.

Browser access to `https://deep.space` was attempted through the provided browser tool and refused by its approval gate: user declined browser network access. A request to allow browser access or choose local-only delivery was then presented; no explicit selection granting that access was received. **Do not bypass that refusal through another browser surface, raw browser commands or a remote execution workaround. Obtain fresh permission if this restriction remains applicable.** The owner subsequently asked for this handoff to another implementation agent.

Public repository retrieval and documentation reading worked through connected tools. Consequently, the official skill was read and copied into `.agents/skills/deepspace/SKILL.md`, and the app structure/auth/provider/test patterns were adapted from the official DeepSpace scaffold source. **The npm installer and scaffolder did not complete successfully.** This is the first platform integration issue to resolve, not a detail to conceal.

No OAuth session, app registration, server-minted app ID, deployed worker, deployment secret, app-name reservation, remote repository or remote commit was produced. `wrangler.toml` retains the legitimate scaffold placeholder `__APP_ID__`; it is not a minted ID.

## Product behavior to preserve

### Draft

- One shared historical room, identified by `premier-league-2015-16`.
- Each signed-in manager maintains their own XI. **Player ownership is not exclusive across managers.** No turn taking or auction was requested or implemented.
- Exactly **1 GK, 4 DEF, 4 MID, 2 FWD**.
- Weekly wage cap **EUR 300,000**.
- Block unknown players, duplicate players, extra players, position overfills and excess wage. A failed pick must leave the saved squad intact and explain the reason.
- Running summed player VAEP/90, weekly wage and remaining wage.
- Lock requires a complete valid XI. Unlock is available. Editing locked players is rejected on the server, not just disabled in the UI.
- Confirmed mutations; disable writes while saving or before the record connection is ready. Pending UI totals are optimistic, but only server-accepted state counts as saved.

### Differentiating experience

- Exact attainable frontier for **the same 4–4–2 XI and pool**, with the current squad point moving after picks.
- Other managers' points on the chart, with names and totals in tooltips.
- Full-XI gap at the manager's **actual spend**, not only the overall cap.
- No misleading gap between an incomplete squad and an optimized full XI. Partial points still move; gap stays unavailable until 11 players.
- An opportunity-cost note identifies the highest-gain **single same-position swap** affordable within the overall cap. It is a suggestion, not an automatic pick and not a claim to solve the manager's constrained preferences.
- Click a leaderboard row to inspect that rival's pitch and detailed roster.
- Online manager indicator uses the DeepSpace presence room, not a fabricated participant count.

### Leaderboard

Ranks by summed exported VAEP/90, descending. Equal scores break ties by lower wage, then stable record ID. Incomplete, complete-unlocked and locked states are explicitly marked. The leaderboard is a **live projection of the `squads` collection**; there is no duplicate writable score table. This is intentional: all scores are recomputed from exported player IDs, so a client cannot submit a fabricated score or stale leaderboard total.

The original request said collections for rooms, squads and leaderboard. The current implementation uses actual `rooms` and `squads` collections and derives the leaderboard from live squads. This interpretation is documented in `SUBMISSION.md`. If you choose to add a separate leaderboard collection, preserve one authoritative squad record and make scores server-derived; avoid a two-write consistency problem merely to introduce another collection name.

## Data provenance: do not substitute the default demo

Repository: `https://github.com/FaiyazEnayet/efficient-frontier-fc`

Pinned source revision: `f1abe1e5ff3fde0c75e78ce3eab6dcbb2dd7f8ca`.

| Local file | Original source / meaning |
| --- | --- |
| `data/source-premier-league.json` | `runs/live/baseline_ratings_premier_league_v1.json` |
| `data/repo-optimizer.py` | `src/effc/portfolio/portfolio.py` |
| `data/budget-evidence.json` | Original `budgets_eur`, configuration metadata and pinned source URL from `runs/five_leagues/results.json` |
| `public/data/players.json` | 179 source players mapped to the app's public field names |
| `public/data/frontier.json` | 188 attainable XI frontier points with constituent player IDs |
| `public/data/metadata.json` | Season, attribution, budget, method, source SHA-256, pinned revision, limitations |

The source snapshot explicitly states **English Premier League 2015/2016, 380 matches, EA FC 24 wages**. Feature version is 4. The 179 players are the **wage-matched historical subset**, not every player who appeared in the league.

Public player mapping:

| App field | Source field |
| --- | --- |
| `id` | `player_id` |
| `name` | `player` |
| `club` | `team` |
| `position` | `pos_group` |
| `vaep` | `vaep_per90` |
| `weeklyWage` | `wage_eur` |

Every displayed player rating and wage must remain an exact export value, with rounding only for display. Squad totals, remaining budget, chart coordinates, gaps and swap gains must be arithmetic from the exports. Never add fabricated player values, placeholder managers, random sample squads or current-season claims to make the app look populated.

**Important rejected inputs:** `demo/players.csv`, `demo/meta.json` and `demo/frontier.csv` currently describe Bundesliga across two seasons and a 4–3–3/23-player research workflow. They do not match this product. The published EPL research frontier also concerns **23 players**, so it cannot fairly benchmark an XI.

The UI attribution is exactly: **2015/16 Premier League, StatsBomb VAEP + EA FC 24 wages**. Wages are EUR/week from EA FC 24 and **are not 2015/16 contracts**. The score is summed player VAEP/90, **not predicted league points, match results or a current-season forecast**.

Budget provenance: the research publishes EUR 300,000, 500,000 and 700,000 caps; the smallest is used here. `export-data.py` reads that evidence to set the budget. The minimum-cost valid XI in this pool costs **EUR 16,250/week**. The unconstrained highest-VAEP XI costs **EUR 1,030,000/week**, so EUR 300,000 is a meaningful restriction.

### Exact XI frontier implementation and requested-method deviation

`scripts/export-data.py` implements dependency-free exact Pareto dynamic programming. It computes per-position count-constrained Pareto states and combines the four groups under the cap. Each point records an actual attainable XI. Lower-cost, no-lower-value states dominate more expensive alternatives with the same processed-player/count state, so pruning preserves the optimum.

This matches the original MILP's **additive score objective and binary selection constraints**, specialized to eleven players and quotas summing to eleven. It is not the original SciPy solver and is not a greedy heuristic. The original instruction named the repo solver or greedy fallback. **This is a deliberate implementation-method deviation, documented in the UI metadata and submission:** SciPy was unavailable and exact dynamic programming avoided knowingly publishing an approximate frontier.

Best completion path: when dependencies/network allow, run the included original-solver cross-check:

```powershell
python -m pip install numpy pandas scipy
python scripts/verify-repo-optimizer.py
```

It calls the retained repository `select_squad` with `squad_size=11` and `quota={GK:1,DEF:4,MID:4,FWD:2}` for every exported wage. Since the quota sum is eleven and squad size is eleven, the repo's minimum quotas enforce the exact formation. **This cross-check has not been run.** If the owner requires the original solver to generate the JSON, adapt the exporter to call it and regenerate rather than pretending the current DP exports came from SciPy.

The source repository's software license is MIT; the official scaffold is Apache 2.0. Licenses/notices are included. Third-party data retains its own terms. Source provenance notes mention StatsBomb branding obligations; current UI provides text and a source link, **not an official logo asset**. Check and complete the required source attribution before final publication. No payments or commercial dataset product is intended.

## File-by-file implementation map

| File | Purpose / review focus |
| --- | --- |
| `package.json` | Node 24, npm >=11.6, DeepSpace pinned to 0.44.2; dependencies not installed |
| `wrangler.toml` | App name, unset app ID, two SQLite Durable Objects, assets-first routing exceptions |
| `vite.config.ts` | React, Generouted, Cloudflare Vite plugin, DeepSpace build-time app ID injection |
| `worker.ts` | Auth proxy/OAuth callback, verified JWT room routing, scope restrictions, immutable room seed, server squad checks |
| `src/constants.ts` | Display name, build-injected immutable `APP_ID`, `SCOPE_ID=app:${APP_ID}` |
| `src/schemas.ts` | Immutable rooms, per-user squads, uniqueness and read/write rules |
| `src/schemas/users-schema.ts` | Required platform users schema; private full-profile reads |
| `src/main.tsx` | File-routed React SPA entry |
| `src/pages/_app.tsx` | Root route shell, route error fallback and loading fallback |
| `src/pages/(app)/_layout.tsx` | Auth resolution, public anonymous reads, record scope, surfaced write errors |
| `src/pages/(app)/index.tsx` | Main draft UI, filters/search/sort, writes, live leaderboard, presence, rival dialog, upgrade note |
| `src/pages/(app)/home.tsx` | Same app at `/home`, compatible with default platform landing patterns |
| `src/components/StaticPreview.tsx` | Historical data visible while auth resolves; not fake interactive auth |
| `src/components/Pitch.tsx` | Responsive 4–4–2 pitch, selected players/removal, rival read-only mode |
| `src/components/FrontierChart.tsx` | SVG attainable-step frontier, own/rival points, full-XI gap |
| `src/lib/engine.ts` | Shared player lookup, validation, totals, frontier lookup, formatting |
| `src/styles.css` | Cream/forest/lime editorial football identity, responsive layouts, focus styles, reduced-motion support |
| `scripts/export-data.py` | Reproducible exact export with no third-party dependency |
| `scripts/test-export.py` | Small-pool exhaustive check of the group DP |
| `scripts/verify-repo-optimizer.py` | Optional independent agreement check against original SciPy MILP |
| `scripts/rename-app.mjs` | Switch between the two authorized subdomain labels; never resets immutable app ID |
| `tests/engine.test.mjs` | Native Node tests running shared TypeScript rules through Node 24 stripping |
| `tests/smoke.spec.ts` | Real signed-out loading, data/chart/auth UI and mobile overflow specs |
| `tests/api.spec.ts` | Static export equality, closed mutation API and invalid scopes |
| `tests/collab.spec.ts` | Two-user live update, XI creation, lock/unlock, persistence, formation/budget feedback |
| `tests/playwright.config.ts` | Real local server or optional `FRONTIER_LIVE_URL` target |
| `SUBMISSION.md` | Portal note plus explicit checked/not-checked record; must update after actual deployment |
| `README.md` | Owner-facing commands, architecture, source authority and push instructions |

## Server behavior and security boundaries to verify

The client never saves VAEP totals or wages. It saves only `userId`, `roomId`, `playerIds`, `locked`, `label`. Exported data determines all displayed metrics.

The `squads` schema binds user ID to authenticated identity, makes it immutable, uses it for ownership, and enforces unique `(roomId,userId)` pairs. Member **and admin** write rules allow editing only their own squad. Anonymous/viewer writes are denied. User profile mutation is disabled. `rooms` is read-only and seeded once from the server.

`AppRecordRoom` extends the SDK and intercepts `core.put` for squads. It derives the actor from the SDK's WebSocket attachment, merges with current stored IDs/lock state, checks ownership, canonical room, allowed fields, formation, budget, duplicates and complete-lock rules. SDK handlers still perform their own RBAC, uniqueness, coercion and confirmed-write processing. The override serializes frames through a promise queue, and recognizes prior confirmed-write ledger entries so accepted retries are not rejected merely because the squad later locked.

**High-priority integration risk:** this custom validation reads SDK-owned SQLite table/column names and the confirmed-write ledger. The names and wire ACK format were checked against the official source, but **not a running installed SDK**. After installing, inspect the actual version/types and test this boundary against real forged writes. If the installed SDK has a documented validation hook, prefer that over coupling to private storage. Never weaken validation or ownership merely to make the UI appear to save.

No raw records/tools endpoint, generic agent bridge or debug proxy is mounted. The subclass disables debug routes. Auth proxy routes remain available; unknown `/api/*` returns JSON 404. Record WebSockets are restricted to the primary app scope. Presence is restricted to the room scope and requires a verified signed-in user. Client-supplied user identity is passed through the SDK's identity-scrubbing helper, not trusted query parameters.

Explicitly test:

1. Anonymous `core.put` rejection.
2. Another account cannot edit or impersonate the owner of a squad, including the app owner/admin.
3. Unknown player IDs, duplicate IDs, fifth defender, second keeper, twelfth player and over-budget array rejection.
4. A complete squad may lock; a partial squad may not.
5. A locked squad cannot change player IDs even if the same request sets `locked=false`; first unlock the unchanged roster.
6. Repeated confirmed-write request IDs do not duplicate rows or produce a wrong denial.
7. Reconnect/reload restore the server squad and consistent leaderboard totals.
8. Two tabs for the same account do not create duplicate squads; two distinct accounts remain independent.
9. No entry path bypasses the custom write checks. Keep API tools/debug/agent paths closed unless validation moves to a universal enforcement hook.

## Exactly what passed locally

Runtime available: Node **v24.21.0**, npm **11.19.0**, Python **3.12.5**. System Python has no numpy/pandas/scipy installed.

Executed successfully:

```powershell
python scripts/export-data.py
npm test
python scripts/test-export.py
node --check src/lib/engine.ts
node --check worker.ts
node --check scripts/rename-app.mjs
```

- Export: 179 players, 188 exact frontier points.
- Node suite: **15 passed, zero failed**. Source SHA-256 and every rating/wage/position/name/club match; all frontier members reconstruct with correct formation, cost and score; invalid picks/locks/totals/step lookup/partial gaps checked. The suite also draws 1,000 deterministic random XIs and checks feasible draws do not exceed the exported frontier.
- Python suite: **one passed**, exhaustively checking small-group selections for cardinalities 1 through 4 against the DP.
- Node syntax checks passed. These do **not** replace TypeScript type checking, JSX compilation, Worker startup or browser checks.

Not executed successfully: dependency installation, TypeScript check, production build, any Playwright spec, authentic CLI scaffold, live OAuth, real collections/presence, live deployment, mobile/desktop visual inspection or original MILP agreement.

## Finish in this order

### 1. Establish a functioning environment and the correct account

Read `.agents/skills/deepspace/SKILL.md` and `https://docs.deep.space/llms.txt`. Use current official `.md` pages for authentication, project structure, data model, permissions, realtime, testing, source control and deployment. The docs are authoritative, not this handoff.

```powershell
Set-Location C:\workspace\frontier-fc
git status --short
git log -1 --oneline
node --version
npm --version
npx -y skills@latest add deepdotspace/deepspace-skill -y
npm view deepspace version
npm install
npx deepspace auth whoami --json
```

If signed out, start `npx deepspace auth login` and leave the foreground OAuth polling process running while Faiyaz completes GitHub authorization. Do not ask for a password or register a separate agent account. Recheck `whoami` before the first ID-producing operation. If a wrong-plane or other machine-readable refusal includes an action, follow that specific action rather than randomly reauthenticating or resetting IDs.

DeepSpace **0.44.2** was taken from the official SDK repository's package metadata; the npm registry could not be queried in this environment. Verify it is actually available. If template and published SDK differ, resolve the version mismatch using the current official scaffolder and types, not a blind version bump.

### 2. Reconcile the project with an authentic scaffold

The CLI scaffold never completed here. In a working environment, scaffold a **separate temporary sibling project** and compare infrastructure; do not overwrite the implementation directory or mint a second identity for this intended app.

```powershell
Set-Location C:\workspace
npm create deepspace@latest frontier-fc-template-check -- --template public-board
Set-Location C:\workspace\frontier-fc
npx deepspace add --list
npx deepspace integrations list
```

Read actual `--help` if CLI flags differ. The temporary scaffold is only for comparison; do not deploy/register it. Port required scaffolder/runtime changes into the actual project. Preserve its historical exports, rules and current identity placeholder. No external integration is required, so do not add a catalog item just to use one.

After `whoami` proves the owner account:

```powershell
npx deepspace app init --json
npm run type-check
npm run build
```

Let the platform mint/populate the app ID. Never invent it or use `--new-id` over an existing registered app just because another command fails.

### 3. Fix actual integration and rendering defects

Resolve compiler errors against the installed SDK. Especially check `RecordRoom` subclass/protected storage access, `PresenceRoom`, `DOBindings`, auth helpers, `useAuthStatus`, confirmed mutations and query envelope types. Verify static asset fallback returns real JS/JSON files with correct content types and does not return the SPA shell for missing chunks.

Inspect the app in a real browser at desktop and approximately 390px mobile width. The authored design has not been viewed; adjust spacing, overflow, chart legibility, pitch labels, dialogs and focus behavior based on observations. Google Fonts has fallback system fonts; bundle fonts or use system fonts if remote loading is unreliable. Do not generate decoration that distracts from the game.

Known review points: long historical player names, sticky table header, narrow player rows, static data during slow auth, pending-write reconciliation, sign-out/account changes, repeated lock/unlock, chart at zero wage, incomplete-XI copy, and user-visible failure messages. Remove any unsupported polish before weakening core behavior.

### 4. Run real tests and strengthen missing security coverage

```powershell
npm test
python scripts/test-export.py
npx deepspace test accounts list --usable
npx deepspace test run
npx deepspace test run all
```

Use two existing usable test accounts. If fewer exist, inspect `npx deepspace test accounts create --help` and provision only the shortfall privately. Never commit passwords or shared account stores. The platform's test fixtures are not hosting accounts and must not own the deployment.

The included browser specs use real platform services and distinct users. They do not mock auth, storage or realtime. Complete missing raw-WebSocket server-validation checks from the list above. `tests/collab.spec.ts` allows 120 seconds for the two-user path; its test managers' squads are cleared after use. Do not run destructive cleanup against real managers' squads.

If available, run `python scripts/verify-repo-optimizer.py` for independent original-solver agreement. Fix discrepancies before calling the curve exact.

### 5. Commit and deploy

No GitHub remote exists. The owner explicitly wants to create repositories himself and receive later push commands.

**Source authority:** per current DeepSpace docs, first deployment without a selected GitHub remote permanently chooses DeepSpace source; first deployment with one permanently chooses that GitHub repository. A later GitHub copy does not change a DeepSpace-source app's authority. The requested deploy-first, create-repository-later workflow naturally uses DeepSpace source. Do not silently create/add a remote or run `deepspace push` to make a different decision. If the owner now wants GitHub canonical, let him create the empty repository and attach the provided remote before first deployment.

```powershell
git add .
git commit -m "Verify Frontier FC for deployment"
npx deepspace deploy
```

If Git has no changes, continue to deploy. If the CLI refuses, branch on its actual code/exit/action. Do not guess secret values, app identities or ownership transfers.

Only when the returned error specifically says the requested name belongs to someone else:

```powershell
node scripts/rename-app.mjs frontier-fc-draft
git add wrangler.toml
git commit -m "Use frontier-fc-draft deployment name"
npx deepspace deploy
```

Keep the same server-minted app ID when changing the name. If both names are unavailable, ask for a new label. Do not report a speculative URL.

### 6. Verify the actual live URL: mandatory before success

Open the exact HTTPS URL returned by deploy. A successful build or a platform `serving: confirmed` message is not sufficient evidence of the complete game.

| Acceptance | Required live observation | Current result |
| --- | --- | --- |
| Public page | Signed-out `/` shows historical player data, wage cap, season and functioning chart | NOT CHECKED |
| Valid XI / invalid picks | Signed-in account builds 1/4/4/2 within cap; second keeper and excess wage are visibly rejected | NOT CHECKED |
| Moving frontier point | Picks and removals move the point with exact total wage and score; full-XI gap is correct | NOT CHECKED |
| Multiplayer | Two different signed-in accounts; A's pick appears in B's leaderboard/inspection without refresh | NOT CHECKED |
| Provenance | Live public exports equal source exports; all screens remain 2015/16; no invented ratings, wages or participants | NOT CHECKED |

Also verify persistence after reload, locked edit rejection, unlock, presence, rival dialog, mobile layout, keyboard use and absence of console/runtime errors.

**Two normal tabs in the same browser profile are not two users.** Use separate profiles/isolated contexts or the SDK fixture with different accounts. The owner specifically requested this two-user check.

Optional automated live suite:

```powershell
$env:FRONTIER_LIVE_URL = 'https://ACTUAL-NAME.app.space'
npx playwright test --config tests/playwright.config.ts
Remove-Item Env:FRONTIER_LIVE_URL
npx deepspace releases
npx deepspace activity
npx deepspace app usage
```

In another terminal, observe `npx deepspace logs --follow --json` while exercising the app. Do not log tokens or paste credentials into the submission. Limit test data and clean only what the test created.

### 7. Update the handoff artifacts and report honestly

Replace `SUBMISSION.md`'s NOT DEPLOYED status with the actual returned URL **only after deployment**. Record exact live checks, failures, remaining owner checks and any cuts. Replace stale environment-blocker status with the final outcome, preserving the distinction between local tests and live observations. Ensure the short portal note describes the final shipped behavior.

Commit final changes. Provide the owner the deployed URL, what works, actual cuts, and the single first check he should perform. The recommended first owner check is the distinct-account live update path.

## Authorized scope-cut order

If the deadline is threatened, cut in this exact order and disclose it:

1. Presence / who is online.
2. Unlock-after-lock.
3. Automatic leaderboard updates; manual refresh is acceptable.

**Never cut draft selection, formation/budget enforcement, historical data integrity or the frontier chart.** No optional requested feature has been cut from the current source, but none has been integration-verified. Avoid adding new features until the existing flows work on the live deployment.

## Owner's later GitHub push commands

After he creates an empty repository named `frontier-fc`:

```powershell
Set-Location C:\workspace\frontier-fc
git remote add origin https://github.com/FaiyazEnayet/frontier-fc.git
git push -u origin main
```

Substitute his actual repository name if different. Never create the remote repository yourself, push to the existing research repository, force-push, or include secrets in a commit.

## If the replacement environment is blocked too

Complete everything possible locally, preserve a clean local commit, provide the complete project and exact commands, and identify the concrete blocker. Do not claim deployment, live sync, sign-in or browser validation succeeded. The original owner explicitly authorized this fallback, but the intended outcome remains a working deployed app before the deadline.
