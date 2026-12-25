/**
 * FUTURE BACKEND ADAPTER TEMPLATE — not active.
 * Implement this class against your own authenticated API. Never place a service-role
 * key, database password, or private secret in frontend JavaScript.
 */
import { BackendAdapter } from "./backend.js";
export class ApiBackend extends BackendAdapter {
  constructor({ baseUrl, getAccessToken }) { super(); this.baseUrl = baseUrl.replace(/\/$/, ""); this.getAccessToken = getAccessToken; }
  async request(path, options = {}) {
    const token = await this.getAccessToken?.();
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) }
    });
    if (!response.ok) throw new Error(`API request failed (${response.status}).`);
    return response.status === 204 ? null : response.json();
  }
  async getProfile(handle) { return this.request(`/profiles/${encodeURIComponent(handle.replace(/^@/, ""))}`); }
  async saveProfile(profile) { return this.request("/me/profile", { method: "PUT", body: JSON.stringify(profile) }); }
  async searchProfiles(query) { return this.request(`/profiles?q=${encodeURIComponent(query)}`); }
  async uploadMedia(file, kind) {
    const token = await this.getAccessToken?.(); const body = new FormData(); body.append("file", file); body.append("kind", kind);
    const response = await fetch(`${this.baseUrl}/media`, { method: "POST", headers: token ? { Authorization: `Bearer ${token}` } : {}, body });
    if (!response.ok) throw new Error(`Upload failed (${response.status}).`); return response.json();
  }
  async signIn(credentials) { return this.request("/auth/sign-in", { method: "POST", body: JSON.stringify(credentials) }); }
  async signOut() { return this.request("/auth/sign-out", { method: "POST" }); }
}
