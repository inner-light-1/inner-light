# Third-party notices

This calculation service links AGPL-licensed astronomy and astrology libraries.
It is released under the **GNU Affero General Public License v3.0 or later** so that
Swiss Ephemeris and related AGPL dependencies may be used under their AGPL option.

## Swiss Ephemeris (Astrodienst AG)

| Item | Detail |
| --- | --- |
| Package | `pysweph` (Python bindings; import name `swisseph`) |
| Authors | Dieter Koch and Alois Treindl |
| Copyright | Astrodienst AG, Switzerland |
| License option used | **GNU Affero General Public License (AGPL)** |
| Professional alternative | Swiss Ephemeris Professional License (not used here) |
| Upstream | https://www.astro.com/swisseph/ |

Swiss Ephemeris is dual-licensed. This project chooses the AGPL option and does **not**
use the Swiss Ephemeris Professional License.

Optional high-precision ephemeris data files (`.se1`) are **not** redistributed in this
repository. Configure `EPHE_PATH` at runtime if you supply your own files. Without them,
`pysweph` may fall back to the built-in Moshier ephemeris for a limited date range.

## Other AGPL dependencies

| Package | Import | License | Role in this service |
| --- | --- | --- | --- |
| `pysweph` | `swisseph` | AGPL (Swiss Ephemeris dual license, AGPL option) | Planetary positions, houses, ayanamsa, horizon Sun/Moon |
| `kerykeion` | `kerykeion` | AGPL-3.0 | Western natal chart and synastry |
| `PyJHora` | `jhora` | AGPL-3.0 | Optional Vedic backend (`VEDIC_PROVIDER=pyhora`) |
| `drik-panchanga` | `panchanga` | AGPL-3.0-or-later | Panchang and choghadiya civil-day limbs |

## Permissive components bundled here

| Component | License | Path |
| --- | --- | --- |
| Vendored Vedic helpers (tables / dasha math from longitudes) | MIT | `vendor/vedic_jyotish/` |

See `vendor/vedic_jyotish/LICENSE` and `vendor/vedic_jyotish/NOTICE.txt`.

## Isolation note

Only these production modules import AGPL library roots directly:

- `app/services/ephemeris.py` → `swisseph`
- `app/services/western.py` → `kerykeion`
- `app/services/pyhora.py` → `jhora`
- `app/services/panchang.py` → `panchanga`

Other application code talks to those adapters through protocols or HTTP.
