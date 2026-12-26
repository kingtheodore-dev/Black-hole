/**
 * PRODUCTION API ADAPTER TEMPLATE — intentionally not active.
 *
 * The static preview does not have user accounts or a cloud database. Before switching
 * to this adapter, deploy an authenticated API and configure its base URL and token
 * provider. Never place database passwords, service-role keys, or private secrets in
 * browser JavaScript.
 */
import { BackendAdapter } from "./backend.js";

export class ApiBackend extends BackendAdapter {
  constructor({ baseUrl, getAccessToken }) {
    super();
    if (!baseUrl) throw new Error("Configure the production API base URL first.");
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.getAccessToken = getAccessToken;
  }

  async request(path, options = {}) {
    const token = await this.getAccessToken?.();
    const headers = { ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) };
    const response = await fetch(`${this.baseUrl}${path}`, { ...options, headers });
    if (!response.ok) {
      let message = `API request failed (${response.status}).`;
      try { message = (await response.json()).message || message; } catch { /* Keep the safe default. */ }
      throw new Error(message);
    }
    return response.status === 204 ? null : response.json();
  }

  async getProfile(handle) {
    const path = handle ? `/profiles/${encodeURIComponent(handle.replace(/^@/, ""))}` : "/me/profile";
    return this.request(path);
  }

  async saveProfile(profile) {
    if (profile.audioBlob || profile.videoBlob) {
      throw new Error("Upload media through uploadMedia() before saving a production profile.");
    }
    return this.request("/me/profile", { method: "PUT", body: JSON.stringify(profile) });
  }

  async clearProfile() {
    await this.request("/me/profile", { method: "DELETE" });
    return this.getProfile();
  }

  async searchProfiles(query) {
    return this.request(`/profiles?q=${encodeURIComponent(query || "")}`);
  }

  async uploadMedia(file, kind) {
    const body = new FormData();
    body.append("file", file);
    body.append("kind", kind);
    const result = await this.request("/me/media", { method: "POST", body });
    return result.publicUrl;
  }

  async signIn(credentials) {
    return this.request("/auth/sign-in", { method: "POST", body: JSON.stringify(credentials) });
  }

  async signOut() {
    return this.request("/auth/sign-out", { method: "POST" });
  }
}
