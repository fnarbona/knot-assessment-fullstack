import { ChangeEvent, FormEvent } from "react";
import { Contact, ContactForm, ValidationErrors } from "../lib/types";
import {
  dangerButtonClassName,
  inputClassName,
  primaryButtonClassName,
} from "../lib/formStyles";
import Spinner from "./Spinner";
import { formatDateTime } from "../lib/utils";

type ContactEditorProps = {
  contact: Contact | null;
  form: ContactForm;
  errors: ValidationErrors;
  onFieldChange: (field: keyof ContactForm, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onDelete: () => Promise<void> | void;
  isSaving: boolean;
  isDeleting: boolean;
  deleteError: string | null;
};

export function ContactEditor({
  contact,
  form,
  errors,
  onFieldChange,
  onSubmit,
  onDelete,
  isSaving,
  isDeleting,
  deleteError,
}: ContactEditorProps) {
  const handleChange =
    (field: keyof ContactForm) => (event: ChangeEvent<HTMLInputElement>) => {
      onFieldChange(field, event.target.value);
    };

  const handleDelete = () => {
    void onDelete();
  };

  if (!contact) {
    return (
      <section className="rounded-xl bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">
          Select a contact from the list to view and edit their details.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          Contact Details
        </h2>
        <p className="text-xs text-slate-500">
          Updated {formatDateTime(contact.updated_at)}
        </p>
      </div>

      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              className="mb-1 block text-sm font-medium text-slate-700"
              htmlFor="edit-first-name"
            >
              First name
            </label>
            <input
              id="edit-first-name"
              name="first_name"
              value={form.first_name}
              onChange={handleChange("first_name")}
              className={inputClassName}
              required
            />
            {errors.first_name?.map((error) => (
              <p key={error} className="mt-1 text-xs text-rose-600">
                {error}
              </p>
            ))}
          </div>

          <div>
            <label
              className="mb-1 block text-sm font-medium text-slate-700"
              htmlFor="edit-last-name"
            >
              Last name
            </label>
            <input
              id="edit-last-name"
              name="last_name"
              value={form.last_name}
              onChange={handleChange("last_name")}
              className={inputClassName}
              required
            />
            {errors.last_name?.map((error) => (
              <p key={error} className="mt-1 text-xs text-rose-600">
                {error}
              </p>
            ))}
          </div>

          <div className="sm:col-span-2">
            <label
              className="mb-1 block text-sm font-medium text-slate-700"
              htmlFor="edit-email"
            >
              Email
            </label>
            <input
              id="edit-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange("email")}
              className={inputClassName}
              required
            />
            {errors.email?.map((error) => (
              <p key={error} className="mt-1 text-xs text-rose-600">
                {error}
              </p>
            ))}
          </div>

          <div className="sm:col-span-2">
            <label
              className="mb-1 block text-sm font-medium text-slate-700"
              htmlFor="edit-phone"
            >
              Phone
            </label>
            <input
              id="edit-phone"
              name="phone"
              value={form.phone}
              onChange={handleChange("phone")}
              className={inputClassName}
              required
            />
            {errors.phone?.map((error) => (
              <p key={error} className="mt-1 text-xs text-rose-600">
                {error}
              </p>
            ))}
          </div>
        </div>

        {errors.form?.map((error) => (
          <p key={error} className="text-sm text-rose-600">
            {error}
          </p>
        ))}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className={primaryButtonClassName}
            disabled={isSaving}
          >
            {isSaving ? (
              <span className="flex items-center gap-2">
                <Spinner />
                Saving…
              </span>
            ) : (
              "Save changes"
            )}
          </button>
          <button
            type="button"
            className={dangerButtonClassName}
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <span className="flex items-center gap-2">
                <Spinner />
                Deleting…
              </span>
            ) : (
              "Delete contact"
            )}
          </button>
          {deleteError ? (
            <p className="text-sm text-rose-600">{deleteError}</p>
          ) : null}
        </div>
      </form>
    </section>
  );
}

export default ContactEditor;
