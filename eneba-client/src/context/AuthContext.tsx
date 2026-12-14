import React, { createContext, useContext, useState, useEffect } from "react";
import { getAuthToken, setAuthToken } from "../api/client";
import { authService } from "../api/services";
import type { User } from "../types/marketplace";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    username: string,
    email: string,
    password: string,
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Reads the stored session so a page refresh stays signed in.
function readStoredUser(): User | null {
  const token = getAuthToken();
  if (!token) return null;
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    // Decode as UTF-8 so names with letters like š or ž stay intact
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    if (payload.exp && payload.exp * 1000 > Date.now()) {
      return {
        id: payload.sub,
        email: payload.email,
        username: payload.username,
      };
    }
  } catch {
    // malformed token
  }
  setAuthToken(null);
  return null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(readStoredUser);

  // Sign out if the server no longer accepts the stored token
  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;
    authService.me().catch((err: Error) => {
      if (err.message.includes("(401)") && getAuthToken() === token) {
        setAuthToken(null);
        setUser(null);
      }
    });
  }, []);

  const login = async (email: string, password: string) => {
    const session = await authService.login(email, password);
    setUser(session.user);
  };

  const register = async (
    username: string,
    email: string,
    password: string,
  ) => {
    const session = await authService.register(username, email, password);
    setUser(session.user);
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
