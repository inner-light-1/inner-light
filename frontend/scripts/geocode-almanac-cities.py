# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Validate city-level Nominatim hits the same way LocationService.geocode does.

Uses _prefer_locality so district centroids (the Anand bug) are rejected.
Does not write cities.ts — print JSON for review, then a human/agent copies
only accepted rows.
"""

from __future__ import annotations

import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
API_ROOT = ROOT / "api"
sys.path.insert(0, str(API_ROOT))

from app.services.location import (  # noqa: E402
    LocationService,
    _REGION_TYPES,
    _candidate_from_location,
    _nominatim_place_kind,
    _prefer_locality,
)

_DISTRICT_TYPES = frozenset(
    {
        "state_district",
        "county",
        "district",
        "province",
        "administrative_area",
        "iso3166-2-lvl6",
        "iso3166-2-lvl5",
        "iso3166-2-lvl4",
    }
)
_PREFERRED_KINDS = frozenset({"city", "town", "municipality", "township", "borough", "civil"})
# OSM tags some city centres (Adelaide CBD) as suburb. Accept only when the
# address city is still the requested place — not a namesake inside another town
# (Leeds, Kent; Mangalore hamlet in Bagalkote).
_SECONDARY_KINDS = frozenset({"suburb"})
# Federal territories OSM ranks as state, not city. Accept only these names,
# and only after country/name/bbox checks — never a generic state centroid.
_FEDERAL_TERRITORY_CITIES = frozenset({"kuala lumpur"})

# Display name, country, Nominatim query, extra accepted city-name aliases.
CANDIDATES: list[tuple[str, str, str, tuple[str, ...]]] = [
    ("Surat", "India", "Surat, Gujarat, India", ("surat",)),
    ("Nagpur", "India", "Nagpur, India", ("nagpur",)),
    ("Indore", "India", "Indore, India", ("indore",)),
    ("Bhopal", "India", "Bhopal, India", ("bhopal",)),
    ("Kanpur", "India", "Kanpur, India", ("kanpur",)),
    ("Coimbatore", "India", "Coimbatore, India", ("coimbatore",)),
    ("Kochi", "India", "Kochi, Kerala, India", ("kochi", "cochin", "ernakulam")),
    ("Chandigarh", "India", "Chandigarh, India", ("chandigarh",)),
    ("Visakhapatnam", "India", "Visakhapatnam, India", ("visakhapatnam", "vizag", "vishakhapatnam")),
    ("Vadodara", "India", "Vadodara, India", ("vadodara", "baroda")),
    ("Ghaziabad", "India", "Ghaziabad, India", ("ghaziabad",)),
    ("Ludhiana", "India", "Ludhiana, India", ("ludhiana",)),
    ("Agra", "India", "Agra, India", ("agra",)),
    ("Nashik", "India", "Nashik, India", ("nashik", "nasik")),
    ("Faridabad", "India", "Faridabad, India", ("faridabad",)),
    ("Meerut", "India", "Meerut, India", ("meerut",)),
    ("Rajkot", "India", "Rajkot, India", ("rajkot",)),
    ("Varanasi", "India", "Varanasi, India", ("varanasi", "banaras", "benaras", "kashi")),
    ("Srinagar", "India", "Srinagar, Jammu and Kashmir, India", ("srinagar",)),
    ("Aurangabad", "India", "Aurangabad, Maharashtra, India", ("aurangabad", "chhatrapati sambhajinagar", "sambhajinagar")),
    ("Amritsar", "India", "Amritsar, India", ("amritsar",)),
    ("Prayagraj", "India", "Prayagraj, India", ("prayagraj", "allahabad")),
    ("Ranchi", "India", "Ranchi, India", ("ranchi",)),
    ("Jabalpur", "India", "Jabalpur, India", ("jabalpur",)),
    ("Gwalior", "India", "Gwalior, India", ("gwalior",)),
    ("Vijayawada", "India", "Vijayawada, India", ("vijayawada",)),
    ("Jodhpur", "India", "Jodhpur, India", ("jodhpur",)),
    ("Madurai", "India", "Madurai, India", ("madurai",)),
    ("Raipur", "India", "Raipur, India", ("raipur",)),
    ("Kota", "India", "Kota, Rajasthan, India", ("kota",)),
    ("Guwahati", "India", "Guwahati, India", ("guwahati", "gauhati")),
    ("Thiruvananthapuram", "India", "Thiruvananthapuram, India", ("thiruvananthapuram", "trivandrum")),
    ("Mysore", "India", "Mysore, India", ("mysore", "mysuru")),
    ("Noida", "India", "Noida, India", ("noida",)),
    ("Gurugram", "India", "Gurugram, India", ("gurugram", "gurgaon")),
    ("Patna", "India", "Patna, India", ("patna",)),
    ("Bhubaneswar", "India", "Bhubaneswar, India", ("bhubaneswar", "bhubaneshwar")),
    ("Tiruchirappalli", "India", "Tiruchirappalli, India", ("tiruchirappalli", "trichy", "tiruchi")),
    ("Salem", "India", "Salem, Tamil Nadu, India", ("salem",)),
    ("Jalandhar", "India", "Jalandhar, India", ("jalandhar",)),
    ("Bareilly", "India", "Bareilly, India", ("bareilly",)),
    ("Dehradun", "India", "Dehradun, India", ("dehradun", "dehra dun")),
    ("Jammu", "India", "Jammu, India", ("jammu",)),
    ("Mangalore", "India", "Mangaluru, Karnataka, India", ("mangalore", "mangaluru")),
    ("Kozhikode", "India", "Kozhikode, India", ("kozhikode", "calicut")),
    ("Thrissur", "India", "Thrissur, India", ("thrissur", "trichur")),
    ("Puducherry", "India", "Puducherry, India", ("puducherry", "pondicherry")),
    ("Tirupati", "India", "Tirupati, India", ("tirupati",)),
    ("Panaji", "India", "Panaji, Goa, India", ("panaji", "panjim")),
    ("Bhavnagar", "India", "Bhavnagar, India", ("bhavnagar",)),
    ("San Francisco", "United States", "San Francisco, California, United States", ("san francisco",)),
    ("San Jose", "United States", "San Jose, California, United States", ("san jose", "san josé")),
    ("Los Angeles", "United States", "Los Angeles, California, United States", ("los angeles",)),
    ("Houston", "United States", "Houston, Texas, United States", ("houston",)),
    ("Dallas", "United States", "Dallas, Texas, United States", ("dallas",)),
    ("Atlanta", "United States", "Atlanta, Georgia, United States", ("atlanta",)),
    ("Seattle", "United States", "Seattle, Washington, United States", ("seattle",)),
    ("Washington, D.C.", "United States", "Washington, District of Columbia, United States", ("washington", "washington d.c.", "washington dc")),
    ("Boston", "United States", "Boston, Massachusetts, United States", ("boston",)),
    ("Philadelphia", "United States", "Philadelphia, Pennsylvania, United States", ("philadelphia",)),
    ("Fremont", "United States", "Fremont, California, United States", ("fremont",)),
    ("Austin", "United States", "Austin, Texas, United States", ("austin",)),
    ("Phoenix", "United States", "Phoenix, Arizona, United States", ("phoenix",)),
    ("Sacramento", "United States", "Sacramento, California, United States", ("sacramento",)),
    ("Jersey City", "United States", "Jersey City, New Jersey, United States", ("jersey city",)),
    ("Edison", "United States", "Edison, New Jersey, United States", ("edison",)),
    ("Detroit", "United States", "Detroit, Michigan, United States", ("detroit",)),
    ("Birmingham", "United Kingdom", "Birmingham, England, United Kingdom", ("birmingham",)),
    ("Manchester", "United Kingdom", "Manchester, England, United Kingdom", ("manchester",)),
    ("Leicester", "United Kingdom", "Leicester, England, United Kingdom", ("leicester",)),
    ("Leeds", "United Kingdom", "Leeds, West Yorkshire, United Kingdom", ("leeds",)),
    ("Southall", "United Kingdom", "Southall, England, United Kingdom", ("southall",)),
    ("Slough", "United Kingdom", "Slough, England, United Kingdom", ("slough",)),
    ("Glasgow", "United Kingdom", "Glasgow, Scotland, United Kingdom", ("glasgow",)),
    ("Calgary", "Canada", "Calgary, Alberta, Canada", ("calgary",)),
    ("Edmonton", "Canada", "Edmonton, Alberta, Canada", ("edmonton",)),
    ("Ottawa", "Canada", "Ottawa, Ontario, Canada", ("ottawa",)),
    ("Montreal", "Canada", "Montreal, Quebec, Canada", ("montreal", "montréal")),
    ("Mississauga", "Canada", "Mississauga, Ontario, Canada", ("mississauga",)),
    ("Brampton", "Canada", "Brampton, Ontario, Canada", ("brampton",)),
    ("Surrey", "Canada", "Surrey, British Columbia, Canada", ("surrey",)),
    ("Brisbane", "Australia", "Brisbane, Queensland, Australia", ("brisbane",)),
    ("Perth", "Australia", "Perth, Western Australia, Australia", ("perth",)),
    ("Adelaide", "Australia", "Adelaide, South Australia, Australia", ("adelaide",)),
]

# Search-volume diaspora metros not already in cities.ts. Geocode with --batch N.
BATCHES: dict[str, list[tuple[str, str, str, tuple[str, ...]]]] = {
    "1": [
        ("Dubai", "United Arab Emirates", "Dubai, United Arab Emirates", ("dubai", "دبي")),
        ("Abu Dhabi", "United Arab Emirates", "Abu Dhabi, United Arab Emirates", ("abu dhabi", "أبوظبي", "أبو ظبي")),
        ("Sharjah", "United Arab Emirates", "Sharjah, United Arab Emirates", ("sharjah", "الشارقة", "مدينة الشارقة")),
        ("Doha", "Qatar", "Doha, Qatar", ("doha", "ad dawhah", "الدوحة")),
        ("Kuwait City", "Kuwait", "Kuwait City, Kuwait", ("kuwait city", "kuwait", "al kuwait", "مدينة الكويت")),
        ("Muscat", "Oman", "Muscat, Oman", ("muscat", "masqat", "مسقط")),
        ("Manama", "Bahrain", "Manama, Bahrain", ("manama", "al manamah", "المنامة")),
        ("Riyadh", "Saudi Arabia", "Riyadh, Saudi Arabia", ("riyadh", "ar riyad", "الرياض")),
        ("Jeddah", "Saudi Arabia", "Jeddah, Saudi Arabia", ("jeddah", "jidda", "jedda", "jiddah", "جدة")),
        ("Kuala Lumpur", "Malaysia", "Kuala Lumpur, Malaysia", ("kuala lumpur", "kl")),
        ("Singapore", "Singapore", "Singapore", ("singapore",)),
        ("Auckland", "New Zealand", "Auckland, New Zealand", ("auckland",)),
        ("San Diego", "United States", "San Diego, California, United States", ("san diego",)),
        ("Irving", "United States", "Irving, Texas, United States", ("irving",)),
        ("Plano", "United States", "Plano, Texas, United States", ("plano",)),
        ("Sugar Land", "United States", "Sugar Land, Texas, United States", ("sugar land",)),
        ("Irvine", "United States", "Irvine, California, United States", ("irvine",)),
        ("Tampa", "United States", "Tampa, Florida, United States", ("tampa",)),
        ("Orlando", "United States", "Orlando, Florida, United States", ("orlando",)),
        ("Miami", "United States", "Miami, Florida, United States", ("miami",)),
        ("Charlotte", "United States", "Charlotte, North Carolina, United States", ("charlotte",)),
        ("Raleigh", "United States", "Raleigh, North Carolina, United States", ("raleigh",)),
        ("Denver", "United States", "Denver, Colorado, United States", ("denver",)),
        ("Minneapolis", "United States", "Minneapolis, Minnesota, United States", ("minneapolis",)),
        ("Columbus", "United States", "Columbus, Ohio, United States", ("columbus",)),
        ("Portland", "United States", "Portland, Oregon, United States", ("portland",)),
        ("Baltimore", "United States", "Baltimore, Maryland, United States", ("baltimore",)),
        ("Las Vegas", "United States", "Las Vegas, Nevada, United States", ("las vegas",)),
    ],
    "2": [
        ("Coventry", "United Kingdom", "Coventry, England, United Kingdom", ("coventry",)),
        ("Bradford", "United Kingdom", "Bradford, West Yorkshire, United Kingdom", ("bradford",)),
        ("Wolverhampton", "United Kingdom", "Wolverhampton, England, United Kingdom", ("wolverhampton",)),
        ("Luton", "United Kingdom", "Luton, England, United Kingdom", ("luton",)),
        ("Nottingham", "United Kingdom", "Nottingham, England, United Kingdom", ("nottingham",)),
        ("Derby", "United Kingdom", "Derby, England, United Kingdom", ("derby",)),
        ("Bristol", "United Kingdom", "Bristol, England, United Kingdom", ("bristol",)),
        ("Cardiff", "United Kingdom", "Cardiff, Wales, United Kingdom", ("cardiff",)),
        ("Edinburgh", "United Kingdom", "Edinburgh, Scotland, United Kingdom", ("edinburgh",)),
        ("Reading", "United Kingdom", "Reading, England, United Kingdom", ("reading",)),
        ("Milton Keynes", "United Kingdom", "Milton Keynes, England, United Kingdom", ("milton keynes",)),
        ("Winnipeg", "Canada", "Winnipeg, Manitoba, Canada", ("winnipeg",)),
        ("Hamilton", "Canada", "Hamilton, Ontario, Canada", ("hamilton",)),
        ("Markham", "Canada", "Markham, Ontario, Canada", ("markham",)),
        ("Windsor", "Canada", "Windsor, Ontario, Canada", ("windsor",)),
        ("Kitchener", "Canada", "Kitchener, Ontario, Canada", ("kitchener",)),
        ("Canberra", "Australia", "Canberra, Australian Capital Territory, Australia", ("canberra",)),
        ("Gold Coast", "Australia", "Gold Coast, Queensland, Australia", ("gold coast",)),
        ("Newcastle", "Australia", "Newcastle, New South Wales, Australia", ("newcastle",)),
        ("Frisco", "United States", "Frisco, Texas, United States", ("frisco",)),
        ("Sunnyvale", "United States", "Sunnyvale, California, United States", ("sunnyvale",)),
        ("Naperville", "United States", "Naperville, Illinois, United States", ("naperville",)),
        ("Bellevue", "United States", "Bellevue, Washington, United States", ("bellevue",)),
        ("Alpharetta", "United States", "Alpharetta, Georgia, United States", ("alpharetta",)),
        ("Cary", "United States", "Cary, North Carolina, United States", ("cary",)),
        ("Fort Worth", "United States", "Fort Worth, Texas, United States", ("fort worth",)),
        ("San Antonio", "United States", "San Antonio, Texas, United States", ("san antonio",)),
    ],
}

COUNTRY_CODES = {
    "India": {"in"},
    "United States": {"us"},
    "United Kingdom": {"gb"},
    "Canada": {"ca"},
    "Australia": {"au"},
    "United Arab Emirates": {"ae"},
    "Qatar": {"qa"},
    "Kuwait": {"kw"},
    "Oman": {"om"},
    "Bahrain": {"bh"},
    "Saudi Arabia": {"sa"},
    "Singapore": {"sg"},
    "Malaysia": {"my"},
    "New Zealand": {"nz"},
}

COUNTRY_ALIASES = {
    "india": {"india"},
    "united states": {"united states", "united states of america", "usa"},
    "united kingdom": {"united kingdom", "uk", "england", "scotland", "wales", "great britain"},
    "canada": {"canada"},
    "australia": {"australia"},
    "united arab emirates": {
        "united arab emirates",
        "uae",
        "الإمارات العربية المتحدة",
        "الامارات العربية المتحدة",
    },
    "qatar": {"qatar", "قطر"},
    "kuwait": {"kuwait", "الكويت"},
    "oman": {"oman", "عمان"},
    "bahrain": {"bahrain", "البحرين"},
    "saudi arabia": {"saudi arabia", "ksa", "السعودية", "المملكة العربية السعودية"},
    "singapore": {"singapore"},
    "malaysia": {"malaysia"},
    "new zealand": {"new zealand"},
}

COUNTRY_BBOX = {
    "India": (6.0, 37.5, 67.5, 97.5),
    "United States": (18.0, 72.0, -170.0, -65.0),
    "United Kingdom": (49.0, 61.0, -8.5, 2.0),
    "Canada": (41.0, 84.0, -141.0, -52.0),
    "Australia": (-44.5, -10.0, 112.5, 154.0),
    "United Arab Emirates": (22.4, 26.6, 51.4, 56.6),
    "Qatar": (24.4, 26.3, 50.6, 51.7),
    "Kuwait": (28.4, 30.2, 46.5, 48.5),
    "Oman": (16.4, 26.6, 51.8, 60.0),
    "Bahrain": (25.7, 26.4, 50.3, 50.9),
    "Saudi Arabia": (16.0, 32.4, 34.4, 55.8),
    "Singapore": (1.15, 1.48, 103.6, 104.1),
    "Malaysia": (0.8, 7.6, 99.5, 119.4),
    "New Zealand": (-47.5, -34.0, 166.0, 179.0),
}


def fold(text: str) -> str:
    normalized = unicodedata.normalize("NFKD", text)
    stripped = "".join(ch for ch in normalized if not unicodedata.combining(ch))
    return re.sub(r"[^\w]+", " ", stripped.casefold(), flags=re.UNICODE).strip()


def slug_for(name: str) -> str:
    slug = fold(name).replace(" ", "-")
    if slug == "washington-d-c":
        return "washington-dc"
    return slug


def hit_country_code(hit: object) -> str:
    raw = getattr(hit, "raw", {}) or {}
    if not isinstance(raw, dict):
        return ""
    address = raw.get("address", {})
    if not isinstance(address, dict):
        return ""
    return str(address.get("country_code", "")).casefold()


def country_ok(expected: str, got: str, code: str = "") -> bool:
    if code and code in COUNTRY_CODES.get(expected, set()):
        return True
    allowed = COUNTRY_ALIASES[fold(expected)]
    got_fold = fold(got)
    return got_fold in allowed or any(part in allowed for part in got_fold.split())


def hit_names(hit: object) -> set[str]:
    raw = getattr(hit, "raw", {}) or {}
    if not isinstance(raw, dict):
        return set()
    names: set[str] = set()
    for key in ("name", "name:en", "official_name:en"):
        value = raw.get(key)
        if isinstance(value, str) and value.strip():
            names.add(fold(value))
    details = raw.get("namedetails")
    if isinstance(details, dict):
        for value in details.values():
            if isinstance(value, str) and value.strip():
                names.add(fold(value))
    return names


def name_tokens(*parts: str) -> set[str]:
    tokens: set[str] = set()
    for part in parts:
        folded = fold(part)
        if not folded:
            continue
        tokens.add(folded)
        tokens.update(piece for piece in folded.split() if piece)
        for chunk in part.split(","):
            folded_chunk = fold(chunk)
            if folded_chunk:
                tokens.add(folded_chunk)
    return tokens


def name_ok(name: str, aliases: tuple[str, ...], city: str, display_name: str | None, extra: set[str] | None = None) -> bool:
    tokens = name_tokens(city, display_name or "", *(extra or set()))
    wanted = name_tokens(name, *aliases)
    for token in tokens:
        if not token:
            continue
        if token in wanted:
            return True
        if any(token.startswith(item) or item.startswith(token) for item in wanted if len(item) >= 4):
            return True
    return False


def in_bbox(country: str, lat: float, lon: float) -> bool:
    south, north, west, east = COUNTRY_BBOX[country]
    return south <= lat <= north and west <= lon <= east


def suburb_parent_ok(name: str, aliases: tuple[str, ...], city: str) -> bool:
    parent = fold(city)
    wanted = {fold(name), *{fold(alias) for alias in aliases}}
    return parent in wanted


def pick_hit(hits: list[object], name: str, aliases: tuple[str, ...], country: str) -> tuple[object | None, str]:
    preferred: list[object] = []
    secondary: list[object] = []
    skipped: list[str] = []
    for hit in hits:
        kind = _nominatim_place_kind(hit)
        candidate = _candidate_from_location(hit)
        federal_ok = kind == "state" and fold(name) in _FEDERAL_TERRITORY_CITIES
        if (kind in _REGION_TYPES or kind in _DISTRICT_TYPES or kind == "hamlet") and not federal_ok:
            skipped.append(f"{kind}:{candidate.display_name}")
            continue
        if not country_ok(country, candidate.country, hit_country_code(hit)):
            skipped.append(f"country:{candidate.country}")
            continue
        if not name_ok(name, aliases, candidate.city, candidate.display_name, hit_names(hit)):
            skipped.append(f"name:{candidate.city}/{candidate.display_name}")
            continue
        if not in_bbox(country, candidate.latitude, candidate.longitude):
            skipped.append(f"bbox:{candidate.latitude},{candidate.longitude}")
            continue
        if kind in _PREFERRED_KINDS:
            preferred.append(hit)
        elif kind in _SECONDARY_KINDS and suburb_parent_ok(name, aliases, candidate.city):
            secondary.append(hit)
        elif federal_ok:
            secondary.append(hit)
        else:
            skipped.append(f"{kind}:{candidate.display_name}")
    ranked = preferred or secondary
    if not ranked:
        return None, f"no city-level hit ({'; '.join(skipped[:6])})"
    return _prefer_locality(ranked), ""


def main() -> int:
    args = sys.argv[1:]
    batch_id = ""
    if args[:1] == ["--batch"] and len(args) >= 2:
        batch_id = args[1]
        args = args[2:]
        if batch_id not in BATCHES:
            print(f"unknown batch {batch_id}; have {sorted(BATCHES)}", file=sys.stderr)
            return 2
        candidates = BATCHES[batch_id]
        dest = Path(__file__).resolve().parent / f"geocode-almanac-cities.batch{batch_id}.json"
        merge_previous = dest.exists()
    else:
        candidates = CANDIDATES
        dest = Path(__file__).resolve().parent / "geocode-almanac-cities.result.json"
        merge_previous = True

    only = {fold(item) for item in args}
    service = LocationService()
    accepted: list[dict[str, object]] = []
    rejected: list[dict[str, str]] = []

    for name, country, query, aliases in candidates:
        if only and fold(name) not in only and slug_for(name) not in {
            fold(item).replace(" ", "-") for item in args
        }:
            continue
        hits = service._nominatim_raw(query, 8)
        hit, reason = pick_hit(hits, name, aliases, country)
        if hit is None:
            rejected.append({"name": name, "query": query, "reason": reason or "no hits"})
            print(f"REJECT {name}: {reason}", file=sys.stderr)
            continue
        candidate = _candidate_from_location(hit)
        kind = _nominatim_place_kind(hit)
        timezone = service.get_timezone(candidate.latitude, candidate.longitude)
        row = {
            "slug": slug_for(name),
            "name": name,
            "country": country,
            "latitude": round(candidate.latitude, 7),
            "longitude": round(candidate.longitude, 7),
            "timezone": timezone,
            "kind": kind,
            "nominatim_city": candidate.city,
            "display_name": candidate.display_name,
            "query": query,
        }
        accepted.append(row)
        print(
            f"OK {name} kind={kind} {candidate.latitude:.5f},{candidate.longitude:.5f} {timezone}",
            file=sys.stderr,
        )

    if merge_previous and only and dest.exists():
        previous = json.loads(dest.read_text(encoding="utf-8"))
        kept = [
            row
            for row in previous.get("accepted", [])
            if fold(str(row["name"])) not in only
        ]
        prev_rejected = [
            row
            for row in previous.get("rejected", [])
            if fold(str(row["name"])) not in only
        ]
        accepted = kept + accepted
        rejected = prev_rejected + rejected
    dest.write_text(json.dumps({"accepted": accepted, "rejected": rejected}, indent=2) + "\n", encoding="utf-8")
    print(f"accepted={len(accepted)} rejected={len(rejected)} wrote {dest}", file=sys.stderr)
    return 0 if not rejected else 1


if __name__ == "__main__":
    raise SystemExit(main())
