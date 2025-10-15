"use client";

import ContactCreateForm from "./components/ContactCreateForm";
import ContactEditor from "./components/ContactEditor";
import ContactList from "./components/ContactList";
import HistoryPanel from "./components/HistoryPanel";
import StreamStatusBadge from "./components/StreamStatusBadge";
import useContactsDashboard from "./hooks/useContactsDashboard";

export default function Home() {
  const {
    contacts,
    loadingContacts,
    contactsError,
    refreshContacts,
    selectedContactId,
    selectContact,
    selectedContact,
    streamStatus,
    createForm,
    updateCreateForm,
    createErrors,
    handleCreate,
    isCreating,
    editForm,
    updateEditForm,
    updateErrors,
    handleUpdate,
    isUpdating,
    handleDelete,
    isDeleting,
    deleteError,
    history,
    historyLoading,
    historyError,
  } = useContactsDashboard();

  return (
    <div className="min-h-screen bg-slate-100 pb-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 pt-12">
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold text-slate-900">
            Contact Directory
          </h1>
          <p className="text-sm text-slate-600">
            Manage contacts, track every change, and watch real-time updates roll in.
          </p>
          <StreamStatusBadge status={streamStatus} />
        </header>

        <section className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <aside className="flex flex-col gap-6">
            <ContactList
              contacts={contacts}
              selectedContactId={selectedContactId}
              onSelect={(id) => selectContact(id)}
              onRefresh={refreshContacts}
              loading={loadingContacts}
              error={contactsError}
            />

            <ContactCreateForm
              form={createForm}
              errors={createErrors}
              onFieldChange={updateCreateForm}
              onSubmit={handleCreate}
              isSubmitting={isCreating}
            />
          </aside>

          <main className="flex flex-col gap-6">
            <ContactEditor
              contact={selectedContact}
              form={editForm}
              errors={updateErrors}
              onFieldChange={updateEditForm}
              onSubmit={handleUpdate}
              onDelete={handleDelete}
              isSaving={isUpdating}
              isDeleting={isDeleting}
              deleteError={deleteError}
            />

            <HistoryPanel
              selectedContact={selectedContact}
              entries={history}
              loading={historyLoading}
              error={historyError}
            />
          </main>
        </section>
      </div>
    </div>
  );
}
