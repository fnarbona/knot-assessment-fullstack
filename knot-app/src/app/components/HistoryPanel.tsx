import { Contact, ContactHistoryEntry } from "../lib/types";
import { formatDateTime } from "../lib/utils";

type HistoryPanelProps = {
  selectedContact: Contact | null;
  entries: ContactHistoryEntry[];
  loading: boolean;
  error: string | null;
};

export function HistoryPanel({
  selectedContact,
  entries,
  loading,
  error,
}: HistoryPanelProps) {
  if (!selectedContact) {
    return (
      <section className="rounded-xl bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">
          Pick a contact to inspect their edit history.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-900">
          Change History
        </h2>
        {loading ? (
          <span className="text-xs text-slate-500">Loading…</span>
        ) : (
          <span className="text-xs text-slate-500">
            {entries.length} entr{entries.length === 1 ? "y" : "ies"}
          </span>
        )}
      </div>

      {error ? (
        <p className="text-sm text-rose-600">{error}</p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-slate-500">
          No changes recorded for this contact yet.
        </p>
      ) : (
        <ul className="flex max-h-96 flex-col gap-4 overflow-y-auto pr-2">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="rounded-lg border border-slate-200 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${
                      entry.action === "created"
                        ? "bg-emerald-100 text-emerald-700"
                        : entry.action === "updated"
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {entry.action}
                  </span>
                  <span className="text-xs text-slate-500">
                    {formatDateTime(entry.recorded_at)}
                  </span>
                </div>
              </div>

              {entry.changes && Object.keys(entry.changes).length > 0 ? (
                <dl className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                  {Object.entries(entry.changes).map(([field, diff]) => (
                    <div key={field}>
                      <dt className="font-medium text-slate-700">{field}</dt>
                      <dd>
                        {diff.before ?? "—"} →{" "}
                        <span className="font-semibold text-slate-900">
                          {diff.after ?? "—"}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-3 text-sm text-slate-600">
                  Snapshot: {entry.snapshot.first_name}{" "}
                  {entry.snapshot.last_name} • {entry.snapshot.email} •{" "}
                  {entry.snapshot.phone}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default HistoryPanel;
