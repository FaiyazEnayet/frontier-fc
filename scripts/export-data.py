"""Reproducible 2015/16-only export; no network or third-party dependencies.

Exact Pareto dynamic programming solves the same additive binary selection
objective as data/repo-optimizer.py, with 11 picks and exact 1/4/4/2 quotas.
The repo's published frontier is for 23 players and is deliberately not reused.
"""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'data/source-premier-league.json'
QUOTA = {'GK': 1, 'DEF': 4, 'MID': 4, 'FWD': 2}
BUDGET = min(json.loads((ROOT / 'data/budget-evidence.json').read_text(encoding='utf-8'))['budgets_eur'])


def prune(states):
    best = float('-inf')
    result = {}
    for wage, (value, ids) in sorted(states.items()):
        if value > best + 1e-12:
            result[wage] = (value, ids)
            best = value
    return result


def solve_group(players, size):
    levels = [{0: (0.0, [])}] + [{} for _ in range(size)]
    for p in players:
        for k in range(size, 0, -1):
            next_states = dict(levels[k])
            for cost, (value, ids) in levels[k-1].items():
                wage = cost + p['weeklyWage']
                candidate = value + p['vaep']
                if wage <= BUDGET and candidate > next_states.get(wage, (-float('inf'), []))[0]:
                    next_states[wage] = (candidate, ids + [p['id']])
            levels[k] = prune(next_states)
    return levels[size]


def export():
    raw = json.loads(SOURCE.read_text(encoding='utf-8'))
    assert 'Premier League 2015/2016' in raw['data_snapshot']
    players = [dict(id=p['player_id'], name=p['player'], club=p['team'],
                    position=p['pos_group'], vaep=p['vaep_per90'],
                    weeklyWage=p['wage_eur']) for p in raw['ratings']]
    assert len({p['id'] for p in players}) == len(players)
    states = {0: (0.0, [])}
    for position, count in QUOTA.items():
        group = solve_group([p for p in players if p['position'] == position], count)
        combined = {}
        for wage_a, (value_a, ids_a) in states.items():
            for wage_b, (value_b, ids_b) in group.items():
                cost = wage_a + wage_b
                value = value_a + value_b
                if cost <= BUDGET and value > combined.get(cost, (-float('inf'), []))[0]:
                    combined[cost] = (value, ids_a + ids_b)
        states = prune(combined)
        print(position, len(states), 'Pareto states')
    points = [dict(wage=w, vaep=v, playerIds=ids) for w, (v, ids) in states.items()]
    meta = dict(season='2015/16', league='Premier League',
                attribution='2015/16 Premier League, StatsBomb VAEP + EA FC 24 wages',
                sourceRepository='https://github.com/FaiyazEnayet/efficient-frontier-fc',
                sourceCommit='f1abe1e5ff3fde0c75e78ce3eab6dcbb2dd7f8ca',
                sourcePath='runs/live/baseline_ratings_premier_league_v1.json',
                sourceSha256=hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
                budget=BUDGET, currency='EUR', quota=QUOTA,
                budgetReason='Lowest published EPL optimizer cap (EUR 300,000/week); applied to this XI game.',
                frontierMethod='Exact Pareto dynamic programming for 4–4–2, maximizing summed VAEP/90 under weekly wage caps. Same objective as repo MILP; recomputed for XI, not the published 23-player frontier.',
                limitations='Historical wage-matched subset only. EA FC 24 wages are cross-era proxies, not 2015/16 contracts. Summed player VAEP/90 is a model score, not a match-result forecast. No tactical interactions or uncertainty adjustment.',
                playerCount=len(players), minimumXiWage=points[0]['wage'],
                scoreUnit='summed VAEP/90',
                statsbombUrl='https://statsbomb.com/what-we-do/hub/free-data/')
    target = ROOT / 'public/data'
    target.mkdir(parents=True, exist_ok=True)
    for name, obj in [('players', players), ('frontier', points), ('metadata', meta)]:
        (target / f'{name}.json').write_text(json.dumps(obj, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print('Exported', len(players), 'players and', len(points), 'frontier points')


if __name__ == '__main__':
    export()
