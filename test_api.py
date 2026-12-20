import unittest
from django.test import Client
from backend import clean, data


class UsageTests(unittest.TestCase):
    def test_duplicate_and_negative_cost(self):
        row = dict(date="2026-10-09", service="search", requests=100,
                   errors=4, cost_usd=-5, p95_ms=None)
        self.assertEqual(clean([row, row])["rows"], [dict(row, cost_usd=None)])

    def test_snapshot(self):
        rows = Client(HTTP_HOST="localhost").get("/api/usage").json()["rows"]
        self.assertEqual(len(rows), 239)
        self.assertEqual(len({(r["service"], r["date"]) for r in rows}), 239)
        self.assertEqual(len({r["service"] for r in rows}), 8)
        self.assertEqual(len(data["notes"]), 5)
