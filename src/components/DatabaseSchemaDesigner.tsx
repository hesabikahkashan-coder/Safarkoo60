import React, { useState } from 'react';
import { databaseSchema, DBTable, DBColumn } from '../data/databaseSchema';
import { 
  Database, Table, Network, Key, Compass, Shield, Search, 
  Copy, Check, FileCode, Server, Share2, HelpCircle, Info, Layers, 
  ArrowRight, Landmark, PhoneCall, AlertCircle, RefreshCw, Cpu
} from 'lucide-react';

export const DatabaseSchemaDesigner: React.FC = () => {
  const [selectedTableName, setSelectedTableName] = useState<string>('users');
  const [searchSchema, setSearchSchema] = useState<string>('');
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [activeSubTab, setActiveSubTab] = useState<'columns' | 'ddl' | 'indexes' | 'scaling'>('columns');

  const selectedTable = databaseSchema.find(t => t.name === selectedTableName) || databaseSchema[0];

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [id]: false }));
    }, 2000);
  };

  const getFilteredTables = () => {
    if (!searchSchema) return databaseSchema;
    const query = searchSchema.toLowerCase();
    return databaseSchema.filter(t => 
      t.name.toLowerCase().includes(query) || 
      t.description.toLowerCase().includes(query) ||
      t.columns.some(c => c.name.toLowerCase().includes(query))
    );
  };

  const filteredTables = getFilteredTables();

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto">
      
      {/* 1. Header Hero Console */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden">
        {/* Abstract cyber grid design */}
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:14px_24px]"></div>
        
        <div className="relative z-10 space-y-3.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-[#00C853] rounded-full border border-emerald-500/20 text-xs font-mono font-bold">
            <Database className="w-3.5 h-3.5 animate-pulse" />
            <span>Kabul Instance Topology • Scalability Up to 1M Users</span>
          </div>

          <h2 className="text-2xl md:text-3xl font-black font-sans leading-tight tracking-tight">
            MySQL Enterprise Scheme for SafarKo
          </h2>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed max-w-3xl">
            SafarKo's relational core uses high-density relational tables structured in columns, compound keys, and performance indexes targeting B-Tree and Spatial structures to scale rides, dynamic ledger transactions, and SMS telemetry data in real-time.
          </p>

          <div className="flex flex-wrap gap-4 pt-2.5 text-xs font-mono text-slate-200">
            <span className="flex items-center gap-1.5"><Key className="w-4 h-4 text-amber-400" /> PK Auto-Increment BIGINT</span>
            <span className="flex items-center gap-1.5"><Network className="w-4 h-4 text-blue-400" /> Complete Foreign Keys Referencing</span>
            <span className="flex items-center gap-1.5"><Server className="w-4 h-4 text-purple-400" /> Indexed for 1M+ Records</span>
          </div>
        </div>
      </div>

      {/* 2. ER Diagram Visualizer Panel */}
      <div className="bg-white p-5 border border-gray-100 rounded-2xl shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-100 pb-4 mb-4 gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Network className="w-4 h-4 text-[#00C853]" />
              SafarKo Relational Entity-Relationship Diagram (ERD Schema)
            </h3>
            <p className="text-[11px] text-gray-400">Click any table node below to select and view its complete database parameters.</p>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search tables or columns..."
              value={searchSchema}
              onChange={e => setSearchSchema(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-none focus:border-[#00C853] transition-all"
            />
          </div>
        </div>

        {/* Core Node Connections Simulation Box */}
        <div className="bg-slate-950 rounded-2xl p-5 border border-slate-800 overflow-x-auto relative">
          <div className="min-w-[900px] flex flex-col gap-6">
            
            {/* Row 1: Core Identities */}
            <div className="flex gap-4 justify-around">
              
              {/* Users Node */}
              <div 
                onClick={() => setSelectedTableName('users')}
                className={`p-3.5 rounded-xl border w-56 text-left cursor-pointer transition-all ${
                  selectedTableName === 'users' 
                    ? 'bg-[#0D47A1]/15 border-[#0D47A1] text-white shadow-lg' 
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-black font-sans text-blue-400 uppercase">users</span>
                  <Database className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <div className="space-y-1 font-mono text-[9px] text-slate-400 leading-normal">
                  <div className="flex justify-between font-bold text-amber-300"><span>🔑 id</span><span>BIGINT (PK)</span></div>
                  <div className="flex justify-between text-yellow-400 font-bold"><span>♦ phone_number</span><span>VARCHAR</span></div>
                  <div className="flex justify-between"><span>first_name</span><span>VARCHAR</span></div>
                  <div className="flex justify-between"><span>status</span><span>ENUM</span></div>
                </div>
              </div>

              {/* Drivers Node */}
              <div 
                onClick={() => setSelectedTableName('drivers')}
                className={`p-3.5 rounded-xl border w-56 text-left cursor-pointer transition-all ${
                  selectedTableName === 'drivers' 
                    ? 'bg-[#0D47A1]/15 border-[#0D47A1] text-white shadow-lg' 
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-black font-sans text-blue-400 uppercase">drivers</span>
                  <Database className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <div className="space-y-1 font-mono text-[9px] text-slate-400 leading-normal">
                  <div className="flex justify-between font-bold text-amber-300"><span>🔑 id</span><span>BIGINT (PK)</span></div>
                  <div className="flex justify-between text-indigo-400 font-semibold"><span>🔗 user_id</span><span>BIGINT (FK)</span></div>
                  <div className="flex justify-between"><span>tazkira_number</span><span>VARCHAR</span></div>
                  <div className="flex justify-between"><span>status</span><span>ENUM</span></div>
                </div>
              </div>

              {/* Vehicles Node */}
              <div 
                onClick={() => setSelectedTableName('vehicles')}
                className={`p-3.5 rounded-xl border w-56 text-left cursor-pointer transition-all ${
                  selectedTableName === 'vehicles' 
                    ? 'bg-[#0D47A1]/15 border-[#0D47A1] text-white shadow-lg' 
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-black font-sans text-blue-400 uppercase">vehicles</span>
                  <Database className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <div className="space-y-1 font-mono text-[9px] text-slate-400 leading-normal">
                  <div className="flex justify-between font-bold text-amber-300"><span>🔑 id</span><span>BIGINT (PK)</span></div>
                  <div className="flex justify-between text-indigo-400 font-semibold"><span>🔗 driver_id</span><span>BIGINT (FK)</span></div>
                  <div className="flex justify-between"><span>plate_number</span><span>VARCHAR</span></div>
                  <div className="flex justify-between"><span>make/model</span><span>VARCHAR</span></div>
                </div>
              </div>

            </div>

            {/* Connecting arrows indicator row */}
            <div className="flex justify-around items-center select-none text-slate-750 font-sans text-[11px] leading-none my-1">
              <div className="flex items-center gap-1.5 text-slate-500"><span className="w-2.5 h-2.5 rounded-full bg-[#0D47A1]"></span> 1-to-1 User driver profiles <ArrowRight className="w-3 h-3 text-slate-400" /></div>
              <div className="flex items-center gap-1.5 text-slate-500"><span className="w-2.5 h-2.5 rounded-full bg-[#0D47A1]"></span> 1-to-1 Vehicle Registry <ArrowRight className="w-3 h-3 text-slate-400" /></div>
            </div>

            {/* Row 2: Ride core ledger */}
            <div className="flex gap-4 justify-around">

              {/* Wallets Node */}
              <div 
                onClick={() => setSelectedTableName('wallets')}
                className={`p-3.5 rounded-xl border w-56 text-left cursor-pointer transition-all ${
                  selectedTableName === 'wallets' 
                    ? 'bg-[#0D47A1]/15 border-[#0D47A1] text-white shadow-lg' 
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-black font-sans text-emerald-400 uppercase">wallets</span>
                  <Database className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <div className="space-y-1 font-mono text-[9px] text-slate-400 leading-normal">
                  <div className="flex justify-between font-bold text-amber-300"><span>🔑 id</span><span>BIGINT (PK)</span></div>
                  <div className="flex justify-between text-indigo-400 font-semibold"><span>🔗 user_id</span><span>BIGINT (FK)</span></div>
                  <div className="flex justify-between text-emerald-400"><span>balance</span><span>DECIMAL</span></div>
                  <div className="flex justify-between"><span>status</span><span>ENUM</span></div>
                </div>
              </div>

              {/* Trips Node */}
              <div 
                onClick={() => setSelectedTableName('trips')}
                className={`p-3.5 rounded-xl border w-56 text-left cursor-pointer transition-all ${
                  selectedTableName === 'trips' 
                    ? 'bg-[#00C853]/15 border-[#00C853] text-white shadow-lg' 
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-black font-sans text-emerald-400 uppercase">trips</span>
                  <Database className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <div className="space-y-1 font-mono text-[9px] text-slate-400 leading-normal">
                  <div className="flex justify-between font-bold text-amber-300"><span>🔑 id</span><span>BIGINT (PK)</span></div>
                  <div className="flex justify-between text-indigo-400 font-semibold"><span>🔗 passenger_id</span><span>BIGINT (FK)</span></div>
                  <div className="flex justify-between text-indigo-400 font-semibold"><span>🔗 driver_id</span><span>BIGINT (FK)</span></div>
                  <div className="flex justify-between font-bold"><span>actual_fare</span><span>DECIMAL</span></div>
                </div>
              </div>

              {/* Trip_Status audit state-machine */}
              <div 
                onClick={() => setSelectedTableName('trip_status')}
                className={`p-3.5 rounded-xl border w-56 text-left cursor-pointer transition-all ${
                  selectedTableName === 'trip_status' 
                    ? 'bg-[#0D47A1]/15 border-[#0D47A1] text-white shadow-lg' 
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-black font-sans text-purple-400 uppercase">trip_status</span>
                  <Database className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <div className="space-y-1 font-mono text-[9px] text-slate-400 leading-normal">
                  <div className="flex justify-between font-bold text-amber-300"><span>🔑 id</span><span>BIGINT (PK)</span></div>
                  <div className="flex justify-between text-indigo-400 font-semibold"><span>🔗 trip_id</span><span>BIGINT (FK)</span></div>
                  <div className="flex justify-between"><span>status</span><span>ENUM</span></div>
                  <div className="flex justify-between text-slate-500"><span>created_at</span><span>TIMESTAMP</span></div>
                </div>
              </div>

            </div>

            {/* Connecting arrows indicator row 3 */}
            <div className="flex justify-around items-center select-none text-slate-700 font-sans text-[11px] leading-none my-1">
              <div className="flex items-center gap-1.5 text-slate-500"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span> Double entry bookkeeping ledger <ArrowRight className="w-3 h-3 text-slate-400" /></div>
              <div className="flex items-center gap-1.5 text-slate-500"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Mapped financial payouts <ArrowRight className="w-3 h-3 text-slate-400" /></div>
            </div>

            {/* Row 3: Financial logs & settings */}
            <div className="flex gap-4 justify-around">

              {/* Transactions Ledger */}
              <div 
                onClick={() => setSelectedTableName('transactions')}
                className={`p-3.5 rounded-xl border w-56 text-left cursor-pointer transition-all ${
                  selectedTableName === 'transactions' 
                    ? 'bg-[#0D47A1]/15 border-[#0D47A1] text-white shadow-lg' 
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-black font-sans text-amber-400 uppercase">transactions</span>
                  <Database className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <div className="space-y-1 font-mono text-[9px] text-slate-400 leading-normal">
                  <div className="flex justify-between font-bold text-amber-300"><span>🔑 id</span><span>BIGINT (PK)</span></div>
                  <div className="flex justify-between text-indigo-400 font-semibold"><span>🔗 wallet_id</span><span>BIGINT (FK)</span></div>
                  <div className="flex justify-between text-emerald-400 font-semibold"><span>amount</span><span>DECIMAL</span></div>
                  <div className="flex justify-between text-red-400"><span>balance_after</span><span>DECIMAL</span></div>
                </div>
              </div>

              {/* Payments Ledger */}
              <div 
                onClick={() => setSelectedTableName('payments')}
                className={`p-3.5 rounded-xl border w-56 text-left cursor-pointer transition-all ${
                  selectedTableName === 'payments' 
                    ? 'bg-[#0D47A1]/15 border-[#0D47A1] text-white shadow-lg' 
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-black font-sans text-amber-400 uppercase">payments</span>
                  <Database className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <div className="space-y-1 font-mono text-[9px] text-slate-400 leading-normal">
                  <div className="flex justify-between font-bold text-amber-300"><span>🔑 id</span><span>BIGINT (PK)</span></div>
                  <div className="flex justify-between text-indigo-400 font-semibold"><span>🔗 trip_id</span><span>BIGINT (FK)</span></div>
                  <div className="flex justify-between"><span>payment_method</span><span>ENUM</span></div>
                  <div className="flex justify-between text-slate-500"><span>status</span><span>ENUM</span></div>
                </div>
              </div>

              {/* Commissions Ledger */}
              <div 
                onClick={() => setSelectedTableName('commissions')}
                className={`p-3.5 rounded-xl border w-56 text-left cursor-pointer transition-all ${
                  selectedTableName === 'commissions' 
                    ? 'bg-[#0D47A1]/15 border-[#0D47A1] text-white shadow-lg' 
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-black font-sans text-amber-400 uppercase">commissions</span>
                  <Database className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <div className="space-y-1 font-mono text-[9px] text-slate-400 leading-normal">
                  <div className="flex justify-between font-bold text-amber-300"><span>🔑 id</span><span>BIGINT (PK)</span></div>
                  <div className="flex justify-between text-indigo-400 font-semibold"><span>🔗 trip_id</span><span>BIGINT (FK)</span></div>
                  <div className="flex justify-between font-bold"><span>collected_rate</span><span>DECIMAL</span></div>
                  <div className="flex justify-between"><span>settlement_status</span><span>ENUM</span></div>
                </div>
              </div>

            </div>

            {/* Row 4: auxiliary services */}
            <div className="flex gap-4 justify-around mt-2">
              
              {/* Ratings */}
              <div 
                onClick={() => setSelectedTableName('ratings')}
                className={`p-3 rounded-lg border w-44 text-left cursor-pointer transition-all text-[10px] ${
                  selectedTableName === 'ratings' ? 'bg-indigo-950/40 border-indigo-500 text-white' : 'bg-slate-900/60 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex justify-between font-bold text-slate-300"><span>⭐ ratings</span><span>BIGINT</span></div>
              </div>

              {/* Notifications */}
              <div 
                onClick={() => setSelectedTableName('notifications')}
                className={`p-3 rounded-lg border w-44 text-left cursor-pointer transition-all text-[10px] ${
                  selectedTableName === 'notifications' ? 'bg-indigo-950/40 border-indigo-500 text-white' : 'bg-slate-900/60 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex justify-between font-bold text-slate-300"><span>🔔 notifications</span><span>BIGINT</span></div>
              </div>

              {/* Emergency Contacts */}
              <div 
                onClick={() => setSelectedTableName('emergency_contacts')}
                className={`p-3 rounded-lg border w-44 text-left cursor-pointer transition-all text-[10px] ${
                  selectedTableName === 'emergency_contacts' ? 'bg-indigo-950/40 border-indigo-500 text-white' : 'bg-slate-900/60 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex justify-between font-bold text-slate-300"><span>🚨 emergency_contacts</span><span>BIGINT</span></div>
              </div>

              {/* Support Tickets */}
              <div 
                onClick={() => setSelectedTableName('support_tickets')}
                className={`p-3 rounded-lg border w-44 text-left cursor-pointer transition-all text-[10px] ${
                  selectedTableName === 'support_tickets' ? 'bg-indigo-950/40 border-indigo-500 text-white' : 'bg-slate-900/60 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex justify-between font-bold text-slate-300"><span>🎫 support_tickets</span><span>BIGINT</span></div>
              </div>

              {/* Settings */}
              <div 
                onClick={() => setSelectedTableName('settings')}
                className={`p-3 rounded-lg border w-44 text-left cursor-pointer transition-all text-[10px] ${
                  selectedTableName === 'settings' ? 'bg-indigo-950/40 border-indigo-500 text-white' : 'bg-slate-900/60 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex justify-between font-bold text-slate-300"><span>⚙️ settings</span><span>INT</span></div>
              </div>

            </div>

          </div>
        </div>
      </div>

      {/* 3. Detailed Table Browser Console (Surgical Split Layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Table Selectors (3 Cols) */}
        <div className="lg:col-span-4 bg-white border border-gray-100 p-4 rounded-2xl shadow-sm space-y-3">
          <span className="text-[10px] font-mono font-bold tracking-widest text-[#00C853] block uppercase mb-1">
            SafarKo Schema Registry ({filteredTables.length} Active tables)
          </span>

          <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
            {filteredTables.map((table) => (
              <button
                key={table.name}
                onClick={() => { setSelectedTableName(table.name); setActiveSubTab('columns'); }}
                className={`w-full text-left p-3 rounded-xl block text-xs cursor-pointer transition-all border ${
                  selectedTableName === table.name
                    ? 'bg-[#0D47A1]/10 border-[#0D47A1] text-slate-900 font-bold'
                    : 'bg-slate-50 hover:bg-slate-100/70 border-gray-100 text-gray-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-slate-800">{table.name}</span>
                  <Table className="w-3.5 h-3.5 text-gray-400" />
                </div>
                <p className="text-[10px] text-gray-500 font-normal leading-relaxed mt-1 truncate">{table.description}</p>
                <div className="flex gap-2 items-center text-[9px] text-[#0D47A1] font-mono mt-1.5 uppercase">
                  <span>{table.columns.length} cols</span>
                  <span>•</span>
                  <span>{table.indexes.length} idxs</span>
                  <span>•</span>
                  <span>{table.relationships.length} rels</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Detailed Interactive Parameters Console (8 Cols) */}
        <div className="lg:col-span-8 bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden flex flex-col h-[585px]">
          
          {/* Detailed table header */}
          <div className="bg-slate-50 p-4 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div>
              <div className="flex items-center gap-1.5">
                <Table className="w-4.5 h-4.5 text-[#00C853]" />
                <h3 className="text-sm font-black font-mono text-slate-800">table: {selectedTable.name}</h3>
              </div>
              <p className="text-xs text-gray-500 mt-0.5 leading-snug">{selectedTable.description}</p>
            </div>

            {/* Quick action: copy DDL */}
            <button
              onClick={() => handleCopy(selectedTable.ddl, `ddl_${selectedTable.name}`)}
              className="px-3 py-1.5 bg-[#0D47A1] hover:bg-blue-800 text-white rounded-lg text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-sm"
            >
              {copiedStates[`ddl_${selectedTable.name}`] ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>DDL Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-white" />
                  <span>Copy SQL Table DDL</span>
                </>
              )}
            </button>
          </div>

          {/* Sub Navigation bar inside detailed console */}
          <div className="flex justify-start bg-slate-100/50 p-1.5 border-b border-gray-100 gap-1.5 text-xs font-medium">
            <button
              onClick={() => setActiveSubTab('columns')}
              className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                activeSubTab === 'columns' ? 'bg-white text-slate-900 font-bold shadow-sm' : 'text-gray-500 hover:text-slate-800'
              }`}
            >
              Columns & Schema Fields ({selectedTable.columns.length})
            </button>
            <button
              onClick={() => setActiveSubTab('indexes')}
              className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                activeSubTab === 'indexes' ? 'bg-white text-slate-900 font-bold shadow-sm' : 'text-gray-500 hover:text-slate-800'
              }`}
            >
              Custom Indices ({selectedTable.indexes.length})
            </button>
            <button
              onClick={() => setActiveSubTab('ddl')}
              className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                activeSubTab === 'ddl' ? 'bg-white text-slate-900 font-bold shadow-sm' : 'text-gray-500 hover:text-slate-800'
              }`}
            >
              MySQL Create DDL Statement
            </button>
            <button
              onClick={() => setActiveSubTab('scaling')}
              className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                activeSubTab === 'scaling' ? 'bg-purple-50 text-purple-700 font-bold shadow-sm' : 'text-gray-500 hover:text-slate-800'
              }`}
            >
              💡 1M Optimization Details
            </button>
          </div>

          {/* Sub Tab Contents container with auto overflow management */}
          <div className="flex-1 overflow-y-auto p-5 leading-normal">
            
            {/* Columns Schema Definition */}
            {activeSubTab === 'columns' && (
              <div className="space-y-4">
                <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 font-bold text-slate-600 font-mono text-[10px] tracking-wider uppercase">
                        <th className="p-3">Field Name</th>
                        <th className="p-3">Type</th>
                        <th className="p-3">Nullable</th>
                        <th className="p-3">Default</th>
                        <th className="p-3">Keys / Constraints</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 leading-relaxed font-sans text-slate-600">
                      {selectedTable.columns.map((col, index) => (
                        <tr key={index} className="hover:bg-slate-50/50">
                          <td className="p-3">
                            <div className="flex items-center gap-1">
                              {col.isPrimary && <Key className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" title="Primary Key" />}
                              {col.isForeign && <Network className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" title="Foreign Key Link" />}
                              <span className="font-mono text-[#00C853] font-bold">{col.name}</span>
                            </div>
                            <span className="text-[10px] text-gray-400 block mt-0.5 leading-normal">{col.description}</span>
                          </td>
                          <td className="p-3 font-mono text-purple-700 leading-none">{col.type}</td>
                          <td className="p-3 font-mono text-gray-500">{col.nullable ? 'YES' : 'NO'}</td>
                          <td className="p-3 font-mono text-gray-400">{col.defaultValue}</td>
                          <td className="p-3">
                            <div className="space-y-1 font-mono text-[9px] text-slate-500">
                              {col.isPrimary && <span className="bg-amber-100 text-amber-800 px-1 py-0.5 rounded font-black font-sans uppercase">PRIMARY KEY</span>}
                              {col.isForeign && (
                                <span className="bg-blue-100 text-blue-800 px-1 py-0.5 rounded block font-sans">
                                  FK → {col.foreignTable}({col.foreignColumn})
                                </span>
                              )}
                              {!col.isPrimary && !col.isForeign && <span className="text-gray-300">None</span>}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Database active relationships */}
                {selectedTable.relationships.length > 0 && (
                  <div className="space-y-2 mt-4">
                    <span className="text-[10px] font-mono tracking-wider text-[#0D47A1] font-bold block uppercase">
                      Integrity Foreign Key Constraints (Relationships)
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedTable.relationships.map((rel, index) => (
                        <div key={index} className="p-3 bg-[#0D47A1]/5 border border-[#0D47A1]/15 rounded-xl flex items-start gap-2 text-xs">
                          <Network className="w-4 h-4 text-[#0D47A1] mt-0.5" />
                          <div>
                            <p className="font-bold text-slate-800 leading-tight">
                              {rel.fromColumn} <span className="text-slate-400 font-mono">({rel.type})</span>
                            </p>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              Points to table: <span className="font-mono text-blue-600 font-bold">{rel.toTable}({rel.toColumn})</span>
                            </p>
                            <p className="text-[9.5px] font-sans text-gray-500 mt-1 leading-normal italic">
                              "{rel.description}"
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Custom Indices detailed overview */}
            {activeSubTab === 'indexes' && (
              <div className="space-y-4">
                {selectedTable.indexes.length === 0 ? (
                  <div className="text-center py-12 text-gray-400 bg-slate-50 rounded-xl">
                    <Info className="w-8 h-8 text-slate-350 mx-auto mb-2" />
                    <p className="text-xs font-semibold">No Auxiliary Indices Registered</p>
                    <p className="text-[10px] text-gray-400">This table relies purely on default Clustered Primary key indexing optimizations.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedTable.indexes.map((idx, index) => (
                      <div key={index} className="p-4 bg-slate-50 border rounded-xl space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <div className="flex items-center gap-1.5 font-bold">
                            <Layers className="w-4 h-4 text-[#00C853]" />
                            <span className="font-mono text-slate-800">{idx.name}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                            idx.isUnique ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-blue-100 text-blue-800 border border-blue-200'
                          }`}>
                            {idx.isUnique ? 'UNIQUE KEY' : 'STANDARD INDEX'}
                          </span>
                        </div>

                        <div className="text-[11px] text-gray-500 font-sans">
                          Columns affected: <span className="font-mono font-bold text-slate-700 bg-white border px-1 rounded">{idx.columns.join(', ')}</span>
                        </div>

                        <p className="text-[10px] text-slate-500 leading-relaxed leading-normal">
                          💡 <strong>Architecture impact:</strong> {idx.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SQL Create statement */}
            {activeSubTab === 'ddl' && (
              <div className="relative">
                <span className="text-[9px] uppercase font-bold text-slate-400 block mb-2 font-mono">
                  MySQL 8.0+ / InnoDB storage structure syntax code
                </span>
                
                {/* DDL Code Box */}
                <pre className="p-4 bg-slate-950 text-slate-300 font-mono text-xs rounded-xl border border-slate-800 overflow-x-auto leading-relaxed select-all">
                  <code>{selectedTable.ddl}</code>
                </pre>
              </div>
            )}

            {/* High level scaling strategies for 1,000,000 users */}
            {activeSubTab === 'scaling' && (
              <div className="space-y-4 font-sans text-xs text-slate-600 leading-normal">
                <div className="flex items-center gap-2 border-b border-purple-100 pb-2.5 text-purple-900 font-bold">
                  <Cpu className="w-5 h-5 text-purple-600" />
                  <h4>SafarKo Scaling Blueprints for 1,000,000 Active Profiles</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-purple-50 rounded-xl leading-relaxed">
                    <h5 className="font-bold text-purple-900 mb-1">🚀 1. Database Range Partitioning</h5>
                    <p className="text-[11px] text-slate-600">
                      High-growth ledger tables like <code>trips</code> and <code>trip_status</code> gain massive performance from <strong>MySQL Dynamic Hash/Range Partitioning by Year/Month</strong>. When users exceed 1M:
                    </p>
                    <ul className="list-disc pl-4 mt-1.5 space-y-1 text-[10px] text-purple-900/80">
                      <li>Avoids re-indexing whole Tables on writes.</li>
                      <li>Limits table scans strictly to active calendar periods.</li>
                    </ul>
                  </div>

                  <div className="p-3 bg-indigo-50 rounded-xl leading-relaxed">
                    <h5 className="font-bold text-indigo-900 mb-1">🏍️ 2. Spatial Indexing & Hashing</h5>
                    <p className="text-[11px] text-slate-600">
                      Kabul City coordinate mapping in the <code>drivers</code> table coordinates over millions of geolocation ticks. Utilizing <strong>MySQL Spatial POINT types</strong> with R-Tree indexes:
                    </p>
                    <ul className="list-disc pl-4 mt-1.5 space-y-1 text-[10px] text-indigo-900/80">
                      <li>Reduces coordinate distance match math from O(N) to O(log N).</li>
                      <li>Optimizes nearest driver matching inside KBL boundaries.</li>
                    </ul>
                  </div>

                  <div className="p-3 bg-amber-50 rounded-xl leading-relaxed">
                    <h5 className="font-bold text-amber-900 mb-1">💳 3. Double-Entry Transactions Lockouts</h5>
                    <p className="text-[11px] text-slate-600">
                      High user density raises lock contention on balance queries inside the <code>wallets</code> and <code>transactions</code> tables.
                    </p>
                    <ul className="list-disc pl-4 mt-1.5 space-y-1 text-[10px] text-amber-900/80">
                      <li>Uses optimistic locking with <code>version</code> stamps.</li>
                      <li>Saves raw balances from concurrent updates using SQL row lock: <code>SELECT FOR UPDATE</code>.</li>
                    </ul>
                  </div>

                  <div className="p-3 bg-blue-50 rounded-xl leading-relaxed">
                    <h5 className="font-bold text-blue-900 mb-1">🔥 4. Read/Write Decoupling</h5>
                    <p className="text-[11px] text-slate-600">
                      Separate 90% read actions (checking driver coordinates, looking at menus) from 10% write actions (booking rides, ledger deposits):
                    </p>
                    <ul className="list-disc pl-4 mt-1.5 space-y-1 text-[10px] text-blue-900/80">
                      <li>Primary server handles strict insert operations (e.g. <code>transactions</code>).</li>
                      <li>Read replica channels stream queries (e.g. historic routes profiles).</li>
                    </ul>
                  </div>
                </div>

                <div className="bg-slate-900 text-slate-300 p-3.5 rounded-xl border font-mono text-[10px] leading-relaxed flex items-center gap-2">
                  <Server className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <div>
                    <strong>AWS RDS/Google Cloud SQL Config recommendation:</strong> Utilize db.m5.4xlarge or db.r5.2xlarge with SSD storage, set <code>innodb_buffer_pool_size</code> to 75% of machine RAM, and pool connection channels using ProxySQL or pgPool to scale seamlessly!
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Quick specs footer bar */}
          <div className="bg-slate-50 px-5 py-3 border-t border-gray-100 flex justify-between items-center text-[10px] font-mono text-gray-500">
            <span>InnoDB storage engine active</span>
            <span>UTF-8 mb4 encoding enabled</span>
            <span>Relational Integrity Enforced</span>
          </div>

        </div>

      </div>

      {/* 4. Complete Scalability Strategy Paper (Bento section) */}
      <div className="bg-white p-6 border border-gray-100 rounded-2xl shadow-sm space-y-5">
        <div className="flex items-center gap-2 text-[#0D47A1] font-bold border-b border-gray-100 pb-3">
          <Server className="w-5 h-5 text-[#00C853]" />
          <h3>SafarKo Scalability Architecture Whitepaper (1 Million Users Target)</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-600 leading-normal">
          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 flex items-center gap-1.5"><PhoneCall className="w-3.5 h-3.5 text-blue-600" /> OTP Verification & Throttling</h4>
            <p className="text-[11px] leading-relaxed">
              SMS gateways (e.g., AWCC/Roshan API integration) charge per message payload. Scaling to millions can lead to denial-of-wallet attacks if passengers request malicious OTP sends. 
            </p>
            <p className="text-[11px] leading-relaxed">
              <strong>Architecture Fix:</strong> Implement Redis OTP retry tracking counters with sliding window throttling (max 3 sends per 10 minutes per IP/Device SIM).
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 flex items-center gap-1.5"><Landmark className="w-3.5 h-3.5 text-emerald-600" /> Double-Entry Money Integrity</h4>
            <p className="text-[11px] leading-relaxed">
              When processing millions of system commissions, floats and standard calculations can result in money slippage.
            </p>
            <p className="text-[11px] leading-relaxed">
              <strong>Architecture Fix:</strong> All financial entries in <code>wallets</code>, <code>transactions</code>, and <code>commissions</code> tables enforce strict <code>DECIMAL(12, 2)</code> mapping inside transactions. Standard updates utilize algebraic SQL parameters rather than client-state overwrites: <code>balance = balance + amount</code>.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 flex items-center gap-1.5"><Compass className="w-3.5 h-3.5 text-purple-600" /> Spatial Proximity Search optimizations</h4>
            <p className="text-[11px] leading-relaxed">
              Periodical client telemetry polling for active motorcycle coordinates generates high write operations on database systems.
            </p>
            <p className="text-[11px] leading-relaxed">
              <strong>Architecture Fix:</strong> Dynamic coordinate heartbeats do not write to MySQL directly. They are cached in memory (<strong>Redis GEOADD/GEORADIUS</strong> pipelines). MySQL coordinates inside the <code>drivers</code> table are only updated at the conclusion or initiation of trip states.
            </p>
          </div>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-gray-200 text-[11px] text-gray-500 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-2 font-mono">
            <Info className="w-4.5 h-4.5 text-[#00C853] flex-shrink-0" />
            <span>Developer Tip: Copy DDL scripts to execute table templates inside your local phpMyAdmin or MySQL server safely.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
