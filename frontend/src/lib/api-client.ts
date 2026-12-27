import { env } from "../config/env";

/**
 * Small fetch wrapper.
 *
 * WHY: Centralize base URL, headers, JSON parsing, and error handling.
 * In production you may swap this for axios/ky or generated OpenAPI client.
 */
export async function apiClient<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${env.apiUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    credentials: "include",
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message = (data && (data.message as string)) || "Request failed";
    throw new Error(message);
  }

  return data as T;
}
