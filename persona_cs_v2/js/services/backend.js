/** Backend contract. LocalBackend is only a same-browser preview adapter. */
export class BackendAdapter {
  async getProfile(_handle) { throw new Error("getProfile() not implemented"); }
  async saveProfile(_profile) { throw new Error("saveProfile() not implemented"); }
  async clearProfile() { throw new Error("clearProfile() not implemented"); }
  async searchProfiles(_query) { throw new Error("searchProfiles() not implemented"); }
  async uploadMedia(_file, _kind) { throw new Error("uploadMedia() not implemented"); }
  async signIn(_credentials) { throw new Error("signIn() not implemented"); }
  async signOut() { throw new Error("signOut() not implemented"); }
}
