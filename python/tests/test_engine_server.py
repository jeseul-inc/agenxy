"""One engine server, many workspace runtimes (decision 57 ⑶ · PRD v2.1.0 I38 · K49).

C31 (runtime side): one `serve` runs every placed workspace; runs, ledgers and artifacts
stay in each workspace's own `office.db`; one runtime's broken settings, failed start,
failing calls or full concurrency limit never hold the others up.
"""

from __future__ import annotations

import asyncio
import contextlib
import sqlite3
import subprocess
from pathlib import Path
from typing import Any

import pytest
import yaml
from engine_fixtures import Customer, make_customer
from rev6_fixtures import write_rev6_org_db

from solosquad import artifacts
from solosquad.engine_server import build_engine, start_engine, stop_engine
from solosquad.layout import Placement, ServerConfigConflict, Solution
from solosquad.runtime import RunStatus
from solosquad.storage import Migration, MigrationFailed
from solosquad.web_api import org_store
from solosquad.web_api.org_store import org_path

SCOPES = ("spacex/rocket", "tesla/cars", "tesla/charging")


async def test_one_server_runs_every_workspace_apart(tmp_path: Path) -> None:
    c = Customer(tmp_path, max_concurrency=1)
    assert sorted(f"{o}/{w}" for o, w in c.engine.runtimes) == list(SCOPES)
    assert not c.engine.failed
    data = {s: c.runtime(s).ctx.data_dir for s in SCOPES}
    assert len(set(data.values())) == 3 and all((d / "office.db").is_file() for d in data.values())
    assert set(c.engine.orgs) == {"spacex", "tesla"}
    await start_engine(c.engine)
    try:
        # cars fills its one slot and waits; the other two keep working (K49)
        cars = c.runtime("tesla/cars").manager
        blocked = [await cars.submit(cars.create_thread(f"slow {i}"), "slow work") for i in (1, 2)]
        rocket = c.runtime("spacex/rocket").manager
        failing = await rocket.submit(rocket.create_thread("bad"), "boom")
        charging = c.runtime("tesla/charging").manager
        ok = await charging.submit(charging.create_thread("fine"), "hello")
        assert (await charging.wait(ok, 5))["status"] == RunStatus.SUCCESS
        assert (await rocket.wait(failing, 5))["status"] == RunStatus.ERROR
        after = await rocket.submit(rocket.create_thread("again"), "hello")  # it goes on
        assert (await rocket.wait(after, 5))["status"] == RunStatus.SUCCESS
        assert [cars.store.run(r)["status"] for r in blocked] in (  # type: ignore[index]
            [RunStatus.RUNNING, RunStatus.PENDING],
            [RunStatus.RUNNING, RunStatus.RUNNING],
        )
        c.gates["tesla/cars"].set()
        for rid in blocked:
            assert (await cars.wait(rid, 5))["status"] == RunStatus.SUCCESS
        # nothing crossed: each office holds only its own threads, ledger and answers
        titles = {
            s: sorted(t["title"] for t in c.runtime(s).manager.store.threads()) for s in SCOPES
        }
        assert titles == {
            "spacex/rocket": ["again", "bad"],
            "tesla/cars": ["slow 1", "slow 2"],
            "tesla/charging": ["fine"],
        }
        for s in SCOPES:
            rows = c.runtime(s).ledger.totals("workspace")
            assert set(rows) == {s.split("/")[1]}, (s, rows)  # each ledger: its own spend
    finally:
        await stop_engine(c.engine)


async def test_a_broken_workspace_or_a_failed_start_leaves_the_rest_running(
    tmp_path: Path,
) -> None:
    sol = make_customer(tmp_path)
    bad = sol.org("tesla").workspace("charging").root / "workspace.yaml"
    bad.write_text("schema_version: 1\nname: charging\ntimezone: [not, a, zone]\n", "utf-8")
    c = Customer(tmp_path, sol)
    assert set(c.engine.failed) == {("tesla", "charging")}
    assert "timezone" in c.engine.failed[("tesla", "charging")]
    assert set(c.engine.runtimes) == {("tesla", "cars"), ("spacex", "rocket")}

    async def refuse(_crons: object = None) -> list[str]:
        raise RuntimeError("crontab is broken")

    c.runtime("spacex/rocket").manager.start = refuse  # type: ignore[method-assign,assignment]
    await start_engine(c.engine)
    try:
        assert ("spacex", "rocket") in c.engine.failed
        assert set(c.engine.runtimes) == {("tesla", "cars")}
        cars = c.runtime("tesla/cars").manager
        rid = await cars.submit(cars.create_thread("t"), "hello")
        assert (await cars.wait(rid, 5))["status"] == RunStatus.SUCCESS
    finally:
        await stop_engine(c.engine)


def test_placement_says_what_this_server_runs(tmp_path: Path) -> None:
    sol = make_customer(tmp_path)
    sol.update_server_config(placement=Placement(include=["tesla"]))
    engine = build_engine(sol.root)
    assert set(engine.runtimes) == {("tesla", "cars"), ("tesla", "charging")}
    assert set(engine.orgs) == {"tesla"}
    narrowed = build_engine(sol.root, include=["tesla/charging"])  # serve --org/--workspace
    assert set(narrowed.runtimes) == {("tesla", "charging")}
    doc = yaml.safe_load(sol.server_config_path.read_text(encoding="utf-8"))
    assert doc["placement"] == {"include": ["tesla"]}


def test_what_concerns_the_whole_customer_refuses_the_start(tmp_path: Path) -> None:
    sol = make_customer(tmp_path)
    ws = sol.org("spacex").workspace("rocket").root / "workspace.yaml"
    ws.write_text(ws.read_text(encoding="utf-8") + "server_country: US\n", encoding="utf-8")
    other = sol.org("tesla").workspace("cars").root / "workspace.yaml"
    other.write_text(other.read_text(encoding="utf-8") + "server_country: KR\n", "utf-8")
    with pytest.raises(ServerConfigConflict):  # C33
        build_engine(sol.root)
    sol.update_server_country("KR")
    write_rev6_org_db(org_path(sol, "spacex"), staff="kim")
    write_rev6_org_db(org_path(sol, "tesla"), owner="musk", staff="kim")
    with pytest.raises(MigrationFailed, match="kim"):  # C32
        build_engine(sol.root)


async def test_the_serve_placement_options(tmp_path: Path) -> None:
    from typer.testing import CliRunner

    from solosquad.cli import app

    sol = make_customer(tmp_path)
    res = CliRunner().invoke(app, ["serve", "-s", str(sol.root), "--workspace", "cars"])
    assert res.exit_code == 1 and "--workspace needs --org" in res.output
    await asyncio.sleep(0)


def _git(cwd: Path, *args: str) -> None:
    who = ("-c", "user.name=fde", "-c", "user.email=fde@example.com")
    subprocess.run(["git", *who, *args], cwd=cwd, check=True, capture_output=True)


async def test_c10_a_pulled_solution_keeps_the_work_and_the_data(tmp_path: Path) -> None:
    """C10 — the agency pushes to the customer's repo, the customer's server pulls and
    restarts: work in progress goes on and the data folder stays."""
    agency = make_customer(tmp_path).root
    _git(agency, "init", "-q", "-b", "main")
    _git(agency, "add", "-A")
    _git(agency, "commit", "-qm", "first delivery")
    server = tmp_path / "server"
    _git(tmp_path, "clone", "-q", str(agency), str(server))

    c = Customer(tmp_path, Solution(server))
    await start_engine(c.engine)
    cars = c.runtime("tesla/cars")
    done = await cars.manager.submit(cars.manager.create_thread("yesterday"), "hello")
    await cars.manager.wait(done, 5)
    tid = cars.manager.create_thread("in progress")
    rid = await cars.manager.submit(tid, "slow work")
    async with asyncio.timeout(5):
        while not any("slow work" in p for p in c.harnesses["tesla/cars"].prompts):
            await asyncio.sleep(0.01)
    await stop_engine(c.engine)
    cars.manager.store.set_status(rid, RunStatus.RUNNING)  # what a killed process leaves
    data = cars.ctx.data_dir
    assert not data.is_relative_to(server)

    flows = agency / "orgs" / "tesla" / "workflows"
    flows.mkdir(exist_ok=True)
    (flows / "morning.yaml").write_text(
        "name: morning\nsteps:\n  - {id: brief, agent: chief, prompt: plan the day}\n", "utf-8"
    )
    _git(agency, "add", "-A")
    _git(agency, "commit", "-qm", "add a workflow")
    _git(server, "pull", "-q")

    c2 = Customer(tmp_path / "again", Solution(server))
    c2.gates["tesla/cars"].set()
    resumed = await start_engine(c2.engine)
    try:
        after = c2.runtime("tesla/cars")
        assert after.workflows is not None and "morning" in after.workflows.defs  # the update
        assert after.ctx.data_dir == data
        [again] = resumed[("tesla", "cars")]
        assert (await after.manager.wait(again, 5))["status"] == RunStatus.SUCCESS
        said = [m.text for m in (await after.manager.thread_state(tid))["values"]["messages"]]
        assert said == ["slow work", "answer from tesla/cars"]
        old = after.manager.store.run(done)
        assert old is not None and old["status"] == RunStatus.SUCCESS
    finally:
        await stop_engine(c2.engine)


def _content(path: Path) -> list[str]:
    with contextlib.closing(sqlite3.connect(path)) as db:
        return list(db.iterdump())


def _boom(db: sqlite3.Connection) -> None:
    db.execute("CREATE TABLE half_done (a INTEGER)")
    raise RuntimeError("disk on fire")


def test_c28_a_failed_org_db_change_refuses_the_start(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    sol = make_customer(tmp_path)
    Customer(tmp_path, sol)
    path = org_path(sol, "spacex")  # the first org to open
    before = _content(path)
    newer = (*org_store.ORG_MIGRATIONS, Migration(2, _boom))
    monkeypatch.setattr(org_store, "ORG_MIGRATIONS", newer)
    with pytest.raises(MigrationFailed, match="disk on fire"):
        build_engine(sol.root)
    assert _content(path) == before
    assert list(path.parent.rglob("*org-v1*")), "a copy is taken before the change"


def test_c28_a_failed_office_db_change_keeps_that_workspace_down(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """An office's own database concerns that workspace only (K49)."""
    sol = make_customer(tmp_path)
    c = Customer(tmp_path, sol)
    path = c.runtime("tesla/cars").ctx.data_dir / "office.db"
    before = _content(path)
    real = artifacts.migrate

    def failing(db: Any, component: str, steps: Any, *, path: Any = None) -> int:
        extra = [Migration(2, _boom)] if "cars" in str(path) else []
        return real(db, component, [*steps, *extra], path=path)

    monkeypatch.setattr(artifacts, "migrate", failing)
    again = build_engine(sol.root, bundle=c.bundle)
    assert set(again.failed) == {("tesla", "cars")}
    assert "disk on fire" in again.failed[("tesla", "cars")]
    assert set(again.runtimes) == {("tesla", "charging"), ("spacex", "rocket")}
    assert _content(path) == before
    assert list(path.parent.rglob("*artifacts-v1*")), "a copy is taken before the change"
