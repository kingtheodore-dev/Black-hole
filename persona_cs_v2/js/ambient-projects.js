/**
 * Extension point for optional animated scene projects.
 * No decorative projects are registered or running in this preview.
 * A project factory receives a root element, options, and an AbortSignal,
 * and must return a cleanup function.
 */
const projectFactories = new Map();

export function registerAmbientProject(name, factory) {
  if (!/^[a-z0-9-]{2,40}$/i.test(name) || typeof factory !== "function") {
    throw new TypeError("Register a project with a valid name and factory function.");
  }
  projectFactories.set(name, factory);
}

export function mountAmbientProject(name, root, options = {}) {
  if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const factory = projectFactories.get(name);
  if (!factory) return () => {};
  const controller = new AbortController();
  const cleanup = factory({ root, options, signal: controller.signal });
  return () => {
    controller.abort();
    if (typeof cleanup === "function") cleanup();
  };
}

export const plannedAmbientProjects = Object.freeze(["ink-goldfish", "web-crawler", "butterfly-drift"]);
