# Night shift

Shiva Roopan's studio site, with two concept demos. React, TypeScript and Vite, with plain CSS and no other runtime packages.

| Page | What it is |
|---|---|
| `/` | The studio site |
| `/tern-house/` | Concept: a guesthouse site with tides, rooms and a booking flow |
| `/dashboard/` | Concept: a cash dashboard with filters, charts and CSV export |
| `/404.html` | Page not found |

```bash
npm install
npm run dev      # http://localhost:8080
npm test         # checks the time zones, tides, bookings and money
npm run lint
npm run build    # types, then output in dist/
```

## Where things live

- `src/content.ts`: the studio site's copy, prices, hours, cities and contact email.
- `src/components`, `src/pages`, `src/index.css`: the studio site. Colour tokens are at the top of the CSS.
- `src/tern`: Tern House. `tide.ts` and `stay.ts` hold its logic.
- `src/dashboard`: the dashboard. `data.ts` generates the sample accounts and the CSV.
- `src/lib/check.ts`: everything `npm test` runs.
- `.env`: two public settings, explained in the file.

## What's simulated

- The "Break this" demo on the studio site is a simulation of how Durable Workflows behaves.
- Tern House and its tides, availability and bookings are invented. Nothing is sent or stored.
- Rook Lane Coffee is invented. `load()` in `src/dashboard/data.ts` stands in for an API.

To put it online, follow [docs/launch.md](docs/launch.md).
