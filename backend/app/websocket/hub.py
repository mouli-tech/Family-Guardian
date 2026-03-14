from __future__ import annotations

import json
import uuid
import logging
from collections import defaultdict
from typing import Optional

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from jose import JWTError, jwt

from app.config import settings

logger = logging.getLogger(__name__)
websocket_router = APIRouter()


class ConnectionManager:
    """Manages active WebSocket connections per user.
    Supports multiple connections per user (e.g. phone + tablet).
    """

    def __init__(self):
        # user_id -> set of WebSocket connections
        self._connections: dict[uuid.UUID, set[WebSocket]] = defaultdict(set)

    async def connect(self, user_id: uuid.UUID, websocket: WebSocket) -> None:
        await websocket.accept()
        self._connections[user_id].add(websocket)
        logger.info(f"WebSocket connected: user={user_id}, total={len(self._connections[user_id])}")

    def disconnect(self, user_id: uuid.UUID, websocket: WebSocket) -> None:
        self._connections[user_id].discard(websocket)
        if not self._connections[user_id]:
            del self._connections[user_id]
        logger.info(f"WebSocket disconnected: user={user_id}")

    async def send_to_user(self, user_id: uuid.UUID, data: dict) -> None:
        """Send a message to all active connections for a user."""
        connections = self._connections.get(user_id, set())
        dead = []
        for ws in connections:
            try:
                await ws.send_json(data)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self._connections[user_id].discard(ws)

    async def broadcast_to_family(self, user_ids: list[uuid.UUID], data: dict) -> None:
        """Send a message to all members of a family."""
        for user_id in user_ids:
            await self.send_to_user(user_id, data)

    @property
    def active_users(self) -> int:
        return len(self._connections)


# Singleton instance
manager = ConnectionManager()


def _authenticate_ws_token(token: str) -> Optional[uuid.UUID]:
    """Validate JWT token from WebSocket query param."""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        if payload.get("type") != "access":
            return None
        return uuid.UUID(payload["sub"])
    except (JWTError, KeyError, ValueError):
        return None


@websocket_router.websocket("/ws/approvals")
async def websocket_endpoint(
    websocket: WebSocket,
    token: str = Query(...),
):
    user_id = _authenticate_ws_token(token)
    if user_id is None:
        await websocket.close(code=4001, reason="Authentication failed")
        return

    await manager.connect(user_id, websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Handle client messages (heartbeat, etc.)
            try:
                msg = json.loads(data)
                if msg.get("type") == "ping":
                    await websocket.send_json({"type": "pong"})
            except json.JSONDecodeError:
                pass
    except WebSocketDisconnect:
        manager.disconnect(user_id, websocket)
