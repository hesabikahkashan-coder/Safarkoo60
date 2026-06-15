export interface GuideStep {
  title: string;
  category: "Backend" | "Database" | "Mobile Android" | "Maps & FCM" | "Security";
  commands?: string[];
  description: string;
  codeBlock?: string;
}

export const deploymentGuides : GuideStep[] = [
  {
    title: "Configure Nginx & PHP 8.3 on Ubuntu Server",
    category: "Backend",
    description: "Install dependencies, fetch PHP 8.3-FPM, configure non-executable directory paths, and establish an Nginx Server Block with TLS encryption via Let's Encrypt.",
    commands: [
      "sudo apt update && sudo apt upgrade -y",
      "sudo apt install software-properties-common -y",
      "sudo add-apt-repository ppa:ondrej/php -y",
      "sudo apt install php8.3-fpm php8.3-mysql php8.3-xml php8.3-mbstring php8.3-curl php8.3-zip -y",
      "sudo apt install nginx certbot python3-certbot-nginx -y"
    ],
    codeBlock: `server {
    listen 80;
    server_name api.safarko.af;
    root /var/www/safarko/public;

    index index.php index.html;
    charset utf-8;

    # Protection against XSS, Clickjacking, and MIME Sniffing
    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";
    add_header X-XSS-Protection "1; mode=block";
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';";

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    # PHP-FPM Handler socket configuration
    location ~ \\.php$ {
        fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    # Restrict execution of files uploaded to public paths (Profiles and vehicle registration photos)
    location ~* ^/storage/.*\\.(php|phtml|sh|py|pl|asp|aspx)$ {
        deny all;
        access_log off;
        log_not_found off;
    }

    location ~ /\\.(?!well-known).* {
        deny all;
    }
}`
  },
  {
    title: "Secure Production MySQL Server Setup",
    category: "Database",
    description: "Create relational databases matching SafarKo migrations, grant safe isolated user permissions, and enforce SSL connection parameters.",
    commands: [
      "sudo apt install mysql-server -y",
      "sudo mysql_secure_installation",
      "sudo mysql -u root -p"
    ],
    codeBlock: `-- 1. Create specialized isolated production database
CREATE DATABASE safarko_prod CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 2. Establish safe isolated user with restricted grants
CREATE USER 'safarko_user'@'localhost' IDENTIFIED WITH mysql_native_password BY 'Kabul_Moto_Secure_99!';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, DROP, INDEX, ALTER ON safarko_prod.* TO 'safarko_user'@'localhost';

-- 3. Enforce TLS connections for databases accessed from external hosts (Optional)
-- ALTER USER 'safarko_user'@'%' REQUIRE SSL;

FLUSH PRIVILEGES;
EXIT;`
  },
  {
    title: "Android Google Maps & Permissions Configurations",
    category: "Mobile Android",
    description: "Prepare and compile the SafarKo Android release config, inject location tracking permissions into AndroidManifest.xml, and secure build properties.",
    codeBlock: `<!-- 1. Inject inside android/app/src/main/AndroidManifest.xml -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    
    <!-- GPS Location tracking requirements -->
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION"/>
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />

    <application ...>
        <!-- Google Maps API Key deployment -->
        <meta-data 
            android:name="com.google.android.geo.API_KEY"
            android:value="AIzaSyA_KabulSafarKoMapsProdKeyHere" />
            
        <!-- Firebase Cloud Messaging service handlers -->
        <service
            android:name="com.google.firebase.messaging.FirebaseMessagingService"
            android:exported="false">
            <intent-filter>
                <action android:name="com.google.firebase.MESSAGING_EVENT" />
            </intent-filter>
        </service>
    </application>
</manifest>`
  },
  {
    title: "Firebase Cloud Messaging Implementation",
    category: "Maps & FCM",
    description: "Generate Firebase Admin SDK keys, configure Laravel credentials, and setup background FCM notification trigger handlers in the Flutter app.",
    codeBlock: `// Laravel v12 Admin Push Helper example via Google API credentials v1
use Google\\Client as GoogleClient;
use Illuminate\\Support\\Facades\\Http;

public function sendFcm(string $token, string $title, string $body, array $data = []) {
    $credentialsPath = storage_path('app/firebase-service-account.json');
    
    $client = new GoogleClient();
    $client->setAuthConfig($credentialsPath);
    $client->addScope('https://www.googleapis.com/auth/firebase.messaging');
    $client->refreshTokenWithAssertion();
    $accessToken = $client->getAccessToken()['access_token'];

    $url = 'https://fcm.googleapis.com/v1/projects/' . env('FIREBASE_PROJECT_ID') . '/messages:send';

    return Http::withToken($accessToken)->post($url, [
        'message' => [
            'token' => $token,
            'notification' => [
                'title' => $title,
                'body' => $body
            ],
            'data' => array_map('strval', $data)
        ]
    ]);
}`
  },
  {
    title: "Preventing Critical Security Vulnerabilities",
    category: "Security",
    description: "Configure code sanitization wrappers, strict SQL Injection mitigations, JWT session sign guarantees, and Anti-DOS rate limiting parameters.",
    codeBlock: `<?php

/**
 * 1. Sanitizing inputs from XSS tags inside App helpers (app/helpers.php)
 */
if (!function_exists('sanitize_input')) {
    function sanitize_input(?string $text): ?string {
        if (is_null($text)) return null;
        return htmlspecialchars(strip_tags(trim($text)), ENT_QUOTES, 'UTF-8');
    }
}

/**
 * 2. SQL Injection mitigation: ALWAYS use prepared statements in Laravel Eloquent searches!
 * Never formulate raw strings combining custom user coordinates.
 */
// SAFE QUERY METHOD (Laravel prepared binding):
$onlineDrivers = DB::select(
    "SELECT id, (6371 * acos(cos(radians(?)) * cos(radians(current_lat)) * cos(radians(current_lng) - radians(?)) + sin(radians(?)) * sin(radians(current_lat)))) AS distance 
     FROM drivers 
     WHERE is_online = 1 AND verification_status = 'approved' 
     HAVING distance < ? 
     ORDER BY distance LIMIT 5",
    [$latitude, $longitude, $latitude, $radialKm]
);

/**
 * 3. Enforcing JWT Key Entropy inside .env file (DO NOT USE DEFAULT STRINGS)
 * Command: php artisan jwt:secret
 */
// JWT_SECRET=UoT37KabulSafarKoSecurityHash2026!799123`
  }
];
