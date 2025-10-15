import { Contact, ValidationErrors } from "./types";

export const sortContacts = (list: Contact[]): Contact[] =>
  [...list].sort((a, b) => {
    const last = a.last_name.localeCompare(b.last_name);
    if (last !== 0) {
      return last;
    }

    return a.first_name.localeCompare(b.first_name);
  });

export const formatDateTime = (value?: string | null): string =>
  value ? new Date(value).toLocaleString() : "—";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const extractValidationErrors = (
  value: unknown,
): ValidationErrors | undefined => {
  if (!isRecord(value) || !("errors" in value)) {
    return undefined;
  }

  const errorsCandidate = (value as Record<string, unknown>).errors;

  if (!isRecord(errorsCandidate)) {
    return undefined;
  }

  const result: ValidationErrors = {};

  Object.entries(errorsCandidate).forEach(([field, maybeMessages]) => {
    if (!Array.isArray(maybeMessages)) {
      return;
    }

    const messages = maybeMessages.filter(
      (message): message is string => typeof message === "string",
    );

    if (messages.length > 0) {
      result[field] = messages;
    }
  });

  return Object.keys(result).length > 0 ? result : undefined;
};

export const extractMessage = (value: unknown): string | undefined => {
  if (!isRecord(value) || typeof value.message !== "string") {
    return undefined;
  }

  return value.message;
};

export const isContact = (value: unknown): value is Contact => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "number" &&
    typeof value.first_name === "string" &&
    typeof value.last_name === "string" &&
    typeof value.email === "string" &&
    typeof value.phone === "string" &&
    ("created_at" in value
      ? typeof value.created_at === "string" || value.created_at === null
      : true) &&
    ("updated_at" in value
      ? typeof value.updated_at === "string" || value.updated_at === null
      : true)
  );
};

export const extractContact = (value: unknown): Contact | undefined => {
  if (!isRecord(value) || !("data" in value)) {
    return undefined;
  }

  const candidate = (value as Record<string, unknown>).data;

  if (!isContact(candidate)) {
    return undefined;
  }

  return {
    id: candidate.id,
    first_name: candidate.first_name,
    last_name: candidate.last_name,
    email: candidate.email,
    phone: candidate.phone,
    created_at:
      typeof candidate.created_at === "string" ? candidate.created_at : null,
    updated_at:
      typeof candidate.updated_at === "string" ? candidate.updated_at : null,
  };
};
