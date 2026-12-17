# Crowd Management System

A production-quality frontend application for monitoring live venue occupancy, footfall trends, visitor dwell time, gender demographics, entry/exit audit logs, and real-time zone alerts across multiple sites.

## Features

- **Authentication & Route Security**:
  - Branded login screen (`"Welcome to the Crowd Management System"`) with client-side validation, masked password visibility toggle, loading state, double-submit prevention, and inline error feedback.
  - Protected routes (`/dashboard`, `/entries`) guarded by Redux auth state; authenticated users visiting `/login` are automatically redirected to `/dashboard`.
  - Automatic session invalidation and redirect to `/login` on `401 Unauthorized` responses via `baseQueryWithReauth`.
- **Overview Dashboard**:
  - Site switcher in the header (`GET /api/sites`) and date-range selector (`Today`, `Yesterday`, `Last 7 Days`) anchored to the selected site's IANA timezone.
  - Parallel analytics queries for **Live Occupancy**, **Today's Footfall**, **Average Dwell Time** (with yesterday percentage comparisons), **Overall Occupancy** timeline (with a `LIVE` marker for today), and **Demographics** (donut breakdown + dual-series Male/Female timeline).
  - Independent skeleton loaders, error states with per-widget retry, and empty states.
- **Crowd Entries**:
  - Server-side paginated visitor entry/exit table (`POST /api/analytics/entry-exit`) with columns: `Name`, `Sex`, `Entry`, `Exit`, and `Dwell Time`.
  - Clear `"Still inside"` badge and `"—"` dwell time when `exitUtc === null`.
  - Smooth zero-flicker pagination (retains previous page data while `isFetching` indicates refresh) and automatic next-page prefetching (`usePrefetch`).
- **Real-Time Socket.IO Streaming (No Polling)**:
  - Singleton `socket.io-client` (`autoConnect: false`, `transports: ['websocket']`) connected only after authentication and disconnected cleanly on logout.
  - **`live_occupancy` events**: Batched and merged directly into RTK Query's `getOccupancy` cache via `onCacheEntryAdded` (`updateCachedData`), updating both the KPI card and the occupancy chart in real time without refetching.
  - **`alert` events**: Batched into `realtimeSlice` (capped at 50 entries) with a slide-over `Alerts` drawer, severity badges (`High`, `Medium`, `Low`), site scope toggle, top-right alert toasts, and a live connection status indicator (`Live` / `Reconnecting` / `Offline`).

---

## Tech Stack & Why

| Technology | Rationale |
|---|---|
| **React 18 + TypeScript (strict)** | Component modularity with strict type safety (`noUncheckedIndexedAccess`, zero `any`). |
| **Vite** | Fast dev HMR and optimized code-split production bundles via `React.lazy` + `Suspense`. |
| **Redux Toolkit (RTK 2.x) + RTK Query** | Chosen as the single server-state and client-state layer: eliminates boilerplate and manual Axios/cache glue, deduplicates parallel dashboard requests, caches POST-based analytics reads cleanly via `builder.query`, supports optimistic/streaming WebSocket cache patches via `onCacheEntryAdded` + `updateCachedData`, and handles global `401` session cleanup centrally in `baseQueryWithReauth`. |
| **Zod** | Runtime schema validation inside RTK Query `transformResponse` and Socket.IO event handlers, with TypeScript types inferred via `z.infer`. |
| **React Router v6** | Declarative protected/public route guards and lazy-loaded route chunks. |
| **Tailwind CSS** | Consistent spacing, colors, responsive breakpoints (`1280px`, `1440px`, `1920px`), and focus styling aligned with the Figma design. |
| **Recharts** | Composable, responsive SVG time-series area and donut charts with custom tooltips and `LIVE` reference markers. |
| **socket.io-client** | Bi-directional WebSocket updates for `alert` and `live_occupancy` events. |
| **lucide-react** | Crisp, accessible iconography. |

---

## Setup, Run & Build Commands

### Prerequisites
- Node.js `>= 20` and npm `>= 10`

### Installation & Local Development
```bash
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173`.

### Quality & Build Scripts
| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run typecheck` | Run strict TypeScript check (`tsc -b --noEmit`) |
| `npm run lint` | Run ESLint with `--max-warnings 0` |
| `npm run format` | Format `src/` files with Prettier |
| `npm run format:check` | Verify Prettier formatting |
| `npm run build` | Typecheck and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Environment Variables

See `.env.example`:

```env
VITE_API_BASE_URL=https://hiring-dev.internal.kloudspot.com
VITE_SOCKET_URL=https://hiring-dev.internal.kloudspot.com
```

---

## Folder Structure

```text
public/
  _redirects              # Netlify SPA fallback (/* /index.html 200)
  favicon.svg             # Kloudspot brand favicon
  images/
    login-bg.jpg          # Login screen background image
src/
  app/
    hooks.ts              # Pre-typed useAppDispatch and useAppSelector
    providers.tsx         # Redux Provider + RouterProvider
    RedirectIfAuth.tsx    # Redirects authenticated users from /login -> /dashboard
    RequireAuth.tsx       # Protects authenticated routes -> /login
    router.tsx            # Lazy-loaded React Router v6 routes
    store.ts              # RTK store + DevTools action/state sanitizers
  components/             # Reusable UI primitives (Button, Input, Card, Badge, Skeleton, ErrorState, EmptyState, Layout, Sidebar, Navbar, Logo, PageLoader)
  features/
    auth/                 # authSlice, tokenStorage (sessionStorage + JWT claim parser), selectors, LoginPage
    dashboard/            # dashboardSlice, selectors (createSelector), DateRangePicker, SummaryCards, OccupancyChart, DemographicsChart, DashboardPage
    entries/              # EntriesPage, EntriesTable, Pagination
    realtime/             # socket.ts singleton, realtimeSlice, useSocketLifecycle, AlertsDrawer, AlertToasts, ConnectionStatus
  lib/
    dateRanges.ts         # Site-timezone UTC epoch-millis window calculations
    env.ts                # Single source of truth for Vite env URLs
    formatters.ts         # Dwell time, number, and timezone-aware date/time formatters
    utils.ts
  services/
    baseApi.ts            # createApi + fetchBaseQuery + baseQueryWithReauth (401 logout)
    authApi.ts            # Login mutation
    sitesApi.ts           # Sites query
    analyticsApi.ts       # Analytics queries + onCacheEntryAdded live occupancy merge
    errorUtils.ts         # Normalized user-safe error messages
    schemas.ts            # Zod schemas + z.infer types
  styles/
    index.css
```

---

## API → Screen Mapping

| Screen / Component | Endpoint / Event | Method / Transport | Notes |
|---|---|---|---|
| **Login Screen** | `/api/auth/login` | `POST` (Mutation) | Returns `{ token }`; JWT claims decoded client-side for avatar/profile display. |
| **Header Site Selector** | `/api/sites` | `GET` (Query) | Provides `siteId`, `name`, `timezone`, and `zones`. |
| **Overview — Today's Footfall** | `/api/analytics/footfall` | `POST` (Query) | Current window + parallel `[fromUtc - 24h, toUtc - 24h]` baseline for comparison. |
| **Overview — Avg Dwell Time** | `/api/analytics/dwell` | `POST` (Query) | Formats `avgDwellMinutes` (e.g. `22min 16sec`) + yesterday comparison. |
| **Overview — Live Occupancy & Timeline** | `/api/analytics/occupancy` + `live_occupancy` | `POST` (Query) + Socket.IO | Hourly `buckets`; live `siteOccupancy` patched via `onCacheEntryAdded`. |
| **Overview — Demographics** | `/api/analytics/demographics` | `POST` (Query) | Derives Male/Female split percentages and hourly dual-area series in selectors. |
| **Crowd Entries Table** | `/api/analytics/entry-exit` | `POST` (Query) | Server-side `pageNumber` & `pageSize`; `exitUtc === null` renders `"Still inside"`. |
| **Alerts Drawer & Toasts** | `alert` | Socket.IO | Carries `eventId`, `ts`, `direction`, `personName`, `zoneName`, `siteId`, `severity`. |

---

## RTK Query Caching & Socket.IO Strategy

1. **POST Reads as `builder.query`**: All `/api/analytics/*` endpoints use HTTP `POST` per the backend contract, but are strictly read operations. Defining them via `builder.query` enables automatic caching, request deduplication across components, `isLoading` vs `isFetching` distinction, and tag-based invalidation (`['Sites', 'Occupancy', 'Footfall', 'Dwell', 'Demographics', 'Entries']`).
2. **Cache Retention**: `keepUnusedDataFor: 60` seconds (and `300` seconds for `/api/sites`), `refetchOnFocus: false`, `refetchOnReconnect: true`.
3. **Zero-Flicker Pagination**: `EntriesPage` renders RTK Query's retained `data` during page transitions while showing a subtle opacity transition and `"Updating..."` indicator via `isFetching`, and prefetches `pageNumber + 1` with `usePrefetch('getEntryExit')`.
4. **Live Socket Cache Merging**:
   - `getOccupancy` subscribes to `live_occupancy` inside `onCacheEntryAdded` after `await cacheDataLoaded`, filters by `siteId` and timeframe, batches updates at `400ms`, and mutates the active bucket via `updateCachedData`.
   - `await cacheEntryRemoved` tears down the listener and timer cleanly on unmount or logout.
   - `useSocketLifecycle` batches `alert` and global `live_occupancy` updates (`350ms` window) into `realtimeSlice`, capping stored alerts at `50`.

---

## Security & Session Persistence Tradeoffs

- **Session Persistence (`sessionStorage` vs `httpOnly` Cookies)**: Because the authentication API returns `{ token }` in the JSON body (rather than setting a `Set-Cookie: HttpOnly` cookie), the JWT is held in Redux state and persisted in `sessionStorage` so page reloads preserve the session while still scoping lifetime to the browser tab/session. In a first-party backend deployment, moving the JWT to an `HttpOnly; Secure; SameSite=Lax` cookie would eliminate XSS token exposure entirely.
- **Zero Token / Credential Exposure**: Raw tokens and passwords are never logged (`console.*` is unused across `src/`), never placed in URLs, never surfaced in normalized error messages, and scrubbed from Redux DevTools via `actionSanitizer` and `stateSanitizer` in `src/app/store.ts`.
- **401 Handling**: Any `401` response from an authenticated API call clears `sessionStorage`, resets Redux/RTK Query state (`resetApiState()`), disconnects the Socket.IO client, and redirects to `/login`.

---

## Assumptions & Known Limitations

- **Timezone Handling**: All `fromUtc` / `toUtc` request windows and chart/table timestamps are anchored to the **selected site's IANA `timezone`** (e.g., `Asia/Dubai`, `America/Los_Angeles`) using `Intl.DateTimeFormat`, rather than the browser's local timezone. Requests are sent in UTC epoch milliseconds as required by Swagger.
- **Yesterday Percentage Comparison**: The analytics endpoints return metrics for a single `[fromUtc, toUtc]` window without a precomputed delta field. The dashboard issues parallel baseline queries for `[fromUtc - 24h, toUtc - 24h]` and derives `"% More/Less than yesterday"` in memoized Redux selectors (`src/features/dashboard/selectors.ts`).
- **Localization Toggle Omitted**: Per the explicit Figma comment directive (*"no please do not implement this."*), the `En / ع` localization switch shown in the Figma header is intentionally omitted.
- **Simulation Controls**: `/api/sim/start` requires an admin role (returns `403` for standard user accounts) and the staging simulator runs continuously on the backend, so simulation triggers are not exposed in the UI.
- **CORS / Hosting**: The app is frontend-only and expects the backend API (`VITE_API_BASE_URL`) to allow requests from the deployed origin.

---

## Deployment

SPA routing fallbacks are preconfigured for both **Netlify** and **Vercel**:

- **Netlify**: [`public/_redirects`](public/_redirects) (`/* /index.html 200`)
- **Vercel**: [`vercel.json`](vercel.json) (rewrites `/(.*)` → `/index.html`)

### Deploy to Vercel
```bash
npm run build
npx vercel --prod
```
Set `VITE_API_BASE_URL` and `VITE_SOCKET_URL` in your Vercel project environment variables if overriding defaults.

### Deploy to Netlify
```bash
npm run build
npx netlify deploy --prod --dir=dist
```

**Live Deployment URL**: _Pending deployment approval / hosting credentials._

---

## Verified Screens (E2E Tested Against Live Staging API)

Verified end-to-end in Chrome at `1280x800`, `1440x900`, and `1920x1080` against `https://hiring-dev.internal.kloudspot.com`:
- **Login Screen**: Branded dark-mesh card, inline `401` validation/error handling, password visibility toggle, redirect to `/dashboard`.
- **Overview Dashboard**: Real-time Socket.IO `Live Occupancy` updates, `Today's Footfall`, `Avg Dwell Time`, `Overall Occupancy` chart with `LIVE` marker, `Chart of Demographics` donut, and `Demographics Analysis` timeline.
- **Crowd Entries**: Paginated entry/exit table with `"Still inside"` status badges, `"—"` dwell time, and zero-flicker pagination.
- **Live Alerts Drawer & Toasts**: Slide-over drawer with `High` / `Medium` / `Low` severity badges, site scope toggle, and live unread indicator.
