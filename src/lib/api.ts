import { API_URL } from "./config";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: Record<string, string[] | undefined>,
  ) {
    super(message);
  }
}

type Options = Omit<RequestInit, "body"> & { token?: string | null; body?: unknown };

/** Small fetch wrapper for the Express API. Throws ApiError on non-2xx responses. */
export async function api<T>(path: string, { token, body, headers, ...init }: Options = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error || res.statusText, data.details);
  return data as T;
}

/** Uploads one file (raw body). Public files (photos) get a permanent URL; private ones (KYC) a key. */
export async function uploadFile(file: File, visibility: "public" | "private", token: string | null) {
  if (file.size > 5 * 1024 * 1024) throw new ApiError(413, "Files must be 5 MB or smaller");
  const res = await fetch(`${API_URL}/uploads?visibility=${visibility}`, {
    method: "POST",
    headers: { "Content-Type": file.type || "application/octet-stream", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: file,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error || res.statusText);
  return data as { key: string; url: string; mime?: string };
}

/** Fire-and-forget analytics ping (view / call / whatsapp / directions). */
export function trackEvent(businessId: string, type: "view" | "call" | "whatsapp" | "directions") {
  const url = `${API_URL}/businesses/${businessId}/events`;
  const payload = JSON.stringify({ type });
  // keepalive lets the request finish even when the click navigates away (tel:, wa.me)
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true }).catch(
    () => {},
  );
}
