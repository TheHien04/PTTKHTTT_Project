# ACCI exam operations workspace

The workspace is served by a small Python/SQLite application service. The browser interface remains dependency-free, with editable source grouped by feature.

## Source map

```text
prototype/
├── index.html                  # App shell, sign-in screen and accessible dialogs
├── styles.css                  # CSS entry point; imports the ordered layers below
├── dist/app.bundle.js          # Generated browser bundle; do not edit directly
├── assets/
│   ├── branding/favicon.svg
│   └── illustrations/           # Mimo and the exam-centre cutaway illustration
└── src/
    ├── css/                    # Tokens, shell, forms, illustrations and refinements
    └── js/
        ├── core.js              # Shared state, business rules and API client
        ├── shell.js             # Authenticated profile, routes, search and tables
        ├── i18n.js              # Language switching and translation runtime
        ├── i18n/messages.js     # Vietnamese/English interface copy
        ├── app.js               # Session startup, sign-in and API loading
        └── views/               # One file per business area
            ├── overview.js
            ├── registration.js
            ├── payments.js
            ├── schedule.js
            ├── extensions.js
            ├── results.js
            └── administration.js

backend/
├── server.py                   # HTTP service, sessions, role checks and SQLite access
├── seed_state.json             # Initial records, including a completed result and certificate
└── data/                       # Created at runtime; SQLite database is ignored by Git
```

The visual system uses a three-layer palette, a quiet institutional workspace, a custom ACCI identity, and the original Mimo/architecture illustrations. It applies the references as design principles: clear audience and workflow paths, approachable character, visible action history, and strong product imagery. It does not copy the sites' layouts or assets.

## Edit and run

1. Edit JavaScript in `src/js/` and styles in `src/css/`.
2. From the project root, run `npm ci` once. Then use `npm run prototype:bundle` to rebuild `prototype/dist/app.bundle.js`, `npm run dev` for Vite, or `npm run build` for a static build in `dist/web`.
3. Start the local API from the project root with `python3 backend/server.py`. Vite serves the UI at `http://127.0.0.1:5173` and proxies `/api` to port 8000; direct local service mode serves both at `http://127.0.0.1:8000`.
4. For a container run, use `docker compose up --build` from the project root. The container uses Node 26.14/Vite 8.4 for the web build, Python 3.15.3 for the service, runs as a non-root user and binds only to loopback. Data is stored in the named `acci_data` volume.

Vite is the current web build/dev server; the existing app source remains plain JavaScript during incremental modernization. The local Python service uses only the standard library and stores workspace data in SQLite.

## Implementation boundary

The local service authenticates five staff accounts, stores session tokens server-side, persists workspace state in SQLite, scopes state reads and write permissions by role, stamps new activity events with the authenticated staff member, and rejects stale writes using a revision number. Administrators can create accounts, change roles, reset passwords, and activate or disable staff; account changes revoke existing sessions. API checks protect result/certificate eligibility and delivery transitions. The initial data includes a completed exam result and a passing certificate awaiting handover, so the certificate workflow has a record to review immediately.

This local service is separate from the PostgreSQL target design in `database/schema.sql`; it does not integrate with payment providers, exam boards, email or couriers. Classroom credentials are for local project review and must be replaced before an internet-facing deployment. See [`../backend/README.md`](../backend/README.md) for account roles, credentials and first-run behavior, and [`../docs/technology-modernization.md`](../docs/technology-modernization.md) for the researched technology and regional integration decisions.

## Browser review captures

The Results & certificates screen was captured after signing in with seeded records at these viewport sizes:

- [Desktop — 1440×1000](screenshots/results-desktop.png)
- [Tablet — 768×1024](screenshots/results-tablet.png)
- [Mobile — 390×844](screenshots/results-mobile.png)

The document width matched the viewport in all three captures; the results table remains horizontally scrollable within its panel on narrow screens.
