import { BackendAdapter } from "./backend.js";
const KEY = "pcs_v2_profile";
const DEFAULT_PROFILE = {
  id: "local-preview", name: "Persona Space", handle: "persona", bio: "A small space for your identity, links, and interests.",
  status: "Available", avatarUrl: "", theme: "obsidian", asciiEnabled: true,
  contact: { enabled: false, type: "email", value: "" }, links: [], gallery: [], musicUrl: "", updatedAt: null
};
const clone = value => JSON.parse(JSON.stringify(value));
export class LocalBackend extends BackendAdapter {
  async getProfile(handle) {
    const profile = this._read();
    if (handle && handle.replace(/^@/, "").toLowerCase() !== profile.handle.toLowerCase()) return null;
    return clone(profile);
  }
  async saveProfile(patch) {
    const current = this._read();
    const next = { ...current, ...patch, contact: { ...current.contact, ...(patch.contact || {}) }, updatedAt: new Date().toISOString() };
    localStorage.setItem(KEY, JSON.stringify(next));
    return clone(next);
  }
  async searchProfiles(query) {
    const p = this._read(); const q = String(query || "").toLowerCase();
    return [p].filter(x => !q || [x.name,x.handle,x.bio].some(v => String(v).toLowerCase().includes(q)));
  }
  async uploadMedia(file, kind) {
    // Local preview only. A cloud adapter should upload the File and return a durable URL.
    if (!file || !file.type.startsWith("image/")) throw new Error("Choose a valid image file.");
    return await compressImage(file, kind === "avatar" ? 640 : 1000);
  }
  async signIn() { throw new Error("Authentication is not enabled in local preview mode."); }
  async signOut() { return true; }
  _read() {
    try { const raw = localStorage.getItem(KEY); return raw ? { ...clone(DEFAULT_PROFILE), ...JSON.parse(raw) } : clone(DEFAULT_PROFILE); }
    catch { return clone(DEFAULT_PROFILE); }
  }
}
function compressImage(file, maxEdge) {
  return new Promise((resolve,reject)=>{
    const reader=new FileReader(); reader.onerror=()=>reject(new Error("Could not read image."));
    reader.onload=()=>{ const img=new Image(); img.onerror=()=>reject(new Error("Image could not be decoded."));
      img.onload=()=>{ const scale=Math.min(1,maxEdge/Math.max(img.width,img.height)); const c=document.createElement("canvas"); c.width=Math.max(1,Math.round(img.width*scale)); c.height=Math.max(1,Math.round(img.height*scale)); const ctx=c.getContext("2d"); if(!ctx)return reject(new Error("Image processing unavailable.")); ctx.drawImage(img,0,0,c.width,c.height); resolve(c.toDataURL("image/jpeg",.82)); };
      img.src=String(reader.result); }; reader.readAsDataURL(file);
  });
}
