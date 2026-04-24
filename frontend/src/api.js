const API = {
  auth: import.meta.env.VITE_AUTH_URL || "/api/auth",
  events: import.meta.env.VITE_EVENT_URL || "/api/events",
  booking: import.meta.env.VITE_BOOKING_URL || "/api/bookings"
};
export const getToken = () => localStorage.getItem("token");
export const setToken = (t) => localStorage.setItem("token", t);
export const clearToken = () => localStorage.removeItem("token");
async function request(url, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({ message: "Request failed" }));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}
export const api = {
  signup: (p) => request(`${API.auth}/signup`, { method: "POST", body: JSON.stringify(p) }),
  login: (p) => request(`${API.auth}/login`, { method: "POST", body: JSON.stringify(p) }),
  events: () => request(API.events),
  book: (eventId) => request(API.booking, { method: "POST", headers: { Authorization: `Bearer ${getToken()}` }, body: JSON.stringify({ eventId }) }),
  bookingStatus: (id) => request(`${API.booking}/${id}`, { headers: { Authorization: `Bearer ${getToken()}` } })
};
