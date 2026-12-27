# Peeksta — Instagram Audience & DM Insights

Peeksta is a privacy-first, client-side web application for analyzing your official Instagram data exports—covering follower reciprocity, audience changes, DM history, conversation analytics, and account security—entirely inside your browser.

---

## Key Features

### DM Studio & Conversation Viewer
- **Inline DM Workspace**: Opens inside the main workspace shell with full access to navigation, collapsible icon-only left sidebar, and collapsible conversations pane.
- **Exact `@handle` Assignment**: Because Instagram DM exports store display names rather than usernames, assign exact `@handles` during import or inside any chat header so profile pictures fetch accurately (never guessed from display names).
- **Standalone Chat Archiver (PDF, HTML, TXT, JSON)**: Export any conversation as a print-ready **PDF**, standalone **HTML**, plain **TXT**, or raw **JSON**.
- **Edited Message History**: Inspect preserved edit logs for edited messages.
- **Shared Reels Gallery & Media Vault**: Browse shared Instagram Reels, videos, photos, and voice notes in one view.
- **Cross-Thread & In-Chat Search**: Search snippets across all conversations or filter within a single thread by keyword, media, reels, or audio.
- **Dark & Light Chat Themes**: Scoped theme switcher persisted locally and propagated into DM modals.

### Conversation Insights & Analytics
- **Conversation Cadence**: Total chat span (days), average messages per active day, longest unbroken burst, and longest quiet gap.
- **Reply Speed Distribution**: Median and average reply times plus bucketed response latency (`<1m`, `1–5m`, `5–60m`, `1–12h`).
- **Time-of-Day & Peak Activity**: Hourly heatmap, day-of-week distribution, and Night/Morning/Afternoon/Evening breakdown.
- **Content Mix & Message Length**: Text vs. Reels/Links, Photos, Videos, Voice Notes, and Reactions, plus Short/Medium/Long word-count buckets.
- **Top Shared Domains & Openers**: Most-shared link domains, emojis, keywords, and 4h+ conversation starters.
- **Interaction Dynamics**: Double texting, curiosity/questions score, humor/laughter meter, and *On This Day* milestones.
- **Compare Two Chats**: Side-by-side comparison of message volume, streaks, reply speed, and media shares.
- **Story Recap Card Generator**: Export shareable 9:16 PNG summaries with curated themes.

### Audience & Reciprocity Tracking
- **Broad Archive Import**: Drop combined or separate ZIP/JSON exports (supports `followers_1`/`followers-1`, `following`, title-only `string_list_data`, `inbox`, `message_requests`, `filtered_threads`, `archived_threads`, `e2ee_cutover`, and nested ZIPs) with inline diagnostics for HTML-only or unmatched archives.
- **Audience Reciprocity**: Identify non-followers, mutual friends, and fans from your export.
- **Fast Review Queue**: Keyboard-driven review (`J` / `K` / `Space` / `S` / `U`) to audit non-followers.
- **Time-Machine & Historical Diff**: Save audience snapshots to `IndexedDB` and compare changes across dates.
- **VIP Whitelist**: Protect specific accounts from cleanup queues and exports.
- **Security Scorecard**: Deterministic audit of 2FA records, profile changes, and synced-contact exposure.

---

## Design System & Open-Source Stack
- **UI Primitives**: `@radix-ui/react-dialog`, `@radix-ui/react-tabs`, `@radix-ui/react-tooltip`
- **Icons**: `lucide-react` (domain-specific vector iconography, zero decorative sparkles or emoji chrome)
- **Self-Hosted Fonts**: `@fontsource-variable/inter`, `@fontsource-variable/plus-jakarta-sans`, `@fontsource-variable/jetbrains-mono`
- **Archive & Media**: `jszip`, `html-to-image`
- **Build & Test**: React 19, Vite, `vite-plugin-pwa`, Vitest, Testing Library, `oxlint`

---

## Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- npm

### Local Setup

```bash
git clone https://github.com/abhijeetbafna/peeksta.git
cd peeksta
npm install
npm run dev
```

Available scripts in `package.json`:
- `npm run dev` — Start Vite dev server (port `9001`)
- `npm test` — Run Vitest unit & integration test suites
- `npm run lint` — Run `oxlint`
- `npm run build` — Build production bundle with PWA precache

---

## How to Export Your Instagram Data

1. Open Instagram on mobile or web.
2. Go to **Settings & Privacy** -> **Accounts Center**.
3. Select **Your Information and Permissions** -> **Download your information**.
4. Request **Followers and following** and **Messages** (and optionally **Likes**).
5. Choose **Format: JSON** and **Date Range: All time**.
6. Download the ZIP archive and drop it into Peeksta.

---

## Privacy, Terms & Security

- **100% Client-Side Parsing**: Follower lists, DM history, and contact logs are never uploaded to a server.
- **One-Click Wipe**: **Clear all my data** permanently deletes all `IndexedDB` snapshots and `localStorage` entries.
- **Policies**: [PRIVACY.md](PRIVACY.md) · [TERMS.md](TERMS.md) · [SECURITY.md](SECURITY.md) (also accessible in-app).

---

## License

MIT License — [Abhijeet Bafna](https://github.com/abhijeetbafna)
