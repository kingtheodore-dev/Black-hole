# Persona CS V2 Final Cut — archive manifest

This is the complete `persona_cs_v2/` project, not a patch-only archive.

## Updated files
- `persona_cs_v2/index.html` — removed portrait header copy; added requested dragon-only toggle group and disabled future-effect switches.
- `persona_cs_v2/styles.css` — iOS-style switch styling and portrait/overlay layering.
- `persona_cs_v2/js/ascii.js` — forced near-black canvas backing and character-level damped radial ripple physics; interaction is gated until portrait assembly completes.
- `persona_cs_v2/js/ambient-effects.js` — removed decorative ripple-ring drawing and pointer-driven ambient behavior; ambient layer remains pointer-transparent.
- `persona_cs_v2/js/app.js` — configures dragon-only launch mode and connects the ripple switch to the ASCII renderer.
- `persona_cs_v2/js/editor.js` — persists dragon/ripple settings and keeps future creature modes disabled.
- `persona_cs_v2/js/services/local-backend.js` — defaults future creatures to disabled.
- `persona_cs_v2/README.md` — final-cut behavior and storage boundary documentation.

## Added files
- `INSTALL_V2_FINAL.md`
- `CHANGELOG_V2_FINAL.md`

## Preserved files
All other existing app modules, services, SQL schema, backend planning docs, and project documentation from Persona CS V.2 are included unchanged.
