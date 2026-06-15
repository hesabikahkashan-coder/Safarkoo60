# SafarKo Firebase Hardened Security Specification

## Data Invariants
1. A trip cannot exist without a valid passengerId representing an authenticated user.
2. A driver can only accept a searched trip; they cannot self-generate trips with arbitrary, altered prices or fake users.
3. The platform's trip state transitions should strictly progress: `searching` -> `accepted` -> `arrived` -> `started` -> `completed` or `cancelled`. No backward shortcuts are permitted.
4. Core fields like `createdAt` and `passengerId` are immutable.

## The "Dirty Dozen" Malicious Payloads

### 1. Identity Spoofing Passenger Request
An attacker tries to create a passenger profile acting on behalf of another user ID.
```json
{
  "uid": "attacker_uid",
  "name": "Target User",
  "phone": "+93788123456",
  "createdAt": "request.time"
}
```
*Expected Result*: `PERMISSION_DENIED` since auth UID `victim_uid` does not match the document path ID representing profile ownership.

### 2. Unauthorized Driver Self-Approval
An unverified driver attempts to set their own verification status to `approved`.
```json
{
  "uid": "driver_uid",
  "name": "Malicious Rider",
  "phone": "+93700000000",
  "motorbikeModel": "Pamir 125",
  "plateNumber": "KBL-1234-PR",
  "verificationStatus": "approved",
  "createdAt": "request.time"
}
```
*Expected Result*: `PERMISSION_DENIED` as drivers cannot write or escalate their status field to `approved` without admin lookup signatures.

### 3. Price Hijacking of Trip Estimate
A passenger requests a ride but manually overrides the estimated fair distance charge to `1` AFN instead of the standard computed rate.
```json
{
  "tripId": "trip_01",
  "passengerId": "passenger_uid",
  "pickupName": "Shahar-e-Naw",
  "pickupLat": 34.53,
  "pickupLng": 69.17,
  "destinationName": "Kote Sangi",
  "destinationLat": 34.51,
  "destinationLng": 69.12,
  "fareEst": 1,
  "status": "searching",
  "createdAt": "request.time"
}
```
*Expected Result*: `PERMISSION_DENIED` or strict compliance validator requires positive non-zero boundaries e.g. `>= 30` (base fare limit).

### 4. Shadow Write (Junk-Character ID Poisoning)
Attacking the database index capacity by posting an ID of 1000 arbitrary ASCII characters.
*Expected Result*: `PERMISSION_DENIED` as the ID must conform to size limit <= 128 characters under `isValidId()`.

### 5. Blind Overwrite of Somebody Else's Ride
Attacker issues update on trip `trip_victim` trying to alter pickup coordinates.
```json
{
  "pickupName": "Attacker Hideout"
}
```
*Expected Result*: `PERMISSION_DENIED` since request sender is not the trip owner.

### 6. Skip Status Invariant (Terminal Shortcutting)
Driver tries to move a trip directly from `searching` to `completed` bypassing the active ride tracking state.
```json
{
  "status": "completed"
}
```
*Expected Result*: `PERMISSION_DENIED` since status flow is protected.

### 7. Non-Owner Hijack Attempt
A third party tries to cancel a ride they do not belong to.
*Expected Result*: `PERMISSION_DENIED`.

### 8. Shadow Field Injecting (Anti-Update-Gap)
Attacker tries to set write field `ghostAdminOverride: true` inside their normal profile payload.
*Expected Result*: `PERMISSION_DENIED` due to strict key size limits.

### 9. Spoofed Date Time payload
Client submits future or past client-side Unix values as `createdAt`.
*Expected Result*: `PERMISSION_DENIED` since `createdAt` must strictly match `request.time`.

### 10. Blank Name Profile Poison
Attacker writes a profile with a blank 10,000-character name.
*Expected Result*: `PERMISSION_DENIED`.

### 11. Fake Phone verification format
Attacker registers with a foreign spam country number trying to spoof AWCC OTP.
*Expected Result*: `PERMISSION_DENIED`.

### 12. Self-Promotion to Admin Role
Attacker attempts to add their UID to the global administrative pool of `/admins/`.
*Expected Result*: `PERMISSION_DENIED`.

---

## Test Runner Setup

To verify these cases, the `firestore.rules.test.ts` outlines our testing scenario validation paths.
