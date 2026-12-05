from pytest import MonkeyPatch

from app.core.config import Settings


def test_default_settings() -> None:
    settings = Settings(_env_file=None)
    assert settings.app_name == "inner-light-calc-engine"
    assert settings.ephe_path is None
    assert settings.default_ayanamsa == "lahiri"
    assert settings.vedic_provider == "jyotish_api"
    assert settings.node_mode == "mean"
    assert settings.debug is False


def test_debug_env_cannot_enable_fastapi_debug(monkeypatch: MonkeyPatch) -> None:
    from app.main import app

    monkeypatch.setenv("DEBUG", "true")
    settings = Settings(_env_file=None)
    assert settings.debug is True
    assert app.debug is False
