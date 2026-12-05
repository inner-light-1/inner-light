---
title: Methodology
description: Swiss Ephemeris positions, Lahiri ayanamsha for Vedic charts, tropical zodiac for Western charts, and civil time-zone handling.
---

Planetary positions come from the Swiss Ephemeris (Astrodienst AG), used under its AGPL licence option. The frontend requests positions and panchang results from the Inner Light API, which calls the Inner Light calculation service.

Vedic work uses the Lahiri ayanamsha when that option is selected. Western work uses the tropical zodiac. Dates and times are interpreted in the IANA time zone of the place.

The complete source code of this website, its application API and its calculation service is published together under the GNU Affero General Public License, version 3 or (at your option) any later version (AGPL-3.0-or-later). The calculation service uses the Swiss Ephemeris by Astrodienst AG under its AGPL licence option. A Source code link in the footer points to the public repository.

This is sample text from the public source; the production page is part of the private content package.
