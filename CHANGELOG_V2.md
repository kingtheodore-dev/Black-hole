# Persona CS V.2 — changes

- Preserves the complete V.1 project structure and its existing profile, editor, independent avatar/ASCII image uploads, music, video, long description, themes, links, local IndexedDB preview, backend adapter template, schema draft, and documentation.
- Integrates the ink-wash ambient settings and rendering patch into the full project.
- Adds the dragon-led entrance: coil/swirl → short ink-fire breath → dive → water-ring transition → ASCII character assembly.
- Keeps ambient visuals on a separate overlay canvas so they do not resample, blur, or repaint ASCII characters.
- Keeps pointer/touch ripple input locked until ASCII assembly completes; pointer events do not pause ambient animation.
- Maintains capped ripple/particle pools, capped overlay pixel ratio, and clamped animation delta for mobile-conscious rendering.

## Still required before production

This remains a static-site/local-preview project. The browser-local IndexedDB adapter is included, as are a backend API template, production schema draft, and deployment notes. A live account system, hosted database, cloud media storage, production API, access policies, and cross-device sync are not deployed or connected. Test on target phones and configure the production backend before treating it as a public multi-user service.
