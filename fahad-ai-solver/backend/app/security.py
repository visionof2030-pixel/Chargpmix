"""URL checks for the agent browser (no file://, no internal addresses unless explicitly listed)."""
from __future__ import annotations

import asyncio
import ipaddress
import socket
from urllib.parse import urlsplit


def host_of(url: str) -> str:
    return (urlsplit(url).hostname or "").lower()


def is_private_host(host: str) -> bool:
    try:
        addresses = [ipaddress.ip_address(host)]
    except ValueError:
        try:
            addresses = [ipaddress.ip_address(i[4][0].split("%")[0]) for i in socket.getaddrinfo(host, None)]
        except (socket.gaierror, UnicodeError):
            return False  # unresolvable: the browser cannot reach it either
    return any(not a.is_global for a in addresses)


async def url_problem(url: str, allowed_private: list[str]) -> str | None:
    """Return why the URL is refused, or None."""
    parts = urlsplit(url)
    if parts.scheme not in ("http", "https", "ws", "wss") or not parts.hostname:
        return "يُسمح بروابط http و https فقط"
    host = parts.hostname.lower()
    if host not in allowed_private and await asyncio.to_thread(is_private_host, host):
        return f"العنوان الداخلي {host} غير مسموح (أضفه إلى FAHAD_INTERACT_HOSTS إن كان بيئة تدريب)"
    return None
