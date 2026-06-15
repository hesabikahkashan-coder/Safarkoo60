<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Redis;
use Illuminate\Support\Facades\Log;

class DriverLocationUpdate implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $driver_id;
    public $latitude;
    public $longitude;
    public $heading;
    public $timestamp;

    /**
     * Create a new event instance.
     */
    public function __construct(int $driver_id, float $latitude, float $longitude, float $heading)
    {
        $this->driver_id = $driver_id;
        $this->latitude = $latitude;
        $this->longitude = $longitude;
        $this->heading = $heading;
        $this->timestamp = microtime(true);

        $this->persistWithThrottle();
    }

    /**
     * Throttle DB persistence using Redis cache to prevent DB overhead.
     * Raw high-frequency coordinates are stored in Redis immediately, 
     * but saved to the MySQL coordinates log table only once every 5 seconds.
     */
    protected function persistWithThrottle(): void
    {
        try {
            $redisKeyLatest = "driver:{$this->driver_id}:coords:latest";
            $redisKeyThrottle = "driver:{$this->driver_id}:coords:throttle";

            // Store latest real-time coordinates in Redis cache for instant calculations
            Redis::hmset($redisKeyLatest, [
                'latitude' => $this->latitude,
                'longitude' => $this->longitude,
                'heading' => $this->heading,
                'updated_at' => $this->timestamp,
            ]);

            // Check if the throttle lock exists
            $isThrottled = Redis::get($redisKeyThrottle);

            if (!$isThrottled) {
                // Set 5-second lock key
                Redis::setex($redisKeyThrottle, 5, 'locked');

                // Queue or dispatch a job to update MySQL driver_locations table
                dispatch(function () {
                    \DB::table('drivers')
                        ->where('id', $this->driver_id)
                        ->update([
                            'latitude' => $this->latitude,
                            'longitude' => $this->longitude,
                            'heading' => $this->heading,
                            'updated_at' => now(),
                        ]);

                    \DB::table('driver_location_logs')->insert([
                        'driver_id' => $this->driver_id,
                        'latitude' => $this->latitude,
                        'longitude' => $this->longitude,
                        'heading' => $this->heading,
                        'created_at' => now(),
                    ]);
                })->onQueue('low-priority');
            }
        } catch (\Throwable $e) {
            Log::error("DriverLocationUpdate throttle failure for driver {$this->driver_id}: " . $e->getMessage());
        }
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel("drivers.{$this->driver_id}.location"),
            new PublicChannel("kabul.live-locations"),
        ];
    }

    /**
     * The event's broadcast name.
     */
    public function broadcastAs(): string
    {
        return 'driver.location.updated';
    }

    /**
     * Get the data to broadcast.
     *
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return [
            'driver_id' => $this->driver_id,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'heading' => $this->heading,
            'timestamp' => $this->timestamp,
        ];
    }
}
