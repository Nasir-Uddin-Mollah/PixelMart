const rawApiBase = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

export const API_BASE = rawApiBase.endsWith("/api/v1")
  ? rawApiBase
  : `${rawApiBase}/api/v1`;

export async function getAuthToken(): Promise<string> {
  const tokenRes = await fetch("/api/auth/token", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  if (!tokenRes.ok) {
    const body = await tokenRes.json().catch(() => null);
    throw new Error(
      body?.message || "Could not get auth token. Please log in again."
    );
  }

  const tokenBody = (await tokenRes.json()) as { token?: string };
  if (!tokenBody.token) {
    throw new Error("Auth token was missing from the response.");
  }

  return tokenBody.token;
}

export async function apiRequest<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<{
  ok: boolean;
  status: number;
  message: string;
  data: T | null;
}> {
  const token = await getAuthToken();

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  const body = await res.json().catch(() => null);

  return {
    ok: res.ok && body?.success !== false,
    status: res.status,
    message: body?.message || "",
    data: body?.data ?? null,
  };
}
