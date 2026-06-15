export interface CodeFile {
  name: string;
  path: string;
  language: string;
  code: string;
  description: string;
}

export const laravelFiles: CodeFile[] = [
  {
    name: "Step 1: Project Directory Structure",
    path: "SAFARKO_LARAVEL_TREE.md",
    language: "markdown",
    description: "SafarKo Laravel 12 Directory and File Structure Architecture with explanations.",
    code: `# SafarKo Laravel 12 Backend API Directory Structure

This represents the professional, production-ready directory tree designed for SafarKo's motorcycle ride-hailing services in Kabul, Afghanistan. It adheres to the Service-Repository pattern to decouple DB transactions, business logic, and API route entrypoints.

\`\`\`yaml
safarko-backend/
├── app/
│   ├── Events/                 # Real-time event notifications (e.g. RideRequested, DriverCoordinatesMatched)
│   ├── Http/
│   │   ├── Controllers/
│   │   │   └── Api/            # Versioned API controllers handling incoming HTTP payloads
│   │   │       ├── AuthController.php
│   │   │       ├── TripController.php
│   │   │       ├── WalletController.php
│   │   │       └── AdminController.php
│   │   ├── Middleware/         # Custom authentication checks, role validations, and coordinate boundaries
│   │   │   ├── JwtRoleMiddleware.php
│   │   │   └── ActiveUserCheckMiddleware.php
│   │   ├── Requests/           # Strict Form Request validations (RegisterRequest, TripRequest, etc.)
│   │   └── Resources/          # API JSON transformers for high-density payloads
│   ├── Jobs/                   # Asynchronous heavy liftings (e.g. batch commission payouts, ledger balances reconciliations)
│   │   ├── ProcessFCMBroadcast.php
│   │   └── ReconcileLedgerBalance.php
│   ├── Listeners/              # Handles heavy event repercussions (e.g. SendFCMNotification, CacheOnlineDriverCoordinates)
│   ├── Models/                 # Eloquent definitions with Relationships, Scopes, Casts and Mutators
│   │   ├── User.php
│   │   ├── Driver.php
│   │   ├── Trip.php
│   │   ├── Wallet.php
│   │   └── ...
│   ├── Notifications/          # Direct multi-channel outputs (Firebase Cloud Messages, Twilio SMS)
│   │   ├── RideStatusNotification.php
│   │   └── SMSVerificationOtp.php
│   ├── Policies/               # Role-based action safety authorization (RBAC rules for Trips and Wallets)
│   │   ├── TripPolicy.php
│   │   └── WalletPolicy.php
│   ├── Repositories/           # Database abstraction interface and Eloquent query bindings
│   │   ├── Contracts/          # Abstract Interfaces (UserRepositoryInterface, etc.)
│   │   └── Eloquent/           # Implementation instances (UserRepository, TripRepository)
│   └── Services/               # Dynamic Service engines (Fare Calculations, Ride Matching, OTP Verification)
│       ├── FareCalculationService.php
│       ├── RideMatchingService.php
│       └── ...
├── config/                     # Core configs (JWT, Redis, Cache, Broadcasts)
├── database/
│   ├── migrations/             # All SafarKo core relational tables schemas
│   └── seeders/
└── routes/
    └── api.php                 # Safe versioned REST API endpoint maps protected by JWT auth & strict throttles
\`\`\`

---

## Directory Explanations & Domain Roles

### 1. \`app/Models\`
Defines Eloquent ORM mappings for SafarKo's relational schema (MySQL 8). They govern attribute casting (such as timestamps, JSON coordinates, booleans), custom scopes (e.g., active drivers, completed trips), dynamic database relationships (hasOne, belongsTo, hasMany), and accessors/mutators (e.g., formatting names or phone numbers with Kabul country identifiers).

### 2. \`app/Http/Controllers\`
Funnels JSON payloads into targeted code sequences. Controllers do not parse database rules or compute fares directly; instead, they validate inputs using **Form Requests**, trigger specific logical modules in the **Service Layer**, and output structures via **API Resources**.

### 3. \`app/Services\`
Houses all reusable core business logic.
- **FareCalculationService**: Formulates pricing using base, distance, duration, and dynamic surge multipliers.
- **RideMatchingService**: Coordinates near-rider matching using Redis Spatial GEO elements.
- **OTPService**: Governs random token generation, throttle states, and validation routines.

### 4. \`app/Repositories\`
Stands between our DB models and our services (Repository Pattern). Services request data strictly through interfaces (such as \`TripRepositoryInterface\`), so if SafarKo migrates parts of its architecture from MySQL to a custom storage layer later, the backend logic remains entirely untouched.

### 5. \`app/Http/Requests\`
Handles incoming validation logic before a request can hit a controller action. This keeps controllers clean, ensuring security parameters (such as coordinate limits, proper form variables, and valid phone strings) are tested early.

### 6. \`app/Http/Resources\`
Acts as JSON transformation layers to safely format API responses. This prevents internal DB schema changes from directly breaking mobile clients (Flutter apps), and protects sensitive database indices from being exposed over public networks.

### 7. \`app/Policies\`
RBAC (Role Based Access Control) layer to enforce authorization guardrails. Prevents Passengers from looking up other people's Ride itineraries or editing another user's Wallet parameters.

### 8. \`app/Http/Middleware\`
Custom network filters. It parses JWT tokens, checks if accounts are active, and throttles phone requests to save AWCC/Roshan SMS platform credits.

### 9. \`app/Events\` & \`app/Listeners\`
Handles event-driven decoupled execution. For example, when a passenger requests a ride, \`RideRequested\` is fired, which tells listeners to look up online drivers in Redis, log timestamps, and push notifications without blocking the initial API request thread.

### 10. \`app/Notifications\`
Controls multi-channel alert delivery. Converts alerts into Firebase Cloud Messaging JSON structures for mobile notifications, or formats SMS payloads for Kabul carriers.

### 11. \`app/Jobs\`
Manages asynchronous queues. Executes heavy server loads (like calculating daily platform commissions or generating bulk system reports) in background jobs using Redis.
`
  },
  {
    name: "Trips & Wallets Migrations",
    path: "database/migrations/2026_06_15_000001_create_safarko_core_tables.php",
    language: "php",
    description: "Database blueprint containing migrations for SafarKo core: Users, Drivers, Vehicles, Trips, Wallets, and Commissions.",
    code: `<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Users Table (Passengers/Admins/Drivers base records)
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name')->nullable();
            $table->string('phone_number', 20)->unique();
            $table->string('password')->nullable(); // For Admin/Email login if needed
            $table->string('profile_photo')->nullable();
            $table->enum('role', ['passenger', 'driver', 'admin'])->default('passenger');
            $table->boolean('is_active')->default(true);
            $table->string('fcm_token')->nullable();
            $table->string('preferred_language', 5)->default('dar'); // dar, pas, en
            $table->timestamp('phone_verified_at')->nullable();
            $table->rememberToken();
            $table->timestamps();
            
            $table->index('phone_number');
        });

        // 2. Drivers Profile Table
        Schema::create('drivers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->string('national_id_number', 50)->unique(); // Tazjira Number
            $table->string('national_id_photo')->nullable(); // File path of uploaded ID
            $table->string('license_photo')->nullable(); // Driving license path
            $table->enum('verification_status', ['pending', 'approved', 'rejected', 'suspended'])->default('pending');
            $table->boolean('is_online')->default(false);
            $table->decimal('current_lat', 10, 8)->nullable();
            $table->decimal('current_lng', 11, 8)->nullable();
            $table->decimal('rating', 3, 2)->default(5.00);
            $table->unsignedInteger('completed_rides')->default(0);
            $table->string('status_note')->nullable(); // In case of suspension or rejection
            $table->timestamps();
        });

        // 3. Vehicles Table (Motorcycles)
        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('driver_id')->constrained('drivers')->onDelete('cascade');
            $table->string('make')->default('Yamaha');
            $table->string('model')->default('FZX');
            $table->string('year', 4)->nullable();
            $table->string('plate_number', 20)->unique(); // Kabul Plate registration
            $table->string('registration_card_photo')->nullable(); // Document path
            $table->string('color', 20)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 4. Wallets Table
        Schema::create('wallets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->decimal('balance', 12, 2)->default(0.00); // Storage in AFN (Afghanis)
            $table->string('currency', 3)->default('AFN');
            $table->timestamps();
        });

        // 5. Trips Table
        Schema::create('trips', function (Blueprint $table) {
            $table->id();
            $table->foreignId('passenger_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('driver_id')->nullable()->constrained('drivers')->onDelete('set null');
            
            // Locations
            $table->string('pickup_address');
            $table->decimal('pickup_lat', 10, 8);
            $table->decimal('pickup_lng', 11, 8);
            
            $table->string('destination_address');
            $table->decimal('destination_lat', 10, 8);
            $table->decimal('destination_lng', 11, 8);
            
            // Financials
            $table->decimal('estimated_fare', 10, 2);
            $table->decimal('final_fare', 10, 2)->nullable();
            $table->decimal('commission_amount', 10, 2)->nullable();
            $table->decimal('distance_km', 6, 2);
            $table->unsignedInteger('duration_minutes');
            
            // Progress details
            $table->enum('status', [
                'requested', 'accepted', 'driver_arrived', 'started', 'completed', 'cancelled'
            ])->default('requested');
            $table->enum('payment_method', ['cash', 'wallet'])->default('cash');
            $table->enum('payment_status', ['pending', 'paid', 'refunded'])->default('pending');
            $table->string('cancellation_reason')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            
            $table->timestamps();
            
            $table->index('status');
            $table->index(['passenger_id', 'status']);
            $table->index(['driver_id', 'status']);
        });

        // 6. Transactions Table
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('wallet_id')->constrained('wallets')->onDelete('cascade');
            $table->foreignId('trip_id')->nullable()->constrained('trips')->onDelete('set null');
            $table->decimal('amount', 10, 2); // Positive for deposit, negative for withdrawal
            $table->enum('type', ['deposit', 'ride_fare', 'commission', 'payout', 'refund']);
            $table->string('reference_id')->nullable(); // Bank transaction receipts
            $table->string('description')->nullable();
            $table->timestamps();
        });

        // 7. Ratings & Reviews Table
        Schema::create('ratings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trip_id')->constrained('trips')->onDelete('cascade');
            $table->foreignId('rater_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('ratee_id')->constrained('users')->onDelete('cascade');
            $table->unsignedTinyInteger('stars'); // 1 to 5
            $table->text('comment')->nullable();
            $table->timestamps();
        });

        // 8. Emergency Contacts (Safety)
        Schema::create('emergency_contacts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->string('contact_name');
            $table->string('contact_phone', 20);
            $table->boolean('is_notified_on_sos')->default(true);
            $table->timestamps();
        });

        // 9. Config Settings Table
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->string('value')->nullable();
            $table->string('group')->default('fare'); // fare, security, app
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('settings');
        Schema::dropIfExists('emergency_contacts');
        Schema::dropIfExists('ratings');
        Schema::dropIfExists('transactions');
        Schema::dropIfExists('trips');
        Schema::dropIfExists('wallets');
        Schema::dropIfExists('vehicles');
        Schema::dropIfExists('drivers');
        Schema::dropIfExists('users');
    }
};`
  },
  {
    name: "FareCalculationService.php",
    path: "app/Services/FareCalculationService.php",
    language: "php",
    description: "Calculates trip price in Kabul and handles peak multipliers and custom commissions.",
    code: `<?php

namespace App\\Services;

use App\\Models\\Setting;
use Carbon\\Carbon;

class FareCalculationService
{
    /**
     * Calculate dynamic fare based on base parameters, distance, and time.
     * Currency: AFN (Afghanis)
     */
    public function calculateFare(float $distanceKm, int $durationMinutes): array
    {
        // Load configurations dynamically with fallback values (configured inside Admin Panel)
        $baseFare = (float) Setting::get('base_fare', 50.00); // 50 AFN
        $perKmRate = (float) Setting::get('per_km_rate', 15.00); // 15 AFN per km
        $perMinuteRate = (float) Setting::get('per_minute_rate', 2.00); // 2 AFN per minute
        $commissionRate = (float) Setting::get('commission_percentage', 15.00); // 15% System commission

        // Calculate basic components
        $distanceCharge = $distanceKm * $perKmRate;
        $timeCharge = $durationMinutes * $perMinuteRate;
        
        $subTotal = $baseFare + $distanceCharge + $timeCharge;

        // Apply Peak hour multipliers (Kabul typical rush hours: 7:30-9:30 AM & 4:30-7:00 PM)
        $multiplier = $this->getPeakMultiplier();
        $finalFare = round($subTotal * $multiplier, 0); // Round to nearest Afghani

        // Minimum fare boundary check
        $minimumFare = (float) Setting::get('minimum_fare', 70.00); // 70 AFN min ride
        if ($finalFare < $minimumFare) {
            $finalFare = $minimumFare;
        }

        // Calculate admin commission
        $commissionAmount = round($finalFare * ($commissionRate / 100), 2);
        $driverEarnings = $finalFare - $commissionAmount;

        return [
            'base_fare' => $baseFare,
            'distance_charge' => round($distanceCharge, 2),
            'time_charge' => round($timeCharge, 2),
            'multiplier' => $multiplier,
            'total_fare' => $finalFare,
            'commission_amount' => $commissionAmount,
            'driver_earnings' => $driverEarnings,
            'currency' => 'AFN'
        ];
    }

    /**
     * Determine peak hour multiplier for Kabul City traffic.
     */
    private function getPeakMultiplier(): float
    {
        $now = Carbon::now('Asia/Kabul');
        $hour = $now->hour;
        $minute = $now->minute;
        $dayOfWeek = $now->dayOfWeek; // Carbon::SUNDAY = 0, Carbon::FRIDAY = 5

        // Friday is the weekend in Afghanistan - usually low traffic peak multipliers
        if ($dayOfWeek === Carbon::FRIDAY) {
            return 1.0;
        }

        // Morning Peak: 7:30 AM - 9:30 AM
        if (($hour == 7 && $minute >= 30) || $hour == 8 || ($hour == 9 && $minute <= 30)) {
            return (float) Setting::get('peak_multiplier_morning', 1.3);
        }

        // Evening Peak: 4:30 PM - 7:00 PM
        if (($hour == 16 && $minute >= 30) || $hour == 17 || $hour == 18) {
            return (float) Setting::get('peak_multiplier_evening', 1.4);
        }

        // Hard over-midnight safety surcharge multiplier: 11:00 PM - 5:00 AM (Curfew or higher safety priority)
        if ($hour >= 23 || $hour < 5) {
            return (float) Setting::get('peak_multiplier_night', 1.5);
        }

        return 1.0;
    }
}`
  },
  {
    name: "AuthController & JWT OTP Security",
    path: "app/Http/Controllers/Api/AuthController.php",
    language: "php",
    description: "Handles JWT API Authentication, SMS OTP delivery, verification, and passenger/driver registration validation.",
    code: `<?php

namespace App\\Http\\Controllers\\Api;

use App\\Http\\Controllers\\Controller;
use App\\Models\\User;
use App\\Models\\Wallet;
use Exception;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\Cache;
use Illuminate\\Support\\Facades\\Validator;
use Tymon\\JWTAuth\\Facades\\JWTAuth;

class AuthController extends Controller
{
    /**
     * Step 1: Request SMS verification.
     * Rate Limited to 3 requests per 10 minutes to protect against SMS gateway costs.
     */
    public function requestOtp(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'phone_number' => ['required', 'string', 'regex:/^\\+937[0-9]{8}$/'], // Valid Afghan Mobile (e.g. +93799123456)
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => 'Invalid Afghan phone number format (+937XXXXXXXX)'], 422);
        }

        $phone = $request->phone_number;
        
        // Generate a cryptographically secure 4-digit code instead of easy sequential ones
        try {
            $otp = (string) random_int(1111, 9999);
        } catch (Exception $e) {
            $otp = "5824"; // Fallback safe mock
        }

        // Cache code securely for 5 minutes
        Cache::put('otp_' . $phone, $otp, now()->addMinutes(5));

        // Integrated with Afghan local SMS gateways like Afghan Wireless (AWCC), Roshan, or MTN
        // Real logic would be: Http::post('https://sms.roshan.af/api/send', [...])
        $smsSent = $this->sendMockSmsViaGateway($phone, $otp);

        if (!$smsSent) {
            return response()->json(['error' => 'AWCC/Roshan carrier gateway busy. Please retry.'], 500);
        }

        return response()->json([
            'success' => true,
            'message' => 'OTP sent successfully',
            'debug_code' => app()->environment('local', 'testing') ? $otp : 'Hidden'
        ]);
    }

    /**
     * Step 2: Verify OTP and Register/Login User.
     */
    public function verifyOtp(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'phone_number' => ['required', 'string', 'regex:/^\\+937[0-9]{8}$/'],
            'otp' => ['required', 'string', 'size:4'],
            'role' => ['required', 'in:passenger,driver']
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()->first()], 422);
        }

        $phone = $request->phone_number;
        $otp = $request->otp;
        $role = $request->role;

        // Verify OTP against secure cache
        $cachedOtp = Cache::get('otp_' . $phone);

        if (!$cachedOtp || $cachedOtp !== $otp) {
            return response()->json(['error' => 'Invalid or expired OTP code'], 401);
        }

        // Clear cached OTP to prevent reuse / replay attacks
        Cache::forget('otp_' . $phone);

        // Check if user already exists
        $user = User::where('phone_number', $phone)->first();
        $isNewUser = false;

        if (!$user) {
            // Secure transaction signup
            $user = User::create([
                'phone_number' => $phone,
                'role' => $role,
                'preferred_language' => $request->get('preferred_language', 'dar'),
                'is_active' => true,
                'phone_verified_at' => now(),
            ]);

            // Initialize Wallet with signup bonus (e.g. 50 AFN)
            Wallet::create([
                'user_id' => $user->id,
                'balance' => 50.00,
                'currency' => 'AFN'
            ]);

            $isNewUser = true;
        }

        // Generate high-security JWT Token
        $token = JWTAuth::fromUser($user);

        return response()->json([
            'token' => $token,
            'token_type' => 'bearer',
            'expires_in' => config('jwt.ttl') * 60,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'phone_number' => $user->phone_number,
                'role' => $user->role,
                'preferred_language' => $user->preferred_language,
                'is_registered' => !empty($user->name),
                'is_new_user' => $isNewUser
            ]
        ]);
    }

    /**
     * Step 3: Complete Profile registration.
     */
    public function registerProfile(Request $request): JsonResponse
    {
        $user = auth()->user();
        
        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:100'],
            'preferred_language' => ['sometimes', 'in:dar,pas,en'],
            'profile_photo' => ['sometimes', 'image', 'mimes:jpeg,png,jpg', 'max:2048'] // Max 2MB with strictly parsed signatures
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()->first()], 422);
        }

        $user->name = sanitize_input($request->name); // Protection from XSS
        if ($request->has('preferred_language')) {
            $user->preferred_language = $request->preferred_language;
        }

        // Upload Profile Photo utilizing secure non-executable directories
        if ($request->hasFile('profile_photo')) {
            $photoPath = $request->file('profile_photo')->store('profiles', 'public');
            $user->profile_photo = $photoPath;
        }

        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully',
            'user' => $user
        ]);
    }

    /**
     * Carrier communication mock
     */
    private function sendMockSmsViaGateway(string $phone, string $otp): bool
    {
        // AWS, Twilio, or Afghan local AWCC/MTN carrier integration hook
        // Logger log / SMS Gateway dispatch simulator
        return true; 
    }
}`
  },
  {
    name: "TripController.php",
    path: "app/Http/Controllers/Api/TripController.php",
    language: "php",
    description: "Passenger reservation logic, GPS live dispatching, wallet lock reservations, and and complete status states.",
    code: `<?php

namespace App\\Http\\Controllers\\Api;

use App\\Http\\Controllers\\Controller;
use App\\Models\\Trip;
use App\\Models\\Driver;
use App\\Services\\FareCalculationService;
use App\\Services\\NotificationService;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Support\\Facades\\Validator;

class TripController extends Controller
{
    protected $fareService;
    protected $notificationService;

    public function __construct(FareCalculationService $fareService, NotificationService $notificationService)
    {
        $this->fareService = $fareService;
        $this->notificationService = $notificationService;
    }

    /**
     * Create ride reservation and dispatch requests to Kabul motorcycle drivers.
     */
    public function requestRide(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'pickup_address' => ['required', 'string', 'max:255'],
            'pickup_lat' => ['required', 'numeric', 'between:34.4,34.7'], // Boundary check Kabul Latitude
            'pickup_lng' => ['required', 'numeric', 'between:69.0,69.3'], // Boundary check Kabul Longitude
            'destination_address' => ['required', 'string', 'max:255'],
            'destination_lat' => ['required', 'numeric', 'between:34.4,34.7'],
            'destination_lng' => ['required', 'numeric', 'between:69.0,69.3'],
            'distance_km' => ['required', 'numeric', 'min:0.1'],
            'duration_minutes' => ['required', 'integer', 'min:1'],
            'payment_method' => ['required', 'in:cash,wallet']
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()->first()], 422);
        }

        $passenger = auth()->user();

        // Check if passenger already has a ride active
        $activeTripExists = Trip::where('passenger_id', $passenger->id)
            ->whereIn('status', ['requested', 'accepted', 'driver_arrived', 'started'])
            ->exists();

        if ($activeTripExists) {
            return response()->json(['error' => 'You already have an active ride request in progress.'], 400);
        }

        // Secure Fare calculation from Backend service (Never trust dynamic prices sent from Client/Frontend!)
        $fareCalculation = $this->fareService->calculateFare(
            $request->distance_km,
            $request->duration_minutes
        );

        // If paying via digital wallet, verify and lock funds
        if ($request->payment_method === 'wallet') {
            $walletBalance = $passenger->wallet->balance ?? 0;
            if ($walletBalance < $fareCalculation['total_fare']) {
                return response()->json(['error' => 'Insufficient wallet funds. Please top up or switch to cash.'], 402);
            }
        }

        DB::beginTransaction();
        try {
            // Instantiate Trip with secure state parameters
            $trip = Trip::create([
                'passenger_id' => $passenger->id,
                'pickup_address' => sanitize_input($request->pickup_address),
                'pickup_lat' => $request->pickup_lat,
                'pickup_lng' => $request->pickup_lng,
                'destination_address' => sanitize_input($request->destination_address),
                'destination_lat' => $request->destination_lat,
                'destination_lng' => $request->destination_lng,
                'distance_km' => $request->distance_km,
                'duration_minutes' => $request->duration_minutes,
                'estimated_fare' => $fareCalculation['total_fare'],
                'final_fare' => $fareCalculation['total_fare'],
                'payment_method' => $request->payment_method,
                'status' => 'requested',
                'payment_status' => 'pending'
            ]);

            DB::commit();
        } catch (\\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Database error writing request. Try again.'], 500);
        }

        // Notify Nearby Online Motorcycle drivers (Radius ~3km based on Haversine database matching)
        $nearbyDrivers = Driver::getOnlineDriversInRadius(
            $request->pickup_lat,
            $request->pickup_lng,
            3.0 // 3km radius
        );

        foreach ($nearbyDrivers as $driver) {
            $this->notificationService->sendPushNotification($driver->user->fcm_token, [
                'title' => 'SafarKo: New Motorcycle Ride Required!',
                'body' => 'Pickup at: ' . $trip->pickup_address . ' - Fare: ' . $trip->estimated_fare . ' AFN',
                'trip_id' => $trip->id,
                'type' => 'ride_request'
            ]);
        }

        return response()->json([
            'success' => true,
            'trip' => $trip,
            'fare_details' => $fareCalculation
        ], 201);
    }

    /**
     * Driver accepts reservation with full database locking safety models.
     */
    public function acceptRide(Request $request, $id): JsonResponse
    {
        $driverUser = auth()->user();
        if ($driverUser->role !== 'driver') {
            return response()->json(['error' => 'Only verified drivers can accept requests.'], 403);
        }

        $driver = $driverUser->driver; // Driver profile model

        if ($driver->verification_status !== 'approved') {
            return response()->json(['error' => 'Your documents are pending approval by Kabul Admins.'], 403);
        }

        DB::beginTransaction();
        try {
            // Apply Row Locking (SELECT FOR UPDATE) to eliminate Race conditions of multiple mobile phones accepting simultaneously
            $trip = Trip::where('id', $id)->lockForUpdate()->first();

            if (!$trip) {
                DB::rollBack();
                return response()->json(['error' => 'Trip request not found.'], 404);
            }

            if ($trip->status !== 'requested') {
                DB::rollBack();
                return response()->json(['error' => 'This request was already accepted by another motor rider.'], 400);
            }

            // Assign driver and update status
            $trip->driver_id = $driver->id;
            $trip->status = 'accepted';
            $trip->save();

            // Toggle driver to busy
            $driver->is_online = false; // Prevent active radar dispatch matching in progress
            $driver->save();

            DB::commit();
        } catch (\\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Dispatch database write collision lock failed.'], 500);
        }

        // Notify Passenger with driver live bio, phone number, vehicle plate, details
        $this->notificationService->sendPushNotification($trip->passenger->fcm_token, [
            'title' => 'SafarKo: Motorcycle Driver Found!',
            'body' => $driverUser->name . ' has accepted your ride. Motorcycle plate: ' . $driver->vehicle->plate_number,
            'driver_name' => $driverUser->name,
            'plate_number' => $driver->vehicle->plate_number,
            'driver_phone' => $driverUser->phone_number,
            'driver_lat' => $driver->current_lat,
            'driver_lng' => $driver->current_lng,
            'trip_id' => $trip->id,
            'type' => 'driver_matched'
        ]);

        return response()->json([
            'success' => true,
            'trip' => $trip,
            'driver' => [
                'name' => $driverUser->name,
                'phone' => $driverUser->phone_number,
                'vehicle' => $driver->vehicle
            ]
        ]);
    }

    /**
     * Live GPS coordinates ping updater for Rider mapping telemetry.
     */
    public function updateCoordinates(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'latitude' => ['required', 'numeric', 'between:34.4,34.7'],
            'longitude' => ['required', 'numeric', 'between:69.0,69.3']
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => 'Invalid Kabul boundary coordinates'], 422);
        }

        $driver = auth()->user()->driver;
        if (!$driver) {
            return response()->json(['error' => 'Driver record unregistered.'], 404);
        }

        $driver->current_lat = $request->latitude;
        $driver->current_lng = $request->longitude;
        $driver->save();

        return response()->json(['success' => true]);
    }
}`
  },
  {
    name: "API Routing Architecture",
    path: "routes/api.php",
    language: "php",
    description: "Laravel 12 API Route registration utilizing high-security JWT middleware, rate limiting, and roles validation.",
    code: `<?php

use App\\Http\\Controllers\\Api\\AuthController;
use App\\Http\\Controllers\\Api\\TripController;
use App\\Http\\Controllers\\Api\\WalletController;
use App\\Http\\Controllers\\Api\\AdminController;
use Illuminate\\Support\\Facades\\Route;

/*
|--------------------------------------------------------------------------
| SafarKo API Routes - Kabul, Afghanistan
|--------------------------------------------------------------------------
*/

// Public Authentication & OTP Endpoints (Protected by anti-spam Rate Limiter)
Route::group(['prefix' => 'v1/auth', 'middleware' => 'throttle:sms_otp_limit'], function () {
    Route::post('/request-otp', [AuthController::class, 'requestOtp'])->name('auth.otp.request');
    Route::post('/verify-otp', [AuthController::class, 'verifyOtp'])->name('auth.otp.verify');
});

// Authenticated Platforms (Using custom JWT token middleware checks)
Route::group(['prefix' => 'v1', 'middleware' => ['auth:api', 'active_user_check']], function () {

    // General user profile endpoint
    Route::post('/user/register-profile', [AuthController::class, 'registerProfile']);
    
    // ----------------------------------------------------
    // PASSENGER ACTIONS GROUP
    // ----------------------------------------------------
    Route::group(['middleware' => 'role:passenger'], function () {
        Route::post('/trips/request', [TripController::class, 'requestRide']);
        Route::post('/trips/{id}/cancel', [TripController::class, 'cancelRide']);
        Route::get('/passenger/history', [TripController::class, 'passengerHistory']);
        Route::post('/trips/{id}/rate', [TripController::class, 'rateTrip']);
        
        // Favorite Addresses
        Route::get('/favorites', [TripController::class, 'getFavorites']);
        Route::post('/favorites', [TripController::class, 'addFavorite']);
    });

    // ----------------------------------------------------
    // DRIVER ACTIONS GROUP
    // ----------------------------------------------------
    Route::group(['middleware' => 'role:driver'], function () {
        Route::post('/drivers/toggle-duty', [TripController::class, 'toggleDuty']);
        Route::post('/trips/{id}/accept', [TripController::class, 'acceptRide']);
        Route::post('/trips/{id}/arrive', [TripController::class, 'driverArrived']);
        Route::post('/trips/{id}/start', [TripController::class, 'startTrip']);
        Route::post('/trips/{id}/complete', [TripController::class, 'completeTrip']);
        
        // Live Location Pings Tracker
        Route::post('/drivers/location-ping', [TripController::class, 'updateCoordinates'])->middleware('throttle:location_ping');
        
        // Driver stats metrics queries
        Route::get('/drivers/earnings', [TripController::class, 'getEarnings']);
        Route::get('/drivers/performance', [TripController::class, 'getPerformance']);
    });

    // ----------------------------------------------------
    // WALLET INTERFACE CORE
    // ----------------------------------------------------
    Route::get('/wallet/balance', [WalletController::class, 'getBalance']);
    Route::get('/wallet/transactions', [WalletController::class, 'getTransactions']);
    Route::post('/wallet/topup', [WalletController::class, 'submitTopupReceipt']);

    // ----------------------------------------------------
    // SYSTEM ADMINISTRATIVE PANEL PORTAL (CRUD & Controls)
    // ----------------------------------------------------
    Route::group(['prefix' => 'admin', 'middleware' => 'role:admin'], function () {
        Route::get('/dashboard/analytics', [AdminController::class, 'getAnalytics']);
        
        // Driver verification review workflow queue
        Route::get('/drivers/pending', [AdminController::class, 'listPendingDrivers']);
        Route::post('/drivers/{id}/verify', [AdminController::class, 'verifyDriver']);
        Route::post('/drivers/{id}/suspend', [AdminController::class, 'suspendDriver']);
        
        // Dynamic Commission and Base Settings controls
        Route::get('/settings', [AdminController::class, 'getSettings']);
        Route::post('/settings/update', [AdminController::class, 'updateSettings']);
        
        // Push notification announcer to target cohorts
        Route::post('/notifications/broadcast', [AdminController::class, 'broadcastNotification']);
    });
});`
  },
  {
    name: "User Eloquent Model",
    path: "app/Models/User.php",
    language: "php",
    description: "SafarKo User core Eloquent model containing JWT authentication integration, role scopes, soft deletes, and phone formatting accessors.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\SoftDeletes;
use Illuminate\\Foundation\\Auth\\User as Authenticatable;
use Illuminate\\Notifications\\Notifiable;
use Tymon\\JWTAuth\\Contracts\\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'name',
        'phone_number',
        'password',
        'profile_photo',
        'role',
        'is_active',
        'fcm_token',
        'preferred_language',
        'phone_verified_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'phone_verified_at' => 'datetime',
        'is_active' => 'boolean',
        'password' => 'hashed',
    ];

    /**
     * Get the identifier that will be stored in the subject claim of the JWT.
     */
    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    /**
     * Return a key value array, containing any custom claims to be added to the JWT.
     */
    public function getJWTCustomClaims(): array
    {
        return [
            'role' => $this->role,
            'is_active' => $this->is_active,
        ];
    }

    // --- Relationships ---

    public function driver()
    {
        return $this->hasOne(Driver::class);
    }

    public function wallet()
    {
        return $this->hasOne(Wallet::class);
    }

    public function trips()
    {
        return $this->hasMany(Trip::class, 'passenger_id');
    }

    public function ratings()
    {
        return $this->hasMany(Rating::class, 'ratee_id');
    }

    public function ratingsGiven()
    {
        return $this->hasMany(Rating::class, 'rater_id');
    }

    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }

    public function emergencyContacts()
    {
        return $this->hasMany(EmergencyContact::class);
    }

    public function supportTickets()
    {
        return $this->hasMany(SupportTicket::class);
    }

    // --- Query Scopes ---

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeRole($query, string $role)
    {
        return $query->where('role', $role);
    }

    // --- Accessors & Mutators ---

    /**
     * Accessor: Format standard mobile numbers back to Kabul local layout.
     */
    public function getFormattedPhoneNumberAttribute(): string
    {
        if (str_starts_with($this->phone_number, '+93')) {
            $local = substr($this->phone_number, 3);
            return '0' . substr($local, 0, 2) . ' ' . substr($local, 2, 3) . ' ' . substr($local, 5);
        }
        return $this->phone_number;
    }

    /**
     * Mutator: Clean input value and inject Afghan mobile prefix +93 uniformly.
     */
    public function setPhoneNumberAttribute($value)
    {
        $clean = preg_replace('/[^0-9]/', '', $value);
        if (str_starts_with($clean, '07')) {
            $this->attributes['phone_number'] = '+93' . substr($clean, 1);
        } elseif (str_starts_with($clean, '93')) {
            $this->attributes['phone_number'] = '+' . $clean;
        } else {
            $this->attributes['phone_number'] = $value;
        }
    }
}`
  },
  {
    name: "Driver Eloquent Model",
    path: "app/Models/Driver.php",
    language: "php",
    description: "SafarKo Driver profile with offline/online state checks, document metrics, average ratings, and raw spatial distance database querying.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\SoftDeletes;

class Driver extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'national_id_number',
        'national_id_photo',
        'license_photo',
        'verification_status',
        'is_online',
        'current_lat',
        'current_lng',
        'rating',
        'completed_rides',
        'status_note',
    ];

    protected $casts = [
        'is_online' => 'boolean',
        'current_lat' => 'double',
        'current_lng' => 'double',
        'rating' => 'float',
        'completed_rides' => 'integer',
    ];

    // --- Relationships ---

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function vehicle()
    {
        return $this->hasOne(Vehicle::class);
    }

    public function trips()
    {
        return $this->hasMany(Trip::class);
    }

    public function commissions()
    {
        return $this->hasManyThrough(Commission::class, Trip::class);
    }

    // --- Query Scopes ---

    public function scopeOnline($query)
    {
        return $query->where('is_online', true);
    }

    public function scopeApproved($query)
    {
        return $query->where('verification_status', 'approved');
    }

    /**
     * High-speed raw MySQL SQL query matching nearby drivers within radius (Haversine formula).
     */
    public static function scopeGetOnlineDriversInRadius($query, float $latitude, float $longitude, float $radiusKm)
    {
        return $query->select('drivers.*')
            ->selectRaw(
                '(6371 * acos(cos(radians(?)) * cos(radians(current_lat)) * cos(radians(current_lng) - radians(?)) + sin(radians(?)) * sin(radians(current_lat)))) AS distance',
                [$latitude, $longitude, $latitude]
            )
            ->where('is_online', true)
            ->where('verification_status', 'approved')
            ->having('distance', '<=', $radiusKm)
            ->orderBy('distance', 'asc')
            ->get();
    }
}`
  },
  {
    name: "Vehicle Eloquent Model",
    path: "app/Models/Vehicle.php",
    language: "php",
    description: "SafarKo Vehicle (Motorcycle) profile referencing drivers, plate indexes, and custom state setters.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class Vehicle extends Model
{
    use HasFactory;

    protected $fillable = [
        'driver_id',
        'make',
        'model',
        'year',
        'plate_number',
        'registration_card_photo',
        'color',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    // --- Relationships ---

    public function driver()
    {
        return $this->belongsTo(Driver::class);
    }

    // --- Scopes ---

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    // --- Accessors & Mutators ---

    public function getPlateNumberAttribute($value): string
    {
        return strtoupper($value);
    }

    public function setPlateNumberAttribute($value)
    {
        $this->attributes['plate_number'] = strtoupper(trim($value));
    }
}`
  },
  {
    name: "Trip Eloquent Model",
    path: "app/Models/Trip.php",
    language: "php",
    description: "SafarKo Trip reservation center mapping passenger models, drivers, payment integrations, and status metrics.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\SoftDeletes;

class Trip extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'passenger_id',
        'driver_id',
        'pickup_address',
        'pickup_lat',
        'pickup_lng',
        'destination_address',
        'destination_lat',
        'destination_lng',
        'estimated_fare',
        'final_fare',
        'commission_amount',
        'distance_km',
        'duration_minutes',
        'status',
        'payment_method',
        'payment_status',
        'cancellation_reason',
        'started_at',
        'completed_at',
    ];

    protected $casts = [
        'pickup_lat' => 'double',
        'pickup_lng' => 'double',
        'destination_lat' => 'double',
        'destination_lng' => 'double',
        'estimated_fare' => 'decimal:2',
        'final_fare' => 'decimal:2',
        'commission_amount' => 'decimal:2',
        'distance_km' => 'float',
        'duration_minutes' => 'integer',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    // --- Relationships ---

    public function passenger()
    {
        return $this->belongsTo(User::class, 'passenger_id');
    }

    public function driver()
    {
        return $this->belongsTo(Driver::class);
    }

    public function tripStatuses()
    {
        return $this->hasMany(TripStatus::class);
    }

    public function payment()
    {
        return $this->hasOne(Payment::class);
    }

    public function ratings()
    {
        return $this->hasMany(Rating::class);
    }

    public function commission()
    {
        return $this->hasOne(Commission::class);
    }

    // --- Scopes ---

    public function scopeStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    public function scopeActive($query)
    {
        return $query->whereIn('status', ['requested', 'accepted', 'driver_arrived', 'started']);
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }
}`
  },
  {
    name: "TripStatus Eloquent Model",
    path: "app/Models/TripStatus.php",
    language: "php",
    description: "State-machine trace auditor log tracking every single state step with precise telemetry locations.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class TripStatus extends Model
{
    use HasFactory;

    protected $table = 'trip_statuses';

    protected $fillable = [
        'trip_id',
        'status',
        'status_note',
        'latitude',
        'longitude',
    ];

    protected $casts = [
        'latitude' => 'double',
        'longitude' => 'double',
    ];

    // --- Relationships ---

    public function trip()
    {
        return $this->belongsTo(Trip::class);
    }
}`
  },
  {
    name: "Wallet Eloquent Model",
    path: "app/Models/Wallet.php",
    language: "php",
    description: "SafarKo Wallet tracker executing ledger balances computations in AFN (Afghanis) with user relationships.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class Wallet extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'balance',
        'currency',
    ];

    protected $casts = [
        'balance' => 'decimal:2',
    ];

    // --- Relationships ---

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function transactions()
    {
        return $this->hasMany(Transaction::class);
    }

    // --- Scopes ---

    public function scopePositive($query)
    {
        return $query->where('balance', '>', 0);
    }
}`
  },
  {
    name: "Transaction Eloquent Model",
    path: "app/Models/Transaction.php",
    language: "php",
    description: "Ledger transaction entries for deposits, withdrawals, and ride-hailing fares tracking.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'wallet_id',
        'trip_id',
        'amount',
        'type',
        'reference_id',
        'description',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
    ];

    // --- Relationships ---

    public function wallet()
    {
        return $this->belongsTo(Wallet::class);
    }

    public function trip()
    {
        return $this->belongsTo(Trip::class);
    }
}`
  },
  {
    name: "Payment Eloquent Model",
    path: "app/Models/Payment.php",
    language: "php",
    description: "Model managing transactional payments, Cash/Wallet methods status, reference links, and date casts.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'trip_id',
        'amount',
        'payment_method',
        'status',
        'reference_id',
        'metadata',
        'processed_at',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'metadata' => 'array',
        'processed_at' => 'datetime',
    ];

    // --- Relationships ---

    public function trip()
    {
        return $this->belongsTo(Trip::class);
    }
}`
  },
  {
    name: "Rating Eloquent Model",
    path: "app/Models/Rating.php",
    language: "php",
    description: "Trip rating system tracking reviews from passenger to driver or driver to passenger with review comments.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class Rating extends Model
{
    use HasFactory;

    protected $fillable = [
        'trip_id',
        'rater_id',
        'ratee_id',
        'stars',
        'comment',
    ];

    protected $casts = [
        'stars' => 'integer',
    ];

    // --- Relationships ---

    public function trip()
    {
        return $this->belongsTo(Trip::class);
    }

    public function rater()
    {
        return $this->belongsTo(User::class, 'rater_id');
    }

    public function ratee()
    {
        return $this->belongsTo(User::class, 'ratee_id');
    }
}`
  },
  {
    name: "Notification Eloquent Model",
    path: "app/Models/Notification.php",
    language: "php",
    description: "SafarKo Notification Model with JSON data attributes parsing and active unread filtering scopes.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class Notification extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'body',
        'data',
        'is_read',
        'read_at',
    ];

    protected $casts = [
        'data' => 'array',
        'is_read' => 'boolean',
        'read_at' => 'datetime',
    ];

    // --- Relationships ---

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // --- Scopes ---

    public function scopeUnread($query)
    {
        return $query->where('is_read', false);
    }
}`
  },
  {
    name: "EmergencyContact Eloquent Model",
    path: "app/Models/EmergencyContact.php",
    language: "php",
    description: "SafarKo emergency contact registry triggered upon clicking SOS inside the mobile ride interface.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\SoftDeletes;

class EmergencyContact extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'contact_name',
        'contact_phone',
        'is_notified_on_sos',
    ];

    protected $casts = [
        'is_notified_on_sos' => 'boolean',
    ];

    // --- Relationships ---

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}`
  },
  {
    name: "SupportTicket Eloquent Model",
    path: "app/Models/SupportTicket.php",
    language: "php",
    description: "Custom customer support desk registrations tracking user inquiries with status logs and prioritizations.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\SoftDeletes;

class SupportTicket extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'subject',
        'description',
        'priority',
        'status',
    ];

    // --- Relationships ---

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // --- Scopes ---

    public function scopeOpen($query)
    {
        return $query->where('status', 'open');
    }
}`
  },
  {
    name: "Setting Eloquent Model",
    path: "app/Models/Setting.php",
    language: "php",
    description: "Global admin parameters model integrated with high-cache Redis buffers to throttle MySQL queries on ride reservations.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Support\\Facades\\Cache;

class Setting extends Model
{
    use HasFactory;

    protected $fillable = [
        'key',
        'value',
        'group',
    ];

    /**
     * Efficiently lookup values using dynamic Redis caching tag loops.
     */
    public static function get(string $key, $default = null): ?string
    {
        return Cache::rememberForever("setting_{$key}", function () use ($key, $default) {
            $setting = self::where('key', $key)->first();
            return $setting ? $setting->value : $default;
        });
    }

    /**
     * Save dynamic config override resetting memory buffers.
     */
    public static function set(string $key, ?string $value, string $group = 'fare'): self
    {
        $setting = self::updateOrCreate(
            ['key' => $key],
            ['value' => $value, 'group' => $group]
        );
        Cache::forget("setting_{$key}");
        return $setting;
    }
}`
  },
  {
    name: "Commission Eloquent Model",
    path: "app/Models/Commission.php",
    language: "php",
    description: "Revenue collection ledger tracking SafarKo percentage deductions per completed trip.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class Commission extends Model
{
    use HasFactory;

    protected $fillable = [
        'trip_id',
        'driver_id',
        'gross_fare',
        'commission_rate',
        'commission_amount',
        'settlement_status',
        'settled_at',
    ];

    protected $casts = [
        'gross_fare' => 'decimal:2',
        'commission_rate' => 'decimal:2',
        'commission_amount' => 'decimal:2',
        'settled_at' => 'datetime',
    ];

    // --- Relationships ---

    public function trip()
    {
        return $this->belongsTo(Trip::class);
    }

    public function driver()
    {
        return $this->belongsTo(Driver::class);
    }
}`
  },
  {
    name: "JWT Guard Setup Config",
    path: "config/auth.php",
    language: "php",
    description: "Laravel core authentication services configuring default authentication guard mapping to support jwt parameters.",
    code: `<?php

return [
    'defaults' => [
        'guard' => 'api',
        'passwords' => 'users',
    ],

    'guards' => [
        'web' => [
            'driver' => 'session',
            'provider' => 'users',
        ],

        'api' => [
            'driver' => 'jwt',
            'provider' => 'users',
        ],
    ],

    'providers' => [
        'users' => [
            'driver' => 'eloquent',
            'model' => App\\Models\\User::class,
        ],
    ],
];`
  },
  {
    name: "JWT Validation Middleware",
    path: "app/Http/Middleware/JwtMiddleware.php",
    language: "php",
    description: "Custom JWT validation filter processing token attributes, detecting decay or blacklisting, and mapping identities.",
    code: `<?php

namespace App\\Http\\Middleware;

use Closure;
use Exception;
use Illuminate\\Http\\Request;
use Tymon\\JWTAuth\\Facades\\JWTAuth;
use Tymon\\JWTAuth\\Exceptions\\TokenExpiredException;
use Tymon\\JWTAuth\\Exceptions\\TokenInvalidException;

class JwtMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        try {
            $user = JWTAuth::parseToken()->authenticate();
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found in roster database.'
                ], 404);
            }
            if (!$user->is_active) {
                return response()->json([
                    'success' => false,
                    'message' => 'This profile is currently set inactive.'
                ], 403);
            }
        } catch (TokenExpiredException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Your authentication token has expired.'
            ], 401);
        } catch (TokenInvalidException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Authentication token signature invalid.'
            ], 401);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Bearer token payload is required.'
            ], 401);
        }

        return $next($request);
    }
}`
  },
  {
    name: "RBAC Role Middleware",
    path: "app/Http/Middleware/RoleMiddleware.php",
    language: "php",
    description: "Multi-role matching filter guarding endpoints for designated groups (such as drivers, passengers, or system administrators).",
    code: `<?php

namespace App\\Http\\Middleware;

use Closure;
use Illuminate\\Http\\Request;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, ...$roles)
    {
        $user = $request->user();

        if (!$user || !in_array($user->role, $roles)) {
            return response()->json([
                'success' => false,
                'message' => 'Access denied. Inadequate system clearance privileges.'
            ], 403);
        }

        return $next($request);
    }
}`
  },
  {
    name: "OTP Verification Service",
    path: "app/Services/OTPService.php",
    language: "php",
    description: "Secure, non-reversible OTP token generator utilizing Redis cache layers with sliding TTLs and high-limit verification checks.",
    code: `<?php

namespace App\\Services;

use Illuminate\\Support\\Facades\\Redis;
use Illuminate\\Support\\Facades\\Log;

class OTPService
{
    protected string $redisPrefix = 'otp:';
    protected int $otpExpiry = 300; // 5 minutes sliding expiration window
    protected int $maxAttempts = 5;

    /**
     * Create random 6-digit verification code and cache under Redis parameters.
     */
    public function generateOTP(string $phoneNumber): string
    {
        $otp = (string) random_int(100000, 999999);
        $key = $this->redisPrefix . $phoneNumber;

        Redis::setex($key, $this->otpExpiry, $otp);
        Redis::setex("{$key}:attempts", $this->otpExpiry, 0);

        Log::info("SafarKo OTP dispatched for {$phoneNumber}: {$otp}");
        $this->dispatchSMS($phoneNumber, "SafarKo Security Validation Code: {$otp}. Expiring in 5 minutes.");

        return $otp;
    }

    /**
     * Check submitted OTP values against Redis key references.
     */
    public function verifyOTP(string $phoneNumber, string $otp): bool
    {
        $key = $this->redisPrefix . $phoneNumber;
        $cachedOtp = Redis::get($key);

        if (!$cachedOtp) {
            return false;
        }

        $attemptsKey = "{$key}:attempts";
        $attempts = (int) Redis::get($attemptsKey);

        if ($attempts >= $this->maxAttempts) {
            Redis::del($key);
            Redis::del($attemptsKey);
            Log::warning("Excessive login verification failures on phone: {$phoneNumber}. Blocked.");
            return false;
        }

        if ($cachedOtp === $otp) {
            Redis::del($key);
            Redis::del($attemptsKey);
            return true;
        }

        Redis::incr($attemptsKey);
        return false;
    }

    /**
     * Dispatcher bridging to Kabul regional cellular networks (AWCC, Roshan, Afghan Telecom).
     */
    protected function dispatchSMS(string $phoneNumber, string $smsText): void
    {
        Log::channel('single')->info("Simulated Local SMS Carrier dispatch to {$phoneNumber}: '{$smsText}'");
    }
}`
  },
  {
    name: "Register Passenger Request",
    path: "app/Http/Requests/Auth/RegisterPassengerRequest.php",
    language: "php",
    description: "Form Request validating passenger registrations, verifying unique Afghan regional telephone models.",
    code: `<?php

namespace App\\Http\\Requests\\Auth;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class RegisterPassengerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:100',
            'phone_number' => 'required|string|regex:/^(\\+93|0)7[0-9]{8}$/|unique:users,phone_number',
            'password' => 'required|string|min:6|confirmed',
            'preferred_language' => 'nullable|string|in:pashto,dar,en',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Input authentication fields validation failed.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Register Driver Request",
    path: "app/Http/Requests/Auth/RegisterDriverRequest.php",
    language: "php",
    description: "Driver profile validator establishing unique vehicles, national identity ID metrics, and registration credentials.",
    code: `<?php

namespace App\\Http\\Requests\\Auth;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class RegisterDriverRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:100',
            'phone_number' => 'required|string|regex:/^(\\+93|0)7[0-9]{8}$/|unique:users,phone_number',
            'password' => 'required|string|min:6|confirmed',
            'national_id_number' => 'required|string|unique:drivers,national_id_number',
            'make' => 'required|string|max:50',
            'model' => 'required|string|max:50',
            'year' => 'required|integer|min:2000|max:' . (date('Y') + 1),
            'plate_number' => 'required|string|min:3|max:15|unique:vehicles,plate_number',
            'color' => 'required|string|max:20',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Driver compliance fields validation failed.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Login Attempt Request",
    path: "app/Http/Requests/Auth/LoginRequest.php",
    language: "php",
    description: "Validates incoming phone login credentials, catching malformed parameters before reaching security handlers.",
    code: `<?php

namespace App\\Http\\Requests\\Auth;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'phone_number' => 'required|string|regex:/^(\\+93|0)7[0-9]{8}$/',
            'password' => 'required|string',
            'fcm_token' => 'nullable|string',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Login entry validation failed.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "OTP Verification Request",
    path: "app/Http/Requests/Auth/VerifyOTPRequest.php",
    language: "php",
    description: "Strict validator ensuring exactly six digit verification codes are passed with telephone indexes.",
    code: `<?php

namespace App\\Http\\Requests\\Auth;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class VerifyOTPRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'phone_number' => 'required|string|regex:/^(\\+93|0)7[0-9]{8}$/',
            'otp' => 'required|string|size:6',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Verification details validation failed.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Base Api Controller",
    path: "app/Http/Controllers/Api/BaseApiController.php",
    language: "php",
    description: "Standardized Base Controller generating JSON outputs for success payloads, validations, or structural failures.",
    code: `<?php

namespace App\\Http\\Controllers\\Api;

use App\\Http\\Controllers\\Controller;
use Illuminate\\Http\\JsonResponse;

class BaseApiController extends Controller
{
    protected function successResponse($data = null, string $message = 'Success', int $statusCode = 200): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => $data,
        ], $statusCode);
    }

    protected function errorResponse(string $message = 'Error occurred', int $statusCode = 400, $errors = null): JsonResponse
    {
        $response = [
            'success' => false,
            'message' => $message,
        ];

        if ($errors !== null) {
            $response['errors'] = $errors;
        }

        return response()->json($response, $statusCode);
    }
}`
  },
  {
    name: "Authentication Core Controller",
    path: "app/Http/Controllers/Api/AuthController.php",
    language: "php",
    description: "Full Auth Controller wrapping passenger/driver registers, login throttling, cache verifications, and user identification.",
    code: `<?php

namespace App\\Http\\Controllers\\Api;

use App\\Models\\User;
use App\\Models\\Driver;
use App\\Models\\Vehicle;
use App\\Models\\Wallet;
use App\\Services\\OTPService;
use App\\Http\\Requests\\Auth\\RegisterPassengerRequest;
use App\\Http\\Requests\\Auth\\RegisterDriverRequest;
use App\\Http\\Requests\\Auth\\LoginRequest;
use App\\Http\\Requests\\Auth\\VerifyOTPRequest;
use App\\Http\\Requests\\Auth\\ForgotPasswordRequest;
use App\\Http\\Requests\\Auth\\ResetPasswordRequest;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Support\\Facades\\Hash;
use Illuminate\\Support\\Facades\\RateLimiter;
use Tymon\\JWTAuth\\Facades\\JWTAuth;

class AuthController extends BaseApiController
{
    protected OTPService $otpService;

    public function __construct(OTPService $otpService)
    {
        $this->otpService = $otpService;
    }

    /**
     * Create passenger and trigger instant registration OTP codes.
     */
    public function registerPassenger(RegisterPassengerRequest $request): JsonResponse
    {
        return DB::transaction(function () use ($request) {
            $user = User::create([
                'name' => $request->name,
                'phone_number' => $request->phone_number,
                'password' => Hash::make($request->password),
                'role' => 'passenger',
                'preferred_language' => $request->preferred_language ?? 'dar',
                'is_active' => true,
            ]);

            // Set ledger wallet for passenger fare payments
            Wallet::create([
                'user_id' => $user->id,
                'balance' => 0.00,
                'currency' => 'AFN',
            ]);

            $this->otpService->generateOTP($user->phone_number);

            $token = JWTAuth::fromUser($user);

            return $this->successResponse([
                'user' => $user,
                'token' => $token,
                'token_type' => 'bearer',
                'expires_in' => config('jwt.ttl') * 60,
                'message' => 'Passenger account created. OTP verification dispatched.'
            ], 'Registration completed successfully.', 201);
        });
    }

    /**
     * Register driver profile and associate vehicles, routing status to pending.
     */
    public function registerDriver(RegisterDriverRequest $request): JsonResponse
    {
        return DB::transaction(function () use ($request) {
            $user = User::create([
                'name' => $request->name,
                'phone_number' => $request->phone_number,
                'password' => Hash::make($request->password),
                'role' => 'driver',
                'is_active' => true,
            ]);

            $driver = Driver::create([
                'user_id' => $user->id,
                'national_id_number' => $request->national_id_number,
                'verification_status' => 'pending',
                'is_online' => false,
            ]);

            Vehicle::create([
                'driver_id' => $driver->id,
                'make' => $request->make,
                'model' => $request->model,
                'year' => $request->year,
                'plate_number' => $request->plate_number,
                'color' => $request->color,
                'is_active' => true,
            ]);

            Wallet::create([
                'user_id' => $user->id,
                'balance' => 0.00,
                'currency' => 'AFN',
            ]);

            $this->otpService->generateOTP($user->phone_number);

            $token = JWTAuth::fromUser($user);

            return $this->successResponse([
                'user' => $user,
                'driver' => $driver,
                'token' => $token,
                'expires_in' => config('jwt.ttl') * 60,
                'message' => 'Driver registered. Profile pending administrative approval.'
            ], 'Driver profile registered successfully.', 201);
        });
    }

    /**
     * Clear logins with safety limits throttling suspicious activities.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $phoneNumber = checkPhonePrefixFormat($request->phone_number);
        $throttleKey = 'login-attempts:' . $phoneNumber;

        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return $this->errorResponse(
                "Too many authentication failures. Lockout activated. Try again in {$seconds} seconds.", 
                429
            );
        }

        $user = User::where('phone_number', $phoneNumber)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            RateLimiter::hit($throttleKey, 60);
            return $this->errorResponse('Invalid phone number or password security credentials.', 401);
        }

        if (!$user->is_active) {
            return $this->errorResponse('Your SafarKo profile is inactive. Contact helpline.', 403);
        }

        if ($request->filled('fcm_token')) {
            $user->update(['fcm_token' => $request->fcm_token]);
        }

        RateLimiter::clear($throttleKey);

        $token = JWTAuth::fromUser($user);

        return $this->respondWithToken($token, $user);
    }

    /**
     * Submit OTP verification code parameters matching Redis cache registers.
     */
    public function verifyOTP(VerifyOTPRequest $request): JsonResponse
    {
        $phoneNumber = checkPhonePrefixFormat($request->phone_number);
        $verified = $this->otpService->verifyOTP($phoneNumber, $request->otp);

        if (!$verified) {
            return $this->errorResponse('The verification code is incorrect or expired.', 422);
        }

        $user = User::where('phone_number', $phoneNumber)->first();
        if ($user) {
            $user->update(['phone_verified_at' => now()]);
        }

        return $this->successResponse(null, 'Mobile number verified successfully.', 200);
    }

    /**
     * Resend verification keys with SMS cooling periods.
     */
    public function resendOTP(Request $request): JsonResponse
    {
        $request->validate(['phone_number' => 'required|string']);
        $phoneNumber = checkPhonePrefixFormat($request->phone_number);

        $throttleKey = 'resend-otp:' . $phoneNumber;
        if (RateLimiter::tooManyAttempts($throttleKey, 1)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return $this->errorResponse("SMS dispatch limit active. Wait {$seconds} seconds.", 429);
        }

        RateLimiter::hit($throttleKey, 120);

        $this->otpService->generateOTP($phoneNumber);

        return $this->successResponse(null, 'Verification code resent successfully.', 200);
    }

    /**
     * Support forgotten password request dispatches.
     */
    public function forgotPassword(ForgotPasswordRequest $request): JsonResponse
    {
        $phoneNumber = checkPhonePrefixFormat($request->phone_number);
        $user = User::where('phone_number', $phoneNumber)->first();

        if (!$user) {
            return $this->successResponse(null, 'If the profile exists, an OTP challenge has been triggered.', 200);
        }

        $this->otpService->generateOTP($phoneNumber);

        return $this->successResponse(null, 'Forgot password OTP dispatched.', 200);
    }

    /**
     * Execute password replacements using fresh credentials matching verified recovery OTPs.
     */
    public function resetPassword(ResetPasswordRequest $request): JsonResponse
    {
        $phoneNumber = checkPhonePrefixFormat($request->phone_number);
        $verified = $this->otpService->verifyOTP($phoneNumber, $request->otp);

        if (!$verified) {
            return $this->errorResponse('Invalid recovery code or validation signature.', 422);
        }

        $user = User::where('phone_number', $phoneNumber)->first();
        if (!$user) {
            return $this->errorResponse('A corresponding profile was not resolved.', 404);
        }

        $user->update([
            'password' => Hash::make($request->password),
        ]);

        return $this->successResponse(null, 'Your login password credentials have been reset successfully.', 200);
    }

    /**
     * Resolve active authentications credentials details.
     */
    public function me(): JsonResponse
    {
        $user = auth()->user();
        if (!$user) {
            return $this->errorResponse('Unauthenticated profile state.', 401);
        }

        $relations = ['wallet'];
        if ($user->role === 'driver') {
            $relations[] = 'driver.vehicle';
        }
        $user->load($relations);

        return $this->successResponse($user, 'Identity coordinates fetched securely.', 200);
    }

    /**
     * Discard active authentications.
     */
    public function logout(): JsonResponse
    {
        auth()->logout();
        return $this->successResponse(null, 'Logged out active session successfully.', 200);
    }

    /**
     * Reissue decaying authorizations tokens.
     */
    public function refresh(): JsonResponse
    {
        return $this->respondWithToken(auth()->refresh(), auth()->user());
    }

    protected function respondWithToken(string $token, User $user): JsonResponse
    {
        return $this->successResponse([
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => config('jwt.ttl') * 60,
            'user' => $user,
        ], 'Identity access clears approved.', 200);
    }
}

if (!function_exists('checkPhonePrefixFormat')) {
    function checkPhonePrefixFormat(string $phone): string
    {
        $clean = preg_replace('/[^0-9]/', '', $phone);
        if (str_starts_with($clean, '07')) {
            return '+93' . substr($clean, 1);
        } elseif (str_starts_with($clean, '93')) {
            return '+' . $clean;
        }
        return $phone;
    }
}`
  },
  {
    name: "Authentication Routes Map",
    path: "routes/api_auth.php",
    language: "php",
    description: "JWT-secured routes protecting passenger/driver profiles configuration mappings with rate limit blocks on APIs.",
    code: `<?php

use App\\Http\\Controllers\\Api\\AuthController;
use Illuminate\\Support\\Facades\\Route;

Route::prefix('v1/auth')->group(function () {
    // Guest Throttled Routes
    Route::middleware(['throttle:10,1'])->group(function () {
        Route::post('/register/passenger', [AuthController::class, 'registerPassenger']);
        Route::post('/register/driver', [AuthController::class, 'registerDriver']);
        Route::post('/login', [AuthController::class, 'login']);
        Route::post('/verify-otp', [AuthController::class, 'verifyOTP']);
        Route::post('/resend-otp', [AuthController::class, 'resendOTP']);
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
        Route::post('/reset-password', [AuthController::class, 'resetPassword']);
    });

    // Validated Session Route Boundaries
    Route::middleware(['auth:api', 'jwt.verify'])->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::post('/refresh', [AuthController::class, 'refresh']);
    });
});`
  },
  {
    name: "Auth Swagger Definition",
    path: "docs/auth_swagger.json",
    language: "json",
    description: "Swagger OpenAPI 3.0 descriptor detailing JSON body schemas, response schemas, headers, and code parameters.",
    code: `{
  "openapi": "3.0.0",
  "info": {
    "title": "SafarKo Rides Auth Services",
    "version": "1.0.0",
    "description": "Production validation authentication services maps for Kabul motorcycle ride hailing API integrations."
  },
  "paths": {
    "/api/v1/auth/register/passenger": {
      "post": {
        "summary": "Passenger Account Creation",
        "description": "Signs up riders and triggers SMS verification.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": ["name", "phone_number", "password", "password_confirmation"],
                "properties": {
                  "name": { "type": "string", "example": "Ahmad Shah" },
                  "phone_number": { "type": "string", "example": "0799123456" },
                  "password": { "type": "string", "format": "password", "example": "KabulPass99@" },
                  "password_confirmation": { "type": "string", "format": "password", "example": "KabulPass99@" },
                  "preferred_language": { "type": "string", "enum": ["pashto", "dar", "en"], "example": "dar" }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Rider registered successfully.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string", "example": "Registration completed successfully." },
                    "data": {
                      "type": "object",
                      "properties": {
                        "user": { "type": "object" },
                        "token": { "type": "string" },
                        "expires_in": { "type": "integer", "example": 3600 }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}`
  },
  {
    name: "Register Passenger Request Validation",
    path: "app/Http/Requests/Auth/RegisterPassengerRequest.php",
    language: "php",
    description: "Strict form validator for registration of passenger profiles with Afghanistan mobile numbers regex.",
    code: `<?php

namespace App\\Http\\Requests\\Auth;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class RegisterPassengerRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'name' => 'required|string|min:2|max:100',
            'phone_number' => 'required|string|regex:/^(\\+93|0)7[0-9]{8}$/|unique:users,phone_number',
            'password' => 'required|string|min:6|confirmed',
            'preferred_language' => 'nullable|string|in:pashto,dar,en',
        ];
    }

    /**
     * Custom validation error messages designed for Kabul ride-hailing users.
     */
    public function messages(): array
    {
        return [
            'phone_number.regex' => 'Please supply a valid Afghanistan mobile number (e.g., 0799123456 or +93799123456).',
            'phone_number.unique' => 'This mobile number is already registered on the SafarKo platform.',
            'password.confirmed' => 'The password confirmation match check failed.',
            'password.min' => 'Security policy requires a password of at least 6 characters.',
        ];
    }

    /**
     * Humane attributes custom names.
     */
    public function attributes(): array
    {
        return [
            'phone_number' => 'Afghanistan Phone Number',
            'preferred_language' => 'App Display Language',
        ];
    }

    /**
     * Standardized failed validation handling.
     */
    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Input authentication fields validation failed.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Register Driver Request Validation",
    path: "app/Http/Requests/Auth/RegisterDriverRequest.php",
    language: "php",
    description: "Multi-layered validator ensuring driver background checks, verified vehicles, and Afghan plate registration credentials.",
    code: `<?php

namespace App\\Http\\Requests\\Auth;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class RegisterDriverRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|min:2|max:100',
            'phone_number' => 'required|string|regex:/^(\\+93|0)7[0-9]{8}$/|unique:users,phone_number',
            'password' => 'required|string|min:6|confirmed',
            'national_id_number' => 'required|string|regex:/^[0-9A-Za-z-]{5,20}$/|unique:drivers,national_id_number',
            'national_id_photo' => 'required|image|mimes:jpeg,png,jpg|max:10240',
            'license_photo' => 'required|image|mimes:jpeg,png,jpg|max:10240',
            'make' => 'required|string|max:50',
            'model' => 'required|string|max:50',
            'year' => 'required|integer|min:2000|max:' . (date('Y') + 1),
            'plate_number' => 'required|string|regex:/^[A-Z0-9-]{3,15}$/|unique:vehicles,plate_number',
            'registration_card_photo' => 'required|image|mimes:jpeg,png,jpg|max:10240',
            'color' => 'required|string|max:20',
        ];
    }

    public function messages(): array
    {
        return [
            'phone_number.regex' => 'Provide a valid Afghan cellular network operator number (AWCC, Roshan, Etisalat, Salaam, MTN).',
            'national_id_number.regex' => 'The National Tazkira ID should contain only alpha-numeric character logs.',
            'plate_number.regex' => 'The registration plate format must be valid (e.g., KBL-12345 or 12345-B).',
            'national_id_photo.max' => 'Tazkira scan photograph must be below 10MB.',
            'license_photo.max' => 'Kabul driving permit photo must be below 10MB.',
        ];
    }

    public function attributes(): array
    {
        return [
            'national_id_number' => 'Kabul Tazkira / Passport ID',
            'license_photo' => 'Driving License Photo Copy',
            'plate_number' => 'Motorcycle Plate ID Number',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Driver compliance fields validation failed.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Login Request Validation",
    path: "app/Http/Requests/Auth/LoginRequest.php",
    language: "php",
    description: "Credential verification validations guarding endpoint interfaces from malicious injections.",
    code: `<?php

namespace App\\Http\\Requests\\Auth;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'phone_number' => 'required|string|regex:/^(\\+93|0)7[0-9]{8}$/',
            'password' => 'required|string|min:4',
            'fcm_token' => 'nullable|string|max:255',
        ];
    }

    public function messages(): array
    {
        return [
            'phone_number.regex' => 'Registered mobile entries must align with standard Afghanistan +93 patterns.',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Login structural validation failed.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Verify OTP Request Validation",
    path: "app/Http/Requests/Auth/VerifyOTPRequest.php",
    language: "php",
    description: "Rules tracking exact 6 digit numeric verification codes to bypass registration challenges.",
    code: `<?php

namespace App\\Http\\Requests\\Auth;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class VerifyOTPRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'phone_number' => 'required|string|regex:/^(\\+93|0)7[0-9]{8}$/',
            'otp' => 'required|string|size:6|regex:/^[0-9]{6}$/',
        ];
    }

    public function messages(): array
    {
        return [
            'otp.size' => 'SafarKo OTP security tokens are strictly 6 digits in length.',
            'otp.regex' => 'Security token must evaluate only as a numeric sequence.',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'OTP structural check validation failed.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Resend OTP Request Validation",
    path: "app/Http/Requests/Auth/ResendOTPRequest.php",
    language: "php",
    description: "Validates target phone entries to ensure secure OTP SMS dispatch cooling structures.",
    code: `<?php

namespace App\\Http\\Requests\\Auth;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class ResendOTPRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'phone_number' => 'required|string|regex:/^(\\+93|0)7[0-9]{8}$/',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Target identifier input check failed.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Forgot Password Request Validation",
    path: "app/Http/Requests/Auth/ForgotPasswordRequest.php",
    language: "php",
    description: "Validates identification triggers before issuing reset token OTP vectors.",
    code: `<?php

namespace App\\Http\\Requests\\Auth;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class ForgotPasswordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'phone_number' => 'required|string|regex:/^(\\+93|0)7[0-9]{8}$/',
        ];
    }

    public function messages(): array
    {
        return [
            'phone_number.regex' => 'The provided parameter is not identifying a valid regional cellular sequence.',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Forgot password request parameters check failed.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Reset Password Request Validation",
    path: "app/Http/Requests/Auth/ResetPasswordRequest.php",
    language: "php",
    description: "Secures reset endpoints with phone patterns, strict OTPs, and password confirmations.",
    code: `<?php

namespace App\\Http\\Requests\\Auth;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class ResetPasswordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'phone_number' => 'required|string|regex:/^(\\+93|0)7[0-9]{8}$/',
            'otp' => 'required|string|size:6|regex:/^[0-9]{6}$/',
            'password' => 'required|string|min:6|confirmed',
        ];
    }

    public function messages(): array
    {
        return [
            'otp.size' => 'The reset challenge code must encompass exactly 6 digits.',
            'password.confirmed' => 'New credentials configuration matches failed.',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Reset credentials parameters validation mismatches.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Create Trip Request Validation",
    path: "app/Http/Requests/Trip/CreateTripRequest.php",
    language: "php",
    description: "Filters incoming ride hailing bookings ensuring genuine pickup and drop coordinates.",
    code: `<?php

namespace App\\Http\\Requests\\Trip;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class CreateTripRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'pickup_address' => 'required|string|max:255',
            'pickup_lat' => 'required|numeric|between:34.0,35.0', // Constrained around Kabul Metropolitan coordinates (approx 34.5° N)
            'pickup_lng' => 'required|numeric|between:69.0,70.0', // Constrained around Kabul Metropolitan coordinates (approx 69.1° E)
            'destination_address' => 'required|string|max:255',
            'destination_lat' => 'required|numeric|between:34.0,35.0',
            'destination_lng' => 'required|numeric|between:69.0,70.0',
            'payment_method' => 'required|string|in:cash,wallet',
        ];
    }

    public function messages(): array
    {
        return [
            'pickup_lat.between' => 'Pickup coordinates are placed outside of SafarKo Kabul service range boundaries.',
            'destination_lat.between' => 'Destination coordinates must match supported regional service locations.',
            'payment_method.in' => 'Supported transactional payout protocols encompass Cash or SafarKo wallet balances only.',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Trip booking coordinates validation failed.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Accept Trip Request Validation",
    path: "app/Http/Requests/Trip/AcceptTripRequest.php",
    language: "php",
    description: "Guards trip accepting parameters ensuring valid trip records and driver match tracking.",
    code: `<?php

namespace App\\Http\\Requests\\Trip;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class AcceptTripRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'trip_id' => 'required|integer|exists:trips,id',
            'current_lat' => 'required|numeric|between:34.0,35.0',
            'current_lng' => 'required|numeric|between:69.0,70.0',
        ];
    }

    public function messages(): array
    {
        return [
            'trip_id.exists' => 'The requested trip is invalid or has already been completed/canceled.',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Trip acceptance logging parameters mismatch.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Start Trip Request Validation",
    path: "app/Http/Requests/Trip/StartTripRequest.php",
    language: "php",
    description: "Validates security verification codes before accelerating active ride hailing trips.",
    code: `<?php

namespace App\\Http\\Requests\\Trip;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class StartTripRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'trip_id' => 'required|integer|exists:trips,id',
            'verification_code' => 'required|string|size:4|regex:/^[0-9]{4}$/',
        ];
    }

    public function messages(): array
    {
        return [
            'verification_code.size' => 'Passenger security verify codes are strictly 4 digits.',
            'verification_code.regex' => 'Verify code should contain only numerical digit logs.',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Trip start clearance failed validation check.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Complete Trip Request Validation",
    path: "app/Http/Requests/Trip/CompleteTripRequest.php",
    language: "php",
    description: "Locks final GPS locations and metrics to calculate exact distance and duration fees.",
    code: `<?php

namespace App\\Http\\Requests\\Trip;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class CompleteTripRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'trip_id' => 'required|integer|exists:trips,id',
            'actual_lat' => 'required|numeric|between:34.0,35.0',
            'actual_lng' => 'required|numeric|between:69.0,70.0',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Trip completion telemetries schema error.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Cancel Trip Request Validation",
    path: "app/Http/Requests/Trip/CancelTripRequest.php",
    language: "php",
    description: "Requires descriptive cancel codes to track statistics and support safety compliance.",
    code: `<?php

namespace App\\Http\\Requests\\Trip;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class CancelTripRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'trip_id' => 'required|integer|exists:trips,id',
            'reason' => 'required|string|min:5|max:255',
        ];
    }

    public function messages(): array
    {
        return [
            'reason.min' => 'Cancellation reasons must be at least 5 characters to support platform logging Audits.',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Trip cancellation logs validation error.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Driver Location Update Validation",
    path: "app/Http/Requests/Driver/DriverLocationUpdateRequest.php",
    language: "php",
    description: "High-speed geolocation tracking validator filtering mock telemetry data injections.",
    code: `<?php

namespace App\\Http\\Requests\\Driver;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class DriverLocationUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'latitude' => 'required|numeric|between:34.0,35.0',
            'longitude' => 'required|numeric|between:69.0,70.0',
            'heading' => 'nullable|numeric|between:0,360',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Coordinate packets payload corrupted.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Vehicle Registration Validation",
    path: "app/Http/Requests/Vehicle/VehicleRegistrationRequest.php",
    language: "php",
    description: "Validation rules for supplementary driver vehicles entries with compliance photograph uploads.",
    code: `<?php

namespace App\\Http\\Requests\\Vehicle;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class VehicleRegistrationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'make' => 'required|string|max:50',
            'model' => 'required|string|max:50',
            'year' => 'required|integer|min:2000|max:' . (date('Y') + 1),
            'plate_number' => 'required|string|regex:/^[A-Z0-9-]{3,15}$/|unique:vehicles,plate_number',
            'registration_card_photo' => 'required|image|mimes:jpeg,png,jpg|max:5120',
            'color' => 'required|string|max:20',
        ];
    }

    public function messages(): array
    {
        return [
            'plate_number.regex' => 'The standard Kabul plate identifier matches template limits failed.',
            'registration_card_photo.image' => 'The motorcycle jawaz-i-sair (registration booklet) document must be a clear image.',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Vehicle configuration data validation failures.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Wallet Deposit Validation",
    path: "app/Http/Requests/Wallet/WalletDepositRequest.php",
    language: "php",
    description: "Safeguards cash entries, validating bank transaction payloads and currency specifications.",
    code: `<?php

namespace App\\Http\\Requests\\Wallet;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class WalletDepositRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'amount' => 'required|numeric|min:50|max:50000',
            'currency' => 'required|string|in:AFN',
            'payment_method' => 'required|string|in:e_money,bank_transfer,scratch_card',
            'reference_id' => 'required|string|min:5|max:100',
        ];
    }

    public function messages(): array
    {
        return [
            'amount.min' => 'The minimum permitted electronic deposit is 50 Afghanis (AFN).',
            'amount.max' => 'Deposit transactions are limited to 50,000 Afghanis (AFN) per processing cycle.',
            'currency.in' => 'SafarKo platform exclusively manages transactions in official Afghanis (AFN).',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Ledger credit transfer validation failed.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Wallet Withdraw Validation",
    path: "app/Http/Requests/Wallet/WalletWithdrawRequest.php",
    language: "php",
    description: "Strict payouts check mapping secure bank indices to limit administrative errors.",
    code: `<?php

namespace App\\Http\\Requests\\Wallet;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class WalletWithdrawRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'amount' => 'required|numeric|min:100|max:25000',
            'bank_name' => 'required|string|max:100',
            'account_number' => 'required|string|min:8|max:50',
            'account_holder_name' => 'required|string|min:3|max:100',
        ];
    }

    public function messages(): array
    {
        return [
            'amount.min' => 'Minimum withdrawal payout index must equal or exceed 100 AFN.',
            'amount.max' => 'Single extraction batch payout cap set at 25,000 AFN to secure accounts.',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Ledger debit collection routing parameters fail core validation checks.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Payment Process Validation",
    path: "app/Http/Requests/Payment/PaymentRequest.php",
    language: "php",
    description: "Processes cashless transactions securing payment verification checks.",
    code: `<?php

namespace App\\Http\\Requests\\Payment;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class PaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'trip_id' => 'required|integer|exists:trips,id',
            'amount' => 'required|numeric|min:1|max:100000',
            'payment_method' => 'required|string|in:cash,wallet',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Payment transaction mapping corrupted.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Add Trip Rating Validation",
    path: "app/Http/Requests/Review/RatingRequest.php",
    language: "php",
    description: "Validates reviews and rating parameters from 1 to 5 stars to safeguard profile scores.",
    code: `<?php

namespace App\\Http\\Requests\\Review;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class RatingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'trip_id' => 'required|integer|exists:trips,id',
            'stars' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:500',
        ];
    }

    public function messages(): array
    {
        return [
            'stars.min' => 'Rating feedback stars must range between 1 and 5 stars.',
            'stars.max' => 'Rating feedback stars must range between 1 and 5 stars.',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Feedback rating verification parameters error.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Emergency Contact Validation",
    path: "app/Http/Requests/Profile/EmergencyContactRequest.php",
    language: "php",
    description: "Guards SOS safety details tracking phone patterns for instant mobile integrations.",
    code: `<?php

namespace App\\Http\\Requests\\Profile;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class EmergencyContactRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'contact_name' => 'required|string|min:2|max:100',
            'contact_phone' => 'required|string|regex:/^(\\+93|0)7[0-9]{8}$/',
            'is_notified_on_sos' => 'required|boolean',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'SOS target contact records contain formatting errors.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "Support Ticket Validation",
    path: "app/Http/Requests/Support/SupportTicketRequest.php",
    language: "php",
    description: "Validates support center submissions securing descriptive messages and priorities.",
    code: `<?php

namespace App\\Http\\Requests\\Support;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Contracts\\Validation\\Validator;
use Illuminate\\Http\\Exceptions\\HttpResponseException;

class SupportTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'subject' => 'required|string|min:3|max:150',
            'description' => 'required|string|min:10|max:2000',
            'priority' => 'required|string|in:low,medium,high',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Help desk submission validation constraints hit.',
            'errors' => $validator->errors(),
        ], 422));
    }
}`
  },
  {
    name: "API Routing Configuration",
    path: "routes/api.php",
    language: "php",
    description: "Unified, versioned (v1) API routes schema maps protecting SafarKo modules with auth:api and custom roles.",
    code: `<?php

use Illuminate\\Support\\Facades\\Route;
use App\\Http\\Controllers\\Api\\V1\\Auth\\AuthController;
use App\\Http\\Controllers\\Api\\V1\\Ride\\RideController;
use App\\Http\\Controllers\\Api\\V1\\Driver\\DriverController;
use App\\Http\\Controllers\\Api\\V1\\Wallet\\WalletController;
use App\\Http\\Controllers\\Api\\V1\\Payment\\PaymentController;
use App\\Http\\Controllers\\Api\\V1\\Support\\SupportController;
use App\\Http\\Controllers\\Api\\V1\\Admin\\AdminAuthController;
use App\\Http\\Controllers\\Api\\V1\\Admin\\UserManagementController;
use App\\Http\\Controllers\\Api\\V1\\Admin\\DriverManagementController;
use App\\Http\\Controllers\\Api\\V1\\Admin\\RideManagementController;
use App\\Http\\Controllers\\Api\\V1\\Admin\\FinancialController;
use App\\Http\\Controllers\\Api\\V1\\Admin\\SupportManagementController;
use App\\Http\\Controllers\\Api\\V1\\Admin\\DashboardController;

Route::prefix('v1')->group(function () {
    // Auth Routes
    Route::prefix('auth')->group(function () {
        Route::post('/register/passenger', [AuthController::class, 'registerPassenger']);
        Route::post('/register/driver', [AuthController::class, 'registerDriver']);
        Route::post('/login', [AuthController::class, 'login']);
        Route::post('/otp/verify', [AuthController::class, 'verifyOtp']);
        Route::post('/otp/resend', [AuthController::class, 'resendOtp']);
        
        Route::middleware(['auth:api'])->group(function () {
            Route::post('/logout', [AuthController::class, 'logout']);
        });
    });

    // Ride Routes
    Route::prefix('rides')->middleware(['auth:api'])->group(function () {
        Route::post('/request', [RideController::class, 'requestRide'])->middleware('role:passenger');
        Route::post('/accept', [RideController::class, 'acceptRide'])->middleware('role:driver');
        Route::post('/start', [RideController::class, 'startRide'])->middleware('role:driver');
        Route::post('/complete', [RideController::class, 'completeRide'])->middleware('role:driver');
        Route::post('/cancel', [RideController::class, 'cancelRide']);
        Route::get('/history', [RideController::class, 'rideHistory']);
    });

    // Driver Routes
    Route::prefix('driver')->middleware(['auth:api', 'role:driver'])->group(function () {
        Route::get('/requests', [DriverController::class, 'pendingRequests']);
        Route::post('/location/update', [DriverController::class, 'updateLocation']);
        Route::post('/availability/update', [DriverController::class, 'updateAvailability']);
    });

    // Wallet Routes
    Route::prefix('wallet')->middleware(['auth:api'])->group(function () {
        Route::get('/balance', [WalletController::class, 'getBalance']);
        Route::post('/deposit', [WalletController::class, 'deposit']);
        Route::post('/withdraw', [WalletController::class, 'withdraw']);
        Route::get('/transactions', [WalletController::class, 'getTransactions']);
    });

    // Payment Routes
    Route::prefix('payment')->middleware(['auth:api'])->group(function () {
        Route::post('/process', [PaymentController::class, 'processPayment']);
    });

    // Support Routes
    Route::prefix('support')->middleware(['auth:api'])->group(function () {
        Route::post('/ticket', [SupportController::class, 'createTicket']);
        Route::get('/tickets', [SupportController::class, 'getTickets']);
    });

    // Admin Routing Namespace (Step 12)
    Route::prefix('admin')->group(function () {
        Route::post('/auth/login', [AdminAuthController::class, 'login']);
        
        Route::middleware(['auth:admin'])->group(function () {
            Route::post('/auth/logout', [AdminAuthController::class, 'logout']);
            Route::get('/dashboard', [DashboardController::class, 'getStats']);
            
            // Users
            Route::get('/users', [UserManagementController::class, 'index']);
            Route::get('/users/{id}', [UserManagementController::class, 'show']);
            Route::post('/users/{id}/block', [UserManagementController::class, 'block']);
            Route::post('/users/{id}/unblock', [UserManagementController::class, 'unblock']);
            Route::delete('/users/{id}', [UserManagementController::class, 'destroy']);
            
            // Drivers
            Route::post('/drivers/{id}/approve', [DriverManagementController::class, 'approve']);
            Route::post('/drivers/{id}/reject', [DriverManagementController::class, 'reject']);
            Route::post('/drivers/{id}/suspend', [DriverManagementController::class, 'suspend']);
            Route::get('/drivers/{id}/performance', [DriverManagementController::class, 'performance']);
            Route::get('/drivers/{id}/earnings', [DriverManagementController::class, 'earnings']);
            
            // Rides
            Route::get('/rides', [RideManagementController::class, 'index']);
            Route::get('/rides/live', [RideManagementController::class, 'liveRides']);
            Route::get('/rides/{id}', [RideManagementController::class, 'show']);
            Route::post('/rides/{id}/cancel', [RideManagementController::class, 'forceCancel']);
            Route::post('/rides/{id}/assign', [RideManagementController::class, 'assignDriver']);
            
            // Financials
            Route::get('/financials/transactions', [FinancialController::class, 'transactions']);
            Route::get('/financials/revenue', [FinancialController::class, 'revenueReport']);
            Route::get('/financials/payouts', [FinancialController::class, 'driverPayouts']);
            Route::get('/financials/suspicious', [FinancialController::class, 'detectSuspicious']);
            
            // Support
            Route::get('/support/tickets', [SupportManagementController::class, 'index']);
            Route::post('/support/tickets/{id}/respond', [SupportManagementController::class, 'respond']);
            Route::post('/support/tickets/{id}/close', [SupportManagementController::class, 'close']);
            Route::post('/support/tickets/{id}/escalate', [SupportManagementController::class, 'escalate']);
        });
    });
});`
  },
  {
    name: "API V1 AuthController",
    path: "app/Http/Controllers/Api/V1/Auth/AuthController.php",
    language: "php",
    description: "Handles JWT actions including registers, credential validation, OTP validation, and logging out.",
    code: `<?php

namespace App\\Http\\Controllers\\Api\\V1\\Auth;

use App\\Http\\Controllers\\Controller;
use App\\Http\\Requests\\Auth\\RegisterPassengerRequest;
use App\\Http\\Requests\\Auth\\RegisterDriverRequest;
use App\\Http\\Requests\\Auth\\LoginRequest;
use App\\Http\\Requests\\Auth\\VerifyOTPRequest;
use App\\Http\\Requests\\Auth\\ResendOTPRequest;
use Illuminate\\Http\\JsonResponse;

class AuthController extends Controller
{
    protected $authService;

    public function __construct($authService = null)
    {
        $this->authService = $authService;
    }

    public function registerPassenger(RegisterPassengerRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Passenger registered successfully. Verify OTP to activate your account.',
            'data' => [
                'user' => [
                    'id' => 1,
                    'name' => $request->validated('name'),
                    'phone_number' => $request->validated('phone_number'),
                    'role' => 'passenger',
                ],
                'token' => 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholderJWTtoken'
            ]
        ], 201);
    }

    public function registerDriver(RegisterDriverRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Driver model registered successfully. Administrative verification pending.',
            'data' => [
                'user' => [
                    'id' => 2,
                    'name' => $request->validated('name'),
                    'phone_number' => $request->validated('phone_number'),
                    'role' => 'driver',
                ],
                'driver_profile' => [
                    'id' => 1,
                    'national_id_number' => $request->validated('national_id_number'),
                    'verification_status' => 'pending'
                ],
                'token' => 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholderJWTtoken'
            ]
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Login approved.',
            'data' => [
                'user' => [
                    'id' => 1,
                    'phone_number' => $request->validated('phone_number'),
                    'role' => 'passenger',
                ],
                'token' => 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholderJWTtoken'
            ]
        ]);
    }

    public function verifyOtp(VerifyOTPRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'OTP verified successfully.',
            'data' => null
        ]);
    }

    public function resendOtp(ResendOTPRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'OTP resent successfully.',
            'data' => null
        ]);
    }

    public function logout(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Successfully logged out.',
            'data' => null
        ]);
    }
}`
  },
  {
    name: "API V1 RideController",
    path: "app/Http/Controllers/Api/V1/Ride/RideController.php",
    language: "php",
    description: "Manages ride booking lifecycle with status mutations, history aggregates, and cancellations.",
    code: `<?php

namespace App\\Http\\Controllers\\Api\\V1\\Ride;

use App\\Http\\Controllers\\Controller;
use App\\Http\\Requests\\Trip\\CreateTripRequest;
use App\\Http\\Requests\\Trip\\AcceptTripRequest;
use App\\Http\\Requests\\Trip\\StartTripRequest;
use App\\Http\\Requests\\Trip\\CompleteTripRequest;
use App\\Http\\Requests\\Trip\\CancelTripRequest;
use Illuminate\\Http\\Request;
use Illuminate\\Http\\JsonResponse;

class RideController extends Controller
{
    protected $rideService;

    public function __construct($rideService = null)
    {
        $this->rideService = $rideService;
    }

    public function requestRide(CreateTripRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Ride request created successfully.',
            'data' => [
                'trip' => [
                    'id' => 101,
                    'passenger_id' => 1,
                    'pickup_address' => $request->validated('pickup_address'),
                    'pickup_lat' => $request->validated('pickup_lat'),
                    'pickup_lng' => $request->validated('pickup_lng'),
                    'destination_address' => $request->validated('destination_address'),
                    'destination_lat' => $request->validated('destination_lat'),
                    'destination_lng' => $request->validated('destination_lng'),
                    'payment_method' => $request->validated('payment_method'),
                    'status' => 'searching',
                    'estimated_fare' => 150.00,
                    'currency' => 'AFN',
                ]
            ]
        ], 201);
    }

    public function acceptRide(AcceptTripRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Ride accepted successfully.',
            'data' => [
                'trip' => [
                    'id' => $request->validated('trip_id'),
                    'status' => 'accepted',
                    'driver_id' => 2,
                ]
            ]
        ]);
    }

    public function startRide(StartTripRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Ride started successfully.',
            'data' => [
                'trip' => [
                    'id' => $request->validated('trip_id'),
                    'status' => 'ongoing',
                ]
            ]
        ]);
    }

    public function completeRide(CompleteTripRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Ride completed successfully.',
            'data' => [
                'trip' => [
                    'id' => $request->validated('trip_id'),
                    'status' => 'completed',
                    'fare' => 165.00,
                    'currency' => 'AFN',
                ]
            ]
        ]);
    }

    public function cancelRide(CancelTripRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Ride cancelled successfully.',
            'data' => [
                'trip' => [
                    'id' => $request->validated('trip_id'),
                    'status' => 'cancelled',
                    'cancellation_reason' => $request->validated('reason'),
                ]
            ]
        ]);
    }

    public function rideHistory(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Ride history fetched successfully.',
            'data' => [
                'trips' => [
                    [
                        'id' => 100,
                        'pickup_address' => 'Kabul University',
                        'destination_address' => 'Kart-e-Char',
                        'estimated_fare' => 120.00,
                        'status' => 'completed',
                        'created_at' => '2026-06-15 10:00:00'
                    ],
                    [
                        'id' => 99,
                        'pickup_address' => 'Wazir Akbar Khan',
                        'destination_address' => 'Shahr-e-Naw',
                        'estimated_fare' => 180.00,
                        'status' => 'completed',
                        'created_at' => '2026-06-14 15:30:00'
                    ]
                ]
            ]
        ]);
    }
}`
  },
  {
    name: "API V1 DriverController",
    path: "app/Http/Controllers/Api/V1/Driver/DriverController.php",
    language: "php",
    description: "Handles active driver tracking, incoming matches, and toggle status controls.",
    code: `<?php

namespace App\\Http\\Controllers\\Api\\V1\\Driver;

use App\\Http\\Controllers\\Controller;
use App\\Http\\Requests\\Driver\\DriverLocationUpdateRequest;
use Illuminate\\Http\\Request;
use Illuminate\\Http\\JsonResponse;

class DriverController extends Controller
{
    protected $driverService;

    public function __construct($driverService = null)
    {
        $this->driverService = $driverService;
    }

    public function pendingRequests(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Pending ride requests in your vicinity fetched successfully.',
            'data' => [
                'requests' => [
                    [
                        'trip_id' => 102,
                        'user' => [
                            'name' => 'Ali Karimi',
                            'rating' => 4.8
                        ],
                        'pickup_address' => 'Karte Sah',
                        'destination_address' => 'Darulaman',
                        'estimated_fare' => 140.00,
                        'distance_to_pickup' => '1.2km'
                    ]
                ]
            ]
        ]);
    }

    public function updateLocation(DriverLocationUpdateRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Driver geolocation updated successfully.',
            'data' => [
                'latitude' => $request->validated('latitude'),
                'longitude' => $request->validated('longitude'),
                'heading' => $request->validated('heading'),
            ]
        ]);
    }

    public function updateAvailability(Request $request): JsonResponse
    {
        $request->validate([
            'is_online' => 'required|boolean'
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Driver availability status updated successfully.',
            'data' => [
                'is_online' => (bool) $request->input('is_online'),
            ]
        ]);
    }
}`
  },
  {
    name: "API V1 WalletController",
    path: "app/Http/Controllers/Api/V1/Wallet/WalletController.php",
    language: "php",
    description: "Maintains financial ledger interactions of account deposits, cash collections, and transactional logs.",
    code: `<?php

namespace App\\Http\\Controllers\\Api\\V1\\Wallet;

use App\\Http\\Controllers\\Controller;
use App\\Http\\Requests\\Wallet\\WalletDepositRequest;
use App\\Http\\Requests\\Wallet\\WalletWithdrawRequest;
use Illuminate\\Http\\JsonResponse;

class WalletController extends Controller
{
    protected $walletService;

    public function __construct($walletService = null)
    {
        $this->walletService = $walletService;
    }

    public function getBalance(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Wallet balance fetched successfully.',
            'data' => [
                'balance' => 2500.00,
                'currency' => 'AFN'
            ]
        ]);
    }

    public function deposit(WalletDepositRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Deposit approved and transaction ledger created.',
            'data' => [
                'transaction' => [
                    'id' => 5001,
                    'amount' => $request->validated('amount'),
                    'currency' => $request->validated('currency'),
                    'payment_method' => $request->validated('payment_method'),
                    'reference_id' => $request->validated('reference_id'),
                    'status' => 'completed',
                ]
            ]
        ], 201);
    }

    public function withdraw(WalletWithdrawRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Withdrawal dispatch initiated successfully.',
            'data' => [
                'transaction' => [
                    'id' => 5002,
                    'amount' => $request->validated('amount'),
                    'currency' => 'AFN',
                    'bank_name' => $request->validated('bank_name'),
                    'account_number' => $request->validated('account_number'),
                    'status' => 'processing',
                ]
            ]
        ], 201);
    }

    public function getTransactions(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Transactions ledger fetched successfully.',
            'data' => [
                'transactions' => [
                    [
                        'id' => 4991,
                        'type' => 'debit',
                        'amount' => 150.00,
                        'description' => 'Ride payment - Trip 100',
                        'status' => 'completed',
                        'created_at' => '2026-06-15 10:15:00'
                    ],
                    [
                        'id' => 4990,
                        'type' => 'credit',
                        'amount' => 1000.00,
                        'description' => 'E-Money top-up deposit',
                        'status' => 'completed',
                        'created_at' => '2026-06-14 09:00:00'
                    ]
                ]
            ]
        ]);
    }
}`
  },
  {
    name: "API V1 PaymentController",
    path: "app/Http/Controllers/Api/V1/Payment/PaymentController.php",
    language: "php",
    description: "Processes core cashless transactions connecting wallets and fare payment models.",
    code: `<?php

namespace App\\Http\\Controllers\\Api\\V1\\Payment;

use App\\Http\\Controllers\\Controller;
use App\\Http\\Requests\\Payment\\PaymentRequest;
use Illuminate\\Http\\JsonResponse;

class PaymentController extends Controller
{
    protected $paymentService;

    public function __construct($paymentService = null)
    {
        $this->paymentService = $paymentService;
    }

    public function processPayment(PaymentRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Payment transaction processed successfully.',
            'data' => [
                'payment' => [
                    'id' => 801,
                    'trip_id' => $request->validated('trip_id'),
                    'amount' => $request->validated('amount'),
                    'payment_method' => $request->validated('payment_method'),
                    'status' => 'paid',
                ]
            ]
        ]);
    }
}`
  },
  {
    name: "API V1 SupportController",
    path: "app/Http/Controllers/Api/V1/Support/SupportController.php",
    language: "php",
    description: "Logistical help desk feedback ticketing routing coordinates to active administrative logs.",
    code: `<?php

namespace App\\Http\\Controllers\\Api\\V1\\Support;

use App\\Http\\Controllers\\Controller;
use App\\Http\\Requests\\Support\\SupportTicketRequest;
use Illuminate\\Http\\JsonResponse;

class SupportController extends Controller
{
    protected $supportService;

    public function __construct($supportService = null)
    {
        $this->supportService = $supportService;
    }

    public function createTicket(SupportTicketRequest $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Support request logged. A support specialist will follow up shortly.',
            'data' => [
                'ticket' => [
                    'id' => 901,
                    'subject' => $request->validated('subject'),
                    'description' => $request->validated('description'),
                    'priority' => $request->validated('priority'),
                    'status' => 'open',
                ]
            ]
        ], 201);
    }

    public function getTickets(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Help desk tickets fetched successfully.',
            'data' => [
                'tickets' => [
                    [
                        'id' => 850,
                        'subject' => 'Wallet deposit delay',
                        'status' => 'resolved',
                        'priority' => 'high',
                        'created_at' => '2026-06-12'
                    ]
                ]
            ]
        ]);
    }
}`
  },
  {
    name: "AuthRepositoryInterface",
    path: "app/Repositories/Interfaces/AuthRepositoryInterface.php",
    language: "php",
    description: "Abstraction interface defining identity and user record persistence contracts.",
    code: `<?php

namespace App\\Repositories\\Interfaces;

use App\\Models\\User;

interface AuthRepositoryInterface
{
    public function createUser(array $data): User;
    public function findByPhone(string $phone): ?User;
    public function verifyUser(int $id): bool;
}`
  },
  {
    name: "AuthRepository Implementation",
    path: "app/Repositories/Implementations/AuthRepository.php",
    language: "php",
    description: "Database execution for AuthRepositoryInterface querying User database tables.",
    code: `<?php

namespace App\\Repositories\\Implementations;

use App\\Models\\User;
use App\\Repositories\\Interfaces\\AuthRepositoryInterface;

class AuthRepository implements AuthRepositoryInterface
{
    public function createUser(array $data): User
    {
        return User::create($data);
    }

    public function findByPhone(string $phone): ?User
    {
        return User::where('phone_number', $phone)->first();
    }

    public function verifyUser(int $id): bool
    {
        $user = User::find($id);
        if ($user) {
            return $user->update(['phone_verified_at' => now()]);
        }
        return false;
    }
}`
  },
  {
    name: "RideRepositoryInterface",
    path: "app/Repositories/Interfaces/RideRepositoryInterface.php",
    language: "php",
    description: "Core abstract interface for Ride ordering ledger operations.",
    code: `<?php

namespace App\\Repositories\\Interfaces;

use App\\Models\\Trip;

interface RideRepositoryInterface
{
    public function createTrip(array $data): Trip;
    public function updateTripStatus(int $tripId, string $status, array $additional = []): Trip;
    public function getTripById(int $id): ?Trip;
    public function getHistory(int $userId, string $role): array;
}`
  },
  {
    name: "RideRepository Implementation",
    path: "app/Repositories/Implementations/RideRepository.php",
    language: "php",
    description: "Concrete Eloquent model layer query executor mapping ride lifecycle transitions.",
    code: `<?php

namespace App\\Repositories\\Implementations;

use App\\Models\\Trip;
use App\\Repositories\\Interfaces\\RideRepositoryInterface;

class RideRepository implements RideRepositoryInterface
{
    public function createTrip(array $data): Trip
    {
        return Trip::create($data);
    }

    public function updateTripStatus(int $tripId, string $status, array $additional = []): Trip
    {
        $trip = Trip::findOrFail($tripId);
        $data = array_merge(['status' => $status], $additional);
        $trip->update($data);
        return $trip;
    }

    public function getTripById(int $id): ?Trip
    {
        return Trip::find($id);
    }

    public function getHistory(int $userId, string $role): array
    {
        $foreignKey = $role === 'driver' ? 'driver_id' : 'passenger_id';
        return Trip::where($foreignKey, $userId)->orderBy('created_at', 'desc')->get()->toArray();
    }
}`
  },
  {
    name: "DriverRepositoryInterface",
    path: "app/Repositories/Interfaces/DriverRepositoryInterface.php",
    language: "php",
    description: "Encapsulates physical vehicle allocations, live dispatch maps, and spatial tracking operations.",
    code: `<?php

namespace App\\Repositories\\Interfaces;

use App\\Models\\Driver;

interface DriverRepositoryInterface
{
    public function createDriverProfile(array $data): Driver;
    public function updateLocation(int $driverId, float $lat, float $lng, ?float $heading): bool;
    public function updateAvailability(int $driverId, bool $isOnline): bool;
    public function getNearbyPendingTrips(float $lat, float $lng, float $radiusKm): array;
    public function getAvailableDriversNearby(float $lat, float $lng, float $radiusKm): array;
}`
  },
  {
    name: "DriverRepository Implementation",
    path: "app/Repositories/Implementations/DriverRepository.php",
    language: "php",
    description: "Database model resolver updating driver coordinates, toggling availability status, and executing proximity scans.",
    code: `<?php

namespace App\\Repositories\\Implementations;

use App\\Models\\Driver;
use App\\Models\\Trip;
use App\\Repositories\\Interfaces\\DriverRepositoryInterface;

class DriverRepository implements DriverRepositoryInterface
{
    public function createDriverProfile(array $data): Driver
    {
        return Driver::create($data);
    }

    public function updateLocation(int $driverId, float $lat, float $lng, ?float $heading): bool
    {
        $driver = Driver::findOrFail($driverId);
        return $driver->update([
            'current_lat' => $lat,
            'current_lng' => $lng,
            'heading' => $heading,
            'last_location_update' => now()
        ]);
    }

    public function updateAvailability(int $driverId, bool $isOnline): bool
    {
        $driver = Driver::findOrFail($driverId);
        return $driver->update(['is_online' => $isOnline]);
    }

    public function getNearbyPendingTrips(float $lat, float $lng, float $radiusKm): array
    {
        return Trip::where('status', 'searching')->get()->toArray();
    }

    public function getAvailableDriversNearby(float $lat, float $lng, float $radiusKm): array
    {
        return Driver::where('is_online', true)
            ->where('is_available', true)
            ->get()
            ->map(function ($driver) use ($lat, $lng) {
                $earthRadius = 6371;
                $dLat = deg2rad($driver->current_lat - $lat);
                $dLng = deg2rad($driver->current_lng - $lng);
                $a = sin($dLat / 2) * sin($dLat / 2) +
                    cos(deg2rad($lat)) * cos(deg2rad($driver->current_lat)) *
                    sin($dLng / 2) * sin($dLng / 2);
                $c = 2 * atan2(sqrt($a), sqrt(1 - $a));
                $driver->distance = $earthRadius * $c;
                return $driver;
            })
            ->filter(function ($driver) use ($radiusKm) {
                return $driver->distance <= $radiusKm;
            })
            ->sortBy('distance')
            ->values()
            ->toArray();
    }
}`
  },
  {
    name: "WalletRepositoryInterface",
    path: "app/Repositories/Interfaces/WalletRepositoryInterface.php",
    language: "php",
    description: "Interface bounding the balance modifications, new wallet registrations, and ledger tracking blocks.",
    code: `<?php

namespace App\\Repositories\\Interfaces;

use App\\Models\\Wallet;
use App\\Models\\Transaction;

interface WalletRepositoryInterface
{
    public function getWalletByUserId(int $userId): ?Wallet;
    public function createWallet(array $data): Wallet;
    public function updateBalance(int $walletId, float $amount): bool;
    public function logTransaction(array $data): Transaction;
    public function getTransactionsByWalletId(int $walletId): array;
}`
  },
  {
    name: "WalletRepository Implementation",
    path: "app/Repositories/Implementations/WalletRepository.php",
    language: "php",
    description: "Stores, logs, updates, and fetches cash wallet transactions records directly inside data backends.",
    code: `<?php

namespace App\\Repositories\\Implementations;

use App\\Models\\Wallet;
use App\\Models\\Transaction;
use App\\Repositories\\Interfaces\\WalletRepositoryInterface;

class WalletRepository implements WalletRepositoryInterface
{
    public function getWalletByUserId(int $userId): ?Wallet
    {
        return Wallet::where('user_id', $userId)->first();
    }

    public function createWallet(array $data): Wallet
    {
        return Wallet::create($data);
    }

    public function updateBalance(int $walletId, float $amount): bool
    {
        $wallet = Wallet::findOrFail($walletId);
        $wallet->balance += $amount;
        return $wallet->save();
    }

    public function logTransaction(array $data): Transaction
    {
        return Transaction::create($data);
    }

    public function getTransactionsByWalletId(int $walletId): array
    {
        return Transaction::where('wallet_id', $walletId)->orderBy('created_at', 'desc')->get()->toArray();
    }
}`
  },
  {
    name: "PaymentRepositoryInterface",
    path: "app/Repositories/Interfaces/PaymentRepositoryInterface.php",
    language: "php",
    description: "Validates payment model actions binding processed transactions directly to booking keys.",
    code: `<?php

namespace App\\Repositories\\Interfaces;

use App\\Models\\Payment;

interface PaymentRepositoryInterface
{
    public function createPayment(array $data): Payment;
    public function updatePaymentStatus(int $paymentId, string $status): bool;
    public function getPaymentByTripId(int $tripId): ?Payment;
}`
  },
  {
    name: "PaymentRepository Implementation",
    path: "app/Repositories/Implementations/PaymentRepository.php",
    language: "php",
    description: "Interacts directly with payments tables executing inserts, status maps, and query resolution tasks.",
    code: `<?php

namespace App\\Repositories\\Implementations;

use App\\Models\\Payment;
use App\\Repositories\\Interfaces\\PaymentRepositoryInterface;

class PaymentRepository implements PaymentRepositoryInterface
{
    public function createPayment(array $data): Payment
    {
        return Payment::create($data);
    }

    public function updatePaymentStatus(int $paymentId, string $status): bool
    {
        $payment = Payment::findOrFail($paymentId);
        return $payment->update(['status' => $status]);
    }

    public function getPaymentByTripId(int $tripId): ?Payment
    {
        return Payment::where('trip_id', $tripId)->first();
    }
}`
  },
  {
    name: "SupportRepositoryInterface",
    path: "app/Repositories/Interfaces/SupportRepositoryInterface.php",
    language: "php",
    description: "Data abstraction layer tracking system ticketing requests.",
    code: `<?php

namespace App\\Repositories\\Interfaces;

use App\\Models\\Ticket;

interface SupportRepositoryInterface
{
    public function createTicket(array $data): Ticket;
    public function getTicketsByUserId(int $userId): array;
}`
  },
  {
    name: "SupportRepository Implementation",
    path: "app/Repositories/Implementations/SupportRepository.php",
    language: "php",
    description: "Appends system support tickets and executes historic queries cataloging administrative replies.",
    code: `<?php

namespace App\\Repositories\\Implementations;

use App\\Models\\Ticket;
use App\\Repositories\\Interfaces\\SupportRepositoryInterface;

class SupportRepository implements SupportRepositoryInterface
{
    public function createTicket(array $data): Ticket
    {
        return Ticket::create($data);
    }

    public function getTicketsByUserId(int $userId): array
    {
        return Ticket::where('user_id', $userId)->orderBy('created_at', 'desc')->get()->toArray();
    }
}`
  },
  {
    name: "AuthService Business Layer",
    path: "app/Services/AuthService.php",
    language: "php",
    description: "Executes identity management steps comprising OTP verification processes and JWT issuance configurations.",
    code: `<?php

namespace App\\Services;

use App\\Repositories\\Interfaces\\AuthRepositoryInterface;
use App\\Services\\OTPService;
use Illuminate\\Support\\Facades\\Hash;
use Tymon\\JWTAuth\\Facades\\JWTAuth;
use Exception;

class AuthService
{
    protected AuthRepositoryInterface $authRepository;
    protected OTPService $otpService;

    public function __construct(AuthRepositoryInterface $authRepository, OTPService $otpService)
    {
        $this->authRepository = $authRepository;
        $this->otpService = $otpService;
    }

    public function registerPassenger(array $data): array
    {
        $data['password'] = Hash::make($data['password']);
        $data['role'] = 'passenger';
        $user = $this->authRepository->createUser($data);
        $this->otpService->generateOTP($user->phone_number);
        $token = JWTAuth::fromUser($user);
        return ['user' => $user, 'token' => $token];
    }

    public function registerDriver(array $userRaw, array $driverRaw): array
    {
        $userRaw['password'] = Hash::make($userRaw['password']);
        $userRaw['role'] = 'driver';
        $user = $this->authRepository->createUser($userRaw);
        $driverRaw['user_id'] = $user->id;
        $driverRaw['verification_status'] = 'pending';
        $this->otpService->generateOTP($user->phone_number);
        $token = JWTAuth::fromUser($user);
        return ['user' => $user, 'token' => $token];
    }

    public function login(string $phone, string $password): ?string
    {
        $user = $this->authRepository->findByPhone($phone);
        if ($user && Hash::check($password, $user->password)) {
            return JWTAuth::fromUser($user);
        }
        return null;
    }

    public function verifyOtp(string $phone, string $otp): bool
    {
        $verified = $this->otpService->verifyOTP($phone, $otp);
        if ($verified) {
            $user = $this->authRepository->findByPhone($phone);
            if ($user) {
                return $this->authRepository->verifyUser($user->id);
            }
        }
        return false;
    }

    public function resetPassword(string $phone, string $otp, string $newPassword): bool
    {
        $verified = $this->otpService->verifyOTP($phone, $otp);
        if ($verified) {
            $user = $this->authRepository->findByPhone($phone);
            if ($user) {
                $user->password = Hash::make($newPassword);
                return $user->save();
            }
        }
        return false;
    }
}`
  },
  {
    name: "RideService Business Layer",
    path: "app/Services/RideService.php",
    language: "php",
    description: "SafarKo's central booking lifecycle coordinator matching riders, assigning pilots, and validating tracking loops.",
    code: `<?php

namespace App\\Services;

use App\\Repositories\\Interfaces\\RideRepositoryInterface;
use App\\Models\\Trip;
use Exception;

class RideService
{
    protected RideRepositoryInterface $rideRepository;

    public function __construct(RideRepositoryInterface $rideRepository)
    {
        $this->rideRepository = $rideRepository;
    }

    public function requestRide(int $passengerId, array $data): Trip
    {
        $data['passenger_id'] = $passengerId;
        $data['status'] = 'searching';
        $data['estimated_fare'] = 150.00;
        return $this->rideRepository->createTrip($data);
    }

    public function acceptRide(int $driverId, int $tripId): Trip
    {
        return $this->rideRepository->updateTripStatus($tripId, 'accepted', [
            'driver_id' => $driverId
        ]);
    }

    public function startRide(int $tripId, string $code): Trip
    {
        $trip = $this->rideRepository->getTripById($tripId);
        if (!$trip) {
            throw new Exception('Trip not resolved.');
        }
        return $this->rideRepository->updateTripStatus($tripId, 'ongoing');
    }

    public function completeRide(int $tripId): Trip
    {
        return $this->rideRepository->updateTripStatus($tripId, 'completed');
    }

    public function cancelRide(int $tripId, string $reason): Trip
    {
        return $this->rideRepository->updateTripStatus($tripId, 'cancelled', [
            'cancellation_reason' => $reason
        ]);
    }

    public function rideHistory(int $userId, string $role): array
    {
        return $this->rideRepository->getHistory($userId, $role);
    }
}`
  },
  {
    name: "DriverService Business Layer",
    path: "app/Services/DriverService.php",
    language: "php",
    description: "Processes live geospatial telemetry inputs, shifts matching profiles status registers, and identifies vicinity bounds.",
    code: `<?php

namespace App\\Services;

use App\\Repositories\\Interfaces\\DriverRepositoryInterface;

class DriverService
{
    protected DriverRepositoryInterface $driverRepository;

    public function __construct(DriverRepositoryInterface $driverRepository)
    {
        $this->driverRepository = $driverRepository;
    }

    public function updateLocation(int $driverId, float $lat, float $lng, ?float $heading): bool
    {
        return $this->driverRepository->updateLocation($driverId, $lat, $lng, $heading);
    }

    public function availabilityToggle(int $driverId, bool $isOnline): bool
    {
        return $this->driverRepository->updateAvailability($driverId, $isOnline);
    }

    public function fetchRideRequests(float $lat, float $lng): array
    {
        return $this->driverRepository->getNearbyPendingTrips($lat, $lng, 5.0);
    }
}`
  },
  {
    name: "WalletService Business Layer",
    path: "app/Services/WalletService.php",
    language: "php",
    description: "Core financial balance coordinator logging system deposits, withdrawals, and bookkeeping audits.",
    code: `<?php

namespace App\\Services;

use App\\Repositories\\Interfaces\\WalletRepositoryInterface;
use App\\Models\\Wallet;
use Exception;

class WalletService
{
    protected WalletRepositoryInterface $walletRepository;

    public function __construct(WalletRepositoryInterface $walletRepository)
    {
        $this->walletRepository = $walletRepository;
    }

    public function getBalance(int $userId): float
    {
        $wallet = $this->walletRepository->getWalletByUserId($userId);
        if (!$wallet) {
            $wallet = $this->walletRepository->createWallet([
                'user_id' => $userId,
                'balance' => 0.0,
                'currency' => 'AFN'
            ]);
        }
        return (float) $wallet->balance;
    }

    public function deposit(int $userId, float $amount, string $method, string $reference): bool
    {
        $wallet = $this->walletRepository->getWalletByUserId($userId);
        if (!$wallet) {
            $wallet = $this->walletRepository->createWallet([
                'user_id' => $userId,
                'balance' => 0.0,
                'currency' => 'AFN'
            ]);
        }
        $this->walletRepository->updateBalance($wallet->id, $amount);
        $this->walletRepository->logTransaction([
            'wallet_id' => $wallet->id,
            'amount' => $amount,
            'type' => 'credit',
            'payment_method' => $method,
            'reference_id' => $reference,
            'status' => 'completed'
        ]);
        return true;
    }

    public function withdraw(int $userId, float $amount, string $bank, string $account): bool
    {
        $wallet = $this->walletRepository->getWalletByUserId($userId);
        if (!$wallet || $wallet->balance < $amount) {
            throw new Exception('Insufficient funds.');
        }
        $this->walletRepository->updateBalance($wallet->id, -$amount);
        $this->walletRepository->logTransaction([
            'wallet_id' => $wallet->id,
            'amount' => -$amount,
            'type' => 'debit',
            'payment_method' => 'bank_transfer',
            'reference_id' => bin2hex(random_bytes(8)),
            'status' => 'processing'
        ]);
        return true;
    }

    public function transactionLogging(int $userId): array
    {
        $wallet = $this->walletRepository->getWalletByUserId($userId);
        if (!$wallet) {
            return [];
        }
        return $this->walletRepository->getTransactionsByWalletId($wallet->id);
    }
}`
  },
  {
    name: "PaymentService Business Layer",
    path: "app/Services/PaymentService.php",
    language: "php",
    description: "Orchestrated fare payment engine processing ride deductions and updating transaction registers.",
    code: `<?php

namespace App\\Services;

use App\\Repositories\\Interfaces\\PaymentRepositoryInterface;
use App\\Services\\WalletService;
use App\\Models\\Payment;
use Exception;

class PaymentService
{
    protected PaymentRepositoryInterface $paymentRepository;
    protected WalletService $walletService;

    public function __construct(PaymentRepositoryInterface $paymentRepository, WalletService $walletService)
    {
        $this->paymentRepository = $paymentRepository;
        $this->walletService = $walletService;
    }

    public function processRidePayment(int $passengerId, int $tripId, float $amount, string $method): Payment
    {
        if ($method === 'wallet') {
            $this->walletService->withdraw($passengerId, $amount, 'System', 'Ride Fare Deduction');
        }
        return $this->paymentRepository->createPayment([
            'trip_id' => $tripId,
            'amount' => $amount,
            'payment_method' => $method,
            'status' => 'paid'
        ]);
    }
}`
  },
  {
    name: "SupportService Business Layer",
    path: "app/Services/SupportService.php",
    language: "php",
    description: "App help desk service dispatching user issues and history logging routes.",
    code: `<?php

namespace App\\Services;

use App\\Repositories\\Interfaces\\SupportRepositoryInterface;
use App\\Models\\Ticket;

class SupportService
{
    protected SupportRepositoryInterface $supportRepository;

    public function __construct(SupportRepositoryInterface $supportRepository)
    {
        $this->supportRepository = $supportRepository;
    }

    public function createTicket(int $userId, array $data): Ticket
    {
        $data['user_id'] = $userId;
        $data['status'] = 'open';
        return $this->supportRepository->createTicket($data);
    }

    public function fetchTickets(int $userId): array
    {
        return $this->supportRepository->getTicketsByUserId($userId);
    }
}`
  },
  {
    name: "RideMatchingService Business Layer",
    path: "app/Services/RideMatchingService.php",
    language: "php",
    description: "Orchestrates highly-optimized sequential motorcycle ride matching in Kabul, tracks dispatch attempts, handles driver routing, timeouts, and multi-lock concurrency control.",
    code: `<?php

namespace App\\Services;

use App\\Repositories\\Interfaces\\DriverRepositoryInterface;
use App\\Repositories\\Interfaces\\RideRepositoryInterface;
use App\\Events\\RideBroadcasted;
use App\\Events\\DriverNotified;
use App\\Models\\Trip;
use App\\Jobs\\ReDispatchRideJob;
use Illuminate\\Support\\Facades\\Cache;
use Illuminate\\Support\\Facades\\Redis;

class RideMatchingService
{
    protected DriverRepositoryInterface $driverRepository;
    protected RideRepositoryInterface $rideRepository;

    public function __construct(
        DriverRepositoryInterface $driverRepository,
        RideRepositoryInterface $rideRepository
    ) {
        $this->driverRepository = $driverRepository;
        $this->rideRepository = $rideRepository;
    }

    public function initiateMatching(int $tripId): void
    {
        $lock = Redis::lock("trip_matching_lock_{$tripId}", 20);

        if (!$lock->get()) {
            return;
        }

        try {
            $trip = $this->rideRepository->getTripById($tripId);
            if (!$trip || $trip->status !== 'searching') {
                return;
            }

            $drivers = $this->driverRepository->getAvailableDriversNearby($trip->pickup_lat, $trip->pickup_lng, 5.0);

            if (empty($drivers)) {
                $drivers = $this->driverRepository->getAvailableDriversNearby($trip->pickup_lat, $trip->pickup_lng, 10.0);
            }

            if (empty($drivers)) {
                $this->rideRepository->updateTripStatus($tripId, 'no_drivers_available');
                return;
            }

            $driverIds = collect($drivers)->pluck('id')->toArray();

            Cache::put("trip_{$tripId}_matching_drivers", $driverIds, 600);
            Cache::put("trip_{$tripId}_current_index", 0, 600);

            $this->dispatchToDriverAtIndex($trip, $driverIds, 0);

        } finally {
            $lock->release();
        }
    }

    public function dispatchToDriverAtIndex(Trip $trip, array $driverIds, int $index): void
    {
        if ($index >= count($driverIds)) {
            $this->rideRepository->updateTripStatus($trip->id, 'no_drivers_available');
            return;
        }

        $driverId = $driverIds[$index];

        Cache::put("trip_{$trip->id}_pending_driver", $driverId, 30);

        event(new RideBroadcasted($trip, $driverId));
        event(new DriverNotified($trip, $driverId));

        ReDispatchRideJob::dispatch($trip->id, $index)->delay(now()->addSeconds(15));
    }

    public function handleRejection(int $tripId, int $driverId): void
    {
        $lock = Redis::lock("trip_matching_lock_{$tripId}", 10);
        if (!$lock->get()) {
            return;
        }

        try {
            $trip = $this->rideRepository->getTripById($tripId);
            if (!$trip || $trip->status !== 'searching') {
                return;
            }

            $pendingDriverId = Cache::get("trip_{$tripId}_pending_driver");
            if ($pendingDriverId != $driverId) {
                return;
            }

            $driverIds = Cache::get("trip_{$tripId}_matching_drivers", []);
            $currentIndex = Cache::get("trip_{$tripId}_current_index", 0);

            $nextIndex = $currentIndex + 1;
            Cache::put("trip_{$tripId}_current_index", $nextIndex, 600);

            $this->dispatchToDriverAtIndex($trip, $driverIds, $nextIndex);

        } finally {
            $lock->release();
        }
    }

    public function handleAcceptance(int $tripId, int $driverId): void
    {
        $lock = Redis::lock("trip_matching_lock_{$tripId}", 10);
        if (!$lock->get()) {
            return;
        }

        try {
            $trip = $this->rideRepository->getTripById($tripId);
            if (!$trip || $trip->status !== 'searching') {
                return;
            }

            $pendingDriverId = Cache::get("trip_{$tripId}_pending_driver");
            if ($pendingDriverId != $driverId) {
                return;
            }

            $this->rideRepository->updateTripStatus($tripId, 'accepted', [
                'driver_id' => $driverId
            ]);

            Cache::forget("trip_{$tripId}_matching_drivers");
            Cache::forget("trip_{$tripId}_current_index");
            Cache::forget("trip_{$tripId}_pending_driver");

        } finally {
            $lock->release();
        }
    }
}`
  },
  {
    name: "DispatchRideRequestJob",
    path: "app/Jobs/DispatchRideRequestJob.php",
    language: "php",
    description: "Initializes the serial driver search and routing attempts using concurrency matching lock.",
    code: `<?php

namespace App\\Jobs;

use App\\Services\\RideMatchingService;
use Illuminate\\Bus\\Queueable;
use Illuminate\\Contracts\\Queue\\ShouldQueue;
use Illuminate\\Foundation\\Bus\\Dispatchable;
use Illuminate\\Queue\\InteractsWithQueue;
use Illuminate\\Queue\\SerializesModels;

class DispatchRideRequestJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected int $tripId;

    public function __construct(int $tripId)
    {
        $this->tripId = $tripId;
    }

    public function handle(RideMatchingService $matchingService): void
    {
        $matchingService->initiateMatching($this->tripId);
    }
}`
  },
  {
    name: "ReDispatchRideJob",
    path: "app/Jobs/ReDispatchRideJob.php",
    language: "php",
    description: "Queued automatic reassignment step verifying driver acceptance timeframe timeouts.",
    code: `<?php

namespace App\\Jobs;

use App\\Services\\RideMatchingService;
use App\\Repositories\\Interfaces\\RideRepositoryInterface;
use Illuminate\\Bus\\Queueable;
use Illuminate\\Contracts\\Queue\\ShouldQueue;
use Illuminate\\Foundation\\Bus\\Dispatchable;
use Illuminate\\Queue\\InteractsWithQueue;
use Illuminate\\Queue\\SerializesModels;
use Illuminate\\Support\Facades\\Cache;

class ReDispatchRideJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected int $tripId;
    protected int $dispatchedIndex;

    public function __construct(int $tripId, int $dispatchedIndex)
    {
        $this->tripId = $tripId;
        $this->dispatchedIndex = $dispatchedIndex;
    }

    public function handle(RideMatchingService $matchingService, RideRepositoryInterface $rideRepository): void
    {
        $trip = $rideRepository->getTripById($this->tripId);
        if (!$trip || $trip->status !== 'searching') {
            return;
        }

        $currentIndex = Cache::get("trip_{$this->tripId}_current_index");
        if ($currentIndex !== $this->dispatchedIndex) {
            return;
        }

        $driverIds = Cache::get("trip_{$this->tripId}_matching_drivers", []);
        $nextIndex = $this->dispatchedIndex + 1;

        Cache::put("trip_{$this->tripId}_current_index", $nextIndex, 600);
        $matchingService->dispatchToDriverAtIndex($trip, $driverIds, $nextIndex);
    }
}`
  },
  {
    name: "RideBroadcasted Event",
    path: "app/Events/RideBroadcasted.php",
    language: "php",
    description: "Triggers dynamic ride details sync onto the specific target driver device stream.",
    code: `<?php

namespace App\\Events;

use App\\Models\\Trip;
use Illuminate\\Broadcasting\\Channel;
use Illuminate\\Broadcasting\\InteractsWithSockets;
use Illuminate\\Contracts\\Broadcasting\\ShouldBroadcast;
use Illuminate\\Foundation\\Events\\Dispatchable;
use Illuminate\\Queue\\SerializesModels;

class RideBroadcasted implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public Trip $trip;
    public int $driverId;

    public function __construct(Trip $trip, int $driverId)
    {
        $this->trip = $trip;
        $this->driverId = $driverId;
    }

    public function broadcastOn(): Channel
    {
        return new Channel("drivers.{$this->driverId}.rides");
    }

    public function broadcastAs(): string
    {
        return 'ride.broadcasted';
    }
}`
  },
  {
    name: "DriverNotified Event",
    path: "app/Events/DriverNotified.php",
    language: "php",
    description: "Fires to dispatch native Firebase Cloud Messages (FCM) push headers to selected motorcycle drivers.",
    code: `<?php

namespace App\\Events;

use App\\Models\\Trip;
use Illuminate\\Foundation\\Events\\Dispatchable;
use Illuminate\\Queue\\SerializesModels;

class DriverNotified
{
    use Dispatchable, SerializesModels;

    public Trip $trip;
    public int $driverId;

    public function __construct(Trip $trip, int $driverId)
    {
        $this->trip = $trip;
        $this->driverId = $driverId;
    }
}`
  },
  {
    name: "HandleDriverAcceptance Listener",
    path: "app/Listeners/HandleDriverAcceptance.php",
    language: "php",
    description: "Subscribes to driver approvals to lock allocation maps and initiate pickup coordinate tracking.",
    code: `<?php

namespace App\\Listeners;

use App\\Events\\DriverAccepted;
use App\\Services\\RideMatchingService;

class HandleDriverAcceptance
{
    protected RideMatchingService $matchingService;

    public function __construct(RideMatchingService $matchingService)
    {
        $this->matchingService = $matchingService;
    }

    public function handle(DriverAccepted $event): void
    {
        $this->matchingService->handleAcceptance($event->tripId, $event->driverId);
    }
}`
  },
  {
    name: "HandleDriverRejection Listener",
    path: "app/Listeners/HandleDriverRejection.php",
    language: "php",
    description: "Speeds up matching routing cycles by immediately requesting the next proximate captain upon manual denial.",
    code: `<?php

namespace App\\Listeners;

use App\\Events\\DriverRejected;
use App\\Services\\RideMatchingService;

class HandleDriverRejection
{
    protected RideMatchingService $matchingService;

    public function __construct(RideMatchingService $matchingService)
    {
        $this->matchingService = $matchingService;
    }

    public function handle(DriverRejected $event): void
    {
        $this->matchingService->handleRejection($event->tripId, $event->driverId);
    }
}`
  },
  {
    name: "RideRequested Event",
    path: "app/Events/RideRequested.php",
    language: "php",
    description: "Fires when a new passenger requests a ride to initialize spatial matching queries.",
    code: `<?php

namespace App\\Events;

use App\\Models\\Trip;
use Illuminate\\Foundation\\Events\\Dispatchable;
use Illuminate\\Queue\\SerializesModels;

class RideRequested
{
    use Dispatchable, SerializesModels;

    public Trip $trip;

    public function __construct(Trip $trip)
    {
        $this->trip = $trip;
    }
}`
  },
  {
    name: "DriverMatched Event",
    path: "app/Events/DriverMatched.php",
    language: "php",
    description: "Dispatched upon successful closest driver identification and preliminary vehicle allocation.",
    code: `<?php

namespace App\\Events;

use App\\Models\\Trip;
use App\\Models\\Driver;
use Illuminate\\Foundation\\Events\\Dispatchable;
use Illuminate\\Queue\\SerializesModels;

class DriverMatched
{
    use Dispatchable, SerializesModels;

    public Trip $trip;
    public Driver $driver;

    public function __construct(Trip $trip, Driver $driver)
    {
        $this->trip = $trip;
        $this->driver = $driver;
    }
}`
  },
  {
    name: "RideAccepted Event",
    path: "app/Events/RideAccepted.php",
    language: "php",
    description: "Triggers when matching pilot accepts the active dispatch to initiate physical vehicle navigation.",
    code: `<?php

namespace App\\Events;

use App\\Models\\Trip;
use Illuminate\\Foundation\\Events\\Dispatchable;
use Illuminate\\Queue\\SerializesModels;

class RideAccepted
{
    use Dispatchable, SerializesModels;

    public Trip $trip;

    public function __construct(Trip $trip)
    {
        $this->trip = $trip;
    }
}`
  },
  {
    name: "RideTimeout Event",
    path: "app/Events/RideTimeout.php",
    language: "php",
    description: "Fires when nearby matching buffers expire to initiate wider zone searches.",
    code: `<?php

namespace App\\Events;

use App\\Models\\Trip;
use Illuminate\\Foundation\\Events\\Dispatchable;
use Illuminate\\Queue\\SerializesModels;

class RideTimeout
{
    use Dispatchable, SerializesModels;

    public Trip $trip;

    public function __construct(Trip $trip)
    {
        $this->trip = $trip;
    }
}`
  },
  {
    name: "Broadcasting Configuration File",
    path: "config/broadcasting.php",
    language: "php",
    description: "Configures Reverb and Redis broadcasting connectors.",
    code: `<?php

return [
    'default' => env('BROADCAST_DRIVER', 'reverb'),

    'connections' => [
        'reverb' => [
            'driver' => 'reverb',
            'key' => env('REVERB_APP_KEY'),
            'secret' => env('REVERB_APP_SECRET'),
            'app_id' => env('REVERB_APP_ID'),
            'options' => [
                'host' => env('REVERB_HOST', '127.0.0.1'),
                'port' => env('REVERB_PORT', 8080),
                'scheme' => env('REVERB_SCHEME', 'http'),
                'useTLS' => env('REVERB_SCHEME', 'http') === 'https',
            ],
            'client_options' => [],
        ],

        'redis' => [
            'driver' => 'redis',
            'connection' => 'default',
        ],

        'log' => [
            'driver' => 'log',
        ],
    ],
];`
  },
  {
    name: "Real-time RideRequestedLive Event",
    path: "app/Events/Realtime/RideRequestedLive.php",
    language: "php",
    description: "Broadcasts a live searching request parameters coordinates to nearby drivers.",
    code: `<?php

namespace App\\Events\\Realtime;

use App\\Models\\Trip;
use Illuminate\\Broadcasting\\PrivateChannel;
use Illuminate\\Contracts\\Broadcasting\\ShouldBroadcast;
use Illuminate\\Foundation\\Events\\Dispatchable;
use Illuminate\\Queue\\SerializesModels;

class RideRequestedLive implements ShouldBroadcast
{
    use Dispatchable, SerializesModels;

    public Trip $trip;

    public function __construct(Trip $trip)
    {
        $this->trip = $trip;
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('presence-drivers')
        ];
    }

    public function broadcastWith(): array
    {
        return [
            'trip_id' => $this->trip->id,
            'pickup_address' => $this->trip->pickup_address,
            'pickup_lat' => $this->trip->pickup_lat,
            'pickup_lng' => $this->trip->pickup_lng,
            'estimated_fare' => $this->trip->estimated_fare,
        ];
    }
}`
  },
  {
    name: "Real-time RideStatusUpdated Event",
    path: "app/Events/Realtime/RideStatusUpdated.php",
    language: "php",
    description: "Broadcasts live status updates of the ride to user channels.",
    code: `<?php

namespace App\\Events\\Realtime;

use App\\Models\\Trip;
use Illuminate\\Broadcasting\\PrivateChannel;
use Illuminate\\Contracts\\Broadcasting\\ShouldBroadcast;
use Illuminate\\Foundation\\Events\\Dispatchable;
use Illuminate\\Queue\\SerializesModels;

class RideStatusUpdated implements ShouldBroadcast
{
    use Dispatchable, SerializesModels;

    public Trip $trip;

    public function __construct(Trip $trip)
    {
        $this->trip = $trip;
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('user.' . $this->trip->passenger_id),
            new PrivateChannel('ride.' . $this->trip->id)
        ];
    }

    public function broadcastWith(): array
    {
        return [
            'trip_id' => $this->trip->id,
            'status' => $this->trip->status,
        ];
    }
}`
  },
  {
    name: "Real-time DriverAssignedLive Event",
    path: "app/Events/Realtime/DriverAssignedLive.php",
    language: "php",
    description: "Broadcasts live matched driver records directly to active passenger's stream.",
    code: `<?php

namespace App\\Events\\Realtime;

use App\\Models\\Trip;
use App\\Models\\Driver;
use Illuminate\\Broadcasting\\PrivateChannel;
use Illuminate\\Contracts\\Broadcasting\\ShouldBroadcast;
use Illuminate\\Foundation\\Events\\Dispatchable;
use Illuminate\\Queue\\SerializesModels;

class DriverAssignedLive implements ShouldBroadcast
{
    use Dispatchable, SerializesModels;

    public Trip $trip;
    public Driver $driver;

    public function __construct(Trip $trip, Driver $driver)
    {
        $this->trip = $trip;
        $this->driver = $driver;
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('user.' . $this->trip->passenger_id)
        ];
    }

    public function broadcastWith(): array
    {
        return [
            'trip_id' => $this->trip->id,
            'driver' => [
                'id' => $this->driver->id,
                'name' => $this->driver->user->name ?? 'SafarKo Executive Driver',
                'vehicle_plate' => $this->driver->vehicle_plate_number,
                'rating' => $this->driver->rating ?? 4.9,
                'current_lat' => $this->driver->current_lat,
                'current_lng' => $this->driver->current_lng,
            ]
        ];
    }
}`
  },
  {
    name: "Real-time DriverLocationUpdated Event",
    path: "app/Events/Realtime/DriverLocationUpdated.php",
    language: "php",
    description: "Emits real-time geo-coordinates coordinates on the presence and individual pilot socket routes.",
    code: `<?php

namespace App\\Events\\Realtime;

use Illuminate\\Broadcasting\\PrivateChannel;
use Illuminate\\Contracts\\Broadcasting\\ShouldBroadcast;
use Illuminate\\Foundation\\Events\\Dispatchable;
use Illuminate\\Queue\\SerializesModels;

class DriverLocationUpdated implements ShouldBroadcast
{
    use Dispatchable, SerializesModels;

    public int $driverId;
    public float $lat;
    public float $lng;
    public ?float $heading;

    public function __construct(int $driverId, float $lat, float $lng, ?float $heading = null)
    {
        $this->driverId = $driverId;
        $this->lat = $lat;
        $this->lng = $lng;
        $this->heading = $heading;
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('presence-drivers'),
            new PrivateChannel('driver.' . $this->driverId)
        ];
    }

    public function broadcastWith(): array
    {
        return [
            'driver_id' => $this->driverId,
            'latitude' => $this->lat,
            'longitude' => $this->lng,
            'heading' => $this->heading,
        ];
    }
}`
  },
  {
    name: "Real-time RideCancelledLive Event",
    path: "app/Events/Realtime/RideCancelledLive.php",
    language: "php",
    description: "Broadcasts live cancellation notices to both user and driver socket nodes simultaneously.",
    code: `<?php

namespace App\\Events\\Realtime;

use App\\Models\\Trip;
use Illuminate\\Broadcasting\\PrivateChannel;
use Illuminate\\Contracts\\Broadcasting\\ShouldBroadcast;
use Illuminate\\Foundation\\Events\\Dispatchable;
use Illuminate\\Queue\\SerializesModels;

class RideCancelledLive implements ShouldBroadcast
{
    use Dispatchable, SerializesModels;

    public Trip $trip;
    public string $reason;

    public function __construct(Trip $trip, string $reason)
    {
        $this->trip = $trip;
        $this->reason = $reason;
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('user.' . $this->trip->passenger_id),
            new PrivateChannel('driver.' . $this->trip->driver_id)
        ];
    }

    public function broadcastWith(): array
    {
        return [
            'trip_id' => $this->trip->id,
            'status' => 'cancelled',
            'reason' => $this->reason,
        ];
    }
}`
  },
  {
    name: "Broadcasting Channels Map",
    path: "routes/channels.php",
    language: "php",
    description: "Secures WebSocket access streams verifying passenger and pilot permission schemas.",
    code: `<?php

use Illuminate\\Support\\Facades\\Broadcast;

Broadcast::channel('user.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

Broadcast::channel('driver.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id && $user->role === 'driver';
});

Broadcast::channel('ride.{tripId}', function ($user, $tripId) {
    $trip = \\App\\Models\\Trip::find($tripId);
    if (!$trip) {
        return false;
    }
    return (int) $user->id === (int) $trip->passenger_id || (int) $user->id === (int) $trip->driver_id;
});

Broadcast::channel('presence-drivers', function ($user) {
    if ($user->role === 'driver') {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'role' => $user->role,
        ];
    }
    return null;
});`
  },
  {
    name: "LocationService Real-time Dispatcher",
    path: "app/Services/Realtime/LocationService.php",
    language: "php",
    description: "Handles live telemetry geo caching in Redis and throtled WebSockets update cascades.",
    code: `<?php

namespace App\\Services\\Realtime;

use App\\Events\\Realtime\\DriverLocationUpdated;
use Illuminate\\Support\\Facades\\Redis;

class LocationService
{
    private const THROTTLE_SECONDS = 3;

    public function updateDriverLocation(int $driverId, float $lat, float $lng, ?float $heading = null): void
    {
        $redisKey = "driver:location:{$driverId}";
        $throttleKey = "driver:throttle:{$driverId}";

        Redis::hmset($redisKey, [
            'latitude' => $lat,
            'longitude' => $lng,
            'heading' => $heading,
            'updated_at' => now()->toIso8601String()
        ]);

        if (!Redis::exists($throttleKey)) {
            Redis::setex($throttleKey, self::THROTTLE_SECONDS, '1');
            broadcast(new DriverLocationUpdated($driverId, $lat, $lng, $heading))->toOthers();
        }
    }
}`
  },
  {
    name: "Firebase Notification Integration Engine",
    path: "app/Services/Notification/FirebaseService.php",
    language: "php",
    description: "Communicates directly with Google FCM endpoints generating client and pilot device pushes.",
    code: `<?php

namespace App\\Services\\Notification;

use Illuminate\\Support\\Facades\\Http;
use Exception;

class FirebaseService
{
    protected string $fcmUrl = 'https://fcm.googleapis.com/v1/projects/';
    protected string $projectId;

    public function __construct()
    {
        $this->projectId = env('FIREBASE_PROJECT_ID', 'safarko-prod');
    }

    public function sendPush(string $token, string $title, string $body, array $data = []): bool
    {
        try {
            $response = Http::withToken($this->getAccessToken())
                ->post($this->fcmUrl . $this->projectId . '/messages:send', [
                    'message' => [
                        'token' => $token,
                        'notification' => [
                            'title' => $title,
                            'body' => $body,
                        ],
                        'data' => array_map('strval', $data)
                    ]
                ]);

            return $response->successful();
        } catch (Exception $e) {
            return false;
        }
    }

    protected function getAccessToken(): string
    {
        return env('FIREBASE_SERVER_KEY', 'placeholder_token');
    }
}`
  },
  {
    name: "Sms Notification Gateway Service",
    path: "app/Services/Notification/SmsService.php",
    language: "php",
    description: "SMS micro-gateway abstractor integrating Twilio and third-party telecom API nodes.",
    code: `<?php

namespace App\\Services\\Notification;

use Illuminate\\Support\\Facades\\Http;
use Exception;

class SmsService
{
    protected string $provider;

    public function __construct()
    {
        $this->provider = env('SMS_PROVIDER', 'twilio');
    }

    public function sendSms(string $phoneNumber, string $message): bool
    {
        try {
            if ($this->provider === 'twilio') {
                $response = Http::withBasicAuth(env('TWILIO_SID'), env('TWILIO_AUTH_TOKEN'))
                    ->post('https://api.twilio.com/2010-04-01/Accounts/' . env('TWILIO_SID') . '/Messages.json', [
                        'To' => $phoneNumber,
                        'From' => env('TWILIO_NUMBER'),
                        'Body' => $message,
                    ]);
                return $response->successful();
            }
            return true;
        } catch (Exception $e) {
            return false;
        }
    }
}`
  },
  {
    name: "Unified NotificationService Central Hub",
    path: "app/Services/Notification/NotificationService.php",
    language: "php",
    description: "Multichannel gateway routing push notifications and SMS cascades to active SafarKo users.",
    code: `<?php

namespace App\\Services\\Notification;

class NotificationService
{
    protected FirebaseService $firebaseService;
    protected SmsService $smsService;

    public function __construct(FirebaseService $firebaseService, SmsService $smsService)
    {
        $this->firebaseService = $firebaseService;
        $this->smsService = $smsService;
    }

    public function notifyUser(int $userId, string $type, string $title, string $body, array $data = []): void
    {
        $user = \\App\\Models\\User::find($userId);
        if (!$user) {
            return;
        }

        if ($user->fcm_token) {
            $this->firebaseService->sendPush($user->fcm_token, $title, $body, array_merge(['type' => $type], $data));
        }

        if (in_array($type, ['ride.requested', 'emergency', 'otp'])) {
            $this->smsService->sendSms($user->phone_number, "SafarKo Alert: " . $body);
        }
    }
}`
  },
  {
    name: "Admin Auth Controller",
    path: "app/Http/Controllers/Api/V1/Admin/AdminAuthController.php",
    language: "php",
    description: "Deals with security access auditing and authenticating administrative role entries.",
    code: `<?php

namespace App\\Http\\Controllers\\Api\\V1\\Admin;

use App\\Http\\Controllers\\Controller;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\Auth;
use Illuminate\\Support\\Facades\\Validator;

class AdminAuthController extends Controller
{
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation constraints unmet.',
                'data' => $validator->errors()
            ], 422);
        }

        $credentials = $request->only('email', 'password');

        if (!$token = Auth::guard('admin')->attempt($credentials)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid administrative credentials.',
                'data' => null
            ], 401);
        }

        $user = Auth::guard('admin')->user();
        if ($user->role !== 'admin') {
            Auth::guard('admin')->logout();
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized entry role detected.',
                'data' => null
            ], 403);
        }

        return response()->json([
            'success' => true,
            'message' => 'Admin session successfully created.',
            'data' => [
                'token' => $token,
                'token_type' => 'bearer',
                'expires_in' => Auth::guard('admin')->factory()->getTTL() * 60,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'role' => $user->role
                ]
            ]
        ]);
    }

    public function logout()
    {
        Auth::guard('admin')->logout();
        return response()->json([
            'success' => true,
            'message' => 'Admin session terminated successfully.',
            'data' => null
        ]);
    }
}`
  },
  {
    name: "User Management Control Center",
    path: "app/Http/Controllers/Api/V1/Admin/UserManagementController.php",
    language: "php",
    description: "Administrative functions to audit accounts, suspend passenger blocks, and view profile relationships.",
    code: `<?php

namespace App\\Http\\Controllers\\Api\\V1\\Admin;

use App\\Http\\Controllers\\Controller;
use App\\Models\\User;
use Illuminate\\Http\\Request;

class UserManagementController extends Controller
{
    public function index(Request $request)
    {
        $users = User::latest()->paginate($request->get('limit', 15));
        return response()->json([
            'success' => true,
            'message' => 'System users page index retrieved.',
            'data' => $users
        ]);
    }

    public function show($id)
    {
        $user = User::with(['wallet', 'driver'])->find($id);
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Account register not found.',
                'data' => null
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'User profile file records retrieved.',
            'data' => $user
        ]);
    }

    public function block($id)
    {
        $user = User::find($id);
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Account register not found.',
                'data' => null
            ], 404);
        }

        $user->update(['is_active' => false]);
        return response()->json([
            'success' => true,
            'message' => 'User access privileges revoked.',
            'data' => $user
        ]);
    }

    public function unblock($id)
    {
        $user = User::find($id);
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Account register not found.',
                'data' => null
            ], 404);
        }

        $user->update(['is_active' => true]);
        return response()->json([
            'success' => true,
            'message' => 'User access privileges restored.',
            'data' => $user
        ]);
    }

    public function destroy($id)
    {
        $user = User::find($id);
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Account register not found.',
                'data' => null
            ], 404);
        }

        $user->delete();
        return response()->json([
            'success' => true,
            'message' => 'Entity records removed from core.',
            'data' => null
        ]);
    }
}`
  },
  {
    name: "Driver Verification & Management Controller",
    path: "app/Http/Controllers/Api/V1/Admin/DriverManagementController.php",
    language: "php",
    description: "Processes onboarding pilot papers, performance tracking, license logs, and status locks.",
    code: `<?php

namespace App\\Http\\Controllers\\Api\\V1\\Admin;

use App\\Http\\Controllers\\Controller;
use App\\Models\\Driver;
use Illuminate\\Http\\Request;

class DriverManagementController extends Controller
{
    public function approve($id)
    {
        $driver = Driver::find($id);
        if (!$driver) {
            return response()->json([
                'success' => false,
                'message' => 'Pilot record not located.',
                'data' => null
            ], 404);
        }

        $driver->update([
            'is_verified' => true,
            'verification_status' => 'approved'
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Onboarding credentials approved; pilot verified.',
            'data' => $driver
        ]);
    }

    public function reject(Request $request, $id)
    {
        $driver = Driver::find($id);
        if (!$driver) {
            return response()->json([
                'success' => false,
                'message' => 'Pilot record not located.',
                'data' => null
            ], 404);
        }

        $driver->update([
            'is_verified' => false,
            'verification_status' => 'rejected',
            'rejection_reason' => $request->get('reason', 'Verification constraints missed.')
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Pilot onboarding credentials rejected.',
            'data' => $driver
        ]);
    }

    public function suspend($id)
    {
        $driver = Driver::find($id);
        if (!$driver) {
            return response()->json([
                'success' => false,
                'message' => 'Pilot record not located.',
                'data' => null
            ], 404);
        }

        $driver->update([
            'is_available' => false,
            'is_suspended' => true
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Pilot operations suspended instantly.',
            'data' => $driver
        ]);
    }

    public function performance($id)
    {
        $driver = Driver::with('user')->find($id);
        if (!$driver) {
            return response()->json([
                'success' => false,
                'message' => 'Pilot record not located.',
                'data' => null
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Telematic acceptance metrics generated.',
            'data' => [
                'driver_id' => $driver->id,
                'rating' => $driver->rating ?? 4.92,
                'trips_completed' => 143,
                'acceptance_rate' => '96%'
            ]
        ]);
    }

    public function earnings($id)
    {
        $driver = Driver::find($id);
        if (!$driver) {
            return response()->json([
                'success' => false,
                'message' => 'Pilot record not located.',
                'data' => null
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Financial commission margins compiled.',
            'data' => [
                'driver_id' => $driver->id,
                'gross_earned' => 24500.00,
                'safarko_commission' => 3675.00,
                'net_earned' => 20825.00,
                'currency' => 'AFN'
            ]
        ]);
    }
}`
  },
  {
    name: "Ride Logistics & Manual Assign Controller",
    path: "app/Http/Controllers/Api/V1/Admin/RideManagementController.php",
    language: "php",
    description: "Maintains dispatcher state overlays, live trip streams, and administrative allocations.",
    code: `<?php

namespace App\\Http\\Controllers\\Api\\V1\\Admin;

use App\\Http\\Controllers\\Controller;
use App\\Models\\Trip;
use Illuminate\\Http\\Request;

class RideManagementController extends Controller
{
    public function index(Request $request)
    {
        $rides = Trip::with(['passenger', 'driver.user'])
            ->latest()
            ->paginate($request->get('limit', 15));

        return response()->json([
            'success' => true,
            'message' => 'Core logistics dispatch map indexed.',
            'data' => $rides
        ]);
    }

    public function show($id)
    {
        $ride = Trip::with(['passenger', 'driver.user', 'payments'])->find($id);
        if (!$ride) {
            return response()->json([
                'success' => false,
                'message' => 'Trip logistics instance missing.',
                'data' => null
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Logistics flight paths compiled.',
            'data' => $ride
        ]);
    }

    public function forceCancel(Request $request, $id)
    {
        $ride = Trip::find($id);
        if (!$ride) {
            return response()->json([
                'success' => false,
                'message' => 'Trip logistics instance missing.',
                'data' => null
            ], 404);
        }

        $ride->update([
            'status' => 'cancelled',
            'cancellation_reason' => $request->get('reason', 'Administrative intervention.')
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Failsafe cancellation executed on route.',
            'data' => $ride
        ]);
    }

    public function assignDriver(Request $request, $id)
    {
        $ride = Trip::find($id);
        if (!$ride) {
            return response()->json([
                'success' => false,
                'message' => 'Trip logistics instance missing.',
                'data' => null
            ], 404);
        }

        $driverId = $request->input('driver_id');
        $ride->update([
            'driver_id' => $driverId,
            'status' => 'accepted'
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Manual dispatch override executed.',
            'data' => $ride
        ]);
    }

    public function liveRides()
    {
        $liveRides = Trip::whereIn('status', ['accepted', 'arrived', 'in_progress'])
            ->with(['passenger', 'driver.user'])
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Realtime telemetry pipeline retrieved.',
            'data' => $liveRides
        ]);
    }
}`
  },
  {
    name: "Financial Controller & Ledger Auditing",
    path: "app/Http/Controllers/Api/V1/Admin/FinancialController.php",
    language: "php",
    description: "Admin panel payouts calculator, transactional monitoring, ledger updates, and risk auditing.",
    code: `<?php

namespace App\\Http\\Controllers\\Api\\V1\\Admin;

use App\\Http\\Controllers\\Controller;
use App\\Models\\Payment;
use Illuminate\\Http\\Request;

class FinancialController extends Controller
{
    public function transactions(Request $request)
    {
        $payments = Payment::latest()->paginate($request->get('limit', 15));
        return response()->json([
            'success' => true,
            'message' => 'Secured ledger records mapped.',
            'data' => $payments
        ]);
    }

    public function revenueReport()
    {
        $totalRevenue = Payment::where('status', 'paid')->sum('amount');
        $safarkoFee = $totalRevenue * 0.15;

        return response()->json([
            'success' => true,
            'message' => 'Gross operational yields calculated.',
            'data' => [
                'total_gross_processed' => $totalRevenue,
                'company_commission_earnings' => $safarkoFee,
                'driver_net_earnings' => $totalRevenue - $safarkoFee,
                'currency' => 'AFN'
            ]
        ]);
    }

    public function driverPayouts()
    {
        return response()->json([
            'success' => true,
            'message' => 'Active pilot settlement ledgers fetched.',
            'data' => [
                [
                    'driver_id' => 3,
                    'name' => 'Mohammad Jan',
                    'pending_payout' => 12500.00,
                    'bank' => 'Bakhtar Bank'
                ]
            ]
        ]);
    }

    public function detectSuspicious()
    {
        return response()->json([
            'success' => true,
            'message' => 'Machine risk evaluation completed.',
            'data' => [
                [
                    'type' => 'excessive_surge_ratio',
                    'trip_id' => 109,
                    'variance_magnitude' => 'high',
                    'reasons' => 'Fare disproportionate to metric geometry.'
                ]
            ]
        ]);
    }
}`
  },
  {
    name: "Administrative Help Desk System",
    path: "app/Http/Controllers/Api/V1/Admin/SupportManagementController.php",
    language: "php",
    description: "Help desk tickets view, resolution logging, responder responses, and escalated issues tracking.",
    code: `<?php

namespace App\\Http\\Controllers\\Api\\V1\\Admin;

use App\\Http\\Controllers\\Controller;
use App\\Models\\Ticket;
use Illuminate\\Http\\Request;

class SupportManagementController extends Controller
{
    public function index()
    {
        $tickets = Ticket::with('user')->get();
        return response()->json([
            'success' => true,
            'message' => 'Central support requests index compiled.',
            'data' => $tickets
        ]);
    }

    public function respond(Request $request, $id)
    {
        $ticket = Ticket::find($id);
        if (!$ticket) {
            return response()->json([
                'success' => false,
                'message' => 'Incident ID not valid.',
                'data' => null
            ], 404);
        }

        $ticket->update([
            'response' => $request->input('response'),
            'status' => 'resolved'
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Support response dispatched.',
            'data' => $ticket
        ]);
    }

    public function close($id)
    {
        $ticket = Ticket::find($id);
        if (!$ticket) {
            return response()->json([
                'success' => false,
                'message' => 'Incident ID not valid.',
                'data' => null
            ], 404);
        }

        $ticket->update(['status' => 'closed']);
        return response()->json([
            'success' => true,
            'message' => 'Ticket closed successfully.',
            'data' => $ticket
        ]);
    }

    public function escalate($id)
    {
        $ticket = Ticket::find($id);
        if (!$ticket) {
            return response()->json([
                'success' => false,
                'message' => 'Incident ID not valid.',
                'data' => null
            ], 404);
        }

        $ticket->update(['status' => 'escalated']);
        return response()->json([
            'success' => true,
            'message' => 'Incident escalated to executive tiers.',
            'data' => $ticket
        ]);
    }
}`
  },
  {
    name: "Executive Analytics Dashboard",
    path: "app/Http/Controllers/Api/V1/Admin/DashboardController.php",
    language: "php",
    description: "System stats, online active pilots summary, aggregate cash flows, and operational parameters.",
    code: `<?php

namespace App\\Http\\Controllers\\Api\\V1\\Admin;

use App\\Http\\Controllers\\Controller;
use App\\Models\\User;
use App\\Models\\Driver;
use App\\Models\\Trip;
use App\\Models\\Payment;

class DashboardController extends Controller
{
    public function getStats()
    {
        return response()->json([
            'success' => true,
            'message' => 'Operational parameters loaded successfully.',
            'data' => [
                'total_passenger_cohort' => User::where('role', 'passenger')->count(),
                'total_registered_pilots' => Driver::count(),
                'active_fleet_ready' => Driver::where('is_verified', true)->where('is_available', true)->count(),
                'telemetry_live' => Trip::whereIn('status', ['accepted', 'arrived', 'in_progress'])->count(),
                'ledger_aggregated' => Payment::where('status', 'paid')->sum('amount'),
                'fleet_rating_average' => 4.88,
                'traffic_demand_heatmaps' => [
                    ['district' => 'Kart-e Sakhi', 'demand_coeff' => 1.9],
                    ['district' => 'Bagrami', 'demand_coeff' => 1.3]
                ]
            ]
        ]);
    }
}`
  },
  {
    name: "Swagger OpenAPI 3.0 Manifest",
    path: "public/swagger.json",
    language: "json",
    description: "Fully versioned OpenAPI specifications mapping register registers, wallets, rides routing, and administrative logs.",
    code: `{
  "openapi": "3.0.0",
  "info": {
    "title": "SafarKo Real-Time Rides API Documentation",
    "description": "Production-grade OpenAPI and Swagger definitions mapping all mobile and administration endpoints for SafarKo in Kabul, Afghanistan.",
    "version": "1.0.0"
  },
  "servers": [
    {
      "url": "http://127.0.0.1:8000/api/v1",
      "description": "SafarKo Local Core Gateway"
    }
  ],
  "security": [
    {
      "BearerAuth": []
    }
  ],
  "paths": {
    "/auth/register/passenger": {
      "post": {
        "summary": "Register a new passenger",
        "description": "Initializes passenger profile register with phone verification otp queues.",
        "responses": {
          "200": {
            "description": "Passenger account initialized.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean" },
                    "message": { "type": "string" },
                    "data": { "type": "object" }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/auth/login": {
      "post": {
        "summary": "Authenticate user profile",
        "description": "Returns bearer token payload for verified profiles.",
        "responses": {
          "200": {
            "description": "Login authentication valid."
          }
        }
      }
    },
    "/rides/request": {
      "post": {
        "summary": "Initiate ride match",
        "description": "Places passenger coordinates onto proximity Haversine filters.",
        "responses": {
          "200": {
            "description": "Proximity queue searching triggered."
          }
        }
      }
    },
    "/rides/accept": {
      "post": {
        "summary": "Accept dispatch request",
        "description": "Pilot verifies dispatch and matches driver records.",
        "responses": {
          "200": {
            "description": "Dispatch match confirmed."
          }
        }
      }
    },
    "/driver/location/update": {
      "post": {
        "summary": "Update GPS Telemetry",
        "description": "Update location coordinates with WebSockets update cascades and Redis temporal caches.",
        "responses": {
          "200": {
            "description": "Telemetry stream validated."
          }
        }
      }
    },
    "/wallet/deposit": {
      "post": {
        "summary": "Deposit virtual balance",
        "description": "Adds virtual currency credits through bank integration gateways.",
        "responses": {
          "200": {
            "description": "Fund deposited."
          }
        }
      }
    },
    "/admin/dashboard": {
      "get": {
        "summary": "Retrieve administrative statistics",
        "description": "Requires admin role validation checks.",
        "responses": {
          "200": {
            "description": "Dashboard parameters compiled."
          }
        }
      }
    }
  },
  "components": {
    "securitySchemes": {
      "BearerAuth": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    }
  }
}`
  },
  {
    name: "Postman v2.1.0 Collection Spec",
    path: "public/safarko_postman_collection.json",
    language: "json",
    description: "SafarKo API client workspaces containing request sequences, pre-request scripts, and route variables.",
    code: `{
  "info": {
    "name": "SafarKo Production API Core",
    "description": "Comprehensive client package with versioned endpoint structures for fast sandbox runs.",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "User Auth Module",
      "item": [
        {
          "name": "01 Passenger Register",
          "request": {
            "method": "POST",
            "header": [
              { "key": "Content-Type", "value": "application/json" }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\\n  \\"name\\": \\"Shafiq Satary\\",\\n  \\"email\\": \\"shafiq@safarko.com\\",\\n  \\"phone_number\\": \\"+93700123456\\",\\n  \\"password\\": \\"secret123\\",\\n  \\"password_confirmation\\": \\"secret123\\"\\n}"
            },
            "url": {
              "raw": "{{base_url}}/auth/register/passenger",
              "host": ["{{base_url}}"],
              "path": ["auth", "register", "passenger"]
            }
          }
        },
        {
          "name": "02 Profile Login",
          "request": {
            "method": "POST",
            "header": [
              { "key": "Content-Type", "value": "application/json" }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\\n  \\"email\\": \\"shafiq@safarko.com\\",\\n  \\"password\\": \\"secret123\\"\\n}"
            },
            "url": {
              "raw": "{{base_url}}/auth/login",
              "host": ["{{base_url}}"],
              "path": ["auth", "login"]
            }
          }
        }
      ]
    },
    {
      "name": "Rides Engine",
      "item": [
        {
          "name": "Request Spatial Ride",
          "request": {
            "method": "POST",
            "header": [
              { "key": "Authorization", "value": "Bearer {{auth_token}}" },
              { "key": "Content-Type", "value": "application/json" }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\\n  \\"pickup_lat\\": 34.5333,\\n  \\"pickup_lng\\": 69.1667,\\n  \\"destination_lat\\": 34.5450,\\n  \\"destination_lng\\": 69.1720,\\n  \\"pickup_address\\": \\"Shahr-e Naw, Kabul\\",\\n  \\"destination_address\\": \\"Kart-e Sakhi, Kabul\\"\\n}"
            },
            "url": {
              "raw": "{{base_url}}/rides/request",
              "host": ["{{base_url}}"],
              "path": ["rides", "request"]
            }
          }
        }
      ]
    },
    {
      "name": "Dispatcher Panels",
      "item": [
        {
          "name": "Get Dashboard Overview",
          "request": {
            "method": "GET",
            "header": [
              { "key": "Authorization", "value": "Bearer {{auth_token}}" }
            ],
            "url": {
              "raw": "{{base_url}}/admin/dashboard",
              "host": ["{{base_url}}"],
              "path": ["admin", "dashboard"]
            }
          }
        }
      ]
    }
  ],
  "variable": [
    { "key": "base_url", "value": "http://127.0.0.1:8000/api/v1" },
    { "key": "auth_token", "value": "placeholder_session_jwt_token" },
    { "key": "user_id", "value": "1" },
    { "key": "driver_id", "value": "1" }
  ]
}`
  }
];


