# Persona CS — V2 frontend architecture

This is a rebuilt, modular frontend foundation based on the remodeled Persona CS repository.

## Run it

Because this project uses JavaScript ES modules, run it through a local static server (for example VS Code Live Server) rather than opening `index.html` directly with `file://`.

## Files

- `index.html` — accessible application shell and route containers.
- `styles.css` — theme tokens, responsive layout, components, focus states, reduced-motion support.
- `js/app.js` — composition root and event wiring.
- `js/state.js` — in-memory application state.
- `js/router.js` — simple client-side view navigation.
- `js/profile-view.js` — safe profile rendering and embed URL parsing.
- `js/editor.js` — editor form mapping and link editing.
- `js/ascii.js` — one canvas-based ASCII engine, visibility-aware and reduced-motion-aware.
- `js/services/backend.js` — backend contract.
- `js/services/local-backend.js` — local-only preview adapter.
- `js/services/api-backend.template.js` — example API adapter to adapt after a backend exists.

## Important limitations

1. This version is a local frontend prototype. It does not create real accounts, secure sessions, globally unique usernames, public directory search, or cross-device profile sharing.
2. Local data is stored in this browser. Clearing browser storage removes it. Export backups before resetting.
3. Image data URLs are used only for local preview. Production media should be uploaded to object storage and referenced by durable URLs.
4. The copy-link action currently copies a preview route and explicitly warns that it is not a working public profile link.
5. Do not put private API keys, service-role keys, or database credentials in frontend files.

## Future backend integration

Implement the methods in `js/services/backend.js` using a real backend. Then create an adapter that implements `getProfile`, `saveProfile`, `searchProfiles`, `uploadMedia`, `signIn`, and `signOut`. Swap the `LocalBackend` import in `js/app.js` for that adapter. Enforce authorization and profile ownership on the server; never trust client-side checks.

Recommended production data model:

- `users`: id, email, created_at
- `profiles`: id, user_id, handle (unique), display_name, bio, status, theme, visibility, contact_json, created_at, updated_at
- `profile_links`: id, profile_id, title, url, sort_order
- `media_assets`: id, profile_id, kind, storage_path, public_url, mime_type, size_bytes
- `profile_views`: id, profile_id, viewed_at (or aggregated analytics table)

Add database constraints for unique normalized handles, authorization policies for profile ownership, server-side validation, rate limits, and upload size/type limits before launch.
