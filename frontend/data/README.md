# Sample data

Everything in this folder is placeholder content for the public AGPL build.
Production builds copy the private Inner Light content package over this
folder (see `scripts/apply-private-content.mjs` and `docs/PRIVATE_CONTENT.md`
at the repository root). Shapes match the production files so every loader and
validator runs; the prose does not.

`horoscope/noon-sky-cache.json` is not prose: it holds noon-UTC tropical
longitudes for 2026-01-01 through 2028-12-31, computed with the Swiss Ephemeris
(Moshier mode). `next build` falls back to it when the API is unreachable, so the
sample site builds offline. Extend the range before 2029 or point the build at a
running API.
