# Persona CS V2 — Final Cut changelog

- Removed the portrait-study eyebrow, heading, and explanatory copy; portrait now sits immediately below the profile card.
- Kept the profile avatar and ASCII portrait as separate image inputs.
- Kept the ASCII portrait on a forced near-black backing, independent of theme.
- Replaced the visible ripple-ring interaction with radial damped displacement of ASCII glyphs, enabled only after portrait assembly.
- Made the dragon the only active ambient creature for this release; other creature/aura controls are disabled placeholders.
- Kept the ambient canvas pointer-transparent so touch input reaches the ASCII canvas; ambient animation does not pause on interaction.
- Added iOS-style switches for the dragon and character ripples.
- Preserved the existing profile editor, theme set, music, video, description, contact, links, legal dialogs, and local preview backend.

## Known production boundary
The app still stores data in the current browser. Multi-user online storage, authentication, public profile routing, and cloud media require deployment of the planned backend.
