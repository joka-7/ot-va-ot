"""Per-client request limits for the API: a token bucket per client address.

The API has no accounts, so the only handle on a client is its address. Behind
Vercel's rewrite, Vercel overwrites X-Forwarded-For with the visitor's address
and the proxies in front of Render append theirs, so a request arrives as
"visitor, ..., last proxy". A client is the pair of the first and the last entry:
the first alone could be forged by calling Render directly, but the last is
written by a proxy, not the caller, so a forged visitor gets a bucket of its own
and cannot use up the real one's. If the last proxy's address varies between
requests, a client gets several buckets: the limit loosens, it never wrongly
throttles. The table of buckets is capped so made-up addresses can't grow it.

A caller who forges a new first entry on every request gets a new bucket every
time, so the pair alone does not hold such a caller back. A second, looser limit
is kept per last entry (``hop_address``): ``HOP_FACTOR`` times the per-client one,
roomy for the many visitors one Vercel edge address carries, but a cap on one
caller who rotates the first entry.
"""

import math
from collections import OrderedDict
from collections.abc import Callable, Mapping
from dataclasses import dataclass, replace

DEFAULT_PER_MINUTE = 600
DEFAULT_BURST = 200
DEFAULT_MAX_CLIENTS = 10_000
# How much more a last proxy address may send than one client behind it.
HOP_FACTOR = 10


class RateLimitConfigError(ValueError):
    """A rate-limit setting in the environment is not usable; raised at startup."""


def _read_count(environ: Mapping[str, str], name: str, default: int, minimum: int) -> int:
    raw = environ.get(name, "").strip()
    if not raw:
        return default
    try:
        value = int(raw)
    except ValueError:
        raise RateLimitConfigError(f"{name} must be an integer, got {raw!r}") from None
    if value < minimum:
        raise RateLimitConfigError(f"{name} must be at least {minimum}, got {value}")
    return value


@dataclass(frozen=True)
class RateLimitConfig:
    """How many requests a client may make.

    Attributes:
        per_minute: The sustained rate; 0 turns the limit off.
        burst: How many requests a client may make at once before the rate applies.
        max_clients: How many clients are tracked; the least recently seen go first.
    """

    per_minute: int
    burst: int
    max_clients: int = DEFAULT_MAX_CLIENTS

    @classmethod
    def from_environ(cls, environ: Mapping[str, str]) -> "RateLimitConfig":
        """The limits in RATE_LIMIT_PER_MINUTE and RATE_LIMIT_BURST, or the defaults.

        Raises:
            RateLimitConfigError: If a value is not a whole number in range.
        """
        return cls(
            per_minute=_read_count(environ, "RATE_LIMIT_PER_MINUTE", DEFAULT_PER_MINUTE, 0),
            burst=_read_count(environ, "RATE_LIMIT_BURST", DEFAULT_BURST, 1),
        )

    def for_hops(self) -> "RateLimitConfig":
        """The looser limit kept per last proxy address: ``HOP_FACTOR`` times this one."""
        return replace(self, per_minute=self.per_minute * HOP_FACTOR, burst=self.burst * HOP_FACTOR)


@dataclass
class _Bucket:
    tokens: float
    updated: float


class RateLimiter:
    """Token buckets keyed by client: each holds up to ``burst`` and refills at the rate."""

    def __init__(self, config: RateLimitConfig, clock: Callable[[], float]) -> None:
        """Start with no clients seen.

        Args:
            config: The limits.
            clock: Seconds from any fixed point, e.g. ``time.monotonic``.
        """
        self._config = config
        self._clock = clock
        self._buckets: OrderedDict[str, _Bucket] = OrderedDict()

    @property
    def enabled(self) -> bool:
        """Whether any request can be refused."""
        return self._config.per_minute > 0

    def retry_after(self, client: str) -> float:
        """Take one request from the client's bucket.

        Returns:
            0 if the request may go ahead, otherwise the seconds until it may.
        """
        if not self.enabled:
            return 0.0
        now = self._clock()
        rate = self._config.per_minute / 60
        bucket = self._buckets.pop(client, None) or _Bucket(float(self._config.burst), now)
        bucket.tokens = min(self._config.burst, bucket.tokens + (now - bucket.updated) * rate)
        bucket.updated = now
        self._buckets[client] = bucket
        if len(self._buckets) > self._config.max_clients:
            self._buckets.popitem(last=False)
        if bucket.tokens >= 1:
            bucket.tokens -= 1
            return 0.0
        return (1 - bucket.tokens) / rate


def client_address(forwarded_for: str | None, peer: str | None) -> str:
    """The key a request's limit is kept under.

    Args:
        forwarded_for: The X-Forwarded-For header, if any.
        peer: The address of the connection itself, if known.

    Returns:
        "<first> via <last>" for a header with several entries, the single entry for one,
        else the peer, else "unknown".
    """
    entries = [entry.strip() for entry in (forwarded_for or "").split(",")]
    first, last = entries[0], entries[-1]
    if not first:
        return peer or "unknown"
    return first if len(entries) == 1 else f"{first} via {last}"


def hop_address(forwarded_for: str | None, peer: str | None) -> str:
    """The key of the looser, per-hop limit: the address the proxies saw the request from.

    Args:
        forwarded_for: The X-Forwarded-For header, if any.
        peer: The address of the connection itself, if known.

    Returns:
        The header's last entry, written by a proxy and not the caller, else the peer,
        else "unknown".
    """
    last = (forwarded_for or "").split(",")[-1].strip()
    return last or peer or "unknown"


def retry_after_header(seconds: float) -> str:
    """Seconds as the whole number Retry-After takes, never less than one."""
    return str(max(1, math.ceil(seconds)))
