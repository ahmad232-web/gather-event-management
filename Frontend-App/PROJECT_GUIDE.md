# Gather: Event Management Dashboard

## Project brief

Gather is an event-operations workspace for coordinating clients, events, bookings, dates, and production tasks. Its React frontend reads and writes workspace records through an Express API.

Users sign in with an admin or worker account. Administrators manage all workspace pages; workers can access their dashboard, assigned events, calendar, and tasks. Clients are business records, not login accounts. MongoDB stores application records. Payment fields are status labels only: the app does not process payments or send email.

## Research notes and product decisions

Product research suggests that event management is a lifecycle problem: planning and coordination span pre-event work, the event date, and follow-up. Cvent describes platform capabilities across event planning, promotion, day-of-event delivery and post-event work, with features such as resource management, event calendars, analytics and integrations. This project applies that lifecycle model to a portfolio workspace: event records link clients, bookings, dates and production tasks. The dashboard gives the operations lead a next-show briefing; status badges and the calendar show progress and timing; payment labels surface account follow-up. These are design inferences from product feature descriptions, not a usability study.

The visual direction is a live-event operations console for a larger organizer: a deep navy workspace rail, cool slate canvas, white information surfaces, clear blue actions and status hierarchy, and restrained amber cues for urgency. A featured next-event briefing leads into portfolio statistics, event activity, status distribution, upcoming events, booking activity and task progress. The built-in UI/UX Pro Max search returned Minimalism & Swiss Style with a trust-blue palette, which fits enterprise operations, and Plus Jakarta Sans. Its generic hero-and-CTA pattern is intended for marketing pages, so the dashboard instead uses an operational “next on the run of show” briefing. The React and Tailwind searches recommend controlled form fields, semantic HTML, responsive utilities and semantic theme tokens; the implementation uses these patterns. The visual decisions are research-informed design synthesis, not claims of tested user outcomes.

## Stack and file map

- **React** creates the reusable interface and rerenders it when state changes.
- **Vite** runs the local development server and builds static production assets.
- **React Router** maps URLs to dashboard pages without a full document reload.
- **Tailwind CSS 4** provides utilities and CSS-first design tokens through its official Vite plugin. A thin component layer applies repeated utility patterns to the existing semantic interface classes.
- **Lucide React** supplies consistent SVG icons.
- **Recharts** draws the dashboard activity chart.
- **FullCalendar** supplies month and week calendar views.
- **Express 5 and Mongoose** provide REST endpoints and MongoDB persistence in `Backend-API/src`.
- **JWT and HttpOnly cookies** authenticate browser sessions; bcryptjs hashes passwords.

```text
src/
  App.jsx
  main.jsx
  index.css
  components/
    common/                reusable UI pieces and modal shell
    forms/                 React Hook Form record forms
    shared/                AppLayout, navigation, and top bar
  pages/
    admin/                 administrator dashboard and management screens
    worker/                worker dashboard and assigned-work screens
    AuthPage.jsx           shared sign-in screen
  hooks/                   Axios client and module data hooks
  utils/                   date, currency, and pagination helpers
```

The frontend is written in JavaScript and JSX. `router/AppRoute.jsx` maps role-specific page URLs; `components/shared/AppLayout.jsx` provides shared navigation and authentication state; `App.jsx` only sets up the browser router and layout. Module hooks own Axios requests and record operations. The API's controllers, services, and Mongoose models are split into separate files.

```text
Backend-API/src/
  config/env.js             Environment and secret validation
  controllers/              Request handlers for workspace resources
  middleware/               Cookie authentication and role checks
  models/                   Mongoose record and user models
  routes/authRoutes.js      Login, logout, and current-user routes
  routes.js                 API route definitions
  services/                 JWT, user, worker, and task helpers
  server.js                 Starts the API
```

The API uses JavaScript controllers and Mongoose models backed by MongoDB.

## Complete `src` folder reference

The `src` directory contains the frontend source files and route-level screens. Administrators can access all management pages. Workers see Dashboard, Events, Tasks, and Calendar navigation; event details are also available for events assigned to them.

### Application entry and styles

| File | Responsibility |
|---|---|
| `src/main.jsx` | Browser entry point. Finds the HTML `#root` element, mounts the React tree with `createRoot`, wraps it in `React.StrictMode`, and imports the global stylesheet. |
| `src/App.jsx` | Wraps `AppLayout` in `BrowserRouter`; it does not fetch records or contain business logic. |
| `src/index.css` | Defines Tailwind CSS 4 theme tokens and the app's visual system: layout, navigation, tables, cards, forms, badges, calendar, responsive breakpoints, and reduced-motion behavior. It also imports Plus Jakarta Sans from Google Fonts. |
| `src/hooks/apiClient.js` | Shared Axios client for API requests and visible API errors. |
| `src/hooks/` | Authentication, dashboard, event, booking, client, worker, task, and pagination hooks. Module hooks own their fetching, mutations, filtering, and pagination. |

### `src/components/common/` — seven reusable components

These components provide common visual or form behavior used by multiple pages.

| File | Responsibility |
|---|---|
| `Badge.jsx` | Displays a text status/payment label. It lowercases the label and turns spaces into hyphens to select a matching CSS class, such as `In Progress` → `in-progress`. |
| `Button.jsx` | Shared button with `primary`, `secondary`, and `text` visual variants. The caller supplies its contents and click handler. |
| `Empty.jsx` | Consistent empty/not-found state with a calendar icon, a caller-provided message, and a short next-step hint. |
| `FormModal.jsx` | Shared create/edit dialog shell. Individual forms live under `components/forms/` and use React Hook Form. |
| `PageIntro.jsx` | Standard page heading with eyebrow, title, description, and optional action area (usually a create button). |
| `Stat.jsx` | Reusable statistic card accepting an icon, label, value, change annotation, and supporting text. |

### `src/components/shared/` — three app-wide components

| File | Responsibility |
|---|---|
| `AppLayout.jsx` | Shared authentication gate, sidebar/topbar layout, and global search/toast state. It does not perform record API operations. |
| `Sidebar.jsx` | Role-specific navigation, account details, sign-out, and mobile close/scrim behavior. |
| `Topbar.jsx` | Sticky header with breadcrumb/title, global search, mobile navigation, and notification trigger. |

### `src/pages/` — role-specific route-level screens

The route table in `router/AppRoute.jsx` keeps role-specific screens separate: administrators use the management pages under `admin/`; workers use their dashboard, assigned events and details, calendar, and tasks under `worker/`. `AuthPage.jsx` remains shared.

| File | Route | Why it exists and what it shows |
|---|---|---|
| `admin/Dashboard.jsx` | `/` | Admin portfolio metrics and activity. |
| `admin/Events.jsx` | `/events` | Event portfolio management: text search, status filter, date/name sort, event summary rows, and create/edit/open/delete actions. |
| `admin/EventDetail.jsx` | `/events/:id` | Event brief with client and venue context, date/guest/budget statistics, linked bookings, and preparation tasks. |
| `admin/Bookings.jsx` | `/bookings` | Client commitments, payment labels, and booking management actions. |
| `admin/BookingDetail.jsx` | `/bookings/:id` | Booking summary and edit action. |
| `admin/Calendar.jsx` | `/calendar` | Month/week calendar of non-cancelled events; selecting an event opens its detail screen. |
| `admin/Clients.jsx` | `/clients` | Client directory and management actions. |
| `admin/ClientDetail.jsx` | `/clients/:id` | Client profile with related events and bookings. |
| `admin/Tasks.jsx` | `/tasks` | Admin task assignment and management. |
| `admin/Workers.jsx` | `/workers` | Admin worker directory and profile management. |
| `admin/WorkerDetail.jsx` | `/workers/:id` | Admin view and edit for a worker profile and login-link status. |
| `worker/Dashboard.jsx` | `/` | Worker view of assigned tasks and upcoming events. |
| `worker/Events.jsx` | `/events` | Read-only view of events connected to the worker's assignments. |
| `worker/EventDetail.jsx` | `/events/:id` | Assigned event details and preparation tasks. |
| `worker/Calendar.jsx` | `/calendar` | Calendar view of the worker's assigned events. |
| `worker/Tasks.jsx` | `/tasks` | Worker's assigned tasks and completion action. |
| `AuthPage.jsx` | Sign-in view | Signs in admin and worker accounts; there is no client signup or client login. |

The detail routes cover Events, Bookings, Clients, and Workers. There is no separate Task detail route. The shared search filters module lists; task status filters are admin-only.

### `src/utils/` — reusable helpers and date values

| File | Responsibility |
|---|---|
| `formatters.js` | Exports three reusable formatting functions: `money(value)` formats whole-dollar US currency; `shortDate(value)` formats a date as abbreviated month/day; `longDate(value)` includes the year. Date strings are parsed at midday to reduce local timezone date shifts. |
| `workspace.js` | Exports two date constants: `today` as an ISO `YYYY-MM-DD` value and `todayLabel` as an uppercase localized weekday/month/day/year label. Pages use these for upcoming-event selection, defaults, and the dashboard heading. These are computed when the module loads, not functions that recalculate on every call. |

There are **three callable utility functions** in `src/utils` and **two exported date constants**. There are no utility functions in `workspace.js`.

### Main data and interaction flow

1. `main.jsx` mounts `App`; `App.jsx` enables browser routing and renders `AppLayout`.
2. `AppLayout` checks the current session and displays role-specific navigation.
3. Each page uses its module hook; the hook calls the API and owns data operations and derived list state.
4. Admin forms call protected REST endpoints. The API stores workspace records in MongoDB.
5. Worker task reads are filtered by the authenticated worker identity; completion is validated by the backend.

IDs for new records are generated by the backend using UUIDs. Client/event display names are resolved in module hooks. If a referenced record is missing, the UI displays an “Unknown” label.

### Demo-specific behavior and limits

- `today` is generated from UTC via `toISOString()`, while `todayLabel` uses the browser's locale/timezone. Near local midnight these can refer to different calendar dates.
- Event, booking, and task date defaults use `today`.
- The shared search field is not a universal search: only the Events, Bookings, and Clients routes consume it.
- The models restrict deleting clients/events with linked records. The API returns a conflict rather than leaving dangling references.
- The form performs basic browser-side checks. Workspace record bodies do not yet have shared server-side schema validation.
- Payment statuses are not payment processing. Email delivery, audit logging, backups, and production deployment configuration still need review before commercial use.

## Run it locally

1. Install Node.js 20.19+.
2. From the project root, install both dependency sets: `npm ci` and `npm ci --prefix Frontend-App`.
3. Copy `.env.example` to `.env`, then set a random `JWT_SECRET` of at least 32 characters. Set both `ADMIN_EMAIL` and `ADMIN_PASSWORD` if you want the API to create an administrator at startup.
4. In one terminal run `npm run dev:api`; in another, run `npm run dev --prefix Frontend-App`. The API defaults to port 4000 and Vite to port 5173; Vite proxies `/api` requests to the API.
5. Open Vite's printed URL. Validate the frontend with `npm run build --prefix Frontend-App` and `npm run lint --prefix Frontend-App`. The backend currently has no build or test script.

## React from the beginning

### What React does

A React app is a tree of components. A component is usually a JavaScript function that returns JSX. JSX resembles HTML but lets you put JavaScript expressions inside braces. For example, `<Stat value={events.length} />` creates a component and passes it a prop. Props are read-only inputs from a parent. Components should render from their inputs; event handlers perform user-requested changes.

When React state changes, React runs the component again and updates the parts of the page whose output changed. You normally do not query the page and manually replace text. Keep data as JavaScript values, update the value, and let React render it.

### State, props, and derived values

- **State** is a component's changing memory, such as the open dialog, current filter, or event records.
- **Props** are values passed from a parent to a child, such as a status label or an `onSave` callback.
- **Derived data** is calculated from existing state, such as filtered events or a count of incomplete tasks. Do not store a second copy when it can be calculated; duplicate state can become inconsistent.
- **State is a snapshot.** A handler sees the state from the render that created it. When the next value depends on the previous one, use the setter form `setCount(count => count + 1)`.
- **Do not mutate state.** Make a new array or object with `map`, `filter`, spread syntax, or another immutable operation, then call the setter.
- **Keep state local to its responsibility.** Module hooks own server data and record operations; pages render that data and keep only view-specific state.

Server data is cached by React Query and updated through module hooks. Reusable forms use React Hook Form. Validation happens before saving, and deletes use a browser confirmation dialog.

### The Hooks used here

Hooks are React functions that let function components use React features. Call them at the top level of a function component or another custom Hook, in the same order on every render. Do not call Hooks inside a condition, loop, event handler, or ordinary nested function.

- **`useState`**: local state. Used for search, selected filter, modal, and transient message. If next state depends on old state, pass an updater function.
- **`useEffect`**: synchronize with something outside React. An Effect is not the default way to calculate a value from props or state. Effects may need cleanup for timers, subscriptions or listeners.
- **`useMemo`**: cache derived list calculations where useful; it is an optimization, not required for correctness.

### Other built-in React Hooks: what they are for

React's official Hooks reference is the source of truth; the exact API set can grow with React releases. The following explains the current built-in families for a beginner:

- **`useContext`** reads a value provided by a parent Context provider. Useful for app-wide theme or current user when many layers need it; avoid turning every value into global context.
- **`useReducer`** manages related state through a reducer function and action objects. It can make complex transitions easier to inspect. This small mock app can use `useState` because its updates are straightforward.
- **`useRef`** holds a value that persists across renders without causing a rerender. Commonly used to focus an input or access a DOM element. It is not a replacement for visible UI state.
- **`useCallback`** caches a function identity. Use when a measured child-render or dependency issue needs it, not automatically on every handler.
- **`useId`** creates stable IDs for associating labels and controls in accessible components. Do not use it for list keys or business record IDs.
- **`useTransition`** marks a non-urgent state update so urgent interaction can stay responsive. It does not make slow code intrinsically faster.
- **`useDeferredValue`** lets a slower UI use a deferred version of a fast-changing value, such as a large search result list.
- **`useSyncExternalStore`** subscribes React to an external store. Prefer it when integrating a store library or browser-managed external state with a subscription API.
- **`useActionState`** tracks state returned by an Action, including pending/result state, especially in action-based forms.
- **`useOptimistic`** lets an interface show an optimistic value while an Action is pending. It is most helpful when a server response is expected.
- **`useEffectEvent`** separates non-reactive event logic used from an Effect in supported React versions. Consult the React docs for restrictions and version support.
- **`use`** reads a Promise or Context in supported React patterns. Unlike ordinary Hooks, it has special placement rules; follow its official reference.
- **`useLayoutEffect`** runs before browser paint for layout measurements that must not flicker. Prefer `useEffect` unless pre-paint measurement is necessary.
- **`useInsertionEffect`** is for CSS-in-JS library internals, not everyday application logic.
- **`useDebugValue`** labels custom Hook values in React DevTools; mainly useful for reusable library Hooks.

Older APIs such as `useMutableSource` were experimental/deprecated and should not be learned for new app code. Some APIs are version-specific. Check the official React reference for the installed React version before adopting a newer Hook.

### Events and forms

An event handler runs because a person acted: `onClick`, `onChange` or `onSubmit`. A form's submit handler should call `preventDefault()` when saving in a single-page app, validate its values, then update state. Labels should describe inputs. Show validation beside the field or in a clearly announced error message. Use native input types such as `email`, `date`, and `number` where useful. Do not use a placeholder as the only label.

### Lists, keys, and conditional UI

Use `.map()` to render a collection. Give each sibling a stable key, usually its record ID, so React can track the right item when rows change. Do not use array position as a key when records can be inserted, removed, or reordered. Use a conditional expression or `&&` to display loading, empty, or error states. A visible empty state helps the person understand what to do next.

### Routing

React Router uses URL paths to choose a page. `<BrowserRouter>` enables browser history navigation; `<Routes>` and `<Route>` map paths to page components. `useNavigate()` moves to a route after an action; `useLocation()` reads the current path. A production static host must be configured to return `index.html` for app routes such as `/events`, otherwise refreshing a nested URL may return a 404.

## Data model and relationships

- A **Client** has contact details and can have many events and bookings.
- An **Event** belongs to a client and has a date, venue, status, category, guest count and budget.
- A **Booking** points to both a client and an event, and tracks guest count, amount, payment and booking status.
- A **Worker** profile may link to one worker-role **User** login account.
- A **Task** belongs to an event and a worker, and tracks a description, due date, priority and status.

IDs connect the records stored in MongoDB. Admins must reassign a worker's tasks before deleting that worker. Workers can only read their assigned tasks and can complete them once; the backend enforces this rule.

## API and persistence: important distinction

The frontend uses `src/hooks/apiClient.js` and module hooks to call the Express API with cookies included. Login sets the `gather_session` HttpOnly cookie in `Backend-API/src/middleware/authCookie.js`; logout clears it and increments the account's token version. `Backend-API/src/services/jwtService.js` signs and verifies JWTs, while `Backend-API/src/middleware/authMiddleware.js` centralizes role and route authorization. Only `admin` and `worker` are login roles; Client records remain available to admins as business data. A Worker profile links to a worker-role User by `Worker.userId`; worker passwords are stored as bcrypt hashes in `User.passwordHash` and are managed separately from the Worker form. The admin account is bootstrapped from environment variables.

Copy the repository `.env.example` to `.env`, set a random `JWT_SECRET` of at least 32 characters, and provide `ADMIN_EMAIL` plus a unique `ADMIN_PASSWORD` of at least 12 characters. The first server start creates that administrator; changing these values later does not change an existing account's password. Keep `.env` private and use HTTPS in production so the cookie's `Secure` flag is enabled.

## Page guide

- **Overview**: KPI counts, event status distribution, activity trend, upcoming events, recent booking activity and task progress.
- **Events**: searchable, filterable and sortable list; create, edit and delete; detail page links bookings and tasks.
- **Bookings**: linked client/event, guest count, amount, payment and status; detail, edit, cancel-by-status and delete flows.
- **Calendar**: month/week view; selecting an event opens its detail page.
- **Clients**: searchable directory, contact cards, upcoming activity and a client profile with its events and bookings.
- **Workers**: admin-only worker directory and CRUD; task assignment requires a linked worker login.
- **Tasks**: admins assign tasks to workers and events; workers see only their own tasks and can complete them once.

## Accessibility and responsive behavior

The UI uses real buttons for actions, labels for form fields, names for icon-only buttons, visible focus rings, readable text sizes, text labels alongside status color, and a reduced-motion media query. The sidebar becomes a dismissible mobile drawer; tables scroll horizontally when the screen is too narrow. Review the finished app with keyboard navigation and a screen reader before production. Verify contrast for all states and test at mobile widths; CSS alone does not prove accessibility.

## Practical next steps

1. As the app grows, group related pages and data operations into feature folders while keeping shared UI and data structures reusable.
2. Add automated checks for create/edit validation, filtering, status updates and persistence.
3. Add linked-record deletion rules and a reset-data action.
4. Add account recovery, audit logging and deployment-specific monitoring before production use.

## Research and technical references

1. React, **Built-in React Hooks**: https://react.dev/reference/react/hooks
2. React, **State: A Component's Memory**: https://react.dev/learn/state-a-components-memory
3. React, **useState**: https://react.dev/reference/react/useState
4. React, **useEffect**: https://react.dev/reference/react/useEffect
5. React, **Rules of Hooks**: https://react.dev/warnings/invalid-hook-call-warning
6. Vite, **Getting Started**: https://vite.dev/guide/
7. React Router, **Declarative Routing**: https://reactrouter.com/start/declarative/routing
8. Tailwind CSS, **Install with Vite**: https://tailwindcss.com/docs/installation/using-vite
9. Tailwind CSS, **Theme Variables**: https://tailwindcss.com/docs/theme
10. Tailwind CSS, **Responsive Design**: https://tailwindcss.com/docs/responsive-design
11. Recharts, **Introduction**: https://recharts.org/en-US/guide
12. FullCalendar React, **React Component**: https://fullcalendar.io/docs/react
13. Cvent, **Event Management Software Features**: https://www.cvent.com/en/event-management-software/features

The framework references explain technical behavior; Cvent's product feature page is competitive product research. The proposed information hierarchy and visual decisions above are our design synthesis, not claims that a particular layout is industry-proven.
