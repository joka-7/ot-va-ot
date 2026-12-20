"""Tests for app/rate_limit.py: per-client token buckets for the API."""

import pytest

from app.rate_limit import (
    RateLimitConfig,
    RateLimitConfigError,
    RateLimiter,
    client_address,
    hop_address,
    retry_after_header,
)


class FakeClock:
    def __init__(self) -> None:
        self.now = 1000.0

    def __call__(self) -> float:
        return self.now


def limiter(
    per_minute: int = 60, burst: int = 3, max_clients: int = 100
) -> tuple[RateLimiter, FakeClock]:
    clock = FakeClock()
    return RateLimiter(RateLimitConfig(per_minute, burst, max_clients), clock), clock


class TestRateLimitConfig:
    @pytest.mark.parametrize(
        ("environ", "expected"),
        [
            ({}, RateLimitConfig(600, 200)),
            ({"RATE_LIMIT_PER_MINUTE": "30", "RATE_LIMIT_BURST": "5"}, RateLimitConfig(30, 5)),
            ({"RATE_LIMIT_PER_MINUTE": "0"}, RateLimitConfig(0, 200)),
        ],
    )
    def test_from_environ_reads_the_limits(
        self, environ: dict[str, str], expected: RateLimitConfig
    ) -> None:
        assert RateLimitConfig.from_environ(environ) == expected

    @pytest.mark.parametrize(
        "environ",
        [{"RATE_LIMIT_PER_MINUTE": "-1"}, {"RATE_LIMIT_BURST": "0"}, {"RATE_LIMIT_BURST": "lots"}],
    )
    def test_from_environ_refuses_unusable_values(self, environ: dict[str, str]) -> None:
        with pytest.raises(RateLimitConfigError, match="RATE_LIMIT_"):
            RateLimitConfig.from_environ(environ)

    def test_for_hops_widens_the_rate_and_the_burst(self) -> None:
        assert RateLimitConfig(60, 3, 100).for_hops() == RateLimitConfig(600, 30, 100)


class TestRateLimiter:
    def test_retry_after_allows_a_burst_then_refuses(self) -> None:
        rate_limiter, _ = limiter(per_minute=60, burst=3)

        waits = [rate_limiter.retry_after("a") for _ in range(4)]

        assert waits[:3] == [0.0, 0.0, 0.0]
        assert waits[3] == pytest.approx(1.0)

    def test_retry_after_refills_at_the_rate(self) -> None:
        rate_limiter, clock = limiter(per_minute=60, burst=1)
        rate_limiter.retry_after("a")

        clock.now += 0.5
        half_way = rate_limiter.retry_after("a")
        clock.now += 0.5
        refilled = rate_limiter.retry_after("a")

        assert half_way == pytest.approx(0.5)
        assert refilled == 0.0

    def test_retry_after_keeps_each_client_apart(self) -> None:
        rate_limiter, _ = limiter(burst=1)
        rate_limiter.retry_after("a")

        assert rate_limiter.retry_after("a") > 0
        assert rate_limiter.retry_after("b") == 0.0

    def test_retry_after_forgets_the_least_recently_seen_client_past_the_cap(self) -> None:
        rate_limiter, _ = limiter(burst=1, max_clients=2)
        rate_limiter.retry_after("a")
        rate_limiter.retry_after("b")
        rate_limiter.retry_after("c")

        assert rate_limiter.retry_after("a") == 0.0

    def test_retry_after_never_refuses_when_the_limit_is_off(self) -> None:
        rate_limiter, _ = limiter(per_minute=0, burst=1)

        assert not rate_limiter.enabled
        assert [rate_limiter.retry_after("a") for _ in range(5)] == [0.0] * 5


@pytest.mark.parametrize(
    ("forwarded_for", "peer", "expected"),
    [
        ("203.0.113.7, 76.76.21.9", "10.0.0.1", "203.0.113.7 via 76.76.21.9"),
        ("203.0.113.7, 10.1.1.1, 76.76.21.9", None, "203.0.113.7 via 76.76.21.9"),
        ("203.0.113.7", "10.0.0.1", "203.0.113.7"),
        (None, "10.0.0.1", "10.0.0.1"),
        ("  , 76.76.21.9", "10.0.0.1", "10.0.0.1"),
        (None, None, "unknown"),
    ],
)
def test_client_address_pairs_the_visitor_with_the_last_proxy(
    forwarded_for: str | None, peer: str | None, expected: str
) -> None:
    assert client_address(forwarded_for, peer) == expected


def test_client_address_keeps_a_forged_visitor_apart_from_the_real_one() -> None:
    real = client_address("203.0.113.7, 76.76.21.9", None)
    forged = client_address("203.0.113.7, 198.51.100.66", None)

    assert real != forged


@pytest.mark.parametrize(
    ("forwarded_for", "peer", "expected"),
    [
        ("203.0.113.7, 76.76.21.9", "10.0.0.1", "76.76.21.9"),
        ("203.0.113.7", "10.0.0.1", "203.0.113.7"),
        ("203.0.113.7, ", "10.0.0.1", "10.0.0.1"),
        (None, "10.0.0.1", "10.0.0.1"),
        (None, None, "unknown"),
    ],
)
def test_hop_address_is_the_last_entry_the_proxies_wrote(
    forwarded_for: str | None, peer: str | None, expected: str
) -> None:
    assert hop_address(forwarded_for, peer) == expected


def test_hop_address_is_the_same_whatever_first_entry_a_caller_forges() -> None:
    keys = {hop_address(f"198.51.100.{n}, 76.76.21.9", None) for n in range(50)}

    assert keys == {"76.76.21.9"}


@pytest.mark.parametrize(
    ("seconds", "expected"), [(0.01, "1"), (1.0, "1"), (1.2, "2"), (30.0, "30")]
)
def test_retry_after_header_rounds_up_to_whole_seconds(seconds: float, expected: str) -> None:
    assert retry_after_header(seconds) == expected
