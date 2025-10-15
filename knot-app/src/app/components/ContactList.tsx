import { Contact } from "../lib/types";
import { secondaryButtonClassName } from "../lib/formStyles";
import Spinner from "./Spinner";

type ContactListProps = {
  contacts: Contact[];
  selectedContactId: number | null;
  onSelect: (id: number) => void;
  onRefresh: () => Promise<void> | void;
  loading: boolean;
  error: string | null;
};

export function ContactList({
  contacts,
  selectedContactId,
  onSelect,
  onRefresh,
  loading,
  error,
}: ContactListProps) {
  const handleRefresh = () => {
    void onRefresh();
  };

  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Contacts</h2>
        <button
          type="button"
          className={secondaryButtonClassName}
          onClick={handleRefresh}
          disabled={loading}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Spinner tone="dark" />
              Refreshing…
            </span>
          ) : (
            "Refresh"
          )}
        </button>
      </div>

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      {loading ? (
        <p className="text-sm text-slate-500">Loading contacts…</p>
      ) : contacts.length === 0 ? (
        <p className="text-sm text-slate-500">No contacts yet.</p>
      ) : (
        <ul className="flex max-h-96 flex-col gap-2 overflow-y-auto pr-2">
          {contacts.map((contact) => {
            const isActive = contact.id === selectedContactId;
            return (
              <li key={contact.id}>
                <button
                  type="button"
                  onClick={() => onSelect(contact.id)}
                  className={`w-full rounded-lg border px-4 py-3 text-left transition ${
                    isActive
                      ? "border-indigo-600 bg-indigo-50 text-indigo-900 shadow-sm"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-200 hover:bg-indigo-50"
                  }`}
                >
                  <p className="text-sm font-semibold">
                    {contact.first_name} {contact.last_name}
                  </p>
                  <p className="text-xs text-slate-500">{contact.email}</p>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default ContactList;
