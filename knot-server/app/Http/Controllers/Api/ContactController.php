<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreContactRequest;
use App\Http\Requests\UpdateContactRequest;
use App\Http\Resources\ContactResource;
use App\Models\Contact;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Http\Resources\Json\ResourceCollection;

class ContactController extends Controller
{
    /**
     * Display a listing of the contacts.
     */
    public function index(): ResourceCollection
    {
        $contacts = Contact::query()
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->get();

        return ContactResource::collection($contacts);
    }

    /**
     * Store a newly created contact in storage.
     */
    public function store(StoreContactRequest $request): JsonResponse
    {
        $contact = Contact::create($request->validated());

        $delaySeconds = (int) config('app.contact_creation_delay', 20);

        if ($delaySeconds > 0) {
            sleep($delaySeconds);
        }

        return (new ContactResource($contact->refresh()))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Display the specified contact.
     */
    public function show(Contact $contact): ContactResource
    {
        return new ContactResource($contact);
    }

    /**
     * Update the specified contact in storage.
     */
    public function update(UpdateContactRequest $request, Contact $contact): ContactResource
    {
        $contact->update($request->validated());

        return new ContactResource($contact->refresh());
    }

    /**
     * Remove the specified contact from storage.
     */
    public function destroy(Contact $contact): Response
    {
        $contact->delete();

        return response()->noContent();
    }
}
