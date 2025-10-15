export type Contact = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  created_at: string | null;
  updated_at: string | null;
};

export type ContactForm = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
};

export type ValidationErrors = Record<string, string[]>;

export type ContactHistoryEntry = {
  id: number;
  action: "created" | "updated" | "deleted";
  snapshot: Contact;
  changes?: Record<string, { before: string | null; after: string | null }> | null;
  recorded_at: string;
};

export type ContactEventMessage = {
  id: number;
  type: string;
  payload: {
    action: "created" | "updated" | "deleted";
    contact: Contact;
    changes?: Record<string, { before: string | null; after: string | null }> | null;
    recorded_at: string;
  };
};

export type StreamStatus = "connecting" | "open" | "error";
