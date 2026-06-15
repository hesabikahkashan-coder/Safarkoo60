export type Language = 'dar' | 'pas' | 'en';

export type UserRole = 'passenger' | 'driver' | 'admin';

export interface Landmark {
  id: string;
  nameEn: string;
  nameDar: string;
  namePas: string;
  x: number; // SVG map relative percent
  y: number; // SVG map relative percent
  descriptionEn: string;
  descriptionDar: string;
  descriptionPas: string;
}

export interface DriverSim {
  id: string;
  name: string;
  avatar: string;
  bikeModel: string;
  plateNumber: string;
  rating: number;
  phone: string;
  status: 'offline' | 'online' | 'busy';
  nationalIdUrl: string;
  vehicleRegUrl: string;
  verificationStatus: 'pending' | 'approved' | 'rejected' | 'suspended';
  earningsToday: number;
  completedRides: number;
}

export interface BookingState {
  step: 'splash' | 'language' | 'login' | 'otp' | 'home' | 'searching' | 'driver_found' | 'in_progress' | 'completed' | 'rating' | 'wallet' | 'profile' | 'settings' | 'help';
  pickup: Landmark | null;
  destination: Landmark | null;
  fare: number;
  driver: DriverSim | null;
  eta: number; // minutes
  progress: number; // 0 to 100 for animation
  paymentMethod: 'cash' | 'wallet';
  otpSent: boolean;
  phoneNumber: string;
  otpCode: string;
  enteredOtp: string;
  isRegistered: boolean;
}

export interface PlatformStats {
  totalPassengers: number;
  totalDrivers: number;
  activeDrivers: number;
  totalTrips: number;
  dailyRevenue: number;
  monthlyRevenue: number;
  systemCommission: number; // percentage
  baseFare: number; // AFN
  distanceFareRate: number; // AFN per km
  peakHourMultiplier: number;
}

export interface SecurityAuditItem {
  id: string;
  category: 'JWT' | 'CSRF' | 'SQL_Injection' | 'XSS' | 'Rate_Limit' | 'Data_Encryption';
  status: 'passed' | 'warning' | 'info';
  title: string;
  description: string;
  solution: string;
}
