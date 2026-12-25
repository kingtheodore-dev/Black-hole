export const state = { profile: null, route: "home", dirty: false };
export function setProfile(profile) { state.profile = profile; }
export function markDirty(value = true) { state.dirty = value; }
