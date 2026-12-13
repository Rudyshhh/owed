# Turns OurAirports' public-domain list into the small file the site needs. Usage: python -I make_airports.py airports.csv ../site/data/airports.json
import csv, json, sys
rows = []
with open(sys.argv[1], encoding="utf-8", newline="") as f:
    for r in csv.DictReader(f):
        code = r["iata_code"].strip().upper()
        if len(code) == 3 and code.isalpha() and r["scheduled_service"] == "yes" and r["type"] in ("large_airport", "medium_airport", "small_airport"):
            rows.append([code, r["name"].strip(), r["municipality"].strip(), r["iso_country"], r["iso_region"], round(float(r["latitude_deg"]), 3), round(float(r["longitude_deg"]), 3), {"large_airport": 3, "medium_airport": 2, "small_airport": 1}[r["type"]]])
best = {}
for r in rows:
    if r[0] not in best or r[7] > best[r[0]][7]: best[r[0]] = r
out = sorted(best.values(), key=lambda r: (-r[7], r[0]))
json.dump({"source": "OurAirports (public domain), ourairports.com/data", "fields": ["iata", "name", "city", "country", "region", "lat", "lon", "size"], "airports": out}, open(sys.argv[2], "w", encoding="utf-8", newline="\n"), ensure_ascii=False, separators=(",", ":"))
print(len(out), "airports;", [r for r in out if r[0] in ("DEL", "LHR", "RUN", "SXM", "TFS", "YYZ", "SJU")])
