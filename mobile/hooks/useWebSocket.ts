import { useEffect, useRef, useCallback, useState } from "react";
import { getToken } from "../services/api";
import { getWebSocketURL } from "../services/api";
import { WSMessage } from "../types";

const HEARTBEAT_INTERVAL = 25000; // 25 seconds
const RECONNECT_DELAY = 3000;

export function useWebSocket(onMessage: (msg: WSMessage) => void) {
  const wsRef = useRef<WebSocket | null>(null);
  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [connected, setConnected] = useState(false);

  const connect = useCallback(async () => {
    const token = await getToken();
    if (!token) return;

    const url = getWebSocketURL(token);
    const ws = new WebSocket(url);

    ws.onopen = () => {
      setConnected(true);
      // Start heartbeat
      heartbeatRef.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: "ping" }));
        }
      }, HEARTBEAT_INTERVAL);
    };

    ws.onmessage = (event) => {
      try {
        const data: WSMessage = JSON.parse(event.data);
        if (data.type !== "pong") {
          onMessage(data);
        }
      } catch {}
    };

    ws.onclose = () => {
      setConnected(false);
      if (heartbeatRef.current) clearInterval(heartbeatRef.current);
      // Auto-reconnect
      setTimeout(connect, RECONNECT_DELAY);
    };

    ws.onerror = () => {
      ws.close();
    };

    wsRef.current = ws;
  }, [onMessage]);

  useEffect(() => {
    connect();
    return () => {
      if (heartbeatRef.current) clearInterval(heartbeatRef.current);
      wsRef.current?.close();
    };
  }, [connect]);

  return { connected };
}
