import json
import unittest
from pathlib import Path
from allocation_engine import allocate_resources

class AllocationEngineTests(unittest.TestCase):
    def setUp(self):
        self.sample = json.loads((Path(__file__).parents[1] / "sample_scenario.json").read_text())

    def test_allocations_do_not_exceed_inventory(self):
        result = allocate_resources(self.sample)
        for resource in ("blankets", "portable_heaters"):
            allocated = sum(row["allocated"][resource] for row in result["results"])
            self.assertLessEqual(allocated, result["inventory"]["initial"][resource])

    def test_priority_is_sorted(self):
        result = allocate_resources(self.sample)
        scores = [row["priority_score"] for row in result["results"]]
        self.assertEqual(scores, sorted(scores, reverse=True))

    def test_unmet_demand_is_reported(self):
        result = allocate_resources(self.sample)
        self.assertGreater(sum(x["unmet_demand"]["blankets"] for x in result["results"]), 0)

    def test_empty_buildings_rejected(self):
        with self.assertRaises(ValueError):
            allocate_resources({"inventory": {"blankets": 1, "portable_heaters": 1}, "buildings": []})

if __name__ == "__main__":
    unittest.main()
