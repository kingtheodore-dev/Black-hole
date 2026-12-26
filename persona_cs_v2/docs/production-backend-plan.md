# Persona CS production backend plan

## Current state

The V3 application is a static frontend preview backed by IndexedDB in the visitor's browser. It does not create accounts, publish a profile to the internet, synchronize between devices, or provide a searchable global directory. IndexedDB is a local prototype adapter, not the planned production database.

## Recommended service layout

Use a managed authentication provider, PostgreSQL database, private object storage, and a small authenticated API layer. A Supabase-compatible implementation is a practical first target because it provides PostgreSQL, Auth, Storage, and row-level security. The frontend must use only publishable/client credentials. Service-role keys and database passwords must remain server-side.

### Data model

- `profiles`: one owner, unique normalized handle, public display fields, long-form featured description, theme, contact preferences, separate avatar and ASCII portrait storage paths, audio source metadata, video source metadata, visibility, and timestamps.
- `profile_links`: ordered external links owned by one profile.
- `media_assets`: storage key, owner, MIME type, byte size, media kind (avatar, ASCII portrait, audio, or video), upload status, and creation time. Use this to support safe replacement and deletion of portrait/audio/video files.
- `profile_views`: optional aggregated view events. Avoid storing visitor identifiers unless there is a clear need and an explicit privacy notice.

A compatible SQL starter schema is in `production-schema.sql`. It is a design draft and must be reviewed against the chosen provider before running it.

### API surface

- `POST /auth/sign-up`, `POST /auth/sign-in`, `POST /auth/sign-out`
- `GET /me/profile`, `PUT /me/profile`, `DELETE /me/profile`
- `GET /profiles/:handle` for public profiles only
- `GET /profiles?q=...` for a rate-limited, privacy-filtered public directory
- `POST /me/media` for validated uploads; return a durable public URL or signed URL and media asset ID
- `DELETE /me/media/:assetId` for actual file deletion and metadata cleanup

The API adapter template is `js/services/api-backend.template.js`; it is intentionally not activated until an API host and authentication flow exist.

## Authorization and validation

1. Every write must verify the authenticated owner on the server. Never trust a client-supplied profile ID or `user_id`.
2. Enforce unique normalized handles in PostgreSQL, including case folding and allowed-character validation.
3. Public read access must be limited to profiles marked public. Draft/private profile content and its media must not be discoverable through public queries.
4. Use object-storage policies scoped to the authenticated owner's folder. Prevent one user from reading, overwriting, or deleting another user's objects.
5. Validate file MIME by inspecting the content, not only the browser-provided extension. Apply per-kind size limits, quotas, rate limits, and malware scanning where supported.
6. Keep media replacement and deletion transactional at the application level: update the profile reference, then delete the prior object after a successful replacement.
7. Use signed upload/download URLs where private media is required. Do not store raw media bytes or base64 data in PostgreSQL profile rows.
8. Add account deletion that removes the profile, links, media objects, and associated analytics under a documented retention policy.

## Frontend activation steps

1. Provision the database, authentication, storage bucket, and API host.
2. Apply and review the SQL migration; configure RLS policies and storage policies.
3. Implement and test the API contract, including upload, replacement, deletion, and public profile reads.
4. Add sign-in and sign-up screens. The current profile editor is not an authenticated account editor.
5. Replace the `LocalBackend` import in `js/app.js` with the authenticated API adapter only after the server is deployed and tested.
6. Replace preview-specific copy, legal notices, URL sharing, and Explore search with real public profile routes and the actual production privacy/terms documents.
7. Add automated tests for authorization boundaries, upload validation, handle uniqueness, deletion, and cross-user data isolation.

## Product decisions still needed before launch

- Hosting/provider selection and the supported account sign-in method.
- Whether profiles are public by default, private by default, or selectable by the owner.
- Whether Spotify mini-player embeds are sufficient or a Spotify OAuth/SDK integration is required. A plain Spotify URL cannot be made into a cross-origin play/pause controller by static JavaScript.
- Final media quota, retention, moderation, and abuse-reporting policy.
- Production legal review of Terms of Service and Privacy Policy.
