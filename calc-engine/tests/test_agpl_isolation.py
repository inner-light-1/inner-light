from __future__ import annotations

import ast
from pathlib import Path

FORBIDDEN_ROOTS = frozenset(
    {"swisseph", "pysweph", "pyswisseph", "kerykeion", "jhora", "panchanga"}
)
ALLOWED_IMPORTS: dict[str, frozenset[str]] = {
    "swisseph": frozenset({"app/services/ephemeris.py"}),
    "pysweph": frozenset({"app/services/ephemeris.py"}),
    "pyswisseph": frozenset({"app/services/ephemeris.py"}),
    "kerykeion": frozenset({"app/services/western.py"}),
    "jhora": frozenset({"app/services/pyhora.py"}),
    "panchanga": frozenset({"app/services/panchang.py"}),
}


def _iter_python_files(root: Path) -> list[Path]:
    # scripts/ are offline tools. They are not imported by the HTTP service.
    skip_parts = {
        ".venv",
        "venv",
        ".git",
        ".mypy_cache",
        ".ruff_cache",
        ".pytest_cache",
        "scripts",
    }
    files: list[Path] = []
    for path in root.rglob("*.py"):
        if skip_parts.intersection(path.parts):
            continue
        files.append(path)
    return files


def _literal_module_root(node: ast.AST) -> str | None:
    if isinstance(node, ast.Constant) and isinstance(node.value, str) and node.value:
        return node.value.split(".")[0]
    return None


def _import_module_argument(call: ast.Call) -> ast.AST | None:
    if call.args:
        return call.args[0]
    for keyword in call.keywords:
        if keyword.arg == "name":
            return keyword.value
    return None


def _importlib_aliases(tree: ast.AST) -> tuple[set[str], set[str]]:
    """Names bound to the ``importlib`` module and to ``importlib.import_module``."""
    module_names: set[str] = set()
    function_names: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                if alias.name == "importlib":
                    module_names.add(alias.asname or "importlib")
        elif isinstance(node, ast.ImportFrom) and node.module == "importlib":
            for alias in node.names:
                if alias.name == "import_module":
                    function_names.add(alias.asname or alias.name)
    return module_names, function_names


def _imported_roots(tree: ast.AST) -> set[str]:
    roots: set[str] = set()
    importlib_modules, import_module_funcs = _importlib_aliases(tree)
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                roots.add(alias.name.split(".")[0])
        elif isinstance(node, ast.ImportFrom) and node.module:
            roots.add(node.module.split(".")[0])
        elif isinstance(node, ast.Call):
            root = _importlib_import_module_root(node, importlib_modules, import_module_funcs)
            if root is not None:
                roots.add(root)
    return roots


def _importlib_import_module_root(
    call: ast.Call,
    importlib_modules: set[str],
    import_module_funcs: set[str],
) -> str | None:
    func = call.func
    is_import_module = False
    if isinstance(func, ast.Attribute) and func.attr == "import_module":
        is_import_module = isinstance(func.value, ast.Name) and func.value.id in importlib_modules
    elif isinstance(func, ast.Name) and func.id in import_module_funcs:
        is_import_module = True
    if not is_import_module:
        return None
    argument = _import_module_argument(call)
    if argument is None:
        return None
    return _literal_module_root(argument)


def test_allowlist_stays_inside_app_services() -> None:
    for allowed in ALLOWED_IMPORTS.values():
        assert allowed, "allowlist must not be empty"
        for relative in allowed:
            assert relative.startswith("app/services/"), relative
            assert relative.endswith(".py"), relative
            assert "tests/" not in relative, relative


def test_walker_flags_static_import() -> None:
    tree = ast.parse("import jhora\nfrom kerykeion import AstrologicalSubject\n")
    assert {"jhora", "kerykeion"} <= _imported_roots(tree)


def test_walker_flags_importlib_import_module() -> None:
    tree = ast.parse(
        "import importlib\n"
        'importlib.import_module("swisseph")\n'
        'importlib.import_module("jhora.panchanga")\n'
    )
    assert {"swisseph", "jhora"} <= _imported_roots(tree)


def test_walker_flags_from_importlib_import_module() -> None:
    tree = ast.parse("from importlib import import_module\n" 'import_module("kerykeion")\n')
    assert "kerykeion" in _imported_roots(tree)


def test_walker_flags_aliased_importlib_and_keyword_name() -> None:
    tree = ast.parse("import importlib as il\n" 'il.import_module(name="panchanga")\n')
    assert "panchanga" in _imported_roots(tree)


def test_walker_does_not_treat_unrelated_import_module_as_agpl() -> None:
    tree = ast.parse(
        "def import_module(name: str) -> None:\n    return None\n" 'import_module("jhora")\n'
    )
    assert "jhora" not in _imported_roots(tree)


def test_importlib_call_outside_allowlist_counts_as_violation() -> None:
    tree = ast.parse('import importlib\nimportlib.import_module("jhora")\n')
    leaked = _imported_roots(tree) & FORBIDDEN_ROOTS
    relative = "tests/services/test_pyhora.py"
    assert leaked == {"jhora"}
    assert relative not in ALLOWED_IMPORTS["jhora"]


def test_agpl_libraries_stay_behind_service_isolation_files(repo_root: Path) -> None:
    violations: list[str] = []
    for path in _iter_python_files(repo_root):
        relative = path.relative_to(repo_root).as_posix()
        tree = ast.parse(path.read_text(encoding="utf-8"), filename=relative)
        leaked = _imported_roots(tree) & FORBIDDEN_ROOTS
        for name in sorted(leaked):
            allowed = ALLOWED_IMPORTS[name]
            if relative not in allowed:
                violations.append(
                    f"{relative}: import {name} (allowed only in {', '.join(sorted(allowed))})"
                )
    assert violations == [], "AGPL isolation violated:\n" + "\n".join(violations)
