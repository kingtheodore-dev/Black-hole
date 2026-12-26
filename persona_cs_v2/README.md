# Persona CS V.2

This is the complete Persona CS V.2 project, including the full frontend, local preview storage adapter, backend integration template, database schema draft, and documentation.

## V.2 entrance and ambient sequence

The Home portrait stage now opens with a procedural ink-wash dragon sequence: it coils around the stage, breathes a short dark-red ink flame, dives into expanding water rings, and then hands off to the existing high-detail ASCII character-assembly animation. The ASCII renderer remains on its own canvas; the dragon, goldfish, butterflies, smoke, and touch ripples are drawn on a separate overlay. Touch ripples unlock only after the ASCII renderer reports that its assembly is complete. Ambient creatures continue animating during pointer, touch, and drag input.

The dragon, aura, black goldfish, goldfish aura, dual butterflies, smoke intensity, and ripple effect are independently configurable in Settings. The ASCII portrait stage remains near-black regardless of theme. The entrance sequence respects reduced-motion preferences.


## What changed

- Removed the Gallery from the home page and settings. Legacy V2 gallery data is ignored during the one-time migration.
- Split Identity media into independent Profile picture and ASCII portrait image uploads, each with its own preview and remove action. The avatar is cropped square; the ASCII source is center-cropped to a tall 1:2.2 (width:height) frame and creates a 900 × 1980 WebP preview. No exact source resolution is required.
- Expanded the Home page into a longer vertical presentation: profile introduction, a dedicated tall ASCII portrait section, optional video presentation, an optional long-form featured description, then profile links. The description appears immediately above the links.
- Upgraded the high-density ASCII renderer with a scattered-character assembly: glyphs glide into their portrait positions over a smooth reveal, then subtly shift while preserving the face silhouette. The ASCII canvas keeps its detailed grayscale glyph rendering on a forced near-black stage, independent of the selected theme.
- Added a compact music control beside the profile name, with selectable Vinyl (grooves and a separate tonearm/needle), CD, or Speaker artwork. Uploaded audio uses a real play/pause toggle and an animated selected control. Spotify links open a compact Spotify player panel; visitors still press play inside Spotify because a static site cannot reliably control or observe cross-origin Spotify playback. YouTube and video URLs are rejected in the Music setting.
- Added optional video presentation by YouTube/Vimeo link, direct MP4/WebM link, or an MP4/WebM upload. The profile picture, ASCII source, uploaded audio, and video each have independent remove actions. Video is presented after the portrait.
- Added seven themes: Obsidian Black, Midnight Blue, Paper White, Soft Strawberry, Hacker, R6, and Spooky.
- Added a staggered profile entrance followed by a smooth automatic scroll to the portrait after the entrance sequence finishes and a one-second pause. The character assembly runs as the portrait arrives. Optional video progression remains guarded. Wheel, touch, pointer, and keyboard input cancel automatic movement; reduced-motion preferences disable auto movement and character animation.
- Restored Terms and Privacy as a bottom-sheet dialog. The content describes the current preview honestly and is draft copy, not production legal advice.
- Simplified settings and contact methods. The primary action is Save profile; Clear profile removes the preview data from the current browser. Export/import backup controls are not included in this build.
- Added independently toggleable ink-wash dragon, black goldfish, blue/orange butterfly, smoke, aura, and touch-ripple effects with a separate ambient overlay canvas.
- Replaced localStorage-only profile persistence with IndexedDB for the preview, including uploaded profile/ASCII images, audio, and video media. This is still browser-local storage, not a cloud database.

## Run it

Serve this folder through a static HTTP server (for example, VS Code Live Server). ES modules, IndexedDB, and media APIs are not supported consistently when opening the page through `file://`.

## Important: current preview limitations

This V2 frontend is **not a production multi-user profile service**. It has no connected authentication provider, online database, public profile API, or cloud media bucket. A profile saved in IndexedDB is available only in the same browser profile and site origin. Other visitors and other devices do not automatically receive the owner's profile. Explore searches only the one local preview profile. The copied preview address is not a public profile URL.

The front-end and draft database design are prepared for the future integration, but they should not be described as a live database until hosting, authentication, RLS, storage, API routes, and production secrets have actually been provisioned and tested. See `docs/production-backend-plan.md` and `docs/production-schema.sql`.

## Media notes

- Profile picture and ASCII source: separate image uploads, each with a 20 MB input limit in preview. Avatar output is square; ASCII source is center-cropped to 1:2.2 (width:height), 900 × 1980 WebP. Recommended ASCII source ratio is approximately 1:2 to 1:2.5; no exact input resolution is required.
- Audio: upload up to 20 MB in preview. MP3/M4A/WAV/OGG/WebM browser support varies by device. For reliable playback, MP3 is the safest default.
- Spotify: only `open.spotify.com` track, album, and playlist links are accepted. The mini-player is a provider embed and requires an explicit play action inside it.
- Video upload: MP4 or WebM, up to 40 MB in preview. YouTube and Vimeo are accepted as video links; direct MP4/WebM URLs are also accepted.
- Uploaded media in preview remains browser-local. Production should upload media to controlled object storage and store durable asset paths, never large data blobs in the profile row.

## Review checklist before replacing a live V2 path

1. Upload this `persona_cs_v2/` folder to the repository root; keep `persona_cs_v2/` untouched during review.
2. Open `persona_cs_v2/index.html` through GitHub Pages or a static local server.
3. Test all seven themes, portrait cropping/ASCII rendering, audio play/pause, Spotify panel, video links/uploads, link removal, contact methods, legal sheet, Clear profile, and mobile scrolling.
4. Confirm reduced-motion behavior and manual-scroll cancellation.
5. Do not switch the canonical public URL until the online backend and public profile routes exist.


## Final-cut visual updates
- The Home portrait is placed directly below the profile card without the portrait-study heading copy.
- Only the ink dragon is active in this release; future creature switches are visibly disabled placeholders.
- The dragon canvas is pointer-transparent and layered above the portrait.
- Tap/click ripples displace the ASCII glyph field itself after portrait assembly; no decorative ring overlay is used.
- The ASCII field is always rendered on a near-black backing regardless of theme.

## Storage status
This build remains a browser-local preview. It does not include a live account/database service; the production backend template and schema are planning assets, not an active hosted database.
