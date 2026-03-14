import { createContext, useContext } from "react";
import { User, MemberRole } from "../types";

interface AuthContextValue {
  user: User | null;
  role: MemberRole | null;
  isLoading: boolean;
  signIn: (phone: string, otp: string) => Promise<void>;
  signUp: (phone: string, name: string, otp: string) => Promise<void>;
  signOut: () => Promise<void>;
  setRole: (role: MemberRole) => void;
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  role: null,
  isLoading: true,
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
  setRole: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}
