import json
import re
import argparse
import os
import time
from pathlib import Path
from typing import List, Optional
from urllib.request import urlopen, Request


ROOT = Path(__file__).resolve().parents[1]
OUTPUT_PATH = ROOT / "data" / "legislation_db.json"

API_BASE = "https://api.congress.gov/v3"
API_KEY_ENV = "CONGRESS_API_KEY"


CATEGORY_KEYWORDS = {
    "climate": [
        "climate",
        "environment",
        "conservation",
        "energy",
        "emissions",
        "wildlife",
        "forest",
        "parks",
        "public lands",
        "water",
        "clean air",
    ],
    "tech": [
        "technology",
        "science",
        "innovation",
        "cyber",
        "internet",
        "data",
        "artificial intelligence",
        "semiconductor",
        "telecommunications",
        "broadband",
        "communications",
    ],
    "economy": [
        "tax",
        "budget",
        "appropriation",
        "economic",
        "jobs",
        "commerce",
        "finance",
        "bank",
        "loan",
        "trade",
        "industry",
        "small business",
        "revenue",
    ],
    "health": [
        "health",
        "medical",
        "medicare",
        "medicaid",
        "hospital",
        "drug",
        "mental",
        "disease",
        "pandemic",
        "vaccine",
        "public health",
    ],
    "justice": [
        "justice",
        "civil rights",
        "court",
        "judicial",
        "crime",
        "sentencing",
        "prison",
        "law enforcement",
        "police",
        "due process",
    ],
    "security": [
        "defense",
        "national security",
        "military",
        "homeland",
        "terror",
        "immigration",
        "border",
        "veterans",
        "emergency",
        "disaster",
    ],
    "infrastructure": [
        "infrastructure",
        "transportation",
        "highway",
        "rail",
        "aviation",
        "airport",
        "bridge",
        "water system",
        "broadband",
        "port",
        "transit",
    ],
    "liberty": [
        "rights",
        "liberty",
        "freedom",
        "privacy",
        "speech",
    ],
}


def categorize(title: str) -> List[str]:
    lowered = title.lower()
    categories = []
    for category, keywords in CATEGORY_KEYWORDS.items():
        if any(keyword in lowered for keyword in keywords):
            categories.append(category)
    return categories


def parse_date(raw: str) -> Optional[str]:
    raw = raw.strip()
    if not raw:
        return None
    iso_match = re.search(r"(\d{4})-(\d{2})-(\d{2})", raw)
    if iso_match:
        year, month, _day = iso_match.groups()
        return f"{year}-{int(month):02d}"
    match = re.search(r"(\d{1,2})/(\d{1,2})/(\d{4})", raw)
    if not match:
        return None
    month, day, year = match.groups()
    return f"{year}-{int(month):02d}"


def parse_public_law(public_law: str) -> str:
    match = re.search(r"(\d+)-(\d+)", public_law)
    return f"{match.group(1)}-{match.group(2)}" if match else public_law


def fetch_json(url: str, api_key: str, timeout: int = 30) -> dict:
    request = Request(url, headers={"User-Agent": "nullstellenstatz-bot/1.0", "X-Api-Key": api_key})
    with urlopen(request, timeout=timeout) as response:
        return json.load(response)


def fetch_public_laws(congress: int, api_key: str, max_retries: int = 3) -> List[dict]:
    offset = 0
    limit = 250
    laws = []

    while True:
        url = f"{API_BASE}/law/{congress}?offset={offset}&limit={limit}&format=json"
        payload = None
        for attempt in range(max_retries):
            try:
                payload = fetch_json(url, api_key)
                break
            except Exception:
                if attempt == max_retries - 1:
                    raise
                time.sleep(1 + attempt)
        if payload is None:
            break
        for item in payload.get("bills", []):
            if not item.get("laws"):
                continue
            law_entry = item["laws"][0]
            latest_action = item.get("latestAction") or {}
            action_date = latest_action.get("actionDate", "")
            date = parse_date(action_date)
            if not date:
                continue
            public_law = parse_public_law(law_entry.get("number", ""))
            bill_number = f"{item.get('type', '')} {item.get('number', '')}".strip()
            title = item.get("title", "")
            laws.append(
                {
                    "public_law": public_law,
                    "bill": bill_number,
                    "title": title,
                    "date": date,
                }
            )

        next_url = payload.get("pagination", {}).get("next")
        if not next_url:
            break
        offset += limit
        time.sleep(0.2)

    return laws


def load_existing() -> tuple[list, set, set]:
    if not OUTPUT_PATH.exists():
        return [], set(), set()
    payload = json.loads(OUTPUT_PATH.read_text())
    laws = payload.get("laws", [])
    seen = {law.get("id") for law in laws if law.get("id")}
    ingested = set(payload.get("source_meta", {}).get("ingested_congresses", []))
    return laws, seen, ingested


def write_payload(laws: list, ingested: set) -> None:
    payload = {
        "values": [
            "liberty",
            "equity",
            "dignity",
            "safety",
            "sustainability",
            "transparency",
            "autonomy",
            "prosperity",
            "justice",
        ],
        "laws": laws,
        "source": "Congress.gov public laws (via api.congress.gov)",
        "source_meta": {
            "ingested_congresses": sorted(ingested),
            "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        },
    }
    OUTPUT_PATH.write_text(json.dumps(payload, indent=2))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--start", type=int, default=82)
    parser.add_argument("--end", type=int, default=119)
    parser.add_argument("--resume", action="store_true")
    args = parser.parse_args()

    api_key = os.environ.get(API_KEY_ENV)
    if not api_key:
        raise SystemExit("Missing CONGRESS_API_KEY in environment.")
    if args.resume:
        laws, seen_ids, ingested = load_existing()
    else:
        laws, seen_ids, ingested = [], set(), set()

    for congress in range(args.start, args.end + 1):
        if congress in ingested:
            continue
        rows = fetch_public_laws(congress, api_key)
        for row in rows:
            if not row["date"]:
                continue
            law_id = f"pl-{row['public_law']}" if row["public_law"] else f"pl-{congress}-{row['bill']}"
            if law_id in seen_ids:
                continue
            source_url = f"https://www.congress.gov/public-laws/{congress}th-congress/{row['public_law']}"
            laws.append(
                {
                    "id": law_id,
                    "title": row["title"],
                    "date": row["date"],
                    "summary": "",
                    "categories": categorize(row["title"]),
                    "source_url": source_url,
                    "bill": row["bill"],
                    "public_law": row["public_law"],
                    "statute": "",
                }
            )
            seen_ids.add(law_id)
        ingested.add(congress)
        write_payload(laws, ingested)
        print(f"Ingested {congress}th Congress. Total laws: {len(laws)}")
        time.sleep(0.3)

    write_payload(laws, ingested)
    print(f"Wrote {len(laws)} laws to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
