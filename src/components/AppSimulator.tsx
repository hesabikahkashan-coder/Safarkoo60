import React, { useState, useEffect } from 'react';
import { BookingState, Landmark, Language, DriverSim, PlatformStats } from '../types';
import { KabulMap, KABUL_LANDMARKS } from './KabulMap';
import { 
  Check, Phone, ShieldAlert, Star, Wallet, MapPin, 
  User, CheckCircle, Smartphone, ArrowLeft, ArrowRight,
  Sparkles, RefreshCw, AlertTriangle, Play, CheckSquare, Bell, LogIn, Mail
} from 'lucide-react';
import { googleSignIn, initAuth, logout } from '../lib/firebase';
import { sendSafarKoReceipt } from '../lib/gmailService';
import { saveBookingToFirestore, saveReviewToFirestore, saveChatMessageToFirestore } from '../lib/firestoreService';

interface AppSimulatorProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  stats: PlatformStats;
  modifyStats: (updater: (prev: PlatformStats) => PlatformStats) => void;
}

const MOCK_DRIVER: DriverSim = {
  id: 'dr_001',
  name: 'Yousuf Khan',
  avatar: 'https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=150&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  bikeModel: 'Honda CG125 (Special Edition)',
  plateNumber: 'PR-KBL-8952',
  rating: 4.95,
  phone: '+93792837482',
  status: 'online',
  nationalIdUrl: 'tazkira_kabul_6718.pdf',
  vehicleRegUrl: 'moto_card_4859.jpg',
  verificationStatus: 'approved',
  earningsToday: 740,
  completedRides: 142
};

export const AppSimulator: React.FC<AppSimulatorProps> = ({
  language,
  setLanguage,
  stats,
  modifyStats
}) => {
  const [appRole, setAppRole] = useState<'passenger' | 'driver'>('passenger');
  
  // Passenger Booking State
  const [booking, setBooking] = useState<BookingState>({
    step: 'language', // splash -> language -> login -> otp -> home -> searching -> driver_found -> in_progress -> completed -> rating -> wallet
    pickup: null,
    destination: null,
    fare: 0,
    driver: MOCK_DRIVER,
    eta: 0,
    progress: 0,
    paymentMethod: 'cash',
    otpSent: false,
    phoneNumber: '',
    otpCode: '5824',
    enteredOtp: '',
    isRegistered: false
  });

  // Driver Simulated State
  const [driverOnline, setDriverOnline] = useState<boolean>(true);
  const [incomingRequest, setIncomingRequest] = useState<boolean>(false);
  const [sosActive, setSosActive] = useState<boolean>(false);
  const [walletBalance, setWalletBalance] = useState<number>(350); // Driver wallet in AFN

  // Google OAuth & Gmail Integration State
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [recipientEmail, setRecipientEmail] = useState<string>('');
  const [isEmailSending, setIsEmailSending] = useState<boolean>(false);
  const [emailFeedback, setEmailFeedback] = useState<string>('');

  // AI Chatbot State
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    { role: 'assistant', content: 'سلام! من دستیار هوشمند سفرکو هستم. چطور می‌توانم در گشت و گذار کابل به شما کمک کنم؟ \n\nHello! I am SafarKo AI Assistant. How can I help you navigate Kabul City today?' }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [aiModel, setAiModel] = useState<'standard' | 'lite'>('standard');
  const [groundingChunks, setGroundingChunks] = useState<any[]>([]);

  // Ride Review Rating states
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewRating, setReviewRating] = useState<number>(5);

  useEffect(() => {
    // Setup listener
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
        if (user.email && !recipientEmail) {
          setRecipientEmail(user.email);
        }
      },
      () => {
        setGoogleUser(null);
        setGoogleToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      const res = await googleSignIn();
      if (res) {
        setGoogleUser(res.user);
        setGoogleToken(res.accessToken);
        if (res.user.email) {
          setRecipientEmail(res.user.email);
        }
        alert(`Signed in successfully as ${res.user.displayName}! Gmail token acquired.`);
      }
    } catch (err: any) {
      const errMsg = err.message || '';
      const errCode = err.code || '';
      
      if (errCode.includes('popup-closed-by-user') || errMsg.includes('popup-closed-by-user')) {
        alert(
          "Google Sign-In popup was closed or blocked.\n\n" +
          "Troubleshooting Tips:\n" +
          "1. Check if your browser blocked the popup. Allow popups for this site.\n" +
          "2. Since the app is running inside an iframe, security policies may restrict Google Sign-In. Try opening the app in a NEW TAB using the button in the top right of the screen!"
        );
      } else {
        alert(`Sign in error: ${errMsg || err}`);
      }
    }
  };

  const handleGoogleSignOut = async () => {
    await logout();
    setGoogleUser(null);
    setGoogleToken(null);
  };

  const isRtl = language !== 'en';

  // Translate terms based on Farsi (Dari) / Pashto / English
  const dict = {
    dar: {
      appName: 'سفرکو',
      tagline: 'تاکسی موترسایکل آنلاین کابل',
      desc: 'سفر امن، سریع و ارزان در سراسر پایتخت',
      selectLang: 'زبان خود را انتخاب کنید:',
      enterPhone: 'شماره موبایل خود را وارد سازید',
      phoneHint: 'شماره جدید (بدون صفر)',
      continue: 'ارسال کد تایید',
      verifyOtp: 'کد تایید پیامک شده را وارد کنید',
      verify: 'تایید و ورود',
      invalidOtp: 'کد تایید نادرست است! (کد تایید پیش‌فرض ۵۸۲۴)',
      pickupLabel: 'محل سوار شدن (مبدا)',
      destLabel: 'محل پیاده شدن (مقصد)',
      calculating: 'در حال محاسبه کرایه محاسباتی...',
      fareEst: 'کرایه برآوردی سفرکو',
      requestBtn: 'درخواست آنلاین موترسایکل',
      matchingDriver: 'در حال ردیابی و جفت کردن موترسایکل...',
      nearbyPrompt: 'درخواست به درایوران کابل فرستاده شد',
      driverMatched: 'راننده موترسایکل پیدا شد!',
      arriving: 'راننده در حال آمدن است',
      etaText: 'زمان مواصلت تخمینی:',
      tripStarted: 'سفر شما شروع شد! امنیت شما تضمین است',
      emergencySos: 'دکمه اضطراری SOS',
      shareTrip: 'اشتراک‌گذاری زنده سفر',
      completedTitle: 'سفر با موفقیت انجام شد!',
      receiveRating: 'لطفاً به راننده خود ستاره امتیاز دهید:',
      commentHint: 'تبصره و نظر در مورد رانندگی...',
      submitReview: 'ثبت امتیاز سفرکو',
      payMethod: 'نوعیت پرداخت:',
      cash: 'پول نقد',
      wallet: 'کیف پول دیجیتال',
      driverName: 'یوسف خان (کابل موتر ریدر)',
      plate: 'پلیت کابل:',
      bike: 'موترسایکل:',
      driverOnline: 'فعال (آماده پذیرش)',
      driverOffline: 'غیرفعال (آفلاین)',
      incomingTrip: 'درخواست سفر جدید!',
      accept: 'قبول کردن سفر',
      reject: 'رد پیام',
      driverEarnings: 'عایدات خالص امروز:',
      completedRidesCount: 'سفرهای تکمیلی:',
      successAlert: 'هشدار SOS ارسال شد به مراجع و فامیل!',
      ratingCompleted: 'تشکر از ابراز نظر شما! حساب تسویه شد.'
    },
    pas: {
      appName: 'سفرکو',
      tagline: 'د کابل آنلاین دوه آره موټر سایکل ټکسي',
      desc: 'په کابل کې خوندي، چټک او ارزانه سفر وکړئ',
      selectLang: 'خپله ژبه وټاکئ:',
      enterPhone: 'خپل د مبایل شمیره داخل کړئ',
      phoneHint: 'مبایل شمیره (بی له صفر)',
      continue: 'د تایید کوډ واستوئ',
      verifyOtp: 'د ایس ایم ایس تایید کوډ ولیکئ',
      verify: 'تایید او ننوتل',
      invalidOtp: 'کوډ ناسم دی! (امتحاني کوډ ۵۸۲۴)',
      pickupLabel: 'مبدا (د سپریدو ځای)',
      destLabel: 'مقصد (کوم ځای ته ځئ؟)',
      calculating: 'د لګښت محاسبه جریان لري...',
      fareEst: 'د سفرکو تخمیني لګښت',
      requestBtn: 'د موټر سایکل غوښتنه وکړئ',
      matchingDriver: 'د نږدې چلوونکي موندلو لټون...',
      nearbyPrompt: 'غوښتنه نږدې پنځه چلوونکو ته واستول شوه',
      driverMatched: 'موټر سایکل چلوونکی وموندل شو!',
      arriving: 'چلوونکی راروان دی',
      etaText: 'تخمینی وخت تر راتلو:',
      tripStarted: 'سفر پیل شو! په کابل کې په ډاډه زړه اوسئ',
      emergencySos: 'د بیړنیو حالاتو SOS تڼۍ',
      shareTrip: 'سفر ژوندی شریک کړئ',
      completedTitle: 'سفر په بریالیتوب سره پای ته ورسید!',
      receiveRating: 'چلوونکي ته د خپل سفر امتیاز ورکړئ:',
      commentHint: 'د نظر ثبتول...',
      submitReview: 'د ارزونې لیږل',
      payMethod: 'د تادیې طریقه:',
      cash: 'نغدي پیسې',
      wallet: 'ډیجیټل والټ (کڅوړه)',
      driverName: 'یوسف خان (کابل ریدر)',
      plate: 'نمبر پلیټ:',
      bike: 'موټر سایکل ډول:',
      driverOnline: 'فعال (انلاین رادار)',
      driverOffline: 'غیر فعال (آفلاین)',
      incomingTrip: 'د نوي سفر بلنه!',
      accept: 'سفر قبول کړئ',
      reject: 'ردول',
      driverEarnings: 'د نن ورځې عاید:',
      completedRidesCount: 'ټول بشپړ شوي سفرونه:',
      successAlert: 'د بیړني خبرتیا تڼۍ د کابل امنیتي مراجعو ته واستول شوه!',
      ratingCompleted: 'مننه ستاسو د رايې څخه! پيسې پرې شوې.'
    },
    en: {
      appName: 'SafarKo',
      tagline: 'Online Motorcycle Ride-Hailing',
      desc: 'Sleek, Safe and Scalable Transportation inside Kabul',
      selectLang: 'Select Preferred Language:',
      enterPhone: 'Enter Your Mobile Number',
      phoneHint: 'Mobile digits (without starting 0)',
      continue: 'Send Verification Code',
      verifyOtp: 'Verify 4-Digit SMS Code Sent',
      verify: 'Confirm OTP',
      invalidOtp: 'Invalid code! (Demo default is 5824)',
      pickupLabel: 'Pickup Location',
      destLabel: 'Destination (Where to?)',
      calculating: 'Calculating real-time estimated fare...',
      fareEst: 'SafarKo Estimated Fare',
      requestBtn: 'Request SafarKo Ride Now',
      matchingDriver: 'Dispatching match to Kabul motorcyclists...',
      nearbyPrompt: 'Pinging drivers within 3.0 km radius',
      driverMatched: 'SafarKo Motor Rider Assigned!',
      arriving: 'Rider is approaching pickup spot',
      etaText: 'Estimated Arrival ETA:',
      tripStarted: 'Ride started! Dynamic GPS monitoring enabled',
      emergencySos: 'Emergency SOS Signal',
      shareTrip: 'Share Live Ride tracking',
      completedTitle: 'Ride Safely Completed!',
      receiveRating: 'Please rate your transport experience:',
      commentHint: 'Leave an optional review comments...',
      submitReview: 'Submit SafarKo Rating',
      payMethod: 'Payment Option:',
      cash: 'Cash Payment',
      wallet: 'Digital Wallet Pay',
      driverName: 'Yousuf Khan (Verified Rider)',
      plate: 'Kabul Plate:',
      bike: 'Motorbike:',
      driverOnline: 'On Duty (Online)',
      driverOffline: 'Off Duty (Offline)',
      incomingTrip: 'New Incoming SafarKo Request!',
      accept: 'Accept Delivery/Ride',
      reject: 'Reject Call',
      driverEarnings: 'Earnings Today:',
      completedRidesCount: 'Completed Rides:',
      successAlert: 'SOS Alert dispatched dynamically to Kabul security and family contacts!',
      ratingCompleted: 'Review registered! Financial transactions settled.'
    }
  }[language];

  // Auto Calculations when Landmarks change
  useEffect(() => {
    if (booking.pickup && booking.destination) {
      // Calculate dynamic distances using simulated coordinates (Manhattan distance on custom grid)
      const dx = Math.abs(booking.pickup.x - booking.destination.x);
      const dy = Math.abs(booking.pickup.y - booking.destination.y);
      const distanceFactor = Math.sqrt(dx*dx + dy*dy) / 45; // Simulated KM rating

      // Core dynamic calculation formula requested in prompt
      const baseFare = stats.baseFare; // AFN
      const distanceFare = distanceFactor * stats.distanceFareRate; // AFN per KM
      const timeFare = (distanceFactor * 2.5) * 2; // AFN per MIN
      const subtotal = baseFare + distanceFare + timeFare;
      const peakHoursTotal = Math.round(subtotal * stats.peakHourMultiplier);

      setBooking(prev => ({
        ...prev,
        fare: peakHoursTotal
      }));
    }
  }, [booking.pickup, booking.destination, stats]);

  // Simulation timer controls
  useEffect(() => {
    let interval: any;
    if (booking.step === 'searching') {
      let count = 0;
      interval = setInterval(() => {
        count += 20;
        setBooking(prev => ({
          ...prev,
          progress: count,
          eta: Math.max(1, Math.round(4 - (count / 25)))
        }));

        if (count >= 100) {
          clearInterval(interval);
          setBooking(prev => ({ ...prev, step: 'driver_found', progress: 0 }));
        }
      }, 500);
    } else if (booking.step === 'driver_found') {
      let count = 0;
      interval = setInterval(() => {
        count += 10;
        setBooking(prev => ({
          ...prev,
          progress: count,
          eta: Math.max(1, Math.round(3 - (count / 35)))
        }));

        if (count >= 100) {
          clearInterval(interval);
          setBooking(prev => ({ ...prev, step: 'in_progress', progress: 0 }));
        }
      }, 600);
    } else if (booking.step === 'in_progress') {
      let count = 0;
      interval = setInterval(() => {
        count += 8;
        setBooking(prev => ({
          ...prev,
          progress: count,
          eta: Math.max(1, Math.round(9 - (count / 11)))
        }));

        if (count >= 100) {
          clearInterval(interval);
          setBooking(prev => ({ ...prev, step: 'completed', progress: 100 }));
          
          // Apply system commission values and update platform statistics dynamically!
          const systemCommissionInvoiced = Math.round(booking.fare * (stats.systemCommission / 100));
          modifyStats(prev => ({
            ...prev,
            totalTrips: prev.totalTrips + 1,
            dailyRevenue: prev.dailyRevenue + systemCommissionInvoiced,
            monthlyRevenue: prev.monthlyRevenue + systemCommissionInvoiced
          }));
        }
      }, 800);
    }

    return () => clearInterval(interval);
  }, [booking.step, booking.fare]);

  const handleSelectLandmarkOnMap = (landmark: Landmark) => {
    if (booking.step !== 'home') return;
    
    if (!booking.pickup) {
      setBooking(prev => ({ ...prev, pickup: landmark }));
    } else if (!booking.destination && landmark.id !== booking.pickup.id) {
      setBooking(prev => ({ ...prev, destination: landmark }));
    } else {
      // Reset coordinates selection on clicking again
      setBooking(prev => ({ ...prev, pickup: landmark, destination: null }));
    }
  };

  const handlePhoneFormInput = (e: React.FormEvent) => {
    e.preventDefault();
    if (booking.phoneNumber.length < 9) {
      alert("Please supply a valid 9-digit Kabul Mobile Number (e.g. 799123456)");
      return;
    }
    setBooking(prev => ({ ...prev, step: 'otp' }));
  };

  const handleOtpFormInput = (e: React.FormEvent) => {
    e.preventDefault();
    if (booking.enteredOtp === booking.otpCode) {
      setBooking(prev => ({ ...prev, step: 'home' }));
    } else {
      alert(dict.invalidOtp);
    }
  };

  const handleRequestRideNow = async () => {
    if (!booking.pickup || !booking.destination) return;

    // Save live booking telemetry request to Cloud Firestore
    await saveBookingToFirestore({
      passengerId: googleUser?.uid || 'guest_user_id',
      passengerName: googleUser?.displayName || 'Kabul Passenger',
      pickup: language === 'en' ? booking.pickup.nameEn : booking.pickup.nameDar,
      destination: language === 'en' ? booking.destination.nameEn : booking.destination.nameDar,
      fare: booking.fare,
      paymentMethod: booking.paymentMethod,
      driverName: MOCK_DRIVER.name,
      status: 'searching'
    });

    setBooking(prev => ({ ...prev, step: 'searching', progress: 0 }));
  };

  const handleSendChatMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || chatInput;
    if (!textToSend.trim() || isChatLoading) return;

    const userMsg = { role: 'user' as const, content: textToSend };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsChatLoading(true);

    if (googleUser) {
      await saveChatMessageToFirestore({
        userId: googleUser.uid,
        role: 'user',
        content: textToSend,
        model: aiModel
      });
    }

    try {
      const messagesPayload = chatMessages
        .map(m => ({ role: m.role, content: m.content }))
        .concat({ role: 'user', content: textToSend });

      let calculatedLat = 34.5553;
      let calculatedLng = 69.2075;
      if (booking.pickup) {
        calculatedLat = 34.5553 + (booking.pickup.y - 50) * 0.0005;
        calculatedLng = 69.2144 + (booking.pickup.x - 50) * 0.0005;
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: messagesPayload,
          model: aiModel,
          latLng: {
            latitude: calculatedLat,
            longitude: calculatedLng
          }
        })
      });

      if (!response.ok) {
        throw new Error('API failed');
      }

      const data = await response.json();
      const assistantMsg = { role: 'assistant' as const, content: data.text || '' };
      setChatMessages(prev => [...prev, assistantMsg]);
      
      if (data.groundingChunks) {
        setGroundingChunks(data.groundingChunks);
      } else {
        setGroundingChunks([]);
      }

      if (googleUser) {
        await saveChatMessageToFirestore({
          userId: googleUser.uid,
          role: 'assistant',
          content: data.text || '',
          model: aiModel
        });
      }
    } catch (err: any) {
      console.error(err);
      let localResponse = "تشکر از سوال شما! سفرکو همواره فعال است و آماده ارائه خدمات ترانسپورتی موترسایکل در شهر کابل می‌باشد.";
      const queryLower = textToSend.toLowerCase();
      if (queryLower.includes('how') || queryLower.includes('work') || queryLower.includes('چطور')) {
        localResponse = language === 'en' 
          ? "SafarKo works simply: 1. Enter pickup and destination. 2. Get estimated fair instantly. 3. Get matched with local motorcycle captains. 4. Ride safely helper with real-time GPS."
          : "طرز کار سفرکو: ۱. مبدا و مقصد را انتخاب کنید. ۲. کرایه تخمینی را دریافت کنید. ۳. با نزدیک‌ترین کاپیتان موترسایکل متصل شوید. ۴. سفر امن با ردیابی زنده GPS داشته باشید.";
      } else if (queryLower.includes('safety') || queryLower.includes('secure') || queryLower.includes('امنیت') || queryLower.includes('امن')) {
        localResponse = language === 'en'
          ? "Safety is our priority: Every motorcycle captain in Kabul undergoes rigorous background check, wears branded safety helmets, and has SOS dispatch inside the app."
          : "امنیت اولویت ماست: همه کاپیتان‌های موترسایکل در کابل تحت نظارت و تایید هویت قرار می‌گیرند، از چترهای ایمنی Branded استفاده می‌کنند و سیستم دکمه اضطراری SOS در اپلیکیشن فعال است.";
      }
      
      setChatMessages(prev => [...prev, { role: 'assistant' as const, content: localResponse }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleTriggerSOS = () => {
    setSosActive(true);
    setTimeout(() => {
      setSosActive(false);
    }, 4500);
  };

  const resetSimulator = () => {
    setBooking({
      step: 'home',
      pickup: null,
      destination: null,
      fare: 0,
      driver: MOCK_DRIVER,
      eta: 0,
      progress: 0,
      paymentMethod: 'cash',
      otpSent: false,
      phoneNumber: '',
      otpCode: '5824',
      enteredOtp: '',
      isRegistered: false
    });
  };

  return (
    <div className="flex flex-col xl:flex-row gap-6 w-full max-w-7xl mx-auto">
      {/* 1. Left Interactive Map Display Container */}
      <div className="flex-1 bg-white p-5 rounded-3xl border border-dotted border-gray-200 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-xl font-bold text-[#0D47A1] font-sans flex items-center gap-2">
                <MapPin className="text-[#00C853] w-5 h-5" />
                {isRtl ? 'ردیاب زنده و شبیه‌ساز مسیر کابل' : 'Kabul Dynamic Path and GPS Tracking'}
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {isRtl
                  ? 'بر اساس مختصات جغرافیایی محله های معروف شهر کابل و ترافیک آنی'
                  : 'Based on spatial nodes mapping real Kabul sectors and transit traffic'}
              </p>
            </div>
            
            {/* Quick Map Reset */}
            <button
              onClick={resetSimulator}
              className="px-3 py-1 bg-gray-50 hover:bg-gray-100 text-gray-600 text-[11px] font-sans font-medium border border-gray-100 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3 h-3 text-[#0D47A1]" />
              <span>Reset State</span>
            </button>
          </div>

          <KabulMap
            pickup={booking.pickup}
            destination={booking.destination}
            step={booking.step}
            progress={booking.progress}
            language={language}
            onSelectLandmark={handleSelectLandmarkOnMap}
            driver={{ x: 200, y: 350, name: 'Yousuf Khan' }}
          />
        </div>

        {/* Dynamic Kabul Sector description display */}
        <div className="mt-4 p-4 rounded-2xl bg-amber-50/40 border border-amber-100/60 text-xs">
          <div className="flex items-start gap-2.5 text-amber-900 leading-relaxed">
            <Sparkles className="w-4 h-4 text-[#00C853] flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold underline text-amber-950">
                {isRtl ? 'معلومات منطقه ترانزیتی:' : 'Kabul Urban Transit Node info:'}{' '}
              </span>
              {booking.pickup ? (
                <>
                  <span className="font-semibold text-emerald-700">
                    {language === 'en' ? booking.pickup.nameEn : booking.pickup.nameDar}
                  </span>{' '}
                  -{' '}
                  {language === 'en'
                    ? booking.pickup.descriptionEn
                    : language === 'dar'
                    ? booking.pickup.descriptionDar
                    : booking.pickup.descriptionPas}
                </>
              ) : (
                (isRtl
                  ? 'یک نقطه روی نقشه (مانند قصر دارالامان یا باغ بابر) انتخاب نموده تا اطلاعات تاریخی و تجارتی این موقعیت کابل را مطالعه کنید.'
                  : 'Click any historical landmark note on the map, such as Darul Aman Palace, to study geographic configurations & details.')
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Right Mock Mobile Phone Iframe Container */}
      <div className="w-full xl:w-[380px] flex flex-col items-center">
        {/* Toggle App Roles (Choose Passenger app vs Driver app flow simulation) */}
        <div className="w-full bg-slate-100 p-1.5 rounded-2xl mb-4 flex border border-slate-200">
          <button
            onClick={() => { setAppRole('passenger'); resetSimulator(); }}
            className={`flex-1 py-2 text-xs font-sans font-medium rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              appRole === 'passenger'
                ? 'bg-white text-[#0D47A1] shadow-sm'
                : 'text-gray-500 hover:text-slate-800'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Passenger App</span>
          </button>
          <button
            onClick={() => { setAppRole('driver'); resetSimulator(); }}
            className={`flex-1 py-2 text-xs font-sans font-medium rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              appRole === 'driver'
                ? 'bg-[#0D47A1] text-white shadow-sm'
                : 'text-gray-500 hover:text-slate-800'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Driver App ({MOCK_DRIVER.name})</span>
          </button>
        </div>

        {/* Physical Handheld Phone Shell simulation */}
        <div className="relative w-full aspect-[9/19.5] max-w-[360px] bg-slate-950 rounded-[44px] p-3 shadow-2xl border-[5px] border-slate-800 ring-4 ring-slate-900/60 overflow-hidden flex flex-col justify-between select-none">
          {/* Top Notch speaker and camera bar */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 bg-slate-950 rounded-b-2xl z-50 flex items-center justify-between px-6 pointer-events-none">
            <span className="w-3.5 h-3.5 rounded-full bg-slate-900"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-blue-950/40"></span>
          </div>

          {/* Internal Mobile IFrame Body Container */}
          <div 
            className="w-full h-full bg-white rounded-[32px] overflow-hidden flex flex-col justify-between pt-6 text-slate-800 relative shadow-inner"
            dir={isRtl ? 'rtl' : 'ltr'}
          >
            {/* Notification top bar */}
            <div className="px-5 py-1.5 flex justify-between items-center bg-slate-50/50 border-b border-gray-100 text-[10px] text-gray-500 font-sans pointer-events-none">
              <span className="font-medium">12:15 PM</span>
              <div className="flex items-center gap-1">
                <span>4G LTE</span>
                <span className="w-3.5 h-2.5 border border-gray-400 rounded-sm inline-block relative bg-gray-600"></span>
              </div>
            </div>

            {/* Google Identity Gmail Connection Bar */}
            <div className="px-4 py-1.5 border-b border-gray-100 flex items-center justify-between text-[10px] bg-slate-50/80">
              {googleUser ? (
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-1.5">
                    <img src={googleUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50'} className="w-4 h-4 rounded-full border border-emerald-400" referrerPolicy="no-referrer" />
                    <span className="font-bold text-slate-800 text-[9px] truncate max-w-[100px]">{googleUser.displayName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-sans">
                    <span className="text-emerald-600 font-bold bg-emerald-50 px-1 py-0.5 rounded border border-emerald-105 flex items-center gap-0.5 text-[8px] scale-95 origin-right">● Gmail Active</span>
                    <button onClick={handleGoogleSignOut} className="text-red-500 hover:underline hover:text-red-700 cursor-pointer text-[9px] font-bold">Logout</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-1 text-slate-500 font-sans">
                    <Mail className="w-3 h-3 text-[#0D47A1]" />
                    <span className="text-[9px] font-semibold">Connect Gmail for Live Receipts</span>
                  </div>
                  <button onClick={handleGoogleSignIn} className="bg-[#0D47A1] text-white px-2 py-0.5 rounded text-[8px] hover:bg-blue-800 font-black cursor-pointer uppercase transition-all">Connect</button>
                </div>
              )}
            </div>

            {/* Simulated SOS Alarm Banner */}
            {sosActive && (
              <div className="absolute top-10 left-3 right-3 z-50 p-3 bg-red-600 text-white rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-medium animate-bounce border border-red-400">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-300" />
                <span>{dict.successAlert}</span>
              </div>
            )}

            {/* Dynamic Rendering of Screen flows depending on AppRole selection */}
            <div className="flex-1 flex flex-col justify-between overflow-y-auto w-full p-4">
              {appRole === 'passenger' ? (
                // PASSENGER ROLE MOBILE APPLICATION FLOW
                <>
                  {booking.step === 'language' && (
                    <div className="flex-1 flex flex-col justify-between py-5">
                      <div className="text-center mt-6">
                        <div className="w-14 h-14 bg-[#00C853] rounded-2xl flex items-center justify-center mx-auto shadow-md">
                          <CheckSquare className="w-8 h-8 text-white" />
                        </div>
                        <h3 className="text-xl font-black mt-3 text-[#0D47A1]">SafarKo</h3>
                        <p className="text-[10px] text-gray-400 tracking-wider">سفرکو آنلاین ترانسپورت</p>
                      </div>

                      <div className="space-y-3">
                        <p className="text-xs font-semibold text-center text-gray-500 mb-1">{dict.selectLang}</p>
                        <button
                          onClick={() => { setLanguage('dar'); setBooking(prev => ({ ...prev, step: 'splash' })); }}
                          className="w-full py-2.5 bg-gray-50 hover:bg-emerald-50 border border-gray-100 rounded-xl text-xs font-medium flex items-center justify-between px-4 transition-colors cursor-pointer"
                        >
                          <span>دری (Dari / Farsi)</span>
                          <span className="text-gray-300 text-[10px]">افغانستان</span>
                        </button>
                        <button
                          onClick={() => { setLanguage('pas'); setBooking(prev => ({ ...prev, step: 'splash' })); }}
                          className="w-full py-2.5 bg-gray-50 hover:bg-emerald-50 border border-gray-100 rounded-xl text-xs font-medium flex items-center justify-between px-4 transition-colors cursor-pointer"
                        >
                          <span>پښتو (Pashto)</span>
                          <span className="text-gray-300 text-[10px]">افغانستان</span>
                        </button>
                        <button
                          onClick={() => { setLanguage('en'); setBooking(prev => ({ ...prev, step: 'splash' })); }}
                          className="w-full py-2.5 bg-gray-50 hover:bg-emerald-50 border border-gray-100 rounded-xl text-xs font-medium flex items-center justify-between px-4 transition-colors cursor-pointer"
                        >
                          <span>English (LTR)</span>
                          <span className="text-gray-300 text-[10px]">International</span>
                        </button>
                      </div>
                      <div className="text-[9px] text-gray-400 text-center leading-normal">
                        Kabul Motorcycle Ride-Hailing Core Integration v1.1.2
                      </div>
                    </div>
                  )}

                  {booking.step === 'splash' && (
                    <div className="flex-1 flex flex-col justify-between items-center py-10 transition-opacity">
                      <div />
                      <div className="text-center">
                        <div className="w-16 h-16 bg-[#00C853] rounded-[22px] flex items-center justify-center mx-auto shadow-lg animate-pulse">
                          <CheckSquare className="w-10 h-10 text-white" />
                        </div>
                        <h1 className="text-2xl font-black mt-3 text-[#0D47A1]">{dict.appName}</h1>
                        <p className="text-xs font-medium text-[#00C853] tracking-tight">{dict.tagline}</p>
                      </div>
                      <div className="w-full px-4">
                        <p className="text-[10px] text-gray-400 text-center mb-4 leading-normal">{dict.desc}</p>
                        <button
                          onClick={() => setBooking(prev => ({ ...prev, step: 'login' }))}
                          className="w-full py-3 bg-[#00C853] text-white hover:bg-[#00b047] rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
                        >
                          <span>{isRtl ? 'آغاز سفر آسان' : 'Start My Ride'}</span>
                          {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  )}

                  {booking.step === 'login' && (
                    <div className="flex-1 flex flex-col justify-between py-4">
                      <div>
                        {/* Go Back button */}
                        <button
                          onClick={() => setBooking(prev => ({ ...prev, step: 'splash' }))}
                          className="p-1 text-gray-400 hover:text-slate-800 cursor-pointer text-xs mb-3 flex items-center gap-1"
                        >
                          {isRtl ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                          <span>{isRtl ? 'قبل' : 'Back'}</span>
                        </button>
                        <h3 className="text-sm font-bold text-[#0D47A1] mb-1">{dict.enterPhone}</h3>
                        <p className="text-[10px] text-gray-400 leading-normal mb-5">
                          {isRtl
                            ? 'کد فعال سازی پیامکی از طریق سیستم مخابراتی AWCC/Roshan افغان ارسال میشود.'
                            : 'Authentic 4-digit token OTP dispatched via secure Afghan carrier relays.'}
                        </p>

                        <form onSubmit={handlePhoneFormInput} className="space-y-3">
                          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                            <span className="text-xs font-bold text-gray-600 font-sans tracking-tight border-r border-gray-200 pr-2">+93</span>
                            <input
                              type="tel"
                              required
                              placeholder={dict.phoneHint}
                              value={booking.phoneNumber}
                              onChange={e => setBooking(prev => ({ ...prev, phoneNumber: e.target.value.replace(/\D/g, '') }))}
                              className="w-full bg-transparent text-xs font-bold font-sans tracking-widest focus:outline-none"
                              maxLength={9}
                            />
                          </div>

                          <button
                            type="submit"
                            className="w-full py-2.5 bg-[#0D47A1] text-white rounded-xl text-xs font-bold shadow-sm flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <LogIn className="w-3.5 h-3.5" />
                            <span>{dict.continue}</span>
                          </button>
                        </form>
                      </div>
                      <div className="space-y-2 mt-4 text-center">
                        <div className="text-[9px] text-gray-400 leading-normal bg-slate-50 p-2 rounded-lg">
                          Demo key: Send SMS code automatically.
                        </div>
                        <div className="relative flex py-1 items-center">
                          <div className="flex-grow border-t border-gray-200"></div>
                          <span className="flex-shrink mx-2 text-[8px] text-gray-400 font-bold uppercase tracking-wider">or Connect Securely</span>
                          <div className="flex-grow border-t border-gray-200"></div>
                        </div>
                        {googleUser ? (
                          <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center justify-between text-[10px]">
                            <span className="font-semibold text-emerald-800">Connected as {googleUser.displayName}</span>
                            <button onClick={handleGoogleSignOut} className="text-red-500 font-bold cursor-pointer hover:underline text-[9px]">Disconnect</button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={handleGoogleSignIn}
                            className="w-full py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                          >
                            <span className="text-[#0D47A1] font-bold text-sm">G</span>
                            <span>Sign in with Google Mail</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {booking.step === 'otp' && (
                    <div className="flex-1 flex flex-col justify-between py-4">
                      <div>
                        <button
                          onClick={() => setBooking(prev => ({ ...prev, step: 'login' }))}
                          className="p-1 text-gray-400 cursor-pointer text-xs mb-3 flex items-center gap-1"
                        >
                          {isRtl ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                          <span>{isRtl ? 'اصلاح شمرده' : 'Modify number'}</span>
                        </button>
                        <h3 className="text-sm font-bold text-[#0D47A1] mb-1">{dict.verifyOtp}</h3>
                        <p className="text-[10px] text-emerald-600 leading-normal mb-5">
                          {isRtl ? `پیامک آزمایشی ارسال شد! کد تایید شما: ۵۸۲۴` : `Demo SMS dispatched! Verification code is: 5824`}
                        </p>

                        <form onSubmit={handleOtpFormInput} className="space-y-3">
                          <input
                            type="text"
                            required
                            placeholder="• • • •"
                            value={booking.enteredOtp}
                            onChange={e => setBooking(prev => ({ ...prev, enteredOtp: e.target.value.replace(/\D/g, '') }))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-3 text-center font-bold text-lg font-sans tracking-widest focus:outline-0 focus:border-[#00C853]"
                            maxLength={4}
                          />

                          <button
                            type="submit"
                            className="w-full py-2.5 bg-[#00C853] text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer"
                          >
                            {dict.verify}
                          </button>
                        </form>
                      </div>
                      <div className="text-[9px] text-gray-400 text-center">
                        Did not receive? <span className="underline cursor-pointer text-blue-700">Resend SMS</span>
                      </div>
                    </div>
                  )}

                  {booking.step === 'home' && (
                    <div className="flex-1 flex flex-col justify-between py-1 bg-[#FAF9F5]/30">
                      <div>
                        {/* Drawer Header representation */}
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-[#0D47A1] rounded-full flex items-center justify-center text-white text-[10px] uppercase font-black">
                              AR
                            </div>
                            <div>
                              <p className="text-[11px] font-bold text-slate-900 leading-tight">Rahimi Ahmad</p>
                              <p className="text-[9px] text-[#00C853] font-sans font-semibold">Wallet: 1450 AFN</p>
                            </div>
                          </div>
                          
                          {/* Log out option */}
                          <button 
                            onClick={() => setBooking(prev => ({ ...prev, step: 'language' }))}
                            className="text-[9px] text-gray-400 hover:text-red-500 cursor-pointer underline"
                          >
                            {isRtl ? 'خروج' : 'Exit'}
                          </button>
                        </div>

                        {/* Location inputs representation */}
                        <div className="p-3 bg-white rounded-xl border border-gray-100 shadow-sm space-y-2">
                          <div>
                            <label className="text-[9px] font-bold text-emerald-600 block mb-1">{dict.pickupLabel}</label>
                            <div className="flex items-center gap-1.5 p-1.5 bg-slate-50 border border-slate-100 rounded-lg text-[11px]">
                              <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                              <span className="truncate text-slate-800 font-medium">
                                {booking.pickup ? (language === 'en' ? booking.pickup.nameEn : booking.pickup.nameDar) : (isRtl ? 'روی نقشه کلیک کنید' : 'Click on interactive map')}
                              </span>
                            </div>
                          </div>

                          <div>
                            <label className="text-[9px] font-bold text-red-500 block mb-1">{dict.destLabel}</label>
                            <div className="flex items-center gap-1.5 p-1.5 bg-slate-50 border border-slate-100 rounded-lg text-[11px]">
                              <MapPin className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                              <span className="truncate text-slate-800 font-medium animate-pulse">
                                {booking.destination ? (language === 'en' ? booking.destination.nameEn : booking.destination.nameDar) : (isRtl ? 'کلیک مقصد روی نقشه نقشه' : 'Click destination on map')}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Booking Fare details */}
                        {booking.pickup && booking.destination && (
                          <div className="mt-2.5 p-3 bg-white border border-gray-100 rounded-xl shadow-sm space-y-2.5">
                            <div className="flex justify-between items-center text-[10px]">
                              <span className="text-gray-500">{dict.payMethod}</span>
                              <div className="flex items-center gap-2">
                                <label className="flex items-center gap-1 cursor-pointer">
                                  <input 
                                    type="radio" 
                                    name="pay" 
                                    checked={booking.paymentMethod === 'cash'} 
                                    onChange={() => setBooking(prev => ({ ...prev, paymentMethod: 'cash' }))}
                                    className="accent-emerald-600"
                                  />
                                  <span>{dict.cash}</span>
                                </label>
                                <label className="flex items-center gap-1 cursor-pointer">
                                  <input 
                                    type="radio" 
                                    name="pay" 
                                    checked={booking.paymentMethod === 'wallet'} 
                                    onChange={() => setBooking(prev => ({ ...prev, paymentMethod: 'wallet' }))}
                                    className="accent-emerald-600"
                                  />
                                  <span>{dict.wallet}</span>
                                </label>
                              </div>
                            </div>

                            <div className="bg-slate-50 p-2 rounded-lg flex justify-between items-center border border-slate-100">
                              <div className="flex items-center gap-1.5">
                                <span className="text-lg">🏍️</span>
                                <div className="text-[10px]">
                                  <p className="font-bold text-[#0D47A1]">Premium Bike</p>
                                  <p className="text-[8px] text-gray-400">Standard Kabul Rate</p>
                                </div>
                              </div>
                              <span className="text-sm font-black text-slate-950 font-sans tracking-tight">{booking.fare} AFN</span>
                            </div>

                            <button
                              onClick={handleRequestRideNow}
                              className="w-full py-2.5 bg-[#00C853] text-white hover:bg-emerald-600 rounded-lg text-xs font-bold shadow-sm transition-colors cursor-pointer"
                            >
                              {dict.requestBtn}
                            </button>
                          </div>
                        )}
                      </div>

                      {!booking.pickup && (
                        <div className="text-center p-4 bg-slate-50 border border-slate-100 rounded-xl mt-6">
                          <p className="text-[10px] text-slate-500 leading-normal">
                            🏢 <strong>{isRtl ? 'طرز کار سیستم سفرکو کابل:' : 'Kabul Booking Flow:'}</strong><br />
                            {isRtl ? 'ابتدا یک موقعیت مکروریان یا قصر دارالامان روی نقشه چپ کلیک نموده تا مبدا مشخص گردد، سپس دومین منطقه را به نمایندگی مقصد کلیک کنید.' : 'First select a landmark node like Shahr-e Naw to specify pickup, then click next node as destination.'}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {booking.step === 'searching' && (
                    <div className="flex-1 flex flex-col justify-between py-6 items-center">
                      <div />
                      <div className="text-center">
                        <div className="relative w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                          <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
                          <div className="absolute inset-0 border-4 border-t-[#00C853] rounded-full animate-spin"></div>
                          <span className="text-xl">🏍️</span>
                        </div>
                        <h3 className="text-xs font-bold text-[#0D47A1]">{dict.matchingDriver}</h3>
                        <p className="text-[9px] text-gray-400 mt-1">{dict.nearbyPrompt}</p>
                      </div>

                      <div className="w-full bg-slate-50 p-2 border border-slate-100 rounded-xl">
                        <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-[#00C853]" style={{ width: `${booking.progress}%` }}></div>
                        </div>
                        <div className="flex justify-between items-center text-[8px] text-slate-400 mt-1 font-sans">
                          <span>Kabul Radial scan: ~3km</span>
                          <span>{booking.progress}% matched</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {booking.step === 'driver_found' && (
                    <div className="flex-1 flex flex-col justify-between py-3">
                      <div>
                        {/* Progress status announcement */}
                        <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-2 mb-3">
                          <Bell className="w-4 h-4 text-emerald-600 animate-bounce flex-shrink-0" />
                          <div className="text-[9px] text-emerald-800 leading-tight">
                            <strong>{dict.driverMatched}</strong> {dict.arriving}
                          </div>
                        </div>

                        {/* Driver details card */}
                        <div className="p-3 bg-white border border-gray-100 rounded-xl shadow-sm space-y-2.5">
                          <div className="flex items-center justify-between pointer-events-none">
                            <div className="flex items-center gap-2">
                              <img src={MOCK_DRIVER.avatar} alt="Yousuf" className="w-10 h-10 rounded-full object-cover border" />
                              <div>
                                <h4 className="text-[11px] font-bold text-slate-9 hover:underline">{dict.driverName}</h4>
                                <div className="flex items-center gap-0.5 text-[9px] text-amber-500 font-sans font-bold">
                                  <Star className="w-3 h-3 fill-amber-400 text-amber-400 flex-shrink-0" />
                                  <span>{MOCK_DRIVER.rating} (Verified Bio)</span>
                                </div>
                              </div>
                            </div>
                            <a href={`tel:${MOCK_DRIVER.phone}`} className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 hover:bg-emerald-100 cursor-pointer">
                              <Phone className="w-3.5 h-3.5" />
                            </a>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[9px] bg-slate-50 p-2 rounded-lg border border-slate-100 font-sans leading-tight">
                            <div>
                              <span className="text-gray-400">{dict.bike}</span>
                              <p className="font-bold text-slate-800">{MOCK_DRIVER.bikeModel}</p>
                            </div>
                            <div>
                              <span className="text-gray-400">{dict.plate}</span>
                              <p className="font-bold text-[#0D47A1]">{MOCK_DRIVER.plateNumber}</p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 p-3 bg-slate-50 border border-slate-100 rounded-xl text-center">
                          <span className="text-[8px] uppercase tracking-wider text-gray-400 font-sans">{dict.etaText}</span>
                          <p className="text-xl font-black text-[#0D47A1] font-sans mt-0.5">{booking.eta} minutes</p>
                        </div>
                      </div>

                      {/* Safety SOS and Share Buttons */}
                      <div className="space-y-2">
                        <button
                          onClick={handleTriggerSOS}
                          className="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                        >
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>{dict.emergencySos}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {booking.step === 'in_progress' && (
                    <div className="flex-1 flex flex-col justify-between py-4">
                      <div>
                        <div className="p-3 bg-[#0D47A1] text-white rounded-xl shadow-sm mb-4 flex items-center gap-2.5">
                          <span className="text-lg">🧭</span>
                          <div className="text-[9px]">
                            <p className="font-bold">{dict.tripStarted}</p>
                            <p className="text-slate-300">Live coordinates matching Kabul control node.</p>
                          </div>
                        </div>

                        {/* Mini travel metrics */}
                        <div className="grid grid-cols-2 gap-2 text-center">
                          <div className="p-2 bg-slate-50 border border-slate-100 rounded-xl">
                            <span className="text-[8px] text-gray-400 uppercase tracking-wider font-sans">Remaining ETA</span>
                            <p className="text-lg font-bold text-slate-800 font-sans">{booking.eta} min</p>
                          </div>
                          <div className="p-2 bg-slate-50 border border-slate-100 rounded-xl">
                            <span className="text-[8px] text-gray-400 uppercase tracking-wider font-sans">Fare Lock</span>
                            <p className="text-lg font-bold text-emerald-600 font-sans">{booking.fare} AFN</p>
                          </div>
                        </div>

                        {/* Progress slider bar */}
                        <div className="mt-4 p-3 bg-white border border-gray-100 rounded-xl shadow-sm">
                          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full transition-all duration-300" style={{ width: `${booking.progress}%` }}></div>
                          </div>
                          <div className="flex justify-between items-center text-[8px] text-gray-400 mt-1.5 font-sans">
                            <span>Pickup</span>
                            <span>Destination</span>
                          </div>
                        </div>
                      </div>

                      {/* Safety Triggers details */}
                      <button
                        onClick={handleTriggerSOS}
                        className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>{dict.emergencySos}</span>
                      </button>
                    </div>
                  )}

                  {booking.step === 'completed' && (
                    <div className="flex-1 flex flex-col justify-between py-3">
                      <div className="text-center mt-3">
                        <div className="w-12 h-12 bg-[#00C853]/10 text-[#00C853] rounded-full flex items-center justify-center mx-auto mb-2 font-sans">
                          <CheckCircle className="w-7 h-7" />
                        </div>
                        <h4 className="text-xs font-black text-slate-800">{dict.completedTitle}</h4>
                        <p className="text-[9px] text-gray-400 font-sans">Receipt total paid via {booking.paymentMethod.toUpperCase()}</p>
                      </div>

                      {/* Invoice details */}
                      <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1 text-[10px] font-sans">
                        <div className="flex justify-between text-gray-400 text-[9px] border-b border-gray-200 pb-1 uppercase font-semibold">
                          <span>Booking Item</span>
                          <span>Cost</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Kabul Base Motor Charge</span>
                          <span className="font-bold text-slate-700">50 AFN</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Radial Distance Fee</span>
                          <span className="font-bold text-slate-700">{Math.round(booking.fare * 0.6)} AFN</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Rush Hour Traffic Surge</span>
                          <span className="font-bold text-slate-700">{Math.round(booking.fare * 0.4) - 50} AFN</span>
                        </div>
                        <div className="flex justify-between pt-1 border-t border-gray-200 text-xs font-bold">
                          <span className="text-slate-850">Total Paid</span>
                          <span className="text-[#0D47A1]">{booking.fare} AFN</span>
                        </div>
                      </div>

                      {/* Google Workspace Gmail Send Receipt integration */}
                      <div className="p-2.5 bg-slate-50/50 rounded-xl border border-dashed border-slate-200 space-y-2 mt-1">
                        <span className="text-[9px] font-bold text-slate-700 flex items-center gap-1">
                          ✉ Google Workspace Gmail Receipt
                        </span>
                        {googleUser ? (
                          <div className="space-y-1.5">
                            <input 
                              type="email"
                              required
                              placeholder="Recipient Email address"
                              value={recipientEmail}
                              onChange={(e) => setRecipientEmail(e.target.value)}
                              className="w-full text-[10px] font-sans font-medium bg-white border border-slate-200 px-2 py-1 rounded focus:outline-none focus:border-[#0D47A1]"
                            />
                            <button
                              onClick={async () => {
                                if (!recipientEmail) {
                                  alert("Please specify a recipient email address.");
                                  return;
                                }
                                setIsEmailSending(true);
                                setEmailFeedback('');
                                try {
                                  const success = await sendSafarKoReceipt({
                                    toEmail: recipientEmail,
                                    passengerName: googleUser.displayName || 'SafarKo Passenger',
                                    driverName: MOCK_DRIVER.name,
                                    pickup: booking.pickup ? (language === 'en' ? booking.pickup.nameEn : booking.pickup.nameDar) : 'Kabul Center',
                                    destination: booking.destination ? (language === 'en' ? booking.destination.nameEn : booking.destination.nameDar) : 'Kabul Suburb',
                                    fare: booking.fare,
                                    tripId: 'TR-' + Math.random().toString(36).substr(2, 9).toUpperCase()
                                  });
                                  if (success) {
                                    setEmailFeedback('✔ Envelope dispatched via Gmail API!');
                                  }
                                } catch (err: any) {
                                  setEmailFeedback(`❌ Error: ${err.message || err}`);
                                } finally {
                                  setIsEmailSending(false);
                                }
                              }}
                              disabled={isEmailSending}
                              className="w-full py-1 text-[9px] font-bold text-white bg-emerald-650 hover:bg-emerald-700 rounded transition-all flex items-center justify-center gap-1 cursor-pointer disabled:bg-gray-300"
                            >
                              {isEmailSending ? 'Sending Live MIME...' : 'Send Real Email Receipt'}
                            </button>
                            {emailFeedback && (
                              <p className="text-[8px] font-bold font-sans text-center text-slate-600 animate-pulse">{emailFeedback}</p>
                            )}
                          </div>
                        ) : (
                          <div className="text-center p-1.5 bg-white rounded border border-slate-100">
                            <p className="text-[8px] text-gray-500 mb-1.5">Sign in to send a real email invoice instantly.</p>
                            <button
                              onClick={handleGoogleSignIn}
                              className="bg-[#0D47A1] hover:bg-blue-800 px-3 py-1 font-bold text-white rounded text-[9px] transition-all cursor-pointer"
                            >
                              Connect Google Account
                            </button>
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => setBooking(prev => ({ ...prev, step: 'rating' }))}
                        className="w-full py-2 bg-slate-900 border border-slate-800 text-white hover:bg-slate-800 rounded-lg text-[10px] font-bold shadow-sm transition-colors cursor-pointer mt-1"
                      >
                        {isRtl ? 'ثبت و ادامه' : 'Proceed to Reviews'}
                      </button>
                    </div>
                  )}

                  {booking.step === 'rating' && (
                    <div className="flex-1 flex flex-col justify-between py-3">
                      <div>
                        <h4 className="text-[11px] font-bold text-center text-gray-500 mt-2 mb-3">{dict.receiveRating}</h4>
                        
                        {/* 5 Stars display selectors */}
                        <div className="flex justify-center gap-1.5 mb-5">
                          {[1, 2, 3, 4, 5].map((starVal) => (
                            <Star 
                              key={starVal} 
                              onClick={() => setReviewRating(starVal)}
                              className={`w-6 h-6 cursor-pointer hover:scale-110 transition-transform ${
                                starVal <= reviewRating 
                                  ? 'fill-amber-400 text-amber-400' 
                                  : 'text-gray-300'
                              }`} 
                            />
                          ))}
                        </div>

                        <textarea
                          placeholder={dict.commentHint}
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          className="w-full h-16 p-2 bg-slate-50 border border-slate-100 rounded-xl text-[10px] focus:outline-none focus:border-emerald-500 resize-none font-sans"
                        />
                      </div>

                      <div className="space-y-2">
                        <button
                          onClick={async () => {
                            // Save live Review to Cloud Firestore
                            await saveReviewToFirestore({
                              rating: reviewRating,
                              comment: reviewComment,
                              passengerName: googleUser?.displayName || 'Anonymous Guest'
                            });
                            alert(dict.ratingCompleted);
                            
                            // Adjust metrics
                            modifyStats(prev => ({
                              ...prev,
                              totalTrips: prev.totalTrips + 1,
                              dailyRevenue: prev.dailyRevenue + booking.fare,
                              monthlyRevenue: prev.monthlyRevenue + booking.fare
                            }));

                            // Reset rating attributes and return
                            setReviewComment('');
                            setReviewRating(5);
                            resetSimulator();
                          }}
                          className="w-full py-2.5 bg-[#00C853] text-white rounded-lg text-xs font-bold shadow-sm transition-all cursor-pointer text-center"
                        >
                          {dict.submitReview}
                        </button>
                        <button
                          onClick={() => {
                            setReviewComment('');
                            setReviewRating(5);
                            resetSimulator();
                          }}
                          className="w-full py-2 text-gray-400 text-[10px] text-center hover:underline cursor-pointer"
                        >
                          {isRtl ? 'صرف نظر' : 'Skip Rating'}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                // DRIVER ROLE MOBILE APPLICATION FLOW
                <>
                  <div className="flex-1 flex flex-col justify-between py-1">
                    <div>
                      {/* Driver Info header */}
                      <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-3">
                        <div className="flex items-center gap-2">
                          <img src={MOCK_DRIVER.avatar} alt="Yousuf" className="w-8 h-8 rounded-full object-cover border" />
                          <div>
                            <p className="text-[10px] font-bold text-slate-800 leading-tight">{MOCK_DRIVER.name}</p>
                            <p className="text-[8px] text-emerald-600 font-sans font-medium">Plate: {MOCK_DRIVER.plateNumber}</p>
                          </div>
                        </div>

                        {/* Online duty toggle switch */}
                        <button
                          onClick={() => setDriverOnline(!driverOnline)}
                          className={`px-2 py-1 rounded-full text-[8px] font-sans font-bold transition-all cursor-pointer ${
                            driverOnline
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-gray-100 text-gray-500 border border-gray-200'
                          }`}
                        >
                          {driverOnline ? dict.driverOnline : dict.driverOffline}
                        </button>
                      </div>

                      {/* Driver income stats graphs widget */}
                      <div className="p-3 bg-gradient-to-br from-indigo-900 to-blue-900 text-white rounded-xl shadow-md min-h-[105px]">
                        <span className="text-[8px] uppercase tracking-wider text-slate-300 font-sans">{dict.driverEarnings}</span>
                        <h2 className="text-xl font-black font-sans mt-0.5">{walletBalance} AFN</h2>
                        
                        <div className="mt-3 grid grid-cols-2 gap-2 pt-2.5 border-t border-white/10 text-center">
                          <div>
                            <span className="text-[7px] text-slate-300 block">{dict.completedRidesCount}</span>
                            <span className="text-[11px] font-black font-sans">14 rides</span>
                          </div>
                          <div>
                            <span className="text-[7px] text-slate-300 block">Kabul Commision due</span>
                            <span className="text-[11px] font-black font-sans text-red-300">110 AFN</span>
                          </div>
                        </div>
                      </div>

                      {/* Manual mock driver trigger for simulation dispatch preview */}
                      {!incomingRequest && driverOnline && (
                        <div className="mt-4 p-3 bg-slate-50 border border-slate-100 rounded-xl">
                          <h4 className="text-[10px] font-bold text-slate-800 leading-normal mb-1">
                            {isRtl ? 'شبیه‌ساز پیام‌های ورودی به درایور:' : 'Trigger Incoming Booking Request:'}
                          </h4>
                          <p className="text-[9px] text-gray-500 leading-normal mb-2.5">
                            {isRtl
                              ? 'به حیث راننده، شما میتوانید با فشردن دکمه پایانی پذیرش سفر جدیدی در نواحی کابل را شبیه‌سازی کنید.'
                              : 'Force a passenger motorcycle booking in Kabul to appear in the driver dashboard below.'}
                          </p>
                          
                          <button
                            onClick={() => setIncomingRequest(true)}
                            className="w-full py-2 bg-[#00C853] text-white hover:bg-emerald-600 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Play className="w-3 h-3 text-white" fill="currentColor" />
                            <span>Simulate Customer Order</span>
                          </button>
                        </div>
                      )}

                      {/* Incoming Trip Request notification card */}
                      {incomingRequest && (
                        <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3 shadow-sm animate-pulse">
                          <div className="flex justify-between items-center">
                            <span className="text-[8px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded uppercase font-sans">SafarKo Dispatch</span>
                            <span className="text-[11px] font-black text-[#0D47A1] font-sans">180 AFN Cash</span>
                          </div>

                          <div className="space-y-1.5 leading-snug">
                            <div className="text-[9px]">
                              <span className="text-emerald-700 font-bold block">{isRtl ? 'مبدا سوار شدن:' : 'Pickup:'}</span>
                              <p className="font-semibold text-slate-800">Shahr-e Naw Park (پارک شهرنو)</p>
                            </div>
                            <div className="text-[9px]">
                              <span className="text-red-500 font-bold block">{isRtl ? 'مقصد سفر:' : 'Dropoff:'}</span>
                              <p className="font-semibold text-slate-800">Darul Aman Palace (قصر دارالامان)</p>
                            </div>
                          </div>

                          <div className="flex gap-2 text-[10px]">
                            <button
                              onClick={() => {
                                setWalletBalance(prev => prev + 180 - Math.round(180 * (stats.systemCommission/100)));
                                setIncomingRequest(false);
                                alert("Ride accepted! Coordinate navigation path established on maps.");
                              }}
                              className="flex-1 py-1.5 bg-[#00C853] text-white hover:bg-emerald-600 font-bold rounded-lg transition-colors cursor-pointer text-center"
                            >
                              {dict.accept}
                            </button>
                            <button
                              onClick={() => setIncomingRequest(false)}
                              className="px-3 py-1.5 bg-slate-200 text-slate-600 font-bold rounded-lg transition-colors cursor-pointer text-center"
                            >
                              {dict.reject}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="text-[8px] text-gray-400 text-center leading-normal bg-slate-50 p-2 rounded-lg mt-6">
                      Rider GPS Tracking background execution: Active pings ~5s throttle.
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Passenger AI Chatbot Floating Button */}
            {appRole === 'passenger' && !isChatOpen && !['language', 'splash', 'login', 'otp'].includes(booking.step) && (
              <button
                onClick={() => setIsChatOpen(true)}
                className="absolute bottom-12 right-4 z-40 bg-gradient-to-tr from-[#00C853] to-emerald-500 text-white rounded-full px-3 py-2 shadow-lg border border-emerald-400 hover:scale-105 transition-all flex items-center gap-1 cursor-pointer"
                style={{ direction: 'ltr' }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="text-[9px] font-black tracking-tight">SafarKo AI</span>
              </button>
            )}

            {/* AI Assistant Chat Console Panel (Overlay) */}
            {isChatOpen && (
              <div 
                className="absolute inset-x-0 bottom-0 top-6 bg-white z-50 flex flex-col justify-between" 
                style={{ direction: isRtl ? 'rtl' : 'ltr' }}
              >
                {/* Chat Panel Header */}
                <div className="px-4 py-2 border-b border-gray-100 bg-slate-50 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-gradient-to-tr from-[#00C853] to-emerald-500 rounded-full flex items-center justify-center text-white">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black text-slate-800 leading-tight">
                        {isRtl ? 'همکار هوشمند سفرکو' : 'SafarKo AI Advisor'}
                      </h4>
                      <p className="text-[7.5px] text-gray-500">
                        {isRtl ? 'پاسخ‌های زنده با نقشه‌کشی کابل' : 'Live Kabul Mapping & Guide'}
                      </p>
                    </div>
                  </div>
                  
                  {/* Close button */}
                  <button 
                    onClick={() => setIsChatOpen(false)}
                    className="p-1 text-gray-400 hover:text-gray-650 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer text-[10px] font-bold"
                  >
                    ✕
                  </button>
                </div>

                {/* AI Model selector toggle */}
                <div className="px-4 py-1.5 bg-slate-100/50 border-b border-gray-100 flex items-center justify-between text-[8px] font-sans">
                  <span className="text-gray-500 uppercase tracking-wider font-bold">Active Engine:</span>
                  <div className="flex gap-1" dir="ltr">
                    <button 
                      onClick={() => setAiModel('standard')}
                      className={`px-1.5 py-0.5 rounded transition-all font-bold ${aiModel === 'standard' ? 'bg-[#00C853] text-white shadow-sm' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}
                    >
                      ✨ Gemini 3.5 Grounded
                    </button>
                    <button 
                      onClick={() => setAiModel('lite')}
                      className={`px-1.5 py-0.5 rounded transition-all font-bold ${aiModel === 'lite' ? 'bg-[#0D47A1] text-white shadow-sm' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}
                    >
                      ⚡ 3.1 Lite Fast
                    </button>
                  </div>
                </div>

                {/* Chat Messages scroll area */}
                <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-slate-50/50 flex flex-col">
                  {chatMessages.map((msg, idx) => (
                    <div 
                      key={idx}
                      className={`flex flex-col max-w-[85%] ${
                        msg.role === 'user' 
                          ? 'self-end items-end' 
                          : 'self-start items-start'
                      }`}
                    >
                      <div className={`p-2.5 rounded-2xl text-[10px] leading-relaxed shadow-sm ${
                        msg.role === 'user'
                          ? 'bg-[#0D47A1] text-white rounded-br-none font-medium'
                          : 'bg-white border border-gray-100 text-slate-800 rounded-bl-none'
                      }`}>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                      <span className="text-[7px] text-gray-400 mt-0.5 font-sans">
                        {msg.role === 'user' ? (isRtl ? 'فرستاده شد' : 'Sent') : 'SafarKo AI'}
                      </span>
                    </div>
                  ))}

                  {isChatLoading && (
                    <div className="self-start flex items-center gap-1 p-2 bg-white rounded-2xl border border-gray-100 shadow-sm">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-100"></div>
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-200"></div>
                      <span className="text-[8px] text-slate-400 px-1 font-sans font-semibold">AI is drafting...</span>
                    </div>
                  )}

                  {/* Show Google Maps citations/grounding links from our response chunks if they exist */}
                  {!isChatLoading && groundingChunks && groundingChunks.length > 0 && (
                    <div className="p-2 border border-dashed border-emerald-200 bg-emerald-50/40 rounded-xl mt-2 space-y-1">
                      <span className="text-[8.5px] font-black text-emerald-800 flex items-center gap-1">
                        📍 Google Maps Grounding References:
                      </span>
                      {groundingChunks.map((chunk, cidx) => {
                        const linkUrl = chunk.web?.uri || chunk.maps?.uri || '#';
                        const linkTitle = chunk.web?.title || chunk.maps?.title || `Kabul Reference Node #${cidx + 1}`;
                        if (linkUrl === '#') return null;
                        return (
                          <a 
                            key={cidx} 
                            href={linkUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-[8px] text-[#0D47A1] hover:underline font-bold"
                          >
                            <span>🔗</span> <span className="truncate max-w-[200px]">{linkTitle}</span>
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Suggested prompt chips */}
                {chatMessages.length <= 1 && !isChatLoading && (
                  <div className="px-3 py-2 bg-white border-t border-gray-100 flex flex-wrap gap-1 justify-center">
                    {(isRtl 
                      ? [
                        'منطقه دهمزنگ الی شهر نو چقدر فاصله دارد؟',
                        'در مورد امنیت مسافران موتورست سفرکو چه ترتیبی است؟',
                        'بهترین مکان‌های کابل برای گشت علمی کجاست؟'
                      ]
                      : [
                        'What is the distance from Deh Mazang to Shahr-e Naw?',
                        'SafarKo passenger safety parameters',
                        'What historic spots in Kabul should I explore?'
                      ]
                    ).map((chip, cidx) => (
                      <button 
                        key={cidx}
                        onClick={() => handleSendChatMessage(chip)}
                        className="px-2 py-1 bg-slate-50 border border-slate-100 hover:bg-slate-100 hover:border-slate-200 rounded-full text-[8px] text-slate-700 font-medium transition-all text-center cursor-pointer max-w-full truncate"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}

                {/* Input action footer */}
                <div className="p-2 border-t border-gray-100 bg-white flex items-center gap-1">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSendChatMessage();
                    }}
                    placeholder={isRtl ? 'یک سوال در مورد کابل بپرسید...' : 'Ask SafarKo AI about Kabul...'}
                    className="flex-1 bg-slate-50 text-[10px] px-2.5 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#00C853] focus:bg-white"
                  />
                  <button
                    onClick={() => handleSendChatMessage()}
                    disabled={!chatInput.trim() || isChatLoading}
                    className="p-1 px-2.5 bg-[#00C853] text-white hover:bg-emerald-600 rounded-xl transition-all cursor-pointer disabled:bg-slate-100 disabled:text-slate-400"
                  >
                     <span className="text-[10px] font-black uppercase">Send</span>
                  </button>
                </div>
              </div>
            )}

            {/* Bottom Nav Home Bar */}
            <div className="p-1 flex justify-center items-center bg-slate-50/50 border-t border-gray-100 pointer-events-none">
              <span className="w-16 h-1 bg-slate-300 rounded-full my-1"></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
