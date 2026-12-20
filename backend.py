import json
import secrets
import sys
from pathlib import Path

import django
from django.conf import settings
from django.core.management import execute_from_command_line
from django.http import JsonResponse
from django.urls import path
from django.views.decorators.http import require_GET

settings.configure(
    SECRET_KEY=secrets.token_urlsafe(48),
    ROOT_URLCONF=__name__,
    ALLOWED_HOSTS=["localhost", "127.0.0.1", ".vercel.app"],
)
django.setup()


def clean(records):
    rows = []
    notes = []
    seen = set()
    for record in records:
        row = record.copy()
        key = tuple(sorted(row.items()))
        label = f"{row['date']} · {row['service']}"
        if key in seen:
            notes.append(f"{label} — removed exact duplicate.")
            continue
        seen.add(key)
        if row["service"] == "Payments-API":
            notes.append(f"{label} — excluded conflicting entry. Payments already reported and web-gateway is missing. Ownership unknown.")
            continue
        if row["cost_usd"] < 0:
            notes.append(f"{label} — excluded negative cost pending review.")
            row["cost_usd"] = None
        if row["p95_ms"] is None:
            notes.append(f"{label} — latency unavailable.")
        rows.append(row)
    return {"rows": sorted(rows, key=lambda r: r["date"]), "notes": notes}


data = clean(json.loads(Path(__file__).with_name("service-usage.json").read_text()))


@require_GET
def usage(request):
    response = JsonResponse(data)
    response["Access-Control-Allow-Origin"] = "https://26abhaykumarsingh.github.io"
    response["Cache-Control"] = "no-store"
    response["X-Usage-Backend"] = "Django"
    return response


urlpatterns = [path("api/usage", usage)]

if __name__ == "__main__":
    execute_from_command_line(sys.argv)
