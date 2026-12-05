from datetime import UTC, datetime

import pytest

from app.services.pyhora import PyHoraVedicProvider

# tests/_agpl_stubs.py drik.ascendant → (0, 25.0). Real PyJHora on this chart is
# ~19.107° (jyotish_api 19.106813°). Stub vimsottari starts at Ketu; real Moon in
# Swati starts at Rahu.
_STUB_LAGNA_DEG = 25.0
_REAL_LAGNA_DEG = 19.107


def test_pyhora_kundli_and_dasha() -> None:
    when = datetime(1996, 12, 7, 10, 0, tzinfo=UTC)
    provider = PyHoraVedicProvider()
    kundli = provider.get_kundli(when, 13.08, 80.27)
    assert kundli.backend == "pyhora"
    assert len(kundli.grahas) == 9
    dasha = provider.get_vimshottari_dasha(when, 13.08, 80.27)
    assert dasha.backend == "pyhora"
    assert dasha.periods

    using_stub = kundli.lagna.longitude == pytest.approx(_STUB_LAGNA_DEG, abs=1e-9)
    if using_stub:
        assert dasha.periods[0].lord == "Ketu"
        return
    assert kundli.lagna.longitude == pytest.approx(_REAL_LAGNA_DEG, abs=0.01)
    assert dasha.periods[0].lord == "Rahu"
