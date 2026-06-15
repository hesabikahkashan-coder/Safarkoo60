import React, { useState } from 'react';
import { laravelFiles, CodeFile } from '../data/laravelCode';
import { flutterFiles } from '../data/flutterCode';
import { deploymentGuides, GuideStep } from '../data/deploymentGuide';
import { 
  Terminal, Folder, FileCode, Check, Copy, Search, 
  BookOpen, HelpCircle, Shield, ArrowDownToLine, RefreshCw 
} from 'lucide-react';

export const CodeExporter: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'laravel' | 'flutter' | 'deployment'>('laravel');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [copiedText, setCopiedText] = useState(false);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const getFilteredLaravelFiles = () => {
    return laravelFiles.filter(f => 
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      f.path.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const getFilteredFlutterFiles = () => {
    return flutterFiles.filter(f => 
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      f.path.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const getFilteredGuides = () => {
    return deploymentGuides.filter(g => 
      g.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      g.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const currentLaravelList = getFilteredLaravelFiles();
  const currentFlutterList = getFilteredFlutterFiles();
  const currentGuidesList = getFilteredGuides();

  return (
    <div className="bg-slate-900 text-slate-100 rounded-3xl overflow-hidden border border-slate-800 shadow-xl flex flex-col h-[700px] w-full max-w-7xl mx-auto">
      
      {/* 1. Header Toolbar Console */}
      <div className="bg-slate-950 p-5 border-b border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold font-mono text-[#00C853] flex items-center gap-2">
            <Terminal className="w-5 h-5" />
            SafarKo Code Center & Boilerplate Engine
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Production-ready complete source structure for Laravel 12 API, Flutter RTL, MySQL Migrations and Security protocols
          </p>
        </div>

        {/* Global search input */}
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search filenames / instructions..."
            value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); setSelectedFileIndex(0); }}
            className="w-full bg-slate-900 pl-9 pr-4 py-1.5 rounded-full border border-slate-700 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#00C853] transition-colors"
          />
        </div>
      </div>

      {/* 2. Horizontal Tech Stack tabs */}
      <div className="flex bg-slate-950/40 border-b border-slate-800 p-1.5 gap-2 text-xs font-sans">
        <button
          onClick={() => { setActiveTab('laravel'); setSelectedFileIndex(0); }}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === 'laravel'
              ? 'bg-[#0D47A1] text-white font-bold'
              : 'text-slate-400 hover:bg-slate-800/50'
          }`}
        >
          <Folder className="w-4 h-4 text-[#00C853]" />
          <span>Laravel 12 Backend API</span>
        </button>
        <button
          onClick={() => { setActiveTab('flutter'); setSelectedFileIndex(0); }}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === 'flutter'
              ? 'bg-[#00C853] text-white font-bold'
              : 'text-slate-400 hover:bg-slate-800/50'
          }`}
        >
          <Folder className="w-4 h-4 text-blue-400" />
          <span>Flutter Mobile App RTL</span>
        </button>
        <button
          onClick={() => { setActiveTab('deployment'); setSelectedFileIndex(0); }}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === 'deployment'
              ? 'bg-purple-800 text-white font-bold'
              : 'text-slate-400 hover:bg-slate-800/50'
          }`}
        >
          <BookOpen className="w-4 h-4 text-purple-400" />
          <span>Security & Nginx Guides</span>
        </button>
      </div>

      {/* 3. Lateral File browser and active Code preview */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left column: file browser index */}
        <div className="w-64 md:w-80 bg-slate-950/80 border-r border-slate-800 overflow-y-auto p-4 space-y-2 select-none">
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#00C853] block mb-2 font-mono">
            {activeTab === 'laravel' ? 'Laravel structure' : activeTab === 'flutter' ? 'Flutter project files' : 'Deployment list'}
          </span>

          {activeTab === 'laravel' && (
            currentLaravelList.length === 0 ? (
              <p className="text-xs text-slate-500">No matching files found.</p>
            ) : (
              currentLaravelList.map((file, idx) => (
                <button
                  key={idx}
                  onClick={() => { setSelectedFileIndex(idx); setCopiedText(false); }}
                  className={`w-full text-left p-2.5 rounded-xl block text-xs cursor-pointer transition-colors ${
                    selectedFileIndex === idx
                      ? 'bg-[#0D47A1]/20 border border-[#0D47A1] text-white font-bold'
                      : 'border border-transparent text-slate-400 hover:bg-slate-800/30'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-[#00C853] flex-shrink-0" />
                    <span className="truncate">{file.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 leading-normal block mt-1 truncate font-mono">{file.path}</span>
                </button>
              ))
            )
          )}

          {activeTab === 'flutter' && (
            currentFlutterList.length === 0 ? (
              <p className="text-xs text-slate-500">No matching files found.</p>
            ) : (
              currentFlutterList.map((file, idx) => (
                <button
                  key={idx}
                  onClick={() => { setSelectedFileIndex(idx); setCopiedText(false); }}
                  className={`w-full text-left p-2.5 rounded-xl block text-xs cursor-pointer transition-colors ${
                    selectedFileIndex === idx
                      ? 'bg-[#00C853]/15 border border-[#00C853] text-white font-bold'
                      : 'border border-transparent text-slate-400 hover:bg-slate-800/30'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-blue-400 flex-shrink-0" />
                    <span className="truncate">{file.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 leading-normal block mt-1 truncate font-mono">{file.path}</span>
                </button>
              ))
            )
          )}

          {activeTab === 'deployment' && (
            currentGuidesList.length === 0 ? (
              <p className="text-xs text-slate-500">No matching criteria found.</p>
            ) : (
              currentGuidesList.map((step, idx) => (
                <button
                  key={idx}
                  onClick={() => { setSelectedFileIndex(idx); setCopiedText(false); }}
                  className={`w-full text-left p-2.5 rounded-xl block text-xs cursor-pointer transition-colors ${
                    selectedFileIndex === idx
                      ? 'bg-purple-900/20 border border-purple-800 text-white font-bold'
                      : 'border border-transparent text-slate-400 hover:bg-slate-800/30'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-purple-400 flex-shrink-0" />
                    <span className="truncate">{step.title}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1 uppercase font-mono font-semibold">{step.category}</span>
                </button>
              ))
            )
          )}
        </div>

        {/* Right column: syntax text block preview */}
        <div className="flex-1 bg-slate-900 p-5 overflow-y-auto flex flex-col justify-between h-full">
          <div>
            {/* Header info about highlighted file */}
            {activeTab === 'laravel' && currentLaravelList[selectedFileIndex] && (
              <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-4">
                <div>
                  <h4 className="text-sm font-bold text-white font-mono">{currentLaravelList[selectedFileIndex].name}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">{currentLaravelList[selectedFileIndex].description}</p>
                </div>
                <button
                  onClick={() => handleCopy(currentLaravelList[selectedFileIndex].code)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedText ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedText ? 'Copied code!' : 'Copy snippet'}</span>
                </button>
              </div>
            )}

            {activeTab === 'flutter' && currentFlutterList[selectedFileIndex] && (
              <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-4">
                <div>
                  <h4 className="text-sm font-bold text-white font-mono">{currentFlutterList[selectedFileIndex].name}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">{currentFlutterList[selectedFileIndex].description}</p>
                </div>
                <button
                  onClick={() => handleCopy(currentFlutterList[selectedFileIndex].code)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedText ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedText ? 'Copied code!' : 'Copy snippet'}</span>
                </button>
              </div>
            )}

            {activeTab === 'deployment' && currentGuidesList[selectedFileIndex] && (
              <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-4">
                <div>
                  <h4 className="text-sm font-bold text-white font-mono">{currentGuidesList[selectedFileIndex].title}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">{currentGuidesList[selectedFileIndex].description}</p>
                </div>
                {currentGuidesList[selectedFileIndex].codeBlock && (
                  <button
                    onClick={() => handleCopy(currentGuidesList[selectedFileIndex].codeBlock || '')}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedText ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedText ? 'Copied block!' : 'Copy configuration'}</span>
                  </button>
                )}
              </div>
            )}

            {/* Rendered content */}
            <div className="font-mono text-xs overflow-x-auto bg-slate-950 p-4 rounded-2xl border border-slate-800/80 leading-relaxed text-slate-300">
              {activeTab === 'laravel' && currentLaravelList[selectedFileIndex] && (
                <pre><code>{currentLaravelList[selectedFileIndex].code}</code></pre>
              )}

              {activeTab === 'flutter' && currentFlutterList[selectedFileIndex] && (
                <pre><code>{currentFlutterList[selectedFileIndex].code}</code></pre>
              )}

              {activeTab === 'deployment' && currentGuidesList[selectedFileIndex] && (
                <div>
                  {currentGuidesList[selectedFileIndex].commands && (
                    <div className="mb-4">
                      <span className="text-[10px] text-purple-400 font-bold block mb-2 uppercase tracking-wide">Terminal Execution commands</span>
                      <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-slate-200 font-mono">
                        {currentGuidesList[selectedFileIndex].commands?.map((cmd, cIdx) => (
                          <div key={cIdx} className="flex gap-2">
                            <span className="text-slate-600 select-none">$</span>
                            <span className="text-slate-300">{cmd}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {currentGuidesList[selectedFileIndex].codeBlock && (
                    <div>
                      <span className="text-[10px] text-purple-400 font-bold block mb-2 uppercase tracking-wide">Configuration blueprint code</span>
                      <pre className="bg-slate-900/40 p-3 rounded-lg border border-slate-800 text-slate-300"><code>{currentGuidesList[selectedFileIndex].codeBlock}</code></pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
