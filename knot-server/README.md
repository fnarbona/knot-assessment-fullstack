# Knot Contacts Backend (Laravel 12)

This directory contains the Laravel API that powers the Contacts assessment. It
exposes CRUD endpoints with validation, audit history, and a Server-Sent Events
stream so the React client stays in sync in real time.

## Quick start

```bash
# From the repo root
cd knot-server

cp .env.example .env         # optional if not already created
composer install
php artisan key:generate

# (Optional) shorten the demo delay during local testing
echo "CONTACT_CREATION_DELAY=0" >> .env

php artisan migrate
php artisan serve --host=0.0.0.0 --port=8000
```

The API is now available at `http://localhost:8000`. See the *Endpoints*
section for the full list.

## Configuration flags

| Env variable | Default | Purpose |
| --- | --- | --- |
| `CONTACT_CREATION_DELAY` | `20` | Artificial delay (seconds) applied to the POST `/contacts` response. Set to `0` for day-to-day development. |
| `CONTACT_EVENT_STREAM_DURATION` | `30` | Seconds the SSE controller keeps a stream open before clients reconnect. Lower this if you want workers to free up sooner. |
| `CONTACT_EVENT_STREAM_KEEP_ALIVE` | `10` | Seconds between heartbeat comments so proxies know the stream is alive. You can reduce this when shortening the duration. |

## Tests

```bash
php artisan test
# or
./vendor/bin/pest --testsuite=Feature
```

Feature tests live in `tests/Feature/ContactApiTest.php` and cover validation,
history diffing, and emitted events.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/contacts` | List contacts ordered by `last_name`, `first_name`. |
| `POST` | `/api/contacts` | Create a contact (20 s delayed response by default). |
| `GET` | `/api/contacts/{contact}` | Retrieve a single contact. |
| `PUT` | `/api/contacts/{contact}` | Update all fields; e-mail remains unique. |
| `DELETE` | `/api/contacts/{contact}` | Remove a contact (history retained). |
| `GET` | `/api/contacts/{contact}/history` | Return change history (latest first). |
| `GET` | `/api/contacts/events/stream` | Server-Sent Events feed for realtime updates. |

Every mutation writes to two tables:

* `contact_histories` — stores the snapshot, diff, and timestamp.
* `contact_events` — stores SSE payloads for streaming and replay.

## Tech notes

- Laravel 12, PHP 8.2+, SQlite (in-memory for tests, configurable otherwise).
- Custom `ContactObserver` captures create/update/delete events and prepares
  both history and SSE payloads.
- SSE is implemented without external queues so it can run on a single PHP
  process for the assessment; deploying behind a queue/broadcast system would be
  a straightforward next step.
- CORS (`config/cors.php`) allows `http://localhost:3000` and `:5173` for the
  React client.
