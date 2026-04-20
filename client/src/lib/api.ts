// Admin token management
const ADMIN_TOKEN_KEY = "portfolio_admin_token";

export function getAdminToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token: string) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearAdminToken() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

export function isAdmin(): boolean {
  return !!getAdminToken();
}

// API request helper with optional admin auth
export async function apiRequest(
  method: string,
  url: string,
  data?: any,
  isFormData = false
): Promise<Response> {
  const headers: Record<string, string> = {};
  const token = getAdminToken();
  if (token) {
    headers["x-admin-token"] = token;
  }
  if (!isFormData && data) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(url, {
    method,
    headers,
    body: isFormData ? data : data ? JSON.stringify(data) : undefined,
  });

  return res;
}

export async function login(password: string): Promise<boolean> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (res.ok) {
    const data = await res.json();
    setAdminToken(data.token);
    return true;
  }
  return false;
}
