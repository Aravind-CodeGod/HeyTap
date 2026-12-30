let csrfToken = "";

export async function refreshCsrf() {
  const response = await fetch("/api/csrf", { credentials: "same-origin" });
  const body = await response.json();
  csrfToken = body.data?.csrf_token || "";
  return csrfToken;
}

async function request(path, options = {}) {
  if (options.method && options.method !== "GET") {
    if (!csrfToken) await refreshCsrf();
  }
  const response = await fetch(path, {
    credentials: "same-origin",
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
      ...(options.headers || {})
    }
  });
  if (response.status === 204) return { success: true, data: null };
  const body = await response.json().catch(() => ({
    success: false,
    error: { code: "NETWORK_ERROR", message: "The server returned an unreadable response." }
  }));
  if (!response.ok) throw body;
  return body;
}

export const api = {
  get: (path) => request(path),
  post: (path, data) => request(path, { method: "POST", body: JSON.stringify(data) }),
  stations: () => request("/api/stations"),
  search: (params) => request(`/api/trains/search?${new URLSearchParams(params).toString()}`),
  createBooking: (data) => request("/api/bookings", { method: "POST", body: JSON.stringify(data) }),
  bookings: (status = "") => request(`/api/bookings${status ? `?status=${encodeURIComponent(status)}` : ""}`),
  cancelBooking: (id, reason) => request(`/api/bookings/${encodeURIComponent(id)}/cancel`, { method: "POST", body: JSON.stringify({ reason }) })
};
