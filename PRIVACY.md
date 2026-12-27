# Privacy Policy

**Effective Date:** December 27, 2026

Peeksta is a 100% client-side, local-first web application for analyzing your own official Instagram data export.

## 1. Data We Process
- **No Server-Side Collection:** Peeksta does not operate a backend database, user accounts, or analytics trackers. Your Instagram export files (ZIP/JSON), follower lists, direct messages, and contact records are parsed and analyzed **entirely inside your browser memory** using JavaScript and JSZip.
- **No Credentials Required:** Peeksta never asks for your Instagram password, session cookies, or OAuth tokens.

## 2. Local Browser Storage
To preserve workspace preferences between sessions, Peeksta stores the following strictly on your device:
- **`IndexedDB`:** Time-Machine audience snapshots.
- **`localStorage`:** VIP protection whitelist, chat theme preference (`peeksta_theme`), sidebar collapse preferences (`peeksta_sidebar_collapsed`, `peeksta_dm_sidebar_collapsed`), and optional user-supplied Instagram `@handle` mappings (`peeksta_handle_overrides`, `peeksta_user_handles`) for matching display names in DM exports to the exact profile handle.

No advertising or cross-site tracking cookies are used. You can permanently delete all locally stored data at any time using **Clear all my data** in the workspace or via your browser settings.

## 3. Fonts, Exports & Optional Avatar Previews
- **Locally Bundled Fonts:** All application fonts (`Inter Variable`, `Plus Jakarta Sans Variable`, and `JetBrains Mono Variable`) are bundled locally in the build via `@fontsource-variable` packages. Zero external font CDN requests are made.
- **Chat & Report Exports:** HTML, TXT, JSON, CSV, PNG recap cards, and print-ready PDF chat exports are generated locally on your device.
- **Optional Public Avatar Previews:** When you view an account or explicitly assign an exact `@username`, Peeksta may request a public avatar preview through the local/edge `/api/avatar` proxy without storing credentials. Peeksta never guesses Instagram handles from multi-word display names.
- **Static Hosting:** Production deployments (e.g. Netlify) may retain standard HTTP access logs (such as IP addresses) for security and availability.

## 4. Your Data Rights (GDPR, UK GDPR, CCPA/CPRA, DPDPA)
Because Peeksta does not collect, store, or sell your personal data on remote servers, you retain full ownership and control over your data on your device at all times.

## 5. Contact
For privacy questions, open an issue or contact the maintainer via the [Peeksta GitHub repository](https://github.com/abhijeetbafna/peeksta).
