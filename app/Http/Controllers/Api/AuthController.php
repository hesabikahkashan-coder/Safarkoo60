<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\SmsGatewayService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redis;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use App\Models\User;
use Tymon\JWTAuth\Facades\JWTAuth;

class AuthController extends Controller
{
    protected $smsService;

    public function __construct(SmsGatewayService $smsService)
    {
        $this->smsService = $smsService;
    }

    /**
     * Send OTP Verification code to Passenger or Driver.
     */
    public function sendOtp(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'phone_number' => ['required', 'string', 'regex:/^(070|071|072|073|074|075|076|077|078|079)\d{7}$/'],
            'role' => ['required', 'string', 'in:passenger,driver'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors(),
            ], 422);
        }

        $phone = $request->phone_number;
        $role = $request->role;

        // Generate high-entropy 4-digit random secure OTP (1000 - 9999)
        $otp = (string) random_int(1000, 9999);

        try {
            $redisKey = "otp:{$role}:{$phone}";
            
            // Persist OTP code in Redis with a 2-minute (120 seconds) TTL window
            Redis::setex($redisKey, 120, $otp);

            // Attempt transmission via Afghan SMS integration
            $sent = $this->smsService->sendOtp($phone, $otp);

            if ($sent) {
                return response()->json([
                    'success' => true,
                    'message' => 'OTP dispatched successfully. Code valid for 2 minutes.',
                    // Returned for staging/testing support only
                    'expires_in_seconds' => 120,
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Failed to transmit OTP via telecom routing channels. Please retry shortly.',
            ], 500);

        } catch (\Throwable $e) {
            Log::error("OTP Generation failure: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Internal server exception processing OTP request.',
            ], 500);
        }
    }

    /**
     * Verify OTP code and automatically log in or register user generating JWT tokens.
     */
    public function verifyOtp(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'phone_number' => ['required', 'string', 'regex:/^(070|071|072|073|074|075|076|077|078|079)\d{7}$/'],
            'otp' => ['required', 'string', 'size:4'],
            'role' => ['required', 'string', 'in:passenger,driver'],
            'name' => ['nullable', 'string', 'max:100'], // Optional for auto-registration
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors(),
            ], 422);
        }

        $phone = $request->phone_number;
        $otpInput = $request->otp;
        $role = $request->role;

        $redisKey = "otp:{$role}:{$phone}";

        try {
            // Fetch cached OTP from Redis
            $savedOtp = Redis::get($redisKey);

            if (!$savedOtp) {
                return response()->json([
                    'success' => false,
                    'message' => 'The reference OTP has expired or was not generated. Please request a new token.',
                ], 403);
            }

            if ($savedOtp !== $otpInput) {
                return response()->json([
                    'success' => false,
                    'message' => 'The entered verification OTP code is incorrect.',
                ], 401);
            }

            // Flush OTP after successful validation (one-time use guarantee)
            Redis::del($redisKey);

            // Fetch or dynamically bootstrap user creation
            $user = User::where('phone_number', $phone)
                        ->where('role', $role)
                        ->first();

            $isNew = false;
            if (!$user) {
                $isNew = true;
                $user = User::create([
                    'phone_number' => $phone,
                    'role' => $role,
                    'name' => $request->name ?? ('SafarKo Master ' . substr($phone, -4)),
                    'status' => 'active',
                    'email_verified_at' => now(),
                ]);

                // Create initial companion wallet balance
                $user->wallet()->create([
                    'balance_afn' => 0.00,
                    'currency' => 'AFN',
                ]);
            }

            // Generate JWT authentication credentials
            $token = JWTAuth::fromUser($user);

            return response()->json([
                'success' => true,
                'message' => $isNew ? 'User registration completed successfully.' : 'Authentication succeeded.',
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'phone' => $user->phone_number,
                    'role' => $user->role,
                ],
                'jwt_token' => $token,
                'token_type' => 'bearer',
                'expires_in_minutes' => config('jwt.ttl', 60),
            ]);

        } catch (\Throwable $e) {
            Log::error("verifyOtp system crash: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failure handling credential matching.',
            ], 500);
        }
    }
}
