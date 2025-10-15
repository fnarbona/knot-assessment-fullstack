<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\ContactHistoryController;
use App\Http\Controllers\Api\ContactEventStreamController;

Route::get('/health', function () {
    return response('OK', 200);
})->name('health');

Route::get('/contacts/events/stream', ContactEventStreamController::class)
    ->name('contacts.events.stream');

Route::get('/contacts/{contact}/history', [ContactHistoryController::class, 'index'])
    ->name('contacts.history');

Route::apiResource('contacts', ContactController::class);
