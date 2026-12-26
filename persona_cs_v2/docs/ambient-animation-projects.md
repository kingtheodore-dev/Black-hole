# Optional animated scene projects

The V3 frontend includes `js/ambient-projects.js` as an extension point only. It does not register or render any decorative project by default.

Possible future projects:

- `ink-goldfish`: two or three Japanese ink-wash goldfish swimming slowly through a shallow, translucent water layer. Keep them behind content, with low contrast and no interaction that blocks text or controls.
- `web-crawler`: a small stylized spider moving along a subtle web line in the Spooky theme only.
- `butterfly-drift`: occasional butterflies drifting through empty margins, never across text or form controls.

Every project should pause when its container is off screen or the tab is hidden, respect `prefers-reduced-motion`, avoid capturing pointer/touch events, expose a cleanup function, and use a strict frame-rate and DOM/canvas budget. These projects should be optional theme decorations, not required for the profile or music controls to work.
