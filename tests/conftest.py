"""Test configuration, set before app.main is imported (it reads the environment at import)."""

import os

# Every test request comes from the same client; the limit has its own tests.
os.environ["RATE_LIMIT_PER_MINUTE"] = "0"
