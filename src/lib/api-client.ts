import { getAccessToken } from "@/lib/auth-token";
import { USE_MOCK_API } from "@/lib/constants";
import { useAuthStore } from "@/stores/auth-store";

function handleUnauthorized() {
  if (typeof window === "undefined") return;
  useAuthStore.getState().logout();
  if (!window.location.pathname.startsWith("/login")) {
    window.location.href = "/login";
  }
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit & { params?: Record<string, string | undefined> },
): Promise<T> {
  const url = new URL(
    path,
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3000",
  );

  if (options?.params) {
    for (const [key, value] of Object.entries(options.params)) {
      if (value) url.searchParams.set(key, value);
    }
  }

  const { params: _params, ...fetchOptions } = options ?? {};
  const token = getAccessToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(fetchOptions.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url.toString(), {
    ...fetchOptions,
    headers,
    credentials: "include",
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    if (response.status === 401 && !path.startsWith("/api/auth/login")) {
      handleUnauthorized();
    }
    throw new Error(body.error ?? `Request failed (${response.status})`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export function isMockMode() {
  return USE_MOCK_API;
}
