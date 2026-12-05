from app.api.rate_limit import (
    SERVER_API_KEY_HEADER,
    is_googlebot_user_agent,
    is_trusted_server_request,
    rate_limit_key,
)
from app.core.config import get_settings


class _FakeRequest:
    def __init__(self, headers: dict[str, str]):
        self.headers = headers
        self.client = type("Client", (), {"host": "203.0.113.10"})()


def test_trusted_server_header_bypasses_ip_bucket(monkeypatch):
    get_settings.cache_clear()
    monkeypatch.setenv("INNER_LIGHT_SERVER_API_KEY", "unit-test-secret")
    get_settings.cache_clear()

    trusted = _FakeRequest({SERVER_API_KEY_HEADER: "unit-test-secret"})
    assert is_trusted_server_request(trusted) is True
    key_a = rate_limit_key(trusted)
    key_b = rate_limit_key(trusted)
    assert key_a.startswith("exempt:")
    assert key_b.startswith("exempt:")
    assert key_a != key_b

    stranger = _FakeRequest({})
    assert is_trusted_server_request(stranger) is False
    assert rate_limit_key(stranger) == "203.0.113.10"

    get_settings.cache_clear()


def test_wrong_server_header_does_not_bypass(monkeypatch):
    get_settings.cache_clear()
    monkeypatch.setenv("INNER_LIGHT_SERVER_API_KEY", "unit-test-secret")
    get_settings.cache_clear()

    bad = _FakeRequest({SERVER_API_KEY_HEADER: "nope"})
    assert is_trusted_server_request(bad) is False
    get_settings.cache_clear()


def test_googlebot_user_agent_is_exempt(monkeypatch):
    get_settings.cache_clear()
    bot = _FakeRequest(
        {
            "user-agent": (
                "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"
            )
        }
    )
    assert is_googlebot_user_agent(bot) is True
    assert rate_limit_key(bot).startswith("exempt:")
    human = _FakeRequest({"user-agent": "Mozilla/5.0"})
    assert is_googlebot_user_agent(human) is False
    get_settings.cache_clear()
