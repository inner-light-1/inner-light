from pathlib import Path


def test_only_calc_engine_client_imports_httpx(repo_root: Path) -> None:
    allowed = {repo_root / "app" / "clients" / "calc_engine.py"}
    offenders: list[str] = []
    for path in (repo_root / "app").rglob("*.py"):
        if path in allowed:
            continue
        text = path.read_text(encoding="utf-8")
        if "import httpx" in text or "from httpx" in text:
            offenders.append(str(path.relative_to(repo_root)))
    assert offenders == []


def test_calc_engine_url_not_hardcoded_outside_client_and_settings(repo_root: Path) -> None:
    allowed = {
        repo_root / "app" / "clients" / "calc_engine.py",
        repo_root / "app" / "core" / "config.py",
    }
    offenders: list[str] = []
    for path in (repo_root / "app").rglob("*.py"):
        if path in allowed:
            continue
        text = path.read_text(encoding="utf-8")
        if "calc_engine_base_url" in text or "/internal/v1/" in text:
            offenders.append(str(path.relative_to(repo_root)))
    assert offenders == []


def test_routes_do_not_touch_sqlalchemy_sessions(repo_root: Path) -> None:
    offenders: list[str] = []
    for path in (repo_root / "app" / "api" / "v1").rglob("*.py"):
        if path.name == "deps.py":
            continue
        text = path.read_text(encoding="utf-8")
        if "AsyncSession" in text or "get_session" in text or "sqlalchemy" in text:
            offenders.append(str(path.relative_to(repo_root)))
    assert offenders == []


def test_only_redis_cache_reads_or_writes_cached_values(repo_root: Path) -> None:
    allowed = {repo_root / "app" / "cache" / "redis_cache.py"}
    offenders: list[str] = []
    banned = (
        "get_or_set_model",
        "get_or_set_model_list",
        "await get_redis().get",
        "await get_redis().set",
    )
    for path in (repo_root / "app").rglob("*.py"):
        if path in allowed or "migrations" in path.parts:
            continue
        text = path.read_text(encoding="utf-8")
        for token in banned:
            if token in text:
                offenders.append(f"{path.relative_to(repo_root)}:{token}")
    assert offenders == []
