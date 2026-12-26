# Install Persona CS V.2

1. Extract the complete `persona_cs_v2` folder.
2. Serve the folder through a static web server (ES modules and browser storage work best over localhost or HTTPS; opening `index.html` directly may be restricted by some browsers).
3. Open the site and go to Settings to add the profile picture, separate ASCII portrait source, music, optional video, description, and links.
4. Use the atmosphere controls to enable/disable the dragon and aura, goldfish and aura, butterflies, smoke intensity, and touch ripples.

The profile preview is stored in the current browser using IndexedDB. Cloud accounts, database, media bucket, public profile routing, and cross-device persistence are not live; see `docs/production-backend-plan.md` and `docs/production-schema.sql` before production deployment.
