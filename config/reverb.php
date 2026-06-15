<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Default Reverb Server
    |--------------------------------------------------------------------------
    |
    | This option controls the default server connection that will be used
    | when broadcasting events using Laravel Reverb.
    |
    */

    'default' => env('REVERB_SERVER', 'reverb'),

    /*
    |--------------------------------------------------------------------------
    | Reverb Servers
    |--------------------------------------------------------------------------
    |
    | Here you may define all of the servers and their connection settings
    | for your application. We have provided a default configuration
    | that works out of the box with Redis-backed scaling.
    |
    */

    'servers' => [

        'reverb' => [
            'host' => env('REVERB_SERVER_HOST', '0.0.0.0'),
            'port' => env('REVERB_SERVER_PORT', 8080),
            'path' => env('REVERB_SERVER_PATH'),
            'protocol' => env('REVERB_SERVER_PROTOCOL', 'http'),
            'options' => [
                'tls' => [],
            ],
            'scaling' => [
                'enabled' => env('REVERB_SCALING_ENABLED', true),
                'channel' => env('REVERB_SCALING_CHANNEL', 'reverb'),
                'driver' => 'redis',
                'redis' => [
                    'connection' => 'default',
                ],
            ],
            'pulse' => [
                'enabled' => env('REVERB_PULSE_ENABLED', true),
            ],
        ],

    ],

    /*
    |--------------------------------------------------------------------------
    | Reverb Applications
    |--------------------------------------------------------------------------
    |
    | Here you may define the applications that are allowed to connect
    | to your Reverb server. You can specify multiple applications
    | to isolate real-time features between client types.
    |
    */

    'apps' => [

        [
            'id' => env('REVERB_APP_ID', 'safarko-reverb-app'),
            'key' => env('REVERB_APP_KEY', 'safarko-reverb-key'),
            'secret' => env('REVERB_APP_SECRET', 'safarko-reverb-secret'),
            'allowed_origins' => ['*'],
            'ping_interval' => env('REVERB_APP_PING_INTERVAL', 30),
            'max_message_size' => env('REVERB_APP_MAX_MESSAGE_SIZE', 10000),
            'capacity' => [
                'connections' => env('REVERB_APP_MAX_CONNECTIONS', 10000),
                'requests_per_minute' => env('REVERB_APP_MAX_REQUESTS_PM', 12000),
            ],
        ],

    ],

];
