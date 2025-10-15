<?php

namespace App\Observers;

use App\Models\Contact;
use App\Models\ContactEvent;
use App\Models\ContactHistory;
use Illuminate\Support\Carbon;

class ContactObserver
{
    /**
     * Handle the Contact "created" event.
     */
    public function created(Contact $contact): void
    {
        $snapshot = $this->buildSnapshot($contact);

        $this->record($contact, 'created', $snapshot, []);
    }

    /**
     * Handle the Contact "updated" event.
     */
    public function updated(Contact $contact): void
    {
        $changes = collect($contact->getChanges())
            ->except(['updated_at'])
            ->map(function ($after, string $field) use ($contact) {
                return [
                    'before' => $contact->getOriginal($field),
                    'after' => $after,
                ];
            })
            ->filter(function (array $change) {
                return $change['before'] !== $change['after'];
            })
            ->all();

        if (empty($changes)) {
            return;
        }

        $snapshot = $this->buildSnapshot($contact);

        $this->record($contact, 'updated', $snapshot, $changes);
    }

    /**
     * Handle the Contact "deleting" event.
     */
    public function deleting(Contact $contact): void
    {
        $snapshot = $this->buildSnapshot($contact, useOriginal: true);

        $this->record($contact, 'deleted', $snapshot, []);
    }

    /**
     * Build a consistent snapshot of the contact's attributes.
     */
    protected function buildSnapshot(Contact $contact, bool $useOriginal = false): array
    {
        $columns = [
            'id',
            'first_name',
            'last_name',
            'email',
            'phone',
            'created_at',
            'updated_at',
        ];

        $attributes = $useOriginal
            ? array_merge($contact->getOriginal(), ['id' => $contact->getOriginal('id', $contact->id)])
            : ($contact->fresh()?->getAttributes() ?? $contact->getAttributes());

        $attributes['id'] = $attributes['id'] ?? $contact->id;

        return collect($columns)
            ->mapWithKeys(function (string $column) use ($attributes) {
                $value = $attributes[$column] ?? null;

                if ($value instanceof Carbon) {
                    $value = $value->toISOString();
                }

                return [$column => $value];
            })
            ->all();
    }

    /**
     * Persist the history and broadcast-ready event.
     */
    protected function record(Contact $contact, string $action, array $snapshot, array $changes): void
    {
        $timestamp = now();

        ContactHistory::create([
            'contact_id' => $contact->id,
            'action' => $action,
            'snapshot' => $snapshot,
            'changes' => empty($changes) ? null : $changes,
            'recorded_at' => $timestamp,
        ]);

        ContactEvent::create([
            'contact_id' => $contact->id,
            'type' => "contact.{$action}",
            'payload' => [
                'action' => $action,
                'contact' => $snapshot,
                'changes' => $changes,
                'recorded_at' => $timestamp->toISOString(),
            ],
        ]);
    }
}
