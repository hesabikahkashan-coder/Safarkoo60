import React, { useState } from 'react';
import { PlatformStats, DriverSim } from '../types';
import { 
  Users, TrendingUp, DollarSign, Percent, ShieldCheck, 
  Map, Sliders, Bell, CheckCircle, XCircle, AlertTriangle, Send 
} from 'lucide-react';

interface AdminDashboardProps {
  stats: PlatformStats;
  modifyStats: (updater: (prev: PlatformStats) => PlatformStats) => void;
  language: 'dar' | 'pas' | 'en';
}

const INITIAL_PENDING_DRIVERS: DriverSim[] = [
  {
    id: 'dr_101',
    name: 'Ahmad Farid',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    bikeModel: 'Pamir 125',
    plateNumber: 'KBL-7291-PR',
    rating: 5.0,
    phone: '+93788123456',
    status: 'offline',
    nationalIdUrl: 'tazkira_farid_9021.pdf',
    vehicleRegUrl: 'registration_farid_pamir.jpg',
    verificationStatus: 'pending',
    earningsToday: 0,
    completedRides: 0
  },
  {
    id: 'dr_102',
    name: 'Mohammad Naeem',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    bikeModel: 'Super Star 125',
    plateNumber: 'KBL-5832-PR',
    rating: 5.0,
    phone: '+93700987654',
    status: 'offline',
    nationalIdUrl: 'tazkira_naeem_8911.pdf',
    vehicleRegUrl: 'registration_naeem_star.jpg',
    verificationStatus: 'pending',
    earningsToday: 0,
    completedRides: 0
  }
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  stats,
  modifyStats,
  language
}) => {
  const [drivers, setDrivers] = useState<DriverSim[]>(INITIAL_PENDING_DRIVERS);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');
  const [broadcastTarget, setBroadcastTarget] = useState<'all' | 'drivers' | 'passengers'>('all');
  const [feedbacks, setFeedbacks] = useState<string[]>([]);

  const handleVerifyDriver = (id: string, approve: boolean) => {
    setDrivers(prev => prev.filter(d => d.id !== id));
    
    if (approve) {
      modifyStats(prev => ({
        ...prev,
        totalDrivers: prev.totalDrivers + 1,
        activeDrivers: prev.activeDrivers + 1
      }));
      setFeedbacks(prev => ["Driver registration approved! Added to Kabul motorcycle pool.", ...prev]);
    } else {
      setFeedbacks(prev => ["Rejected. Notification dispatched with upload criteria details.", ...prev]);
    }
  };

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastBody) return;
    
    setFeedbacks(prev => [
      `FCM Broadcast dispatched to target cohort: ${broadcastTarget.toUpperCase()} - Title: "${broadcastTitle}"`,
      ...prev
    ]);
    setBroadcastTitle('');
    setBroadcastBody('');
  };

  const handleSetSetting = (key: keyof PlatformStats, value: number) => {
    modifyStats(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const isRtl = language !== 'en';

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto">
      {/* Overview Stats Bento Grid Layout */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Users */}
        <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-gray-400 text-xs font-sans">Total Passengers</span>
            <h3 className="text-2xl font-black text-slate-800 font-sans">{stats.totalPassengers}</h3>
            <p className="text-[10px] text-green-600 font-medium">✨ Afghan verified OTPs</p>
          </div>
          <div className="p-3 bg-emerald-50 text-[#00C853] rounded-xl">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Total Drivers */}
        <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-gray-400 text-xs font-sans">Verified Motorbikes</span>
            <h3 className="text-2xl font-black text-slate-800 font-sans">{stats.totalDrivers}</h3>
            <p className="text-[10px] text-[#00C853] font-medium">🏍️ Active drivers: {stats.activeDrivers}</p>
          </div>
          <div className="p-3 bg-blue-50 text-[#0D47A1] rounded-xl">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        {/* Trips Completed */}
        <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-gray-400 text-xs font-sans">Completed Trips</span>
            <h3 className="text-2xl font-black text-slate-800 font-sans">{stats.totalTrips}</h3>
            <p className="text-[10px] text-blue-600 font-medium">📈 Growth tracking: +12%</p>
          </div>
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Revenue collected in Afghanistan wallet system */}
        <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-gray-400 text-xs font-sans">System Fee Revenue</span>
            <h3 className="text-2xl font-black text-slate-800 font-sans">{stats.dailyRevenue} AFN</h3>
            <p className="text-[10px] text-gray-400 font-sans">Monthly: {stats.monthlyRevenue} AFN</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Control sections */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* 1. Dynamic Tariff Configuration Controllers */}
        <div className="bg-white p-5 border border-gray-100 rounded-2xl shadow-sm space-y-5">
          <div className="border-b pb-3 mb-2 flex items-center gap-2 text-[#0D47A1] font-bold">
            <Sliders className="w-5 h-5 text-[#00C853]" />
            <h3>{isRtl ? 'مدیریت و تنظیمات کرایه سفرکو' : 'Dynamic Fare Rule Settings'}</h3>
          </div>

          <div className="space-y-4">
            {/* Base Fare Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500 font-sans">Base Booking Fare (کابل)</span>
                <span className="font-bold text-slate-800 font-sans">{stats.baseFare} AFN</span>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                step="5"
                value={stats.baseFare}
                onChange={e => handleSetSetting('baseFare', parseInt(e.target.value))}
                className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#00C853]"
              />
            </div>

            {/* Price Per KM Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500 font-sans">Rate Per Kilometer</span>
                <span className="font-bold text-slate-800 font-sans">{stats.distanceFareRate} AFN/km</span>
              </div>
              <input
                type="range"
                min="5"
                max="40"
                step="1"
                value={stats.distanceFareRate}
                onChange={e => handleSetSetting('distanceFareRate', parseInt(e.target.value))}
                className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#00C853]"
              />
            </div>

            {/* Peak hour multipliers */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500 font-sans">Peak Hours (کابل ترافیک)</span>
                <span className="font-bold text-slate-800 font-sans">x{stats.peakHourMultiplier} multiplier</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="2.5"
                step="0.1"
                value={stats.peakHourMultiplier}
                onChange={e => handleSetSetting('peakHourMultiplier', parseFloat(e.target.value))}
                className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#00C853]"
              />
            </div>

            {/* System Commission Percentage Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500 font-sans">Admin System Commission</span>
                <span className="font-bold text-slate-800 font-sans">{stats.systemCommission}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="30"
                step="1"
                value={stats.systemCommission}
                onChange={e => handleSetSetting('systemCommission', parseInt(e.target.value))}
                className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#0D47A1]"
              />
            </div>
          </div>
          
          <div className="bg-amber-55/10 p-3 rounded-lg border border-amber-200 text-[10px] leading-relaxed text-amber-900">
            💡 <strong>Interactive Binding:</strong> Changing the parameters above instantly adjusts the ticket prices calculated dynamically inside the simulated passenger booking screen!
          </div>
        </div>

        {/* 2. Driver Verification Queue Review Process */}
        <div className="bg-white p-5 border border-gray-100 rounded-2xl shadow-sm space-y-4">
          <div className="border-b pb-3 flex items-center gap-2 text-[#0D47A1] font-bold">
            <ShieldCheck className="w-5 h-5 text-[#00C853]" />
            <h3>Kabul Driver Approvals Workflow</h3>
          </div>

          <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
            {drivers.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <CheckCircle className="w-8 h-8 text-[#00C853] mx-auto mb-2" />
                <p className="text-xs font-semibold">Tazkira Verification Queue Clear!</p>
                <p className="text-[10px] mt-0.5">All waiting drivers have been checked.</p>
              </div>
            ) : (
              drivers.map((driver) => (
                <div key={driver.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img src={driver.avatar} alt={driver.name} className="w-8 h-8 rounded-full object-cover border" />
                      <div>
                        <h4 className="text-[11px] font-bold text-slate-800 leading-tight">{driver.name}</h4>
                        <p className="text-[8px] text-[#0D47A1] font-sans font-medium">{driver.bikeModel} • {driver.plateNumber}</p>
                      </div>
                    </div>
                    <span className="text-[8px] uppercase tracking-wider font-sans bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">Pending Files</span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[8.5px] text-gray-500 font-sans bg-white p-1.5 border border-slate-100 rounded-lg">
                    <div>📇 ID File: <span className="text-[#0D47A1] underline cursor-pointer">{driver.nationalIdUrl}</span></div>
                    <div>🏍️ Registration: <span className="text-[#0D47A1] underline cursor-pointer">{driver.vehicleRegUrl}</span></div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleVerifyDriver(driver.id, true)}
                      className="flex-1 py-1 bg-[#00C853] text-white hover:bg-emerald-600 rounded text-[10px] font-bold cursor-pointer flex items-center justify-center gap-1"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => handleVerifyDriver(driver.id, false)}
                      className="py-1 px-2.5 bg-slate-200 text-slate-600 hover:bg-slate-300 rounded text-[10px] font-bold cursor-pointer flex items-center justify-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5 text-red-500" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 3. FCM Push Broadcaster & Notification Terminal */}
        <div className="bg-white p-5 border border-gray-100 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="border-b pb-3 mb-3 flex items-center gap-2 text-[#0D47A1] font-bold">
              <Bell className="w-5 h-5 text-[#00C853]" />
              <h3>Kabul CRM Notification Dispatcher</h3>
            </div>

            <form onSubmit={handleBroadcast} className="space-y-3">
              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Target Cohort</label>
                <div className="grid grid-cols-3 gap-1 bg-slate-50 border p-0.5 rounded-lg text-[10px]">
                  {(['all', 'drivers', 'passengers'] as const).map(target => (
                    <button
                      key={target}
                      type="button"
                      onClick={() => setBroadcastTarget(target)}
                      className={`py-1 rounded font-sans capitalize font-medium cursor-pointer transition-all ${
                        broadcastTarget === target
                          ? 'bg-white text-[#0D47A1] shadow-sm font-bold'
                          : 'text-gray-400 hover:text-slate-700'
                      }`}
                    >
                      {target}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase block mb-1">Alert Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., SafarKo: Heavy Kabul Traffic warning"
                  value={broadcastTitle}
                  onChange={e => setBroadcastTitle(e.target.value)}
                  className="w-full text-xs p-2 border border-slate-200 bg-slate-50 focus:outline-none rounded-lg"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase block mb-1">Message Body</label>
                <textarea
                  required
                  placeholder="..."
                  value={broadcastBody}
                  onChange={e => setBroadcastBody(e.target.value)}
                  className="w-full text-xs h-12 p-2 border border-slate-200 bg-slate-50 focus:outline-none rounded-lg resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-[#0D47A1] text-white hover:bg-blue-800 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Send className="w-3.5 h-3.5 text-white" />
                <span>Broadcast FCM Message</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* 4. Live Real-time System Event Terminal Outputs */}
      <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl shadow-lg border border-slate-800 font-mono text-xs">
        <div className="flex justify-between items-center text-slate-400 border-b border-slate-800 pb-2.5 mb-3">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            SafarKo Platform Telemetry logs
          </span>
          <span className="text-[10px]">Security Audited: JWT Active</span>
        </div>
        <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-2 scrollbar-thin scrollbar-trigger">
          <p className="text-slate-500">[2026-06-15 12:15:53] INFO: Platform initialized on port 3000 mapping Kabul City geolocation anchors...</p>
          <p className="text-slate-500">[2026-06-15 12:15:55] INFO: JWT authentication algorithms secure. Standard TLS signature handshake okay.</p>
          {feedbacks.length === 0 ? (
            <p className="text-slate-500">[2026-06-15 12:15:58] INFO: Waiting for simulated actions to register in driver or passenger workspace...</p>
          ) : (
            feedbacks.map((msg, index) => (
              <p key={index} className="text-[#00C853] font-bold">
                [2026-06-15 12:16:01] ACTION: {msg}
              </p>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
