import React, { useState, useEffect, useCallback } from "react";
import { Slot, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { ThemeProvider } from "../theme/ThemeContext";
import { AuthContext } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { getMe, login, register, logout } from "../services/auth";
import { getToken } from "../services/api";
import { User, MemberRole } from "../types";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ROLE_KEY = "family_guardian_role";

function AuthGate({ children }: { children: React.ReactNode }) {
  const { colors, isDark } = useTheme();
  const [user, setUser] = useState<User | null>(null);
  const [role, setRoleState] = useState<MemberRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  // Restore session on mount
  useEffect(() => {
    (async () => {
      try {
        const token = await getToken();
        if (token) {
          const me = await getMe();
          setUser(me);
          const savedRole = await AsyncStorage.getItem(ROLE_KEY);
          if (savedRole === "shopper" || savedRole === "approver") {
            setRoleState(savedRole);
          }
        }
      } catch {
        // Token expired or invalid
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  // Redirect based on auth state
  useEffect(() => {
    if (isLoading) return;

    const inAuth = segments[0] === "(auth)";

    if (!user && !inAuth) {
      router.replace("/(auth)/login");
    } else if (user && role && inAuth) {
      // Only redirect away from auth when both user AND role are set
      if (role === "shopper") router.replace("/(shopper)/browse");
      else if (role === "approver") router.replace("/(approver)/pending");
    }
  }, [user, role, segments, isLoading]);

  const signIn = useCallback(async (phone: string, otp: string) => {
    await login(phone, otp);
    const me = await getMe();
    setUser(me);
  }, []);

  const signUp = useCallback(async (phone: string, name: string, otp: string) => {
    await register(phone, name, otp);
    const me = await getMe();
    setUser(me);
  }, []);

  const signOut = useCallback(async () => {
    await logout();
    setUser(null);
    setRoleState(null);
    await AsyncStorage.removeItem(ROLE_KEY);
  }, []);

  const setRole = useCallback((r: MemberRole) => {
    setRoleState(r);
    AsyncStorage.setItem(ROLE_KEY, r);
    if (r === "shopper") router.replace("/(shopper)/browse");
    else router.replace("/(approver)/pending");
  }, [router]);

  if (isLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <AuthContext.Provider value={{ user, role, isLoading, signIn, signUp, signOut, setRole }}>
      <StatusBar style={isDark ? "light" : "dark"} />
      {children}
    </AuthContext.Provider>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthGate>
        <Slot />
      </AuthGate>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
});
