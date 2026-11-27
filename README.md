# Frontier FC

**Beat the Frontier.** A shared 2015/16 Premier League squad draft built for Faiyaz Hossain's Eudaimonic SWE 2027 exercise.

Historical scope: **2015/16 Premier League, StatsBomb VAEP + EA FC 24 wages**. The wages are modern game-data proxies, not historical contracts.

## Current status

Verified in this environment (Node v24.22.1, npm 11.21.3, DeepSpace CLI 0.44.2): dependencies install clean, `npm test` passes 15/15, the export test passes, and `npm run type-check` is clean. The production build stops at the DeepSpace app-ID gate: `wrangler.toml` still holds the unset `__APP_ID__` placeholder, and the ID is minted by `npx deepspace app init` under the owner's signed-in account. **Not deployed and not browser-tested yet.** `SUBMISSION.md` records the exact checks and limitations. Do not submit an intended URL as a verified deployment.

## Sign in, check and deploy with PowerShell

Use Node 24 and npm 11.6 or later. From a terminal on your computer:

```powershell
Set-Location C:\workspace\frontier-fc
node --version
npm --version
npx -y skills@latest add deepdotspace/deepspace-skill -y
npm install
npx deepspace auth whoami --json
# If signed out, run this and complete the GitHub browser OAuth yourself:
npx deepspace auth login
npx deepspace auth whoami --json
```

Check that `whoami` identifies your account **before** any app registration, development server, test-runner or deployment command. Never paste a password or credentials into project files. The project intentionally contains the scaffold's unset `__APP_ID__`; let DeepSpace register and populate it under your account.

Inspect the platform catalogs. No paid/external integrations are needed:

```powershell
npx deepspace add --list
npx deepspace integrations list
npx deepspace app init --json
npm test
python scripts/test-export.py
npm run type-check
npm run build
npx deepspace test accounts list --usable
npx deepspace test run
npx deepspace test run all
```

For the two-user suite, use two existing usable DeepSpace test accounts. If fewer are available, follow `npx deepspace test accounts create --help` to provision the shortfall using private local credentials. Do not commit passwords or test-account files. Test specs modify only their own test managers' squads and clear them afterward. Run them in a development app, not with a real manager's account.

After all checks pass:

```powershell
git add .
git commit -m "Verify Frontier FC for deployment"
npx deepspace deploy
```

If there are no new changes, Git will report nothing to commit; continue to deploy. Follow any specific machine-readable action returned by the CLI. Do not invent an app ID, change account ownership, or reset an existing app identity to work around a refusal.

The requested name is `frontier-fc`. If the deploy explicitly reports that the name is already taken by someone else:

```powershell
node scripts/rename-app.mjs frontier-fc-draft
git add wrangler.toml
git commit -m "Use frontier-fc-draft deployment name"
npx deepspace deploy
```

Use **the actual URL returned by deploy**, then complete the live checklist in `SUBMISSION.md`. Do not assume either name is available. Update `SUBMISSION.md` with that URL and exactly what passed before submitting it to the portal.

Optional automated checks against the actual deployed URL:

```powershell
$env:FRONTIER_LIVE_URL = 'https://frontier-fc.app.space' # replace with deploy's actual URL
npx playwright test --config tests/playwright.config.ts
Remove-Item Env:FRONTIER_LIVE_URL
npx deepspace releases
npx deepspace activity
npx deepspace app usage
# Separate terminal while checking the app:
npx deepspace logs --follow --json
```

## Push to the GitHub repository

The repository already exists and is empty: `https://github.com/FaiyazEnayet/frontier-fc`. It was created by the owner. This project has a local Git commit and no configured remote. Attach the remote and push to `main` before the first deployment, so GitHub is the canonical source:

```powershell
Set-Location C:\workspace\frontier-fc
git remote add origin https://github.com/FaiyazEnayet/frontier-fc.git
git push -u origin main
```

No GitHub repository has been created by the build.

**Source authority:** first deployment from a checkout with a GitHub remote permanently selects that GitHub repository; first deployment without one permanently selects DeepSpace source. Creating/pushing a GitHub copy afterward does not change a DeepSpace-source app's authority. To choose GitHub as canonical, create and attach its remote before first deployment. No remote has been added here.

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
