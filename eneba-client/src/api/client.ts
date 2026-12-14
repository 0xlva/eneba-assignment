const BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export function getAuthToken(): string | null {
  return localStorage.getItem("eneba_jwt");
}

export function setAuthToken(token: string | null): void {
  if (token) localStorage.setItem("eneba_jwt", token);
  else localStorage.removeItem("eneba_jwt");
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`API Error (${response.status}): ${await response.text()}`);
  }

  return response.json();
}
