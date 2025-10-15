<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContactEvent;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ContactEventStreamController extends Controller
{
    /**
     * Stream contact events using Server-Sent Events.
     */
    public function __invoke(Request $request): StreamedResponse
    {
        $lastEventId = $request->header('Last-Event-ID', $request->query('lastEventId'));
        $lastId = $lastEventId !== null ? (int) $lastEventId : null;

        $streamDuration = (int) config('app.contact_event_stream_duration', 30);
        $keepAliveEvery = (int) config('app.contact_event_stream_keep_alive', 10);

        return response()->stream(function () use ($lastId, $streamDuration, $keepAliveEvery) {
            $startTime = microtime(true);
            $lastSentId = $lastId;
            $lastKeepAlive = microtime(true);

            echo "retry: 5000\n\n";
            @ob_flush();
            flush();

            while (! connection_aborted() && (microtime(true) - $startTime) < $streamDuration) {
                $events = ContactEvent::query()
                    ->when($lastSentId, fn ($query) => $query->where('id', '>', $lastSentId))
                    ->orderBy('id')
                    ->get();

                foreach ($events as $event) {
                    $payload = [
                        'id' => $event->id,
                        'type' => $event->type,
                        'payload' => $event->payload,
                        'created_at' => $event->created_at?->toISOString(),
                    ];

                    echo 'id: '.$event->id."\n";
                    echo 'event: '.$event->type."\n";
                    echo 'data: '.json_encode($payload)."\n\n";

                    $lastSentId = $event->id;

                    @ob_flush();
                    flush();
                }

                if ((microtime(true) - $lastKeepAlive) >= $keepAliveEvery) {
                    echo ": keep-alive\n\n";
                    $lastKeepAlive = microtime(true);
                    @ob_flush();
                    flush();
                }

                usleep(500_000);
            }
        }, 200, [
            'Content-Type' => 'text/event-stream',
            'Cache-Control' => 'no-cache, no-transform',
            'X-Accel-Buffering' => 'no',
            'Connection' => 'keep-alive',
        ]);
    }
}
