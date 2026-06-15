import React, { useState } from 'react';
import { Language, PlatformStats, SecurityAuditItem } from './types';
import { AppSimulator } from './components/AppSimulator';
import { AdminDashboard } from './components/AdminDashboard';
import { CodeExporter } from './components/CodeExporter';
import { DatabaseSchemaDesigner } from './components/DatabaseSchemaDesigner';
import { 
  Compass, ShieldAlert, BookOpen, Layers, Terminal, Sparkles, 
  Settings, CheckCircle, ShieldCheck, HelpCircle, HardDrive, Smartphone, Database
} from 'lucide-react';

const INITIAL_STATS: PlatformStats = {
  totalPassengers: 14820,
  totalDrivers: 412,
  activeDrivers: 154,
  totalTrips: 34180,
  dailyRevenue: 18240, // System Commission in AFN
  monthlyRevenue: 349100, // System Commission in AFN
  systemCommission: 15, // 15% System commission default configured by admins
  baseFare: 50, // 50 AFN Base motorcycle booking fare
  distanceFareRate: 15, // 15 AFN per km rate config 
  peakHourMultiplier: 1.3 // 1.3x multiplier surge typical for rush hours
};

const SECURITY_AUDIT_ITEMS: SecurityAuditItem[] = [
  {
    id: 's_01',
    category: 'JWT',
    status: 'passed',
    title: 'JWT Token Integrity Signatures',
    description: 'Laravel uses cryptographically secure HS256 algorithm with strong app environments entropy secret keys.',
    solution: 'Key rotating schedule via artesian CLI commands.'
  },
  {
    id: 's_02',
    category: 'SQL_Injection',
    status: 'passed',
    title: 'SQL-i Structured Param Bindings',
    description: 'Distance calculations on Kabul coordinates are processed using strictly prepared positional Eloquent arrays.',
    solution: 'Avoid using string-concatenations inside raw SQL blocks.'
  },
  {
    id: 's_03',
    category: 'XSS',
    status: 'passed',
    title: 'XSS Tags Strippings',
    description: 'Global sanitization filters remove raw HTML markers on profile registry inputs.',
    solution: 'Sanitize strings using htmlspecialchars recursive functions.'
  },
  {
    id: 's_04',
    category: 'Rate_Limit',
    status: 'passed',
    title: 'SMS OTP Dispatch Throttle',
    description: 'Phone inputs restricted to 3 verification sends per 10 minutes to protect AWCC/Roshan API balance parameters.',
    solution: 'Utilize Redis or file storage counters caching.'
  },
  {
    id: 's_05',
    category: 'Data_Encryption',
    status: 'passed',
    title: 'Tazkira File Access Security',
    description: 'Uploaded identity card assets are kept in non-executable directories, locked against open HTTP scans.',
    solution: 'Store files in local app/private and stream via safe Controller layers.'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'simulator' | 'admin' | 'exporter' | 'database'>('database');
  const [language, setLanguage] = useState<Language>('dar');
  const [stats, setModelStats] = useState<PlatformStats>(INITIAL_STATS);

  const handleModifyStats = (updater: (prev: PlatformStats) => PlatformStats) => {
    setModelStats(prev => updater(prev));
  };

  const isRtl = language !== 'en';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-between">
      
      {/* 1. Header Navigation Bar of SafarKo Workbench */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Brand Logo and Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#00C853] rounded-2xl flex items-center justify-center text-white font-black shadow-md shadow-emerald-500/25">
              <span>🏍️</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black text-[#0D47A1] font-sans tracking-tight">SafarKo</span>
                <span className="text-sm font-bold text-gray-500 font-sans">سفرکو</span>
              </div>
              <p className="text-[10px] text-gray-400 font-medium">Urban Motorcycle Ride-Hailing Platform • Afghanistan</p>
            </div>
          </div>

          {/* Workbench Tabs Navigation */}
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/50 text-sm font-sans font-medium">
            <button
              onClick={() => setActiveTab('database')}
              className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'database'
                  ? 'bg-indigo-950 text-white shadow-md font-bold'
                  : 'text-gray-600 hover:text-slate-900'
              }`}
            >
              <Database className="w-4 h-4 text-purple-400" />
              <span>Database Schema</span>
            </button>
            <button
              onClick={() => setActiveTab('simulator')}
              className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'simulator'
                  ? 'bg-[#00C853] text-white shadow-md shadow-emerald-500/10 font-bold'
                  : 'text-gray-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>Mobile Simulation</span>
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-[#0D47A1] text-white shadow-md shadow-blue-500/10 font-bold'
                  : 'text-gray-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Admin Dash</span>
            </button>
            <button
              onClick={() => setActiveTab('exporter')}
              className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'exporter'
                  ? 'bg-slate-800 text-white shadow-md font-bold'
                  : 'text-gray-600 hover:text-slate-900'
              }`}
            >
              <Terminal className="w-4 h-4" />
              <span>Developer Code Hub</span>
            </button>
          </div>

          {/* Language shortcuts */}
          <div className="flex items-center gap-1.5 text-xs bg-slate-50 px-2.5 py-1.5 rounded-full border border-gray-100">
            <span className="text-gray-400 font-medium select-none">Lang:</span>
            <button 
              onClick={() => setLanguage('dar')} 
              className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${language === 'dar' ? 'bg-[#0D47A1]/10 text-[#0D47A1] font-bold' : 'text-gray-500 hover:text-slate-800'}`}
            >
              دری
            </button>
            <button 
              onClick={() => setLanguage('pas')} 
              className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${language === 'pas' ? 'bg-[#0D47A1]/10 text-[#0D47A1] font-bold' : 'text-gray-500 hover:text-slate-800'}`}
            >
              پښتو
            </button>
            <button 
              onClick={() => setLanguage('en')} 
              className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${language === 'en' ? 'bg-[#0D47A1]/10 text-[#0D47A1] font-bold' : 'text-gray-500 hover:text-slate-800'}`}
            >
              EN
            </button>
          </div>

        </div>
      </header>

      {/* 2. Main Body Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full flex flex-col justify-between">
        
        {/* Render Tab Views conditionally */}
        <div className="space-y-6">
          {activeTab === 'database' && (
            <DatabaseSchemaDesigner />
          )}

          {activeTab === 'simulator' && (
            <AppSimulator
              language={language}
              setLanguage={setLanguage}
              stats={stats}
              modifyStats={handleModifyStats}
            />
          )}

          {activeTab === 'admin' && (
            <AdminDashboard
              stats={stats}
              modifyStats={handleModifyStats}
              language={language}
            />
          )}

          {activeTab === 'exporter' && (
            <CodeExporter />
          )}
        </div>

        {/* 3. Lower Workspace sidebar containing active audit check lists on simulator screen */}
        {activeTab === 'simulator' && (
          <div className="mt-8 border-t border-dashed border-gray-200 pt-6">
            <div className="flex flex-col lg:flex-row justify-between items-start gap-6">
              
              {/* Security and compliance dashboard summary */}
              <div className="flex-1 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2 text-indigo-900 font-bold mb-3">
                  <ShieldCheck className="w-5 h-5 text-[#00C853]" />
                  <h3 className="text-sm font-bold">Operational Security Audits (JWT, SQLi, XSS, SMS Filters)</h3>
                </div>
                <p className="text-xs text-gray-400 mb-4 leading-normal">
                  Our platform boilerplate architecture incorporates real threat mitigations, ensuring play-store quality security standards:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {SECURITY_AUDIT_ITEMS.map((item) => (
                    <div key={item.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800">{item.title}</span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wide font-black bg-emerald-100 text-emerald-800 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-emerald-600" /> PASS
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-500 leading-relaxed">{item.description}</p>
                      <p className="text-[9px] text-[#0D47A1] font-mono">Mitigation: {item.solution}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Instructions regarding future expansions */}
              <div className="w-full lg:w-80 bg-slate-900 text-slate-300 p-5 rounded-2xl border border-slate-800 space-y-3.5">
                <span className="text-[10px] uppercase font-bold text-[#00C853] tracking-widest block font-mono">🚀 Future Architecture Scalability</span>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  The SafarKo boilerplate codebase is decoupled from client devices, allowing you to easily plug and scale operations beyond Kabul City into:
                </p>
                <ul className="space-y-1.5 text-[11px] font-sans">
                  <li className="flex items-center gap-2"><span className="text-[#00C853]">✓</span> <strong>SafarKo Car:</strong> Auto passenger bookings</li>
                  <li className="flex items-center gap-2"><span className="text-[#00C853]">✓</span> <strong>SafarKo Courier:</strong> Packages dispatch logistics</li>
                  <li className="flex items-center gap-2"><span className="text-[#00C853]">✓</span> <strong>SafarKo Wallet Pay:</strong> Peer digital fund transfers</li>
                  <li className="flex items-center gap-2"><span className="text-[#00C853]">✓</span> <strong>Inter-Province:</strong> Highway long haul routes</li>
                </ul>
                <div className="bg-slate-850 p-2.5 rounded text-[10px] font-mono border border-slate-800 text-[#00C853]">
                  Host dynamic APIs at api.safarko.af
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* 4. Footer Credits copyright note */}
      <footer className="bg-white border-t border-gray-100 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-gray-400 leading-normal">
          <p>© 2026 SafarKo (سفرکو) Technologies Inc. Kabul City, Afghanistan. All Rights Reserved.</p>
          <p className="mt-1">Crafted with dynamic Flutter widgets & high-security Laravel Eloquent patterns.</p>
        </div>
      </footer>

    </div>
  );
}
