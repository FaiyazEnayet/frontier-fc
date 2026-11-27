"""Optional cross-check against the original repository's SciPy MILP.
Install pandas/scipy/numpy first. This does not modify any exports.
"""
import importlib.util
import json
from pathlib import Path
import pandas as pd

root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('repo_optimizer',root/'data/repo-optimizer.py')
optimizer=importlib.util.module_from_spec(spec)
spec.loader.exec_module(optimizer)
raw=json.loads((root/'data/source-premier-league.json').read_text(encoding='utf-8'))
pool=pd.DataFrame(raw['ratings'])
points=json.loads((root/'public/data/frontier.json').read_text(encoding='utf-8'))
quota={'GK':1,'DEF':4,'MID':4,'FWD':2}
for point in points:
    result=optimizer.select_squad(pool,point['wage'],squad_size=11,quota=quota)
    assert abs(result.vaep_per90.sum()-point['vaep'])<1e-8
print(f"All {len(points)} exact frontier values match the repo's MILP.")
