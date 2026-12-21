# SwadConnect

Food delivery platform in one repository: an admin console, a restaurant partner app, a rider app, and the backend they will share.

| App | Folder | Dev URL | Who uses it |
| --- | --- | --- | --- |
| Admin console | `apps/admin` | http://localhost:5181 | Operations, support and finance staff |
| Partner | `apps/partner` | http://localhost:5182 | Restaurant owners and their staff |
| Rider | `apps/rider` | http://localhost:5183 | Delivery partners |
| API | `backend` | http://localhost:8000/docs | All three apps |

The frontends are React 19 + Vite + TypeScript. The backend is FastAPI + SQLAlchemy + PostgreSQL. Until the API is built, every app runs on demo data saved in the browser, exactly like the original HTML prototypes.

## Project structure

```
swadconnect/
├── apps/
│   ├── admin/                 # Admin console
│   │   └── src/
│   │       ├── components/    # Layout, Table
│   │       ├── data/seed.ts   # Demo data (delete when the API is live)
│   │       ├── pages/         # One file per route: Dashboard, Orders, Restaurants, ...
│   │       ├── services/      # api.ts (HTTP client) + admin.service.ts (endpoint contract)
│   │       ├── store/         # Zustand store: state + actions, selectors
│   │       └── types.ts
│   ├── partner/               # Restaurant partner app (same layout, plus pages/menu/ for the dish form and CSV import)
│   └── rider/                 # Rider app (same layout)
├── packages/
│   ├── ui/                    # @swad/ui: theme.css (dark/light, orange accent) + shared components
│   │                          #   TopBar, Modal, Toast, Badge, Switch, StatCard, ChipTabs, Faq, Field, SignedOut
│   └── shared/                # @swad/shared: formatters (₹, time ago), pricing rules, shared types, API client
├── backend/                   # FastAPI skeleton (see backend/README.md)
├── docker-compose.yml         # Postgres (+ API) for local development
└── .github/workflows/ci.yml   # Typecheck + build frontends, run backend tests
```

## Getting started

Requirements: Node 20+, and Python 3.11+ for the backend.

```bash
npm install            # installs all apps and packages (npm workspaces)
npm run dev            # starts admin, partner and rider together
# or one at a time
npm run dev:admin
npm run dev:partner
npm run dev:rider
```

Other scripts: `npm run typecheck`, `npm run build` (outputs to `apps/*/dist`).

Each app has an `.env.example`. Copy it to `.env.local` to override `VITE_API_URL`. In development, requests to `/api` are proxied to `http://localhost:8000`.

## How data flows (and where the API goes)

```
page component  →  store action (store/use*Store.ts)  →  today: updates demo state in localStorage
                                                         later: calls services/*.service.ts → backend
```

- **Pages never touch storage or fetch directly.** They call store actions such as `cancelOrder(id, reason)` or `acceptOrder(id, prepMinutes)`.
- **`services/*.service.ts` already lists every endpoint each screen needs**, with the matching routes stubbed in `backend/app/api/v1/endpoints/`. They are not called yet.
- To move a screen to the real API: implement the backend endpoint, then change the store action to `await` the service call and put the response into state. Add React Query later if you want caching and refetching.
- Prototype-only pieces are marked: demo controls on Home / Overview / Orders, `data/seed.ts`, "Demo: verify all", and the customer code shown on the rider card (the server must verify that code; the rider app should never receive it).

## Shared design

All three apps import `@swad/ui/theme.css` and the shared components, so a colour or component change applies everywhere. Each app only sets its page width and base font size in `src/index.css`.

## Pushing to Git

```bash
git init
git add .
git commit -m "Initial SwadConnect monorepo: admin, partner, rider apps and backend skeleton"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

`node_modules`, build output, `.env` files and Python caches are already in `.gitignore`.
