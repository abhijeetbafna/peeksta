# Peeksta — Instagram Audience & DM Analytics

Peeksta is a client-side web application for analyzing Instagram audience reciprocity, unfollower changes, DM history, conversation metrics, and account security directly from official Instagram data exports.

---

## Key Features

### DM Studio & Conversation Viewer
- **Edited Message History**: View unredacted edit logs for edited messages.
- **Shared Reels Gallery & Media Vault**: Browse shared Instagram Reels, videos, and photos across chat history.
- **Profile Picture Fetcher**: Fetches participant avatars with initial-letter fallbacks.
- **Voice Notes & Media Player**: Play audio notes, view photo galleries, and search keywords within any DM thread.
- **Message Jumping**: Scroll directly to the first conversation date, peak activity day, or latest message.
- **Cross-Thread Search**: Search for matching message snippets across all conversations.
- **Mobile Single-Pane Layout**: Responsive navigation between chat list and thread views on small screens.
- **Standalone Chat Archiver**: Download chats in HTML, TXT, or JSON format.

### Conversation Insights & Analytics
- **Timeline Milestones**: First conversation start date, peak activity day, and past-year milestone cards.
- **Relationship Timeline**: Monthly histogram tracking messaging volume over time.
- **Text Length Dynamics**: Average word and character count per participant.
- **Emoji & Slang Detection**: Counts common reactions and conversation starter phrases.
- **Compare Two Chats**: Side-by-side comparison of message volume, double texting, and streaks.
- **Late Night Chatter Index**: Tracks midnight to 6 AM message volume and conversation starters.
- **Reply Speed & Double Texting**: Measures response latency and consecutive messages.
- **Story Recap Card Generator**: Exports 9:16 PNG summaries.

### Audience & Reciprocity Tracking
- **Audience Reciprocity**: Identify non-followers, mutual friends, and fans from your export.
- **Fast Review Queue**: Keyboard-driven workflow (`J` / `K` / `Space` / `S` / `U`) to review non-followers.
- **Time-Machine & Historical Diff**: Save audience snapshots to IndexedDB and compare across dates.
- **VIP Protection Whitelist**: Protect specific accounts from cleanup queues and exports.
- **Security & Privacy Audit**: Evaluates profile security, 2FA status, and phonebook exposure.
- **Client-Side Privacy**: All parsing and analysis happens inside your browser.

---

## Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0 or higher)
- npm

### Local Setup

```bash
git clone https://github.com/abhijeetbafna/peeksta.git
cd peeksta
npm install
npm run dev
```

Available scripts in `package.json`:
- `npm run dev` — Start Vite development server
- `npm test` — Run Vitest unit and integration tests
- `npm run lint` — Run oxlint
- `npm run build` — Build production bundle

---

## How to Export Your Instagram Data

1. Open Instagram on mobile or web.
2. Go to **Settings & Privacy** -> **Accounts Center**.
3. Select **Your Information and Permissions** -> **Download your information**.
4. Request a download for **Followers and following** and **Messages** (and optionally **Likes**).
5. Set the format to **JSON** and Date Range to **All time**.
6. Download the generated ZIP file and drop it into Peeksta.

---

## Privacy & Security

Peeksta processes all data locally in your browser:
- **Client-Side Only**: Parsing runs in your local JavaScript engine using JSZip.
- **No Remote Uploads**: Follower lists, DM history, and contact logs are never sent to a server.
- **Clear All My Data**: Wipes IndexedDB snapshots and `localStorage` entries in one click.
- **Policies**: See [PRIVACY.md](PRIVACY.md), [TERMS.md](TERMS.md), and [SECURITY.md](SECURITY.md) (also available in-app).

---

## License

MIT License — [Abhijeet Bafna](https://github.com/abhijeetbafna)
