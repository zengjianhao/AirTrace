# Airtrace

A Flighty-inspired, offline-first personal flight log & 3D globe built with React, TypeScript, Tailwind CSS, and D3.

**Live Demo:** https://zengjianhao.github.io/AirTrace/

## Features

- **3D Globe & 2D Map** — Interactive orthographic 3D globe with lifted orbital flight arcs, atmospheric halo, subtle distant starfield, and 2D flat map toggle.
- **Cinema Alliance Palette** — Distinct film-grade colorways and hover caustics for Star Alliance, SkyTeam, and oneworld flights across map arcs, cards, and passport breakdowns.
- **Obsidian Passport & 2400×3200 PNG Export** — Flown-only lifetime and yearly stats, 47 circular vector country flags, official alliance logos, and 1-click high-DPI 3:4 share poster export synced with your current globe angle.
- **Local-First & Private** — Starts blank with zero backend or tracking. All records stay in your browser `localStorage`, with 1-click JSON upload/backup and Notion/CSV table paste import.

## Quick Start

```bash
pnpm install
pnpm dev
```

Build static assets:

```bash
pnpm build
```

## Importing Your Flights

1. Click **Import** (top-right) or **Import JSON** on the empty screen.
2. Upload an Airtrace `.json` backup file, or paste rows copied from Notion / Excel / CSV.
3. Export a `.json` or `.csv` backup anytime under **Import → Export & Backup**.
