"""Rebuild both NASA catalogue extracts from saved HTML. Requires beautifulsoup4."""

import argparse
import csv
from datetime import datetime
from decimal import Decimal
from pathlib import Path
import re
from urllib.parse import urljoin

from bs4 import BeautifulSoup

MISSIONS = "https://science.nasa.gov/moon/missions/"
SITES = "https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_artifact_impacts.html"
DATA = Path(__file__).resolve().parents[1] / "data/missions"
# Links the original exhibit's IDs to the corresponding hardware (e.g. lander vs rover).
CLASSIC = {
    "Luna 2": "luna-2", "Ranger 8": "ranger-8", "Luna 9": "luna-9",
    "Surveyor 5": "surveyor-5", "Apollo 11 LM descent stage": "apollo-11",
    "Luna 16": "luna-16", "Luna 17": "luna-17", "Apollo 17 LM descent stage": "apollo-17",
    "Chang'e 3": "change-3", "Chang'e 4": "change-4", "Beresheet": "beresheet",
    "Chandrayaan 3": "chandrayaan-3", "SLIM": "slim", "Chang'e 6": "change-6",
}


def words(cell):
    return " ".join(cell.stripped_strings).strip().replace("\xa0", " ").strip()


def link(cell, base):
    a = cell.find("a", href=True)
    return urljoin(base, a["href"]) if a else base


def read_tables(path):
    return BeautifulSoup(path.read_bytes(), "html.parser").select("table")


def missions(path):
    for table in read_tables(path):
        header, *rows = table.select("tr")
        if [words(c) for c in header.find_all(["td", "th"])][:5] != [
                "Name", "Nation", "Launch", "Arrival", "Type"]:
            continue
        for row in rows:
            name, actor, launch, _, kind, outcome = row.select("td")
            # Two consecutive anchors can split a word. Read the cell as rendered.
            label = " ".join(name.get_text().split())
            year = re.search(r"\b(19|20)\d{2}\b", words(launch)).group()
            summary = words(outcome).lower().removeprefix("(active mission) ")
            status = "see mission record"
            for prefix, value in [("unsuccess", "unsuccessful"), ("partial", "partial"),
                                  ("success", "successful")]:
                if summary.startswith(prefix):
                    status = value
                    break
            yield {"name": label, "nation_or_operator": words(actor), "table_year": year,
                   "attempt_label": words(launch) if label == "Unnamed Luna" else "",
                   "table_type": words(kind), "table_outcome": status,
                   "reference": link(name, MISSIONS)}


def sites(path):
    for row in read_tables(path)[0].select("tr"):
        cells = row.find_all(["td", "th"], recursive=False)
        if len(cells) != 9 or cells[0].name != "th" or cells[1].name != "td":
            continue
        name, kind, date, place, coords, note = cells[:6]
        label, note_id = words(name), words(note)
        raw = words(coords)
        lat, lon = "", ""
        if match := re.fullmatch(r"(-?[\d.]+),\s*(-?[\d.]+)", raw):
            lat, east = match.groups()
            lon = str(Decimal(east) - 360) if Decimal(east) >= 180 else east
        quality = "reported" if lat else "unknown"
        if lat and note_id == "d":
            quality = "imaged"
        if note_id in {"a", "e", "f", "n", "z", "aa", "bb"} or label == "Luna 25":
            quality = "approximate or uncertain" if lat else "unknown"
        date_label = words(date)
        try:
            utc_day = datetime.strptime(date_label, "%d %B %Y").date().isoformat()
        except ValueError:
            utc_day = ""
        yield {"object": label, "event_as_catalogued": words(kind), "utc_day": utc_day,
               "source_date": date_label, "latitude_deg": lat, "east_longitude_deg": lon,
               "location_evidence": quality, "source_position": raw,
               "source_note": urljoin(SITES, "#" + note_id), "site_reference": link(place, SITES),
               "classic_space_id": CLASSIC.get(label, "")}


def save(rows, path):
    rows = list(rows)
    if not rows:
        raise ValueError(f"No records extracted for {path.name}")
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=rows[0], lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mission_html", type=Path)
    parser.add_argument("site_html", type=Path)
    parser.add_argument("--out", type=Path, default=DATA)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    save(missions(args.mission_html), args.out / "missions.csv")
    save(sites(args.site_html), args.out / "surface-events.csv")
