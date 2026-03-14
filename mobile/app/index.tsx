import { Redirect } from "expo-router";
import { useAuth } from "../hooks/useAuth";

export default function Index() {
  const { user, role } = useAuth();

  if (!user) return <Redirect href="/(auth)/login" />;
  if (role === "shopper") return <Redirect href="/(shopper)/browse" />;
  if (role === "approver") return <Redirect href="/(approver)/pending" />;

  // Fallback — user logged in but no role selected
  return <Redirect href="/(auth)/login" />;
}
