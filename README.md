<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="docs/logo-light.svg" />
  <img alt="GameIfy" src="docs/logo-dark.svg" width="220" />
</picture>

<br />

**Esports Scout & Recruitment Network**

A dark-minimalist scouting platform built to help unsigned and amateur players showcase verified stats, highlight clips, and structured Esports CVs without getting buried in TikTok or Discord feeds.

![Status](https://img.shields.io/badge/status-frontend_prototype-B794F6?style=flat-square&labelColor=121218)
![React](https://img.shields.io/badge/React-19-B794F6?style=flat-square&logo=react&logoColor=B794F6&labelColor=121218)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-B794F6?style=flat-square&logo=typescript&logoColor=B794F6&labelColor=121218)
![Vite](https://img.shields.io/badge/Vite-6-B794F6?style=flat-square&logo=vite&logoColor=B794F6&labelColor=121218)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-B794F6?style=flat-square&logo=tailwindcss&logoColor=B794F6&labelColor=121218)

[Preview](#preview) · [Features](#features) · [Supported Games](#supported-games) · [Routes](#routes) · [Getting Started](#getting-started) · [Roadmap](#roadmap)

</div>

---

## Why GameIfy?

Talented amateur players often try to get noticed through scattered TikTok clips and Discord LFT posts. Meanwhile, teams and scouts have no clean way to filter candidates by verified stats, role, spoken language, soft-skill reputation, and schedule availability.

GameIfy started as a school ICT project and grew into a passion project around a simple idea: give players a clean, structured **Esports CV** and give scouts a fast, filterable talent database with built-in tryout scheduling.

> **Current Status:** This version is a **frontend-only interactive prototype**. It ships with a realistic pre-seeded dataset (**25 players across 20 competitive titles**, **4 organizations**, **12 highlight clips**, **4 active DM threads**, and moderation queues) persisted in `localStorage` so edits, bookmarks, scout notes, endorsements, messages, uploaded clip previews, and tryout invites survive page refreshes with no backend or login required.

---

## Preview

| Landing Page | Scout Search & Filters |
| :---: | :---: |
| ![Landing Page](docs/screenshots/landing.png) | ![Scout Search](docs/screenshots/discover.png) |

| Player Profile & Stats | Shareable Esports CV |
| :---: | :---: |
| ![Player Profile](docs/screenshots/profile.png) | ![Shareable Esports CV](docs/screenshots/cv.png) |

---

## Features

- **Instant Demo Role Switcher (No Login Wall):** Switch directly from the navbar between:
  - **Player View** (*Kis Milán ("m1lka")*, editable in Settings)
  - **Scout / Team View** (*Aurora Academy*)
  - **Admin View** (Moderation & API Verification)
- **Scout Search & Filtering (`/discover`):**
  - Filter across **20 competitive titles** with dynamic **Roles** and **Minimum Rank Tiers** that update per selected game
  - Filter by region (`EU`, `NA`, `APAC`, `KR`, `LATAM`, `MENA`), spoken languages, availability (`LFT`, `Open to Offers`, `Sub / Tryout Only`, `On Roster`), multi-select soft-skill tags, verified-API toggle, and minimum winrate / KDA sliders
  - Toggle between **Card Grid** and **Compact Table** views, plus active filter chips and multi-criteria sorting
  - **Shortlist Drawer** with persisted private scout notes and a side-by-side **3-player Comparison Modal**
- **Player Profiles (`/players/:handle`):**
  - Mocked **Sync Stats** flow (~1.2s refresh with live toast notifications), KPI cards, recent W/L form dots, recent match history, and a 10-week `recharts` performance trend chart (toggleable between Rating/KDA and Winrate %)
  - Interactive **Teammate Soft-Skill Endorsements** (*Calm Comms*, *IGL*, *Tilt-Free*, *Punctual*, *VOD Reviewer*, *Coachable*, *Fast Learner*, *Clutch Factor*)
  - Playstyle overview, tournament achievements timeline, past rosters, weekly practice availability, and connected accounts
- **Highlight Clips (16:9):**
  - Responsive 16:9 **Video Modal** with keyboard (`Esc`, `←`, `→`) and Next/Previous navigation
  - **Embed Link Tab:** Auto-detects **YouTube** and **Twitch** clip URLs for live `<iframe>` playback, with clean styled fallback cards for **Medal.tv** and generic links
  - **Direct Video Upload Tab:** Drag-and-drop or browse local `.mp4` / `.webm` files for instant playable `<video controls>` previews via `URL.createObjectURL()` (labeled as a local demo preview)
- **Shareable Esports CV (`/cv/:handle`):**
  - Distraction-free one-page resume view with **Copy Shareable Link** and **Print / Save as PDF** (`window.print()` with tailored `@media print` light-sheet styling)
- **In-App Messaging & Tryout Calendar (`/messages`, `/calendar`):**
  - Split-pane DM threads with persisted replies, a **Simulate Reply** demo button, and embedded **Tryout Invite** cards supporting inline *Accept*, *Decline*, and *Propose New Time* actions
  - Interactive **Month View** and **Upcoming List** calendar synced live with chat invites, complete with an event detail drawer and direct chat jump
- **Organizations & Role-Aware Dashboards (`/teams/:slug`, `/dashboard`):**
  - Team profiles for *Aurora Academy*, *Kestrel Esports*, *Valkyrie Five*, and *Northwind Gaming* with active rosters, open roles, and one-click *Apply / Message Scout*
  - Role-specific dashboards for **Player** (profile completeness meter, quick sync/upload), **Scout** (post/close role openings, shortlist overview), and **Admin** (API verification approval queue, flagged clip moderation, and a `recharts` game distribution bar chart)
- **Profile Editor & Demo Reset (`/settings`):**
  - Edit bio, games, roles, rank, languages, achievements, connected accounts, and upload a local avatar image preview (`FileReader`), plus a one-click **Reset Demo Data** button to restore defaults

---

## Supported Games

<details>
<summary><strong>Click to view all 20 competitive titles</strong></summary>

| # | Game | Abbr | Mocked API Source |
| :-: | :--- | :-: | :--- |
| 1 | Counter-Strike 2 | `CS2` | FACEIT / Steam |
| 2 | League of Legends | `LoL` | Riot Games |
| 3 | VALORANT | `VAL` | Riot Games |
| 4 | Dota 2 | `Dota 2` | Steam / OpenDota |
| 5 | Rocket League | `RL` | Epic / RL Tracker |
| 6 | Fortnite | `FN` | Epic Games |
| 7 | Rainbow Six Siege | `R6` | Ubisoft |
| 8 | Overwatch 2 | `OW2` | Battle.net |
| 9 | Apex Legends | `Apex` | EA / Apex Tracker |
| 10 | Call of Duty | `CoD` | Activision |
| 11 | PUBG: Battlegrounds | `PUBG` | Krafton API |
| 12 | PUBG Mobile | `PUBGM` | Tencent / PUBG API |
| 13 | Mobile Legends: Bang Bang | `MLBB` | Moonton |
| 14 | Honor of Kings | `HoK` | Level Infinite |
| 15 | StarCraft II | `SC2` | Battle.net |
| 16 | Street Fighter 6 | `SF6` | Capcom CFN |
| 17 | Tekken 8 | `T8` | Bandai Namco |
| 18 | Super Smash Bros. Ultimate | `SSBU` | Start.gg |
| 19 | EA Sports FC | `EA FC` | EA Sports |
| 20 | Teamfight Tactics | `TFT` | Riot Games |

</details>

---

## Routes

GameIfy uses React Router's `HashRouter` so deep links and shareable CV URLs work locally and on static hosts without server rewrite rules:

| Route | Page |
| :--- | :--- |
| `/#/` | Landing Page |
| `/#/discover` | Scout Search, Filter Database & Shortlist |
| `/#/players/:handle` | Player Profile, Stats & Highlight Clips (e.g. `/#/players/m1lka`) |
| `/#/cv/:handle` | Printable Shareable Esports CV (e.g. `/#/cv/m1lka`) |
| `/#/messages` | Direct Messaging & Embedded Tryout Invites |
| `/#/calendar` | Tryout & Scrim Calendar (Month & List Views) |
| `/#/dashboard` | Role-Aware Dashboard (Player / Scout / Admin) |
| `/#/teams/:slug` | Team / Organization Profile (e.g. `/#/teams/aurora-academy`) |
| `/#/settings` | Edit Profile, Connected Accounts & Reset Demo Data |

---

## Tech Stack

- **Framework:** React 19, TypeScript 5.7, Vite 6
- **Styling:** Tailwind CSS 3 with custom dark obsidian (`#0B0B0F` / `#121218`) and lavender (`#B794F6`) design tokens, `Inter` for UI copy, and `JetBrains Mono` for tabular stats
- **Routing:** React Router 7 (`HashRouter`)
- **Icons & Charts:** `lucide-react`, `recharts`
- **State & Persistence:** React Context (`src/context/AppContext.tsx`) backed by `localStorage` via `src/services/mockApi.ts` for clean replacement with a real REST API later

---

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/m1lkacsokker/gameify.git
cd gameify

# Install dependencies
npm install

# Start the local development server
npm run dev
```

### Build for Production

```bash
npm run build
npm run preview
```

---

## Project Structure

```text
gameify/
├── docs/
│   ├── logo-dark.svg           # Dark-mode header SVG wordmark
│   ├── logo-light.svg          # Light-mode header SVG wordmark
│   └── screenshots/            # App screenshots embedded in README
├── index.html
├── tailwind.config.js
├── vite.config.ts
└── src/
    ├── App.tsx                 # HashRouter routes and app shell
    ├── main.tsx                # React entry point
    ├── index.css               # Tailwind base, custom scrollbars, @media print CV rules
    ├── components/             # GameIfyLogo, Navbar, Avatar, PlayerCard, HighlightCard,
    │                           # VideoModal, AddClipModal, TryoutInviteModal, CompareModal,
    │                           # ShortlistDrawer, Modal, ToastContainer
    ├── context/
    │   └── AppContext.tsx      # Global state, role switching, mutations, toast notifications
    ├── data/
    │   ├── games.ts            # 20 competitive titles (roles, rank ladders, API sources)
    │   └── mockData.ts         # 25 players, 4 orgs, 12 clips, DM threads, tryouts, mod queues
    ├── pages/                  # Landing, Discover, PlayerProfile, EsportsCV, Messages,
    │                           # Calendar, Dashboard, TeamProfile, Settings
    ├── services/
    │   └── mockApi.ts          # localStorage persistence, simulated stat sync & URL embed parser
    └── types/
        └── index.ts            # Shared TypeScript interfaces
```

---

## Roadmap

- [ ] Real backend & database (Node.js / FastAPI + PostgreSQL or Supabase)
- [ ] Authentication with Discord / Riot / Steam OAuth
- [ ] Live stats fetching from official & community APIs (FACEIT, Riot Games, OpenDota, Tracker.gg)
- [ ] Cloud video storage for direct highlight clip uploads
- [ ] Real-time chat & tryout notifications (WebSockets)
- [ ] Custom domain & public deployment (Vercel / Netlify)

---

## AI Usage Disclosure

AI coding assistants (Gemini / Antigravity) were used during development of this prototype to help scaffold the React + TypeScript codebase, generate mock data and UI components, and draft documentation. Project concept, feature specification, visual direction, and final review are by **m1lka**.

## Contributing

Since this is a personal learning and passion project by **Kis Milán**, feedback, UI suggestions, and bug reports are welcome. Feel free to open an issue or fork the repo.

## License

Released under the [MIT License](LICENSE).
