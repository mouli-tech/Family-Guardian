import { Platform } from "react-native";
import { TokenPair } from "../types";

const BASE_URL = "http://192.168.1.23:8000";

const TOKEN_KEY = "access_token";
const REFRESH_KEY = "refresh_token";

// Token storage: SecureStore on native, localStorage on web
async function storageGet(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    return localStorage.getItem(key);
  }
  const SecureStore = require("expo-secure-store");
  return SecureStore.getItemAsync(key);
}

async function storageSet(key: string, value: string): Promise<void> {
  if (Platform.OS === "web") {
    localStorage.setItem(key, value);
    return;
  }
  const SecureStore = require("expo-secure-store");
  await SecureStore.setItemAsync(key, value);
}

async function storageDelete(key: string): Promise<void> {
  if (Platform.OS === "web") {
    localStorage.removeItem(key);
    return;
  }
  const SecureStore = require("expo-secure-store");
  await SecureStore.deleteItemAsync(key);
}

export async function getToken(): Promise<string | null> {
  return storageGet(TOKEN_KEY);
}

export async function saveTokens(tokens: TokenPair): Promise<void> {
  await storageSet(TOKEN_KEY, tokens.access_token);
  await storageSet(REFRESH_KEY, tokens.refresh_token);
}

export async function clearTokens(): Promise<void> {
  await storageDelete(TOKEN_KEY);
  await storageDelete(REFRESH_KEY);
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = await storageGet(REFRESH_KEY);
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${BASE_URL}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!res.ok) return null;
    const data: TokenPair = await res.json();
    await saveTokens(data);
    return data.access_token;
  } catch {
    return null;
  }
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  let token = await getToken();

  const doFetch = async (accessToken: string | null) => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };
    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }
    return fetch(`${BASE_URL}${path}`, { ...options, headers });
  };

  let res = await doFetch(token);

  // If 401, try refreshing the token once
  if (res.status === 401) {
    token = await refreshAccessToken();
    if (token) {
      res = await doFetch(token);
    }
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `API error ${res.status}`);
  }

  return res.json();
}

export function getWebSocketURL(token: string): string {
  const wsBase = BASE_URL.replace("http", "ws");
  return `${wsBase}/ws/approvals?token=${token}`;
}
