# Airtrace

A Flighty-inspired, offline-first personal flight log & 3D globe built with React, TypeScript, Tailwind CSS, and D3.

**Live Demo:** https://zengjianhao.github.io/AirTrace/

## Features

- **3D Globe & 2D Map** — Interactive orthographic 3D globe with lifted orbital flight arcs, atmospheric halo, subtle distant starfield, and 2D flat map toggle.
- **Cinema Alliance Palette** — Distinct film-grade colorways and hover caustics for Star Alliance, SkyTeam, and oneworld flights across map arcs, cards, and passport breakdowns.
- **Obsidian Passport & 2400×3200 PNG Export** — Flown-only lifetime and yearly stats, 47 circular vector country flags, official alliance logos, and 1-click high-DPI 3:4 share poster export synced with your current globe angle.
- **Local-First & Private** — Starts blank with zero backend or tracking. All records stay in your browser `localStorage`, with 1-click JSON upload/backup, Notion/CSV table paste, and optional private live Notion Sync.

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

1. Click **Import** (top-right) or **Import / Sync** on the empty screen.
2. Upload an Airtrace `.json` backup file, paste rows copied from Notion / Excel / CSV, or connect **Notion Sync**.
3. Export a `.json` or `.csv` backup anytime under **Import → Backup**.

## Optional: Private Live Notion Sync (Cloudflare Workers)

A zero-dependency read-only Cloudflare Worker proxy is included in [`worker/`](./worker) so your public site stays blank for visitors while your own browser syncs directly from your Notion database (`航班号`, `起点`, `终点`, `日期`, and optional `航司`):

1. Create an Internal Integration at https://www.notion.so/profile/integrations (only **Read content** is required), copy the secret token, and share your Notion flights database with the integration (**··· → Connections**).
2. Deploy [`worker/index.js`](./worker/index.js) on Cloudflare Workers (either paste it in the Cloudflare Dashboard or run `cd worker && npx wrangler deploy`) and set three environment secrets/variables:
   - `NOTION_TOKEN` (Secret): your Notion Integration token
   - `NOTION_DATABASE_ID` (Variable): your Notion database ID
   - `SYNC_KEY` (Secret): a private passphrase of your choice
3. Open Airtrace → **Import → Notion Sync**, enter your Worker URL and `SYNC_KEY`, and click **Connect & Sync**. Credentials are saved only in your local browser.
