import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Contact,
  ContactEventMessage,
  ContactForm,
  ContactHistoryEntry,
  StreamStatus,
  ValidationErrors,
} from "../lib/types";
import {
  extractContact,
  extractMessage,
  extractValidationErrors,
  isContact,
  sortContacts,
} from "../lib/utils";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api";
const EVENTS_URL = `${API_BASE_URL}/contacts/events/stream`;

const emptyForm: ContactForm = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
};

export function useContactsDashboard() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [contactsError, setContactsError] = useState<string | null>(null);

  const [selectedContactId, setSelectedContactId] = useState<number | null>(
    null,
  );
  const selectedContact = useMemo(
    () => contacts.find((contact) => contact.id === selectedContactId) ?? null,
    [contacts, selectedContactId],
  );

  const [history, setHistory] = useState<ContactHistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const [createForm, setCreateForm] = useState<ContactForm>({ ...emptyForm });
  const [createErrors, setCreateErrors] = useState<ValidationErrors>({});
  const [isCreating, setIsCreating] = useState(false);

  const [editForm, setEditForm] = useState<ContactForm>({ ...emptyForm });
  const [updateErrors, setUpdateErrors] = useState<ValidationErrors>({});
  const [isUpdating, setIsUpdating] = useState(false);

  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [streamStatus, setStreamStatus] =
    useState<StreamStatus>("connecting");

  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedContactIdRef = useRef<number | null>(null);

  useEffect(() => {
    selectedContactIdRef.current = selectedContactId;
  }, [selectedContactId]);

  const fetchContacts = useCallback(async () => {
    setLoadingContacts(true);
    setContactsError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/contacts`);

      if (!response.ok) {
        throw new Error("Unable to load contacts");
      }

      const payload = await response.json();
      const fetched: Contact[] = payload.data ?? [];
      const sorted = sortContacts(fetched);

      setContacts(sorted);

      if (sorted.length === 0) {
        setSelectedContactId(null);
        return;
      }

      const currentSelection = selectedContactIdRef.current;
      const stillExists =
        currentSelection !== null &&
        sorted.some((contact) => contact.id === currentSelection);

      if (!stillExists) {
        setSelectedContactId(sorted[0].id);
      }
    } catch (error) {
      setContactsError(
        error instanceof Error ? error.message : "Unable to load contacts.",
      );
    } finally {
      setLoadingContacts(false);
    }
  }, []);

  const fetchHistory = useCallback(async (contactId: number) => {
    setHistoryLoading(true);
    setHistoryError(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/contacts/${contactId}/history`,
      );

      if (!response.ok) {
        throw new Error("Unable to load history");
      }

      const payload = await response.json();

      if (selectedContactIdRef.current === contactId) {
        setHistory(payload.data ?? []);
      }
    } catch (error) {
      if (selectedContactIdRef.current === contactId) {
        setHistoryError(
          error instanceof Error ? error.message : "Failed to load history.",
        );
      }
    } finally {
      if (selectedContactIdRef.current === contactId) {
        setHistoryLoading(false);
      }
    }
  }, []);

  const updateCreateForm = useCallback(
    (field: keyof ContactForm, value: string) => {
      setCreateForm((previous) => ({
        ...previous,
        [field]: value,
      }));
    },
    [],
  );

  const updateEditForm = useCallback(
    (field: keyof ContactForm, value: string) => {
      setEditForm((previous) => ({
        ...previous,
        [field]: value,
      }));
    },
    [],
  );

  const handleCreate = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      setCreateErrors({});
      setIsCreating(true);

      try {
        const response = await fetch(`${API_BASE_URL}/contacts`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(createForm),
        });

        let payload: unknown = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }

        if (!response.ok) {
          const validation = extractValidationErrors(payload);
          const message = extractMessage(payload);

          setCreateErrors(
            validation ?? {
              form: [message ?? "Unable to create contact."],
            },
          );

          return;
        }

        const contact = extractContact(payload);

        if (contact) {
          setContacts((previous) => {
            const without = previous.filter((item) => item.id !== contact.id);
            return sortContacts([...without, contact]);
          });
          setSelectedContactId(contact.id);
        }

        setCreateForm({ ...emptyForm });
      } catch (error) {
        setCreateErrors({
          form: [
            error instanceof Error ? error.message : "Unable to create contact.",
          ],
        });
      } finally {
        setIsCreating(false);
      }
    },
    [createForm],
  );

  const handleUpdate = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (!selectedContact) {
        return;
      }

      setUpdateErrors({});
      setIsUpdating(true);

      try {
        const response = await fetch(
          `${API_BASE_URL}/contacts/${selectedContact.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(editForm),
          },
        );

        let payload: unknown = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }

        if (!response.ok) {
          const validation = extractValidationErrors(payload);
          const message = extractMessage(payload);

          setUpdateErrors(
            validation ?? {
              form: [message ?? "Unable to update contact."],
            },
          );

          return;
        }

        const contact = extractContact(payload);

        if (contact) {
          setContacts((previous) => {
            const without = previous.filter((item) => item.id !== contact.id);
            return sortContacts([...without, contact]);
          });
        }
      } catch (error) {
        setUpdateErrors({
          form: [
            error instanceof Error ? error.message : "Unable to update contact.",
          ],
        });
      } finally {
        setIsUpdating(false);
      }
    },
    [editForm, selectedContact],
  );

  const handleDelete = useCallback(async () => {
    if (!selectedContact) {
      return;
    }

    setDeleteError(null);
    setIsDeleting(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/contacts/${selectedContact.id}`,
        {
          method: "DELETE",
        },
      );

      if (!response.ok) {
        let payload: unknown = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }

        throw new Error(
          extractMessage(payload) ?? "Unable to delete contact.",
        );
      }

      setContacts((previous) =>
        previous.filter((contact) => contact.id !== selectedContact.id),
      );

      setSelectedContactId(null);
      setHistory([]);
      setHistoryError(null);
      setHistoryLoading(false);
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "Unable to delete contact.",
      );
    } finally {
      setIsDeleting(false);
    }
  }, [selectedContact]);

  useEffect(() => {
    fetchContacts().catch(() => undefined);
  }, [fetchContacts]);

  useEffect(() => {
    if (selectedContactId) {
      fetchHistory(selectedContactId).catch(() => undefined);
    } else {
      setHistory([]);
      setHistoryError(null);
      setHistoryLoading(false);
    }
  }, [selectedContactId, fetchHistory]);

  useEffect(() => {
    if (selectedContact) {
      setEditForm({
        first_name: selectedContact.first_name,
        last_name: selectedContact.last_name,
        email: selectedContact.email,
        phone: selectedContact.phone,
      });
      setUpdateErrors({});
      setDeleteError(null);
    } else {
      setEditForm({ ...emptyForm });
      setUpdateErrors({});
      setDeleteError(null);
    }
  }, [selectedContact]);

  const handleRealtimeEvent = useCallback(
    (event: MessageEvent) => {
      try {
        const parsed = JSON.parse(event.data) as ContactEventMessage;
        const payload = parsed?.payload;

        if (!payload || !isContact(payload.contact)) {
          return;
        }

        const { action, contact } = payload;

        setContacts((previous) => {
          const without = previous.filter((item) => item.id !== contact.id);

          if (action === "deleted") {
            return sortContacts(without);
          }

          return sortContacts([...without, contact]);
        });

        const currentSelection = selectedContactIdRef.current;

        if (action === "deleted" && currentSelection === contact.id) {
          setSelectedContactId(null);
          setHistory([]);
          setHistoryError(null);
          setHistoryLoading(false);
          return;
        }

        if (
          currentSelection === contact.id &&
          (action === "updated" || action === "created")
        ) {
          fetchHistory(contact.id).catch(() => undefined);
        }
      } catch (error) {
        console.error("Failed to process contact event", error);
      }
    },
    [fetchHistory],
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const events: Array<
      "contact.created" | "contact.updated" | "contact.deleted"
    > = ["contact.created", "contact.updated", "contact.deleted"];

    const connect = () => {
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }

      setStreamStatus("connecting");

      const source = new EventSource(EVENTS_URL);
      eventSourceRef.current = source;

      const listener: EventListener = (evt) =>
        handleRealtimeEvent(evt as MessageEvent);

      events.forEach((eventName) =>
        source.addEventListener(eventName, listener),
      );

      source.onopen = () => {
        setStreamStatus("open");
      };

      source.onerror = () => {
        setStreamStatus("error");

        events.forEach((eventName) =>
          source.removeEventListener(eventName, listener),
        );
        source.close();
        eventSourceRef.current = null;

        reconnectTimerRef.current = setTimeout(() => {
          connect();
        }, 3000);
      };
    };

    connect();

    return () => {
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }

      const current = eventSourceRef.current;
      if (current) {
        current.close();
        eventSourceRef.current = null;
      }
    };
  }, [handleRealtimeEvent]);

  const refreshContacts = useCallback(async () => {
    await fetchContacts();
  }, [fetchContacts]);

  const selectContact = useCallback((id: number) => {
    setSelectedContactId(id);
  }, []);

  return {
    contacts,
    loadingContacts,
    contactsError,
    refreshContacts,
    selectedContactId,
    selectContact,
    selectedContact,
    history,
    historyLoading,
    historyError,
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
  };
}

export default useContactsDashboard;
