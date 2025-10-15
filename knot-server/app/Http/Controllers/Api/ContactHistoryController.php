<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ContactHistoryResource;
use App\Models\Contact;
use Illuminate\Http\Resources\Json\ResourceCollection;

class ContactHistoryController extends Controller
{
    /**
     * Display a listing of the contact's history entries.
     */
    public function index(Contact $contact): ResourceCollection
    {
        $histories = $contact->histories()
            ->latest('recorded_at')
            ->get();

        return ContactHistoryResource::collection($histories);
    }
}
