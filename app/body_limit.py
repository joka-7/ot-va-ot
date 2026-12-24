"""A cap on the size of a request's body, checked before anything parses it.

FastAPI reads a whole body into memory before it validates a single field, so a field's
own ``max_length`` does not hold back a huge request: one of a few hundred megabytes would
pass the container's memory limit and take the server down for everyone.
"""

from starlette.datastructures import Headers
from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

# The largest body the page sends is a chat about a long page: about 130KB of Hebrew.
MAX_BODY_BYTES = 256 * 1024


class BodyLimitMiddleware:
    """Answers 413 to a request whose body is over ``max_bytes``, declared or streamed."""

    def __init__(self, app: ASGIApp, max_bytes: int = MAX_BODY_BYTES) -> None:
        """Wrap ``app``.

        Args:
            app: The application that gets the requests within the limit.
            max_bytes: The largest body let through.
        """
        self._app = app
        self._max_bytes = max_bytes

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        """Pass the request on, or refuse it once its body is known to be too large."""
        if scope["type"] != "http":
            await self._app(scope, receive, send)
            return
        headers = Headers(scope=scope)
        declared = headers.get("content-length", "")
        if declared.isdecimal() and int(declared) > self._max_bytes:
            await self._refuse(scope, receive, send)
            return
        # Only a chunked body has no declared size; the server holds any other to its own.
        if "transfer-encoding" not in headers:
            await self._app(scope, receive, send)
            return
        messages = await self._read(receive)
        if messages is None:
            await self._refuse(scope, receive, send)
            return
        messages.reverse()

        async def replay() -> Message:
            return messages.pop() if messages else await receive()

        await self._app(scope, replay, send)

    async def _read(self, receive: Receive) -> list[Message] | None:
        """The messages of the whole body, or ``None`` as soon as it passes the limit."""
        messages: list[Message] = []
        size = 0
        while True:
            message = await receive()
            messages.append(message)
            size += len(message.get("body", b""))
            if size > self._max_bytes:
                return None
            if not message.get("more_body", False):
                return messages

    @staticmethod
    async def _refuse(scope: Scope, receive: Receive, send: Send) -> None:
        response = JSONResponse(
            status_code=413,
            headers={"Connection": "close"},
            content={"error": "The request is too large.", "code": "body_too_large"},
        )
        await response(scope, receive, send)
