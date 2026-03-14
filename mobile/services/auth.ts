import { apiFetch, saveTokens, clearTokens } from "./api";
import { TokenPair, User } from "../types";

export async function register(
  phone: string,
  name: string,
  otp: string,
): Promise<TokenPair> {
  const tokens = await apiFetch<TokenPair>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ phone, name, otp }),
  });
  await saveTokens(tokens);
  return tokens;
}

export async function login(phone: string, otp: string): Promise<TokenPair> {
  const tokens = await apiFetch<TokenPair>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ phone, otp }),
  });
  await saveTokens(tokens);
  return tokens;
}

export async function getMe(): Promise<User> {
  return apiFetch<User>("/api/auth/me");
}

export async function logout(): Promise<void> {
  await clearTokens();
}
