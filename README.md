# Knot Contacts Assessment

Full-stack contacts manager built for the Knot interview assessment. The app
includes a Laravel 12 API with audit history and realtime event streaming, plus
a Next.js 15 client that consumes those endpoints.

## Repository structure

```
├── knot-server   # Laravel API (PHP 8.2+)
└── knot-app      # Next.js frontend (Node 20+)
```

Each sub-project has its own README with detailed setup notes. The short
version:

1. **Backend** (`knot-server`)
   ```bash
   cd knot-server
   cp .env.example .env
   composer install
   php artisan key:generate
   php artisan migrate
   php artisan serve --host=0.0.0.0 --port=8000
   ```
   Optional for faster testing: `CONTACT_CREATION_DELAY=0` in `.env`.

2. **Frontend** (`knot-app`)
   ```bash
    cd knot-app
    npm install
    npm run dev
   ```
   The client expects the API at `http://localhost:8000/api`. Override via
   `NEXT_PUBLIC_API_BASE_URL` in `.env.local` if needed.

## Smoke test

1. Visit http://localhost:3000.
2. Create a contact (note: creation response intentionally waits 20 s unless
   the env override is applied).
3. Open a second tab/window; update or delete the contact from either tab to
   observe realtime sync via Server-Sent Events.
4. Inspect the Change History panel to confirm audit entries appear.

## Automated checks

```bash
# Laravel feature tests
cd knot-server
php artisan test

# ESLint for the frontend
cd knot-app
npm run lint
```

## Tuning realtime behaviour

The SSE stream keeps a PHP worker open for its duration. If you need quicker turnover (for example when running on the single-threaded `php artisan serve`), shorten these settings in `knot-server/.env`:

```
CONTACT_EVENT_STREAM_DURATION=10   # seconds to hold the stream open (default 30)
CONTACT_EVENT_STREAM_KEEP_ALIVE=5  # heartbeat frequency (default 10)
```

Lower values mean the client reconnects more often but free workers sooner. For best throughput run the API behind PHP-FPM, Herd, Valet, or Octane so concurrent requests can share a worker pool.
