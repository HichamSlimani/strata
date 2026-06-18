from gltest import get_contract_factory
from gltest.assertions import tx_execution_succeeded

SENTINEL = -999999


def test_strata_consensus():
    factory = get_contract_factory("Strata")
    contract = factory.deploy(args=[])  # deployer becomes owner

    # Found a timeline with a deterministic seed band (no LLM yet).
    rc_found = contract.found_timeline(
        args=["History of Flight", "First powered flight at Kitty Hawk", 1903]
    ).transact()
    assert tx_execution_succeeded(rc_found)

    timelines = contract.get_timelines(args=[0]).call()
    assert len(timelines) == 1
    tid = timelines[0]["id"]
    assert tid == "tl-0"
    assert timelines[0]["title"] == "History of Flight"
    events = timelines[0]["events"]
    assert len(events) == 1
    assert int(events[0]["year"]) == 1903
    assert timelines[0]["rejects"] == []

    stats0 = contract.get_stats(args=[]).call()
    assert int(stats0["timelines"]) == 1
    assert int(stats0["placed"]) == 0

    # The AI consensus write: a clearly-placeable event the Chronologist should
    # locate at an integer year and insert in chronological order.
    rc_ins = contract.inscribe(
        args=[tid, "Apollo 11 lands the first humans on the Moon"]
    ).transact()
    assert tx_execution_succeeded(rc_ins)

    record = contract.get_timeline(args=[tid]).call()
    events = record["events"]
    rejects = record["rejects"]

    # The event was either placed in order, or rejected as an anachronism.
    placed = len(events) > 1
    rejected = len(rejects) > 0
    assert placed or rejected

    if placed:
        # Every stored event carries an integer year and the list is sorted
        # ascending by year (sediment order).
        years = [int(e["year"]) for e in events]
        assert all(isinstance(int(e["year"]), int) for e in events)
        assert years == sorted(years)
        # The Moon landing is post-1903 and should settle after the seed.
        assert max(years) >= 1903
        for e in events:
            assert 0 < len(e["text"]) <= 200
        stats1 = contract.get_stats(args=[]).call()
        assert int(stats1["placed"]) == 1
    else:
        # An anachronism is logged with a bounded reason and never inserted.
        assert len(events) == 1
        assert 0 < len(rejects[0]["reason"]) <= 140
        stats1 = contract.get_stats(args=[]).call()
        assert int(stats1["placed"]) == 0
