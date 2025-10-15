# Knot Contacts Frontend (Next.js 15)

This directory hosts the React client for the Contacts assessment. It consumes
the Laravel API, renders the contact list/detail panes, displays edit history,
and listens to the Server-Sent Events feed for realtime updates.

## Prerequisites

- Node.js 20+
- Backend API running from `../knot-server` (see that README for setup)

## Environment

Copy the example env file if you want to point at a non-default backend:

```bash
cp .env.example .env
```

Then edit `NEXT_PUBLIC_API_BASE_URL` as needed. If you omit the file, the app
falls back to `http://localhost:8000/api`.

## Run the app

```bash
cd knot-app
npm install
npm run dev
```

Open http://localhost:3000 to use the interface.

### What you'll see

- Left sidebar: contact list with manual refresh button (realtime updates also
  keep it fresh).
- Center pane: edit form with validation, delete action, loading spinners for
  long-running operations (e.g., delayed create endpoint).
- Right pane: change history with diffs and timestamps.
- Header pill shows SSE connection state (connecting, connected, retrying).

## Linting

```bash
npm run lint
```

## Evaluation Checklist

| Behaviour | Where to see it |
| --- | --- |
| Create/update/delete contacts | Forms inside the UI; API calls hit `/api/contacts` |
| Unique e-mail validation | Try submitting duplicate e-mails; errors render inline |
| 20 s simulated delay | Create submission button shows spinner with caveat |
| History tracking | Change History section in UI; also `/api/contacts/{id}/history` |
| Realtime updates | Open two browser tabs; edits in one appear instantly in the other thanks to SSE |
