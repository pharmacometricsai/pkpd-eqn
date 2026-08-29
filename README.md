# Clinical Pharmacology & Pharmacometrics Resource

An interactive knowledge base for pharmacokinetics (PK), pharmacodynamics (PD), and pharmacometrics. It ships a searchable glossary of terms and equations, interactive PK calculators, self-check quizzes, and a Gemini-powered AI tutor ("Dr. Liam") that can answer follow-up questions about whatever term is open.

Live reference site: [pharmacometrics.xyz](https://pharmacometrics.xyz/)

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [How the App Works](#how-the-app-works)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Dev Server](#running-the-dev-server)
- [Building for Production](#building-for-production)
- [Previewing the Production Build](#previewing-the-production-build)
- [Deployment](#deployment)
- [Settings & Customization](#settings--customization)
- [Known Limitations](#known-limitations)
- [License](#license)

## Features

- **Searchable glossary** of PK/PD/pharmacology/modelling terms, filterable and sortable, with pagination and category/domain badges.
- **Detail panel** for every term with full explanations, MathJax-rendered equations, clinical relevance notes, related-term links, and language-tabbed code snippets (R / NONMEM).
- **Interactive calculators** embedded per term (clearance, volume of distribution, half-life, and more) so learners can plug in numbers and see results immediately.
- **Knowledge-check quizzes** attached to individual terms, with instant scoring.
- **AI assistant ("Dr. Liam")** — a Gemini chat session scoped to the currently open term, with streamed responses.
- **Export** the current term as Markdown or as a print-ready PDF (via the browser print dialog).
- **Light/dark theme**, configurable sort order, items-per-page, and per-tab visibility (Assistant / Details / Calculator / Quiz), all persisted to `localStorage`.
- **Bring-your-own API key**: users can save a personal Gemini API key in Settings (stored client-side only) or fall back to a build-time key.
- **Responsive layout**: a resizable split-pane view on desktop/large screens, and a stacked single-column view on mobile/tablet.

## Tech Stack

| Layer | Technology |
|---|---|
| UI framework | [React 19](https://react.dev/) + TypeScript |
| Build tool | [Vite 6](https://vitejs.dev/) (`@vitejs/plugin-react`) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) (Play CDN, class-based dark mode) |
| Math rendering | [MathJax 3](https://www.mathjax.org/) (loaded via CDN) |
| AI | [`@google/genai`](https://www.npmjs.com/package/@google/genai) — Google Gemini API (`gemini-2.5-flash`) |
| Module resolution | Native ES module `importmap` (React/ReactDOM/`@google/genai` resolved via `aistudiocdn.com` in `index.html`, mirrored by npm packages for local dev/build) |

There is no backend framework or server-side code in this repository — it is a static single-page application (SPA).

## Architecture

```mermaid
graph TD
    subgraph Browser["Browser (SPA)"]
        A["index.html<br/>(Tailwind CDN + MathJax + importmap)"] --> B["index.tsx<br/>ReactDOM root"]
        B --> C["App.tsx<br/>layout, theme, panel resize, routing state"]

        C --> D["SideBar<br/>nav: Glossary / Settings / About / Privacy"]
        C --> E{"currentPage"}

        E -->|glossary| F["GlossaryPage<br/>search, sort, paginate"]
        E -->|settings| G["SettingsPage<br/>theme, tabs, API key"]
        E -->|about| H["AboutPage"]
        E -->|privacy| I["PrivacyPage"]

        F --> J["SearchBar"]
        F --> K["GlossaryList"]
        K --> L["GlossaryItemCard (xN)"]

        C -->|selected term, desktop/mobile| M["RightPanel"]
        M --> N["Details + Equation<br/>(MathJax)"]
        M --> O["CalculatorSection<br/>(Clearance / Vd / Half-life)"]
        M --> P["QuizSection"]
        M --> Q["AssistantSection<br/>(Dr. Liam chat)"]
        M --> R["Export: Markdown / PDF"]
    end

    subgraph Data["Data Layer"]
        S["data/glossaryData.ts"]
        T[("External endpoint<br/>http://localhost/resouce.php")]
    end

    subgraph GoogleAI["Google Gemini API"]
        U["@google/genai<br/>gemini-2.5-flash"]
    end

    S -->|fetch on module load| T
    F -.reads.-> S
    M -.reads.-> S
    Q -->|chat.sendMessageStream| U

    style Browser fill:#0ea5e9,fill-opacity:0.08
    style Data fill:#f59e0b,fill-opacity:0.12
    style GoogleAI fill:#8b5cf6,fill-opacity:0.12
```

## How the App Works

### App startup and data loading

`data/glossaryData.ts` fetches the glossary content once, at module load time, from `http://localhost/resouce.php` and transforms the response into the app's internal `GlossaryItem[]` shape. Everything else in the app — the glossary list, search, the detail panel — reads from that in-memory array.

```mermaid
sequenceDiagram
    participant U as User
    participant Idx as index.tsx
    participant Data as glossaryData.ts
    participant API as resouce.php (external API)
    participant App as App.tsx

    U->>Idx: Load page
    Idx->>Data: import glossaryData (top-level await)
    Data->>API: GET http://localhost/resouce.php
    API-->>Data: JSON glossary records
    Data->>Data: transform + title-case category/domain
    Data-->>Idx: glossaryData[] ready
    Idx->>App: mount <App />
    App->>App: restore theme & settings from localStorage
    App-->>U: render Glossary page (selectedItem = glossaryData[0])
```

> See [Known Limitations](#known-limitations) — this endpoint must be reachable for the glossary to populate.

### Browsing and selecting a term

```mermaid
flowchart LR
    A[Type in SearchBar] --> B[GlossaryPage filters by term / definition / category]
    B --> C[Sort: A-Z, Z-A, or by category]
    C --> D[Paginate per Settings.itemsPerPage]
    D --> E[GlossaryList renders GlossaryItemCard grid]
    E -->|click a card| F[onSelectItem]
    F --> G[App stores selectedItem]
    G --> H[RightPanel re-renders for the new term]
```

### AI assistant conversation

```mermaid
sequenceDiagram
    actor U as User
    participant RP as RightPanel
    participant AS as AssistantSection
    participant SDK as GoogleGenAI SDK
    participant Gemini as Gemini API (gemini-2.5-flash)

    U->>RP: Select a glossary term
    RP->>AS: item, apiKey
    AS->>SDK: new GoogleGenAI({ apiKey })
    AS->>SDK: ai.chats.create({ model, systemInstruction: "You are Dr. Liam..." })
    SDK->>Gemini: sendMessage("Hello")
    Gemini-->>AS: introductory reply
    AS-->>U: show Dr. Liam's greeting

    U->>AS: types a follow-up question
    AS->>SDK: chat.sendMessageStream(message)
    SDK->>Gemini: stream request
    loop streamed chunks
        Gemini-->>AS: text chunk
        AS-->>U: append to response bubble
    end
```

If no API key is configured, the assistant shows an inline error asking the user to add one in Settings, rather than failing silently.

### Settings & persistence

`App.tsx` keeps `settings` (theme, sort order, items per page, per-tab visibility) and `userApiKey` in React state, initialized from and synced to `localStorage` on every change:

- `pk-glossary-settings` → serialized `Settings` object
- `gemini-user-api-key` → the user's personal Gemini API key (client-side only; never sent anywhere except directly to Google's API)

## Project Structure

```
resource.pmetrics_v7/
├── index.html                 # HTML shell: Tailwind CDN, MathJax, import map, mounts #root
├── index.tsx                  # React root bootstrap
├── App.tsx                    # Top-level layout, routing state, theme, resizable panel
├── types.ts                   # Shared TypeScript types (GlossaryItem, Settings, etc.)
├── metadata.json               # App name/description metadata
├── vite.config.ts             # Vite config; injects GEMINI_API_KEY into process.env
├── tsconfig.json              # TypeScript compiler options + @/* path alias
├── package.json               # Scripts & dependencies
├── data/
│   └── glossaryData.ts        # Fetches & transforms glossary records; search/filter helpers
├── components/
│   ├── SideBar.tsx            # Left icon nav (Glossary / Settings / About / Privacy)
│   ├── SearchBar.tsx          # Glossary search input
│   ├── GlossaryList.tsx       # Grid of glossary cards
│   ├── GlossaryItemCard.tsx   # Single glossary term card
│   ├── RightPanel.tsx         # Detail panel: Details, Calculator, Quiz, Assistant, Export
│   ├── Icons.tsx              # Inline SVG icon set
│   ├── MobileWarningPage.tsx  # (currently unused / empty placeholder)
│   └── visualizations/
│       ├── AUCCurve.tsx       # Inline SVG: area-under-the-curve illustration
│       └── HalfLifeCurve.tsx  # Inline SVG: half-life decay illustration
└── pages/
    ├── GlossaryPage.tsx       # Search + sort + paginate + render glossary grid
    ├── SettingsPage.tsx       # Theme, tab visibility, sort/pagination, API key entry
    ├── AboutPage.tsx          # About / feature overview copy
    └── PrivacyPage.tsx        # Privacy policy copy
```

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer (v20+ recommended)
- npm (ships with Node.js)
- A [Google Gemini API key](https://aistudio.google.com/app/apikey) if you want the AI assistant to work
- Network access to the glossary data endpoint the app fetches from at startup (see [Known Limitations](#known-limitations))

## Installation

Clone or copy the project, then install dependencies from the project root:

```bash
cd resource.pmetrics_v7
npm install
```

## Environment Variables

Create a `.env.local` file in the project root (this file is already git-ignored):

```bash
GEMINI_API_KEY=your-gemini-api-key-here
```

`vite.config.ts` reads `GEMINI_API_KEY` from the environment and injects it into the client bundle as both `process.env.API_KEY` and `process.env.GEMINI_API_KEY`. This is used as a fallback key in `App.tsx` when a user hasn't saved their own key on the Settings page:

```ts
apiKey={userApiKey || (process.env.API_KEY as string)}
```

> **Note:** Because this is a purely client-side Vite app, any value baked in here is embedded in the built JavaScript bundle and is visible to anyone who opens the site. Treat a build-time key as public, or require each user to supply their own key via Settings instead.

## Running the Dev Server

```bash
npm run dev
```

This starts the Vite dev server (default: `http://localhost:5173`) with hot module reloading. Open the printed URL in your browser.

## Building for Production

```bash
npm run build
```

This runs `vite build` and outputs an optimized, static production bundle to the `dist/` directory (JS, CSS, and `index.html`, with hashed filenames for cache-busting).

## Previewing the Production Build

After building, you can serve the `dist/` output locally to sanity-check it before deploying:

```bash
npm run preview
```

This serves the production build (default: `http://localhost:4173`).

## Deployment

The `dist/` folder produced by `npm run build` is a fully static site — deploy it to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, S3 + CloudFront, Nginx, etc.). There is no server-side rendering and no Node.js server required at runtime.

```mermaid
flowchart LR
    A["npm install"] --> B["npm run build<br/>(vite build)"]
    B --> C["dist/ (static assets)"]
    C --> D["Deploy to static host<br/>(Netlify / Vercel / Pages / Nginx / S3)"]
    D --> E["Served over HTTPS"]
```

Since API keys entered on the Settings page are stored only in the visiting browser's `localStorage`, no server-side secret handling is required for the AI assistant to work per-user. If you bake a `GEMINI_API_KEY` in at build time instead, remember that key ships inside the public bundle.

## Settings & Customization

The in-app **Settings** page (gear icon in the sidebar) lets each user control:

- **Theme** — light or dark (persisted, toggles the `dark` class on `<html>`)
- **Sort order** — alphabetical A→Z, Z→A, or grouped by category
- **Items per page** — 9 / 12 / 18 / show all
- **Visible panel tabs** — show/hide the Assistant, Details, Calculator, and Quiz sections in the detail panel
- **Gemini API key** — save a personal key (used instead of any build-time key) or clear it to fall back

## Known Limitations

- **External data dependency:** `data/glossaryData.ts` fetches glossary content from `http://localhost/resouce.php` at module load time. In this repository state that endpoint is not part of the codebase — for the glossary to populate, either point the fetch URL at a real API that returns the expected JSON shape, or replace `fetchGlossaryData` with a local data source (e.g. a static JSON/TS array matching the `GlossaryItem` interface).
- **`components/MobileWarningPage.tsx`** exists but is empty and unused — the mobile layout is instead handled inline in `App.tsx`.
- **`index.html`** links a `/index.css` stylesheet that isn't present in the repository; the app currently relies on the Tailwind CDN build for styling, so this is a harmless dangling reference unless you intend to add custom global CSS there.
- **Client-side API keys:** any Gemini key entered in Settings, or baked in via `GEMINI_API_KEY`, is used directly from the browser. Don't use a key with billing limits you're not comfortable exposing to end users of a public deployment.

## License

This project is licensed under the [MIT License](https://opensource.org/licenses/MIT).

```
MIT License

Copyright (c) 2026 pharmacometrics.ai

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

Consider adding a standalone `LICENSE` file with this same text at the project root if you plan to publish this repository publicly.
