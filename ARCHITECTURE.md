# Contacts Architecture Overview

This document captures how the assessment project is structured end-to-end,
with extra focus on the Laravel backend that drives persistence, auditing, and
realtime notifications.

## High-level topology

```
┌────────────────────────┐        HTTP(S) + JSON         ┌───────────────────────┐
│ Next.js client (React) │ ───────────────────────────▶  │ Laravel API (PHP 8.2) │
│ • Contact list & forms │                               │ • REST + SSE routes   │
│ • EventSource stream   │ ◀──────── SSE stream ──────── │ • Business logic      │
└────────────────────────┘                               └──────────┬────────────┘
                                                                    │
                                                                    ▼
                                                           ┌────────────────────┐
                                                           │ MySQL / SQLite DB  │
                                                           │ • contacts         │
                                                           │ • contact_histories│
                                                           │ • contact_events   │
                                                           └────────────────────┘
```

## Backend building blocks

| Piece | Location | Responsibility |
| --- | --- | --- |
| `routes/api.php` | `knot-server/routes/api.php` | Declares RESTful resource routes plus history and SSE endpoints. |
| `ContactController` | `app/Http/Controllers/Api/ContactController.php` | CRUD entry point; enforces validation, intentional create delay, and serialisation. |
| Request objects | `app/Http/Requests/*` | Centralised validation rules for create/update actions. |
| Resources | `app/Http/Resources/*` | Shape API responses, guarantee consistent casing and timestamp serialisation. |
| `ContactObserver` | `app/Observers/ContactObserver.php` | Hooks into Eloquent lifecycle events, produces history snapshots and SSE payloads. |
| `ContactEventStreamController` | `app/Http/Controllers/Api/ContactEventStreamController.php` | Streams events via Server-Sent Events, supports replay via `Last-Event-ID`. |
| Database migrations | `database/migrations/*contact*` | Define storage tables for contacts, their history, and real-time event log. |

## Data model

| Table | Key columns | Notes |
| --- | --- | --- |
| `contacts` | `id`, `first_name`, `last_name`, `email`, `phone`, timestamps | Core contact record; `email` is globally unique. |
| `contact_histories` | `contact_id`, `action`, `snapshot`, `changes`, `recorded_at` | JSON snapshot captures full state; `changes` holds per-field diffs when available. |
| `contact_events` | `contact_id`, `type`, `payload`, timestamps | Stores SSE-friendly messages (`contact.created`, `contact.updated`, `contact.deleted`). Enables replay for late subscribers. |

The history and events tables deliberately duplicate portions of the contact
payload so the system can answer “what happened?” even if the base contact is
deleted later.

## Request workflow

1. **HTTP request** arrives at Laravel via `routes/api.php`.
2. **Controller** receives a typed request object (`StoreContactRequest` or
   `UpdateContactRequest`) which validates and normalises payloads.
3. **Eloquent model** (`Contact`) persists the data. When a contact is mutated,
   the registered `ContactObserver` fires.
4. **Observer**:
   - Builds a canonical snapshot (`buildSnapshot`)
   - Computes diffs for updates
   - Writes an entry to `contact_histories`
   - Writes a ready-to-emit message to `contact_events`
5. **HTTP response** returns a `ContactResource`, ensuring consistent JSON
   shape and ISO timestamps.

The POST endpoint intentionally blocks for `CONTACT_CREATION_DELAY` seconds
(`config/app.php`), simulating a saturated backend. Other operations return
immediately.

## Realtime distribution loop

```
Contact update ─▶ ContactObserver ─▶ contact_events row ─▶ SSE loop ─▶ Browser EventSource
```

* The SSE controller polls the `contact_events` table inside a loop, emitting
  each new event as a chunked response (`text/event-stream`) before flushing the
  buffer.
* Clients reconnect every `CONTACT_EVENT_STREAM_DURATION` seconds (default 30).
  They provide `Last-Event-ID`, allowing the controller to resume from the last
  persisted row and avoid missing updates.
* Each event payload includes:
  - `action` (`created`, `updated`, `deleted`)
  - `contact` full snapshot
  - Optional `changes` diff map
  - `recorded_at` ISO timestamp
* Once the SSE data lands in the browser, the React side merges the contact into
  its local store and, if the selected contact matches, re-requests the history
  endpoint for the freshest audit trail.

## Error handling & validation

- All fields are required; emails must be valid (`email:rfc`) and unique.
- Validation errors surface as standard Laravel JSON 422 responses. The React
  client inspects the `errors` bag and renders inline messages.
- The delete endpoint returns HTTP 204 with an empty response body.
- When the SSE stream encounters an error (network interruption, server restart),
  the browser automatically reconnects after a few seconds—this behaviour is
  controlled by the `retry` hint emitted at the start of each stream.

## Testing strategy

Feature tests (`tests/Feature/ContactApiTest.php`) exercise:

- Contact creation with history/event side-effects.
- Update diff generation.
- Uniqueness guard on `email`.
- Deletion workflow.
- History endpoint output shape.

Tests run with an in-memory SQLite database (`phpunit.xml`), so they are fast
and isolated.

## Extensibility notes

- Moving to WebSockets/Broadcasting: Because lifecycle hooks already create
  structured events, switching to Laravel Echo or a queue-based broadcaster
  would mainly involve dispatching jobs instead of storing rows in
  `contact_events`.
- Soft deletes: enabling `SoftDeletes` on `Contact` would allow the observer to
  capture additional context (restores, etc.) with minimal changes.
- Granular history pruning: implement a scheduled command that archives older
  `contact_events` while keeping `contact_histories` for compliance.

This architecture keeps the Laravel backend authoritative: it validates data,
audits every change, and supplies the realtime feed, while the React client
focuses on rendering and UX.
