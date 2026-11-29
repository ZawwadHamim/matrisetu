# MatriSetu (মাতৃসেতু)

**Predict. Prioritize. Reach.** — *Connecting Mothers to Timely Care.*
সময়মতো মাতৃসেবা, সুস্থ আগামীর পথে।

MatriSetu is a **Round 1 frontend-only prototype** for Aethermind 2026 — The National Innovation Challenge (Medical & Healthcare, UN SDG 3 · Target 3.1).
It shows how community healthcare workers in Bangladesh could register mothers, track antenatal care (ANC) appointments, spot overdue and missed visits, preview simulated AI attendance-risk insights, prioritise follow-up, and plan reminders and outreach visits.

> ⚠️ **Prototype disclosure**
> - **No backend, database, real authentication, REST API or persistent storage.** All state lives in browser memory and resets on refresh.
> - **No real patient data.** Every mother, worker, facility, location and statistic is fictional (anonymous IDs such as `MTR-015`).
> - **No trained AI model.** All risk levels and percentages are *simulated, illustrative placeholders*, not validated probabilities.
> - **No live integrations.** No SMS gateway, map or routing service is connected.
> - MatriSetu is **not** a diagnosis, pregnancy-complication prediction, medication or emergency-triage tool. No clinical effectiveness is claimed.

## AI-assisted development

This codebase was generated with AI assistance (Anthropic Claude, via Claude Code) from the team's written product brief, then reviewed and run by the team.

## Demo journey (~90 seconds)

Use the **Demo journey** button (bottom-right) to follow the connected scenario:

1. Open the dashboard → 2. view **MTR-015**'s upcoming ANC visit → 3. open its simulated high non-attendance risk → 4. review illustrative contributing factors → 5. preview the Bangla SMS reminder →
6. open confirmed missed case **MTR-032** → 7. add it to the follow-up queue → 8. create a home-visit task → 9. add it to the outreach planner → 10. mark the task completed → 11. reschedule the missed ANC visit → 12. view the updated profile timeline.

## Screens

| Route | Screen |
| --- | --- |
| `#/welcome` | Welcome & demo login (role selection, no credentials collected) |
| `#/` | Healthcare worker dashboard |
| `#/mothers`, `#/mothers/:id` | Mother list, mock registration, maternal profile & ANC timeline |
| `#/appointments` | ANC scheduling & tracking (table + calendar) |
| `#/risk` | Simulated AI attendance-risk insights with explainability panel and worker override |
| `#/followup` | Follow-up prioritisation queue |
| `#/tasks` | Task management (Kanban + list) |
| `#/outreach` | Outreach & schematic route planner |
| `#/reminders` | Reminder & notification centre with SMS preview |
| `#/analytics` | Analytics & SDG 3.1 impact dashboard |
| `#/settings` | Settings, accessibility, privacy & About |

Key rule: an appointment whose date has passed with unknown attendance is shown as **“Overdue — Pending Verification”**, never automatically “missed” (`src/utils/status.ts`).

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn/ui (Radix) · Lucide icons · Recharts · Framer Motion · React Router (HashRouter) · Plus Jakarta Sans + Noto Sans Bengali.

## Project structure

```
src/
  components/   shared UI (common, dialogs, visuals, DemoGuide) + components/ui (shadcn)
  pages/        one file per screen
  layouts/      AppLayout (sidebar, top bar, mobile bottom nav)
  mock-data/    fictional demo records and illustrative chart series
  hooks/        useDemoStore — in-memory demo state, KPIs, journey tracking
  types/        frontend UI types (not a database schema)
  utils/        dates, status rules, English/Bangla strings
  lib/          shadcn utility
public/         favicon
```

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
npm run preview  # serve the built app
```

## Deploy (static)

The app uses hash-based routing, so `dist/` works on any static host without rewrite rules.

- **Vercel:** import the repo — framework preset *Vite*, build `npm run build`, output `dist`.
- **Netlify:** build command `npm run build`, publish directory `dist`.
- **GitHub Pages:** run `npm run build -- --base=./` and publish `dist/` (e.g. with `actions/deploy-pages`).

## License

MIT — see [LICENSE](LICENSE).
