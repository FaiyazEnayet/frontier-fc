"""Independent small-pool exhaustive checks for the frontier exporter."""
import importlib.util
from itertools import combinations
from pathlib import Path
import unittest

spec=importlib.util.spec_from_file_location('exporter',Path(__file__).with_name('export-data.py'))
exporter=importlib.util.module_from_spec(spec)
spec.loader.exec_module(exporter)

class ExportTests(unittest.TestCase):
    def test_group_frontier_matches_exhaustive_subsets(self):
        players=[dict(id=str(i),weeklyWage=cost,vaep=value) for i,(cost,value) in enumerate([(10,1),(20,3),(30,2),(40,7),(15,4),(60,8),(5,-1),(25,4)])]
        for size in range(1,5):
            brute={}
            for group in combinations(players,size):
                cost=sum(p['weeklyWage'] for p in group);score=sum(p['vaep'] for p in group)
                if score>brute.get(cost,(-float('inf'),[]))[0]:brute[cost]=(score,[p['id'] for p in group])
            expected={cost:item[0] for cost,item in exporter.prune(brute).items()}
            actual={cost:item[0] for cost,item in exporter.solve_group(players,size).items()}
            self.assertEqual(expected,actual)

if __name__=='__main__':unittest.main()
