import { ChangeEvent, FormEvent } from "react";
import { ContactForm, ValidationErrors } from "../lib/types";
import { inputClassName, primaryButtonClassName } from "../lib/formStyles";
import Spinner from "./Spinner";

type ContactCreateFormProps = {
  form: ContactForm;
  errors: ValidationErrors;
  onFieldChange: (field: keyof ContactForm, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  isSubmitting: boolean;
};

export function ContactCreateForm({
  form,
  errors,
  onFieldChange,
  onSubmit,
  isSubmitting,
}: ContactCreateFormProps) {
  const handleChange =
    (field: keyof ContactForm) => (event: ChangeEvent<HTMLInputElement>) => {
      onFieldChange(field, event.target.value);
    };

  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">
        Create Contact
      </h2>

      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              className="mb-1 block text-sm font-medium text-slate-700"
              htmlFor="create-first-name"
            >
              First name
            </label>
            <input
              id="create-first-name"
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
              htmlFor="create-last-name"
            >
              Last name
            </label>
            <input
              id="create-last-name"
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
              htmlFor="create-email"
            >
              Email
            </label>
            <input
              id="create-email"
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
              htmlFor="create-phone"
            >
              Phone
            </label>
            <input
              id="create-phone"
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

        <button
          type="submit"
          className={primaryButtonClassName}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <Spinner />
              Creating (20s delay)…
            </span>
          ) : (
            "Create contact"
          )}
        </button>
      </form>
    </section>
  );
}

export default ContactCreateForm;
