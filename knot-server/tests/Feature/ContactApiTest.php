<?php

use App\Models\Contact;
use App\Models\ContactEvent;
use App\Models\ContactHistory;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    config([
        'app.contact_creation_delay' => 0,
        'app.contact_event_stream_duration' => 1,
    ]);
});

it('creates a contact and records history and events', function () {
    $response = $this->postJson('/api/contacts', [
        'first_name' => 'Ada',
        'last_name' => 'Lovelace',
        'email' => 'ada@example.com',
        'phone' => '+1 555 000 0000',
    ]);

    $response->assertCreated()
        ->assertJsonPath('data.email', 'ada@example.com');

    expect(Contact::count())->toBe(1);

    $history = ContactHistory::first();
    expect($history)->not->toBeNull()
        ->and($history->action)->toBe('created')
        ->and($history->snapshot['email'])->toBe('ada@example.com');

    $event = ContactEvent::first();
    expect($event)->not->toBeNull()
        ->and($event->type)->toBe('contact.created');
});

it('updates a contact and records a diff', function () {
    $contact = Contact::factory()->create([
        'first_name' => 'Grace',
        'last_name' => 'Hopper',
        'email' => 'grace@example.com',
        'phone' => '+1 555 000 1234',
    ]);

    $response = $this->putJson("/api/contacts/{$contact->id}", [
        'first_name' => 'Grace',
        'last_name' => 'Hopper',
        'email' => 'grace.hopper@example.com',
        'phone' => '+1 555 000 9999',
    ]);

    $response->assertOk()
        ->assertJsonPath('data.email', 'grace.hopper@example.com');

    $contact->refresh();
    expect($contact->email)->toBe('grace.hopper@example.com');

    $history = ContactHistory::where('action', 'updated')->first();
    expect($history)->not->toBeNull()
        ->and($history->changes['email']['before'])->toBe('grace@example.com')
        ->and($history->changes['email']['after'])->toBe('grace.hopper@example.com');

    expect(ContactEvent::where('type', 'contact.updated')->exists())->toBeTrue();
});

it('enforces unique emails', function () {
    Contact::factory()->create([
        'email' => 'unique@example.com',
    ]);

    $response = $this->postJson('/api/contacts', [
        'first_name' => 'Alan',
        'last_name' => 'Turing',
        'email' => 'unique@example.com',
        'phone' => '+44 20 7946 0991',
    ]);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors(['email']);
});

it('deletes a contact and emits a deletion event', function () {
    $contact = Contact::factory()->create();

    $this->deleteJson("/api/contacts/{$contact->id}")
        ->assertNoContent();

    expect(Contact::count())->toBe(0);

    $eventTypes = ContactEvent::pluck('type');
    expect($eventTypes)->toContain('contact.deleted');
});

it('returns a contact history feed', function () {
    $contact = Contact::factory()->create([
        'first_name' => 'Margaret',
        'last_name' => 'Hamilton',
    ]);

    $this->putJson("/api/contacts/{$contact->id}", [
        'first_name' => 'Margaret',
        'last_name' => 'Hamilton',
        'email' => $contact->email,
        'phone' => $contact->phone,
    ])->assertOk();

    $response = $this->getJson("/api/contacts/{$contact->id}/history");

    $response->assertOk();

    $entries = $response->json('data');
    expect($entries)->toBeArray()
        ->and(count($entries))->toBeGreaterThanOrEqual(1);
});
