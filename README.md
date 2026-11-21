# cleaning-frontend

Web app for **My Cleaning Company**, a directory where customers find cleaning
companies and laundromats near them and contact them by phone or WhatsApp.
It talks to the [cleaning-backend](https://github.com/kinuthi/cleaning-backend) API.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · Tailwind CSS 4 ·
Google Maps (`@vis.gl/react-google-maps`) · pnpm

## Getting started

```bash
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
pnpm install
pnpm dev                     # http://localhost:3000 (the API must be running)
```

| Variable | Notes |
|---|---|
| `NEXT_PUBLIC_API_URL` | e.g. `http://localhost:4000/api/v1` |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Enable **Maps JavaScript API** and **Places API (New)**. Restrict it to your site's HTTP referrers: it is visible in the browser |
| `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` | Optional Map ID (custom marker styling in production) |
| `NEXT_PUBLIC_SITE_NAME` | Brand name shown in the UI |
| `NEXT_PUBLIC_COUNTRY` | Two-letter code used to bias place search. Default `ke` |

Without a Maps key the site still works: list results, "Near me", and lat/lng
fields replace the map and place search.

## What's inside

| Area | Routes |
|---|---|
| Public site | `/` (search hero), `/search` (list + map, near-me, filters), `/b/[slug]` (business details, call / WhatsApp / directions) |
| Auth | `/login`, `/register` (split-screen, show/hide password, strength meter) |
| Business owners | `/owner` (listings + stats), `/owner/new`, `/owner/[id]`, `/owner/notifications` |
| Admin portal | `/admin` (dashboard), `/admin/listings` (moderation), `/admin/owners`, `/admin/notifications` |

Notifications: a bell in the site header and the admin top bar shows unread
items (polled every 30 s), with toasts for new ones and full notification pages.

```
src/app/(site)/   public pages + owner pages (site header & footer)
src/app/(auth)/   login & register (split-screen layout)
src/app/admin/    admin portal (sidebar layout)
src/components/   UI, maps, notifications, admin widgets
src/lib/          API client, auth & notification contexts, config
```
