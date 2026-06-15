import React, { useEffect, useState } from 'react';
import { Landmark } from '../types';
import { Shield, Compass, MapPin, Navigation } from 'lucide-react';

// Coordinates corresponding to SVG viewBox 0 0 800 600
export const KABUL_LANDMARKS: Landmark[] = [
  {
    id: 'shahr_e_naw',
    nameEn: 'Shahr-e Naw Park',
    nameDar: 'پارک شهر نو',
    namePas: 'د نوې شار پارک',
    x: 420,
    y: 220,
    descriptionEn: 'Central upscale hub in Kabul with shopping malls, embassies, and parks.',
    descriptionDar: 'مرکز تجارتی و عصری کابل دارای فروشگاه‌ها، دفاتر خدماتی و پارک.',
    descriptionPas: 'د کابل په زړه کې یو پرمختللی سوداگریز مرکز.'
  },
  {
    id: 'darul_aman',
    nameEn: 'Darul Aman Palace',
    nameDar: 'قصر دارالامان',
    namePas: 'دارالامان ماڼۍ',
    x: 180,
    y: 480,
    descriptionEn: 'Historic majestic palace built in the 1920s, a symbol of Afghan modern history.',
    descriptionDar: 'قصر تاریخی با عظمت اعمار شده در دهه ۱۹۲۰، نماد تاریخ معاصر کشور.',
    descriptionPas: 'د کابل په لویدیځ کې د غازي امان الله خان د دورې تاریخي ماڼۍ.'
  },
  {
    id: 'karta_e_parwan',
    nameEn: 'Karta-e Parwan',
    nameDar: 'کارته پروان',
    namePas: 'کارته پروان',
    x: 280,
    y: 160,
    descriptionEn: 'Vibrant old residential neighborhood near Intercontinental Hotel hills.',
    descriptionDar: 'منطقه مسکونی پر ترافیک نزدیک به تپه‌های هوتل انترکانتیننتال.',
    descriptionPas: 'د اینټرکانټیننټال هوټل تپو ته څېرمه پر نفوسه سیمه.'
  },
  {
    id: 'wazir_akbar_khan',
    nameEn: 'Wazir Akbar Khan Hill',
    nameDar: 'تپه وزیر اکبرخان',
    namePas: 'د وزیر اکبر خان تپه',
    x: 580,
    y: 190,
    descriptionEn: 'Diplomatic quarter on a prominent hill displaying the giant National Flag.',
    descriptionDar: 'منطقه دیپلوماتیک کابل و چشم‌انداز تپه زیبا با بیرق بزرگ ملی.',
    descriptionPas: 'د کابل دپلوماتیکه سیمه چې د هېواد لوی ملي بیرغ پکې رپیږي.'
  },
  {
    id: 'kabul_airport',
    nameEn: 'Kabul International Airport',
    nameDar: 'میدان هوایی بین‌المللی کابل',
    namePas: 'د کابل نړیوال هوایی ډگر',
    x: 710,
    y: 110,
    descriptionEn: 'Gateway connections of Afghanistan, highly guarded security logistics parameters.',
    descriptionDar: 'دروازه مواصلاتی هوایی افغانستان با بخش‌های منظم امنیتی.',
    descriptionPas: 'کابل ته د بهرنیو پروازونو اصلي هوايي ډگر.'
  },
  {
    id: 'macroyan',
    nameEn: 'Macroyan Apartments',
    nameDar: 'مکروریان‌ها',
    namePas: 'مکروریانونه',
    x: 620,
    y: 290,
    descriptionEn: 'Historic block apartment housing units built during Soviet planning eras.',
    descriptionDar: 'بلاک‌های مسکونی آپارتمانی مشهور ساخته شده در دوران‌های معاصر کابل.',
    descriptionPas: 'تاریخي استوگنیز بلاکونه چې په تیرو لسیزو کې د کابل په مرکز کې جوړ شوي.'
  },
  {
    id: 'babur_gardens',
    nameEn: 'Babur Gardens',
    nameDar: 'باغ بابر',
    namePas: 'د بابر باغ',
    x: 320,
    y: 380,
    descriptionEn: 'UNESCO heritage garden terraced with the tomb of the first Mughal Emperor.',
    descriptionDar: 'باغ تاریخی شاه بابر ثبت یونسکو، مزار نخستین پادشاه مغولی هند.',
    descriptionPas: 'د یونسکو یو ښکلی باغ او د مغولو د لومړي واکمن مزار.'
  }
];

interface KabulMapProps {
  pickup: Landmark | null;
  destination: Landmark | null;
  step: string;
  progress: number; // 0 to 100 representing trip duration progress
  language: 'dar' | 'pas' | 'en';
  onSelectLandmark: (landmark: Landmark) => void;
  driver?: { x: number; y: number; name: string } | null;
}

export const KabulMap: React.FC<KabulMapProps> = ({
  pickup,
  destination,
  step,
  progress,
  language,
  onSelectLandmark,
  driver
}) => {
  const [motorcyclePos, setMotorcyclePos] = useState({ x: 0, y: 0 });
  const [rotationAngle, setRotationAngle] = useState(0);

  // Calculate dynamic intermediate road path coordinates between points on selection
  useEffect(() => {
    if (pickup && destination) {
      if (step === 'searching' || step === 'driver_found') {
        // Driver is approaching pickup
        // Start driver at an offset point and animate to pickup
        const startX = pickup.x - 70;
        const startY = pickup.y + 40;
        const currentProgress = (progress / 100);
        const x = startX + (pickup.x - startX) * currentProgress;
        const y = startY + (pickup.y - startY) * currentProgress;
        setMotorcyclePos({ x, y });

        // Calculate angle
        const dx = pickup.x - startX;
        const dy = pickup.y - startY;
        setRotationAngle(Math.round(Math.atan2(dy, dx) * (180 / Math.PI)));
      } else if (step === 'in_progress') {
        // Motorcycle travelling from pickup to destination
        const currentProgress = (progress / 100);
        // Let's make the route slightly curved/bent by planning an intermediate inflection point (Kabul central roundabout)
        const bendX = 390;
        const bendY = 280;

        let x = 0;
        let y = 0;
        let dx = 0;
        let dy = 0;

        if (currentProgress < 0.5) {
          const t = currentProgress * 2; // scale to 0-1
          x = pickup.x + (bendX - pickup.x) * t;
          y = pickup.y + (bendY - pickup.y) * t;
          dx = bendX - pickup.x;
          dy = bendY - pickup.y;
        } else {
          const t = (currentProgress - 0.5) * 2; // scale to 0-1
          x = bendX + (destination.x - bendX) * t;
          y = bendY + (destination.y - bendY) * t;
          dx = destination.x - bendX;
          dy = destination.y - bendY;
        }

        setMotorcyclePos({ x, y });
        setRotationAngle(Math.round(Math.atan2(dy, dx) * (180 / Math.PI)));
      } else {
        // Idle at pickup
        setMotorcyclePos({ x: pickup.x, y: pickup.y });
      }
    }
  }, [pickup, destination, step, progress]);

  const isRtl = language !== 'en';

  return (
    <div className="relative w-full h-[520px] rounded-2xl overflow-hidden shadow-inner border border-gray-100 bg-[#FAF9F5]">
      {/* Top Banner indicating Interactive Status */}
      <div className="absolute top-4 left-4 right-4 z-10 flex cursor-default select-none items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/95 backdrop-blur shadow-sm rounded-full pointer-events-auto border border-emerald-50 text-[11px] text-emerald-700 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span>{isRtl ? 'سیستم ردیاب GPS سفرکو' : 'SafarKo Live GPS Radar'}</span>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/95 backdrop-blur shadow-sm rounded-full pointer-events-auto border border-blue-50 text-[11px] text-blue-700 font-medium font-sans">
          <Shield className="w-3.5 h-3.5 text-blue-600" />
          <span>Kabul City Zone</span>
        </div>
      </div>

      {/* Map SVG Root Content */}
      <svg
        viewBox="0 0 800 600"
        className="w-full h-full select-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Definition representing shadow effects */}
        <defs>
          <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="1" dy="3" stdDeviation="2" floodOpacity="0.12" />
          </filter>
          <radialGradient id="skyGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="100%" stopColor="#FAF8F0" stopOpacity="1" />
          </radialGradient>
        </defs>

        {/* 1. Base Grid Layer */}
        <rect width="800" height="600" fill="url(#skyGrad)" />

        {/* 2. Kabul Scenic Mountains Background (Koh-e-Asamayi TV Mountain & Hills) */}
        {/* Koh-e-Asamayi */}
        <path
          d="M 120 320 Q 230 250 300 290 T 380 340 T 420 400 L 120 400 Z"
          fill="#DFDBD0"
          opacity="0.55"
        />
        {/* TV Tower outline on mountain peak */}
        <line x1="270" y1="275" x2="270" y2="230" stroke="#9F9D96" strokeWidth="2.5" />
        <line x1="262" y1="250" x2="278" y2="250" stroke="#9F9D96" strokeWidth="1.5" />
        <line x1="265" y1="265" x2="275" y2="265" stroke="#9F9D96" strokeWidth="1.5" />
        {/* Wazir Akbar Khan Hill background */}
        <path
          d="M 490 260 Q 560 170 630 230 L 700 300 L 490 300 Z"
          fill="#DFDBD0"
          opacity="0.45"
        />

        {/* 3. Kabul River curving through city (Darya-ye Kabul) */}
        <path
          d="M 50 500 Q 150 490 280 410 T 360 300 T 500 280 T 600 270 T 800 240"
          fill="none"
          stroke="#BEE3F8"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M 50 500 Q 150 490 280 410 T 360 300 T 500 280 T 600 270 T 800 240"
          fill="none"
          stroke="#90CDF4"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="40 10"
        />

        {/* 4. Kabul Main Street Gridlines system */}
        {/* Darulaman Road (Southway to Palace) */}
        <line x1="180" y1="480" x2="390" y2="280" stroke="#E2E8F0" strokeWidth="7" strokeLinecap="round" />
        <line x1="180" y1="480" x2="390" y2="280" stroke="#EDF2F7" strokeWidth="3" strokeLinecap="round" />

        {/* Shahr-e Naw bypass */}
        <line x1="280" y1="160" x2="420" y2="220" stroke="#E2E8F0" strokeWidth="6" strokeLinecap="round" />
        <line x1="420" y1="220" x2="620" y2="290" stroke="#E2E8F0" strokeWidth="6" strokeLinecap="round" />
        {/* Jalalabad Highway bypass layout */}
        <path
          d="M 420 220 Q 520 120 710 110"
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Outer loop corridor */}
        <path
          d="M 180 480 Q 320 520 620 290"
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="10 5"
        />

        {/* 5. Draw active routing line when passenger submits pickup & destination */}
        {pickup && destination && (
          <>
            {/* Draw curve route featuring central roundabout bend */}
            <path
              d={`M ${pickup.x} ${pickup.y} Q 390 280 ${destination.x} ${destination.y}`}
              fill="none"
              stroke="#0D47A1"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.5"
            />
            <path
              d={`M ${pickup.x} ${pickup.y} Q 390 280 ${destination.x} ${destination.y}`}
              fill="none"
              stroke="#00C853"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="9 6"
              className="animate-route-flow"
              id="active-trip-path"
            />
          </>
        )}

        {/* 6. Pickup & Destination Marker Pins */}
        {pickup && (
          <g transform={`translate(${pickup.x}, ${pickup.y - 12})`} filter="url(#shadow)">
            <ellipse cx="0" cy="12" rx="5" ry="2" fill="black" opacity="0.15" />
            <path
              d="M -9 -14 C -9 -24 9 -24 9 -14 C 9 -4 0 0 0 0 C 0 0 -9 -4 -9 -14 Z"
              fill="#00C853"
            />
            <circle cx="0" cy="-14" r="4.5" fill="white" />
            <circle cx="0" cy="-14" r="2.5" fill="#00C853" />
          </g>
        )}

        {destination && (
          <g transform={`translate(${destination.x}, ${destination.y - 12})`} filter="url(#shadow)">
            <ellipse cx="0" cy="12" rx="5" ry="2" fill="black" opacity="0.15" />
            <path
              d="M -9 -14 C -9 -24 9 -24 9 -14 C 9 -4 0 0 0 0 C 0 0 -9 -4 -9 -14 Z"
              fill="#D32F2F"
            />
            <circle cx="0" cy="-14" r="4.5" fill="white" />
            <circle cx="0" cy="-14" r="2.5" fill="#D32F2F" />
          </g>
        )}

        {/* 7. Active motorcycle driver sprite riding on routes */}
        {(step === 'searching' || step === 'driver_found' || step === 'in_progress') && pickup && destination && (
          <g
            transform={`translate(${motorcyclePos.x}, ${motorcyclePos.y})`}
            filter="url(#shadow)"
          >
            {/* Pulsing signal halo */}
            <circle cx="0" cy="0" r="18" fill="#00C853" opacity="0.15" className="animate-ping" />
            <circle cx="0" cy="0" r="11" fill="#00C853" opacity="0.3" />
            {/* Motorcycle graphic wrapper rotated with travel direction */}
            <g transform={`rotate(${rotationAngle})`}>
              <rect x="-8" y="-4" width="16" height="8" rx="3" fill="#0D47A1" />
              <circle cx="5" cy="0" r="3" fill="#00C853" />
              {/* Little rider helmet */}
              <circle cx="-1" cy="0" r="2.5" fill="#FFFFFF" />
              <rect x="3" y="-1.5" width="4" height="3" fill="#FEE2E2" />
            </g>
          </g>
        )}

        {/* 8. Render of all clickable Kabul landmarks on the layout */}
        {KABUL_LANDMARKS.map((landmark) => {
          const isPickupThis = pickup?.id === landmark.id;
          const isDropThis = destination?.id === landmark.id;
          const isSelected = isPickupThis || isDropThis;

          return (
            <g
              key={landmark.id}
              transform={`translate(${landmark.x}, ${landmark.y})`}
              className="cursor-pointer group"
              onClick={() => onSelectLandmark(landmark)}
            >
              {/* Click target helper ring */}
              {!isSelected && (
                <circle
                  cx="0"
                  cy="0"
                  r="12"
                  fill="transparent"
                  className="group-hover:fill-emerald-100/50 transition-colors"
                />
              )}
              
              {/* Landmark point pin */}
              <circle
                cx="0"
                cy="0"
                r={isSelected ? 6 : 4}
                fill={isPickupThis ? '#00C853' : isDropThis ? '#D32F2F' : '#718096'}
                className="transition-all duration-300"
              />

              {/* Landmark text popup panel, beautiful style */}
              <g
                transform={`translate(0, ${landmark.y > 450 ? -22 : 18})`}
                className="opacity-90 group-hover:opacity-100 transition-opacity"
              >
                {/* Background tag panel */}
                <rect
                  x={isRtl ? -65 : -55}
                  y="-10"
                  width="120"
                  height="20"
                  rx="4"
                  fill="white"
                  stroke={isSelected ? '#00C853' : '#E2E8F0'}
                  strokeWidth={isSelected ? '1.5' : '1'}
                  className="shadow-sm"
                />
                {/* Printed Landmark title */}
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  className="text-[9px] font-medium fill-slate-800"
                >
                  {language === 'en'
                    ? landmark.nameEn
                    : language === 'dar'
                    ? landmark.nameDar
                    : landmark.namePas}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      {/* Manual Pin Coordinates Helper footer inside Map */}
      <div className="absolute bottom-3 left-4 right-4 bg-white/90 backdrop-blur-md px-3 py-2 rounded-xl border border-gray-100 shadow-sm pointer-events-auto flex items-center justify-between text-[11px] text-gray-500">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
          <span>
            {pickup
              ? `${language === 'en' ? 'Pickup' : 'سواری'}: ${pickup.nameEn}`
              : (isRtl ? 'با کلیک روی نقشه مبدا را مشخص کنید' : 'Click any node above to select pickup')}
          </span>
        </div>
        {pickup && !destination && (
          <div className="text-blue-700 animate-pulse font-sans font-medium">
            {isRtl ? 'موقعیت بعدی را به عنوان مقصد کلیک کنید' : 'Click next node as your destination'}
          </div>
        )}
        {pickup && destination && (
          <div className="text-emerald-700 font-sans font-medium">
            {isRtl ? 'مبدا و مقصد به دقت ردیابی شدند' : 'Pickup & drop targets ready'}
          </div>
        )}
      </div>

      <style>{`
        @keyframes flow {
          to {
            stroke-dashoffset: -20;
          }
        }
        .animate-route-flow {
          animation: flow 0.8s linear infinite;
        }
      `}</style>
    </div>
  );
};
