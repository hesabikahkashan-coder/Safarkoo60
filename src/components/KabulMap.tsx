import React, { useEffect, useState, useRef } from 'react';
import { Landmark } from '../types';
import { Shield, Compass, MapPin, Navigation, Map, Eye } from 'lucide-react';

// Coordinates corresponding to SVG viewBox 0 0 800 600 and real-world Kabul latitude/longitude
export const KABUL_LANDMARKS: (Landmark & { lat: number; lng: number })[] = [
  {
    id: 'shahr_e_naw',
    nameEn: 'Shahr-e Naw Park',
    nameDar: 'پارک شهر نو',
    namePas: 'د نوې شار پارک',
    x: 420,
    y: 220,
    lat: 34.5356,
    lng: 69.1718,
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
    lat: 34.4646,
    lng: 69.1192,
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
    lat: 34.5376,
    lng: 69.1434,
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
    lat: 34.5385,
    lng: 69.1917,
    descriptionEn: 'Diplomatic quarter on a prominent hill displaying the giant National Flag.',
    descriptionDar: 'منطقه دیپلوماتیک کابل و چشم‌انداز تپه زیبا با بیرق بزرگ ملی.',
    descriptionPas: 'د کابل دپلوماتیکه سیمه چې د هېواد لوی ملي بیرغ پکې رپیږي.'
  },
  {
    id: 'kabul_airport',
    nameEn: 'Kabul International Airport',
    nameDar: 'میدان هوایی بین‌المللی کابل',
    namePas: 'د کابل نړیوال هوایی دگر',
    x: 710,
    y: 110,
    lat: 34.5647,
    lng: 69.2123,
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
    lat: 34.5350,
    lng: 69.2023,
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
    lat: 34.5030,
    lng: 69.1610,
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
  const [mapMode, setMapMode] = useState<'vector' | 'osm'>('osm'); // Default to free OpenStreetMap
  const [leafletLoaded, setLeafletLoaded] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<any>(null);
  const markersGroupRef = useRef<any>(null);
  const pathLayerRef = useRef<any>(null);
  const driverMarkerRef = useRef<any>(null);

  // Dynamic injection of Leaflet CSS/JS CDN for React 19 compatibility
  useEffect(() => {
    if (mapMode !== 'osm') return;

    // Load Leaflet CSS if not existing
    if (!document.getElementById('leaflet-css-cdn')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css-cdn';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    // Load Leaflet JS if L is not in window
    if (!(window as any).L) {
      if (!document.getElementById('leaflet-js-cdn')) {
        const script = document.createElement('script');
        script.id = 'leaflet-js-cdn';
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => {
          setLeafletLoaded(true);
        };
        document.body.appendChild(script);
      }
    } else {
      setLeafletLoaded(true);
    }
  }, [mapMode]);

  // Handle dynamic map rendering when leaflets are ready
  useEffect(() => {
    if (mapMode !== 'osm' || !leafletLoaded || !mapContainerRef.current) return;

    const L = (window as any).L;
    if (!L) return;

    // Initialize map if it doesn't exist
    if (!leafletMapRef.current) {
      leafletMapRef.current = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false
      }).setView([34.5356, 69.1718], 13); // Centered at Kabul City

      // Free OpenStreetMap Tile Layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19
      }).addTo(leafletMapRef.current);

      // Create LayerGroups
      markersGroupRef.current = L.layerGroup().addTo(leafletMapRef.current);
      pathLayerRef.current = L.layerGroup().addTo(leafletMapRef.current);
    }

    const mapInst = leafletMapRef.current;
    const markersGroup = markersGroupRef.current;
    const pathGroup = pathLayerRef.current;

    // Clear old elements from groups
    markersGroup.clearLayers();
    pathGroup.clearLayers();

    // Plot Kabul landmarks with verified lat/lng coordinates
    KABUL_LANDMARKS.forEach((landmark) => {
      const isPickup = pickup?.id === landmark.id;
      const isDrop = destination?.id === landmark.id;
      const isSelected = isPickup || isDrop;

      // Beautiful customized colored circle markers
      const color = isPickup ? '#00C853' : isDrop ? '#D32F2F' : '#3182ce';
      const markerOptions = {
        radius: isSelected ? 9 : 6,
        fillColor: color,
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.95
      };

      const dot = L.circleMarker([landmark.lat, landmark.lng], markerOptions);
      dot.bindTooltip(
        `<b>${language === 'en' ? landmark.nameEn : landmark.nameDar}</b>`,
        { permanent: isSelected, direction: 'top', className: 'custom-map-tooltip' }
      );

      // Support direct selection inside OpenStreetMap
      dot.on('click', () => {
        onSelectLandmark(landmark);
      });

      dot.addTo(markersGroup);
    });

    // Plot Pickup and Destination real-world Polyline routing in Kabul
    if (pickup && destination) {
      const pickupCoord = KABUL_LANDMARKS.find((m) => m.id === pickup.id) || KABUL_LANDMARKS[0];
      const dropCoord = KABUL_LANDMARKS.find((m) => m.id === destination.id) || KABUL_LANDMARKS[1];

      const pLat = pickupCoord.lat;
      const pLng = pickupCoord.lng;
      const dLat = dropCoord.lat;
      const dLng = dropCoord.lng;

      // Draw real visual line connecting them on OpenStreetMap
      const routeLine = L.polyline([[pLat, pLng], [dLat, dLng]], {
        color: '#00C853',
        weight: 5,
        opacity: 0.8,
        dashArray: '10, 8'
      }).addTo(pathGroup);

      // Dynamic calculation of intermediate animated position of motorcycle captain
      if (step === 'searching' || step === 'driver_found' || step === 'in_progress') {
        const curProgress = progress / 100;
        let animatedLat = pLat;
        let animatedLng = pLng;

        if (step === 'searching' || step === 'driver_found') {
          // Approach pattern
          animatedLat = pLat - 0.005 + (0.005 * curProgress);
          animatedLng = pLng - 0.005 + (0.005 * curProgress);
        } else {
          // Journey pattern
          animatedLat = pLat + (dLat - pLat) * curProgress;
          animatedLng = pLng + (dLng - pLng) * curProgress;
        }

        // Custom Motorbike Marker icon
        const motorcycleIcon = L.divIcon({
          html: `<div style="display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; background: #00C853; border: 2px solid white; border-radius: 50%; box-shadow: 0 4px 6px rgba(0,0,0,0.3);" class="pulsing-driver">
                  <span style="font-size: 14px;">🏍️</span>
                </div>`,
          className: '',
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });

        if (driverMarkerRef.current) {
          driverMarkerRef.current.setLatLng([animatedLat, animatedLng]);
        } else {
          driverMarkerRef.current = L.marker([animatedLat, animatedLng], { icon: motorcycleIcon }).addTo(pathGroup);
        }
      } else {
        if (driverMarkerRef.current) {
          pathGroup.removeLayer(driverMarkerRef.current);
          driverMarkerRef.current = null;
        }
      }

      // Smoothly zoom map viewport to fit pickup and destination paths
      mapInst.fitBounds([[pLat, pLng], [dLat, dLng]], {
        padding: [60, 60]
      });
    }

  }, [mapMode, leafletLoaded, pickup, destination, step, progress, language]);

  // Fallback Vector map calculator
  useEffect(() => {
    if (pickup && destination) {
      if (step === 'searching' || step === 'driver_found') {
        const startX = pickup.x - 70;
        const startY = pickup.y + 40;
        const currentProgress = (progress / 100);
        const x = startX + (pickup.x - startX) * currentProgress;
        const y = startY + (pickup.y - startY) * currentProgress;
        setMotorcyclePos({ x, y });

        const dx = pickup.x - startX;
        const dy = pickup.y - startY;
        setRotationAngle(Math.round(Math.atan2(dy, dx) * (180 / Math.PI)));
      } else if (step === 'in_progress') {
        const currentProgress = (progress / 100);
        const bendX = 390;
        const bendY = 280;

        let x = 0;
        let y = 0;
        let dx = 0;
        let dy = 0;

        if (currentProgress < 0.5) {
          const t = currentProgress * 2;
          x = pickup.x + (bendX - pickup.x) * t;
          y = pickup.y + (bendY - pickup.y) * t;
          dx = bendX - pickup.x;
          dy = bendY - pickup.y;
        } else {
          const t = (currentProgress - 0.5) * 2;
          x = bendX + (destination.x - bendX) * t;
          y = bendY + (destination.y - bendY) * t;
          dx = destination.x - bendX;
          dy = destination.y - bendY;
        }

        setMotorcyclePos({ x, y });
        setRotationAngle(Math.round(Math.atan2(dy, dx) * (180 / Math.PI)));
      } else {
        setMotorcyclePos({ x: pickup.x, y: pickup.y });
      }
    }
  }, [pickup, destination, step, progress]);

  const isRtl = language !== 'en';

  return (
    <div className="relative w-full h-[540px] rounded-2xl overflow-hidden shadow-inner border border-gray-100 bg-[#FAF9F5]">
      
      {/* Dynamic Mode Controller in Top Bar */}
      <div className="absolute top-4 left-4 right-4 z-[999] flex items-center justify-between pointer-events-none">
        
        {/* Left Side Tag */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/95 backdrop-blur shadow-sm rounded-full pointer-events-auto border border-emerald-50 text-[11px] text-emerald-700 font-medium font-sans">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span>{isRtl ? 'ردیاب ماهواره‌ای سفرکو' : 'SafarKo Live GPS'}</span>
        </div>

        {/* Right Side Toggle: Vector vs. Active OpenStreetMap */}
        <div className="flex items-center gap-1 p-1 bg-white/95 backdrop-blur shadow-md rounded-full pointer-events-auto border border-gray-200">
          <button
            onClick={() => setMapMode('vector')}
            className={`flex items-center gap-1.5 px-3 py-1 text-[10px] md:text-11px rounded-full font-medium transition-all ${
              mapMode === 'vector' ? 'bg-emerald-500 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Compass className="w-3 h-3" />
            <span>{isRtl ? 'رادار ساحوی' : 'Vector Radar'}</span>
          </button>
          <button
            onClick={() => setMapMode('osm')}
            className={`flex items-center gap-1.5 px-3 py-1 text-[10px] md:text-11px rounded-full font-medium transition-all ${
              mapMode === 'osm' ? 'bg-emerald-500 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Map className="w-3 h-3" />
            <span>{isRtl ? 'نقشه واقعی (رایگان)' : 'Live Map (Free)'}</span>
          </button>
        </div>
      </div>

      {/* Conditionally render Interactive OpenStreetMap or Vector Radar Map content */}
      {mapMode === 'osm' ? (
        <div className="w-full h-full relative">
          <div ref={mapContainerRef} className="w-full h-full z-0" />
          {!leafletLoaded && (
            <div className="absolute inset-0 bg-gray-50 flex flex-col items-center justify-center gap-2 z-50">
              <div className="w-8 h-8 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin"></div>
              <p className="text-xs text-gray-500 font-medium">
                {isRtl ? 'در حال بارگذاری نقشه آزاد کابل...' : 'Launching OpenStreetMap Kabul...'}
              </p>
            </div>
          )}
        </div>
      ) : (
        <svg
          viewBox="0 0 800 600"
          className="w-full h-full select-none"
          xmlns="http://www.w3.org/2000/svg"
        >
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

          {/* 2. Kabul Scenic Mountains Background */}
          <path
            d="M 120 320 Q 230 250 300 290 T 380 340 T 420 400 L 120 400 Z"
            fill="#DFDBD0"
            opacity="0.55"
          />
          <line x1="270" y1="275" x2="270" y2="230" stroke="#9F9D96" strokeWidth="2.5" />
          <line x1="262" y1="250" x2="278" y2="250" stroke="#9F9D96" strokeWidth="1.5" />
          <line x1="265" y1="265" x2="275" y2="265" stroke="#9F9D96" strokeWidth="1.5" />
          <path
            d="M 490 260 Q 560 170 630 230 L 700 300 L 490 300 Z"
            fill="#DFDBD0"
            opacity="0.45"
          />

          {/* 3. Kabul River */}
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

          {/* 4. Kabul main street grids */}
          <line x1="180" y1="480" x2="390" y2="280" stroke="#E2E8F0" strokeWidth="7" strokeLinecap="round" />
          <line x1="180" y1="480" x2="390" y2="280" stroke="#EDF2F7" strokeWidth="3" strokeLinecap="round" />

          <line x1="280" y1="160" x2="420" y2="220" stroke="#E2E8F0" strokeWidth="6" strokeLinecap="round" />
          <line x1="420" y1="220" x2="620" y2="290" stroke="#E2E8F0" strokeWidth="6" strokeLinecap="round" />
          <path
            d="M 420 220 Q 520 120 710 110"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="6"
            strokeLinecap="round"
          />

          <path
            d="M 180 480 Q 320 520 620 290"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="10 5"
          />

          {/* 5. Active connection routing */}
          {pickup && destination && (
            <>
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
              />
            </>
          )}

          {/* 6. Pickup Marker */}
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

          {/* 7. Destination Marker */}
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

          {/* 8. Motorbike Sprite on Vector view */}
          {(step === 'searching' || step === 'driver_found' || step === 'in_progress') && pickup && destination && (
            <g
              transform={`translate(${motorcyclePos.x}, ${motorcyclePos.y})`}
              filter="url(#shadow)"
            >
              <circle cx="0" cy="0" r="18" fill="#00C853" opacity="0.15" className="animate-ping" />
              <circle cx="0" cy="0" r="11" fill="#00C853" opacity="0.3" />
              <g transform={`rotate(${rotationAngle})`}>
                <rect x="-8" y="-4" width="16" height="8" rx="3" fill="#0D47A1" />
                <circle cx="5" cy="0" r="3" fill="#00C853" />
                <circle cx="-1" cy="0" r="2.5" fill="#FFFFFF" />
                <rect x="3" y="-1.5" width="4" height="3" fill="#FEE2E2" />
              </g>
            </g>
          )}

          {/* Clickable Landmarks on Vector Map */}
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
                {!isSelected && (
                  <circle
                    cx="0"
                    cy="0"
                    r="12"
                    fill="transparent"
                    className="group-hover:fill-emerald-100/50 transition-colors"
                  />
                )}
                
                <circle
                  cx="0"
                  cy="0"
                  r={isSelected ? 6 : 4}
                  fill={isPickupThis ? '#00C853' : isDropThis ? '#D32F2F' : '#718096'}
                  className="transition-all duration-300"
                />

                <g
                  transform={`translate(0, ${landmark.y > 450 ? -22 : 18})`}
                  className="opacity-90 group-hover:opacity-100 transition-opacity"
                >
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
      )}

      {/* Map Interactive Info Panel (Free OSM Coordinates or Vector Radar guidance) */}
      <div className="absolute bottom-3 left-4 right-4 bg-white/95 backdrop-blur-md px-3 py-2.5 rounded-xl border border-gray-100 shadow-lg pointer-events-auto flex items-center justify-between text-[11px] text-gray-500 z-[999]">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
          <span className="font-medium text-slate-700">
            {pickup
              ? `${language === 'en' ? 'From' : 'مبدا'}: ${language === 'en' ? pickup.nameEn : pickup.nameDar}`
              : (isRtl ? 'یک موقعیت را در کابل جهت مبدا کلیک کنید' : 'Select a location as your pickup point')}
          </span>
        </div>
        
        {pickup && destination ? (
          <div className="text-emerald-700 font-sans font-semibold bg-emerald-50 px-2 py-0.5 rounded">
            {isRtl ? 'مبدا و مقصد وصل شدند' : 'Route Verified'}
          </div>
        ) : pickup && !destination ? (
          <div className="text-blue-700 animate-pulse font-sans font-medium">
            {isRtl ? 'اکنون مقصد را کلیک کنید' : 'Now select destination pin'}
          </div>
        ) : null}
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
        .pulsing-driver {
          animation: driverPulse 2s infinite ease-in-out;
        }
        @keyframes driverPulse {
          0% { box-shadow: 0 0 0 0 rgba(0, 200, 83, 0.7); }
          70% { box-shadow: 0 0 0 10px rgba(0, 200, 83, 0); }
          100% { box-shadow: 0 0 0 0 rgba(0, 200, 83, 0); }
        }
        .custom-map-tooltip {
          background: #ffffff !important;
          border: 1px solid #00C853 !important;
          border-radius: 6px !important;
          color: #1e293b !important;
          font-family: inherit !important;
          font-size: 10px !important;
          padding: 4px 8px !important;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1) !important;
        }
      `}</style>
    </div>
  );
};
