import React, { createContext, useContext, useState, useEffect } from "react";
import { apiRequest, getAuthToken, setAuthToken } from "../api/client";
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

function parseJwtPayload(token: string): User | null {
  try {
    const base64Url = token.split(".")[1];
    const json = atob(base64Url.replace(/-/g, "+").replace(/_/g, "/"));
    const payload = JSON.parse(json);
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return {
      id: payload.sub,
      email: payload.email,
      username: payload.username,
    };
  } catch {
    return null;
  }
}

function createMockJwt(user: User): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = btoa(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      username: user.username,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24,
    }),
  );
  return `${header}.${payload}.mock_signature`;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      const parsed = parseJwtPayload(token);
      if (parsed) setUser(parsed);
      else setAuthToken(null);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const { token } = await apiRequest<{ token: string }>(
      "/auth/login",
      () => ({
        token: createMockJwt({
          id: "usr-101",
          email,
          username: email.split("@")[0],
        }),
      }),
      { method: "POST", body: JSON.stringify({ email, password }) },
    );
    setAuthToken(token);
    setUser(parseJwtPayload(token));
  };

  const register = async (
    username: string,
    email: string,
    password: string,
  ) => {
    const { token } = await apiRequest<{ token: string }>(
      "/auth/register",
      () => ({
        token: createMockJwt({ id: `usr-${Date.now()}`, email, username }),
      }),
      { method: "POST", body: JSON.stringify({ username, email, password }) },
    );
    setAuthToken(token);
    setUser(parseJwtPayload(token));
  };

  const logout = () => {
    setAuthToken(null);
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
