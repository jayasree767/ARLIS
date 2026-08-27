import React from 'react';
import { UserRole } from '../../types/index.js';
import { 
  ShieldAlert, 
  User, 
  Truck, 
  Radio, 
  Hospital as HospitalIcon, 
  Sliders, 
  Wifi, 
  WifiOff, 
  Play, 
  RotateCcw,
  Sparkles,
  Zap
} from 'lucide-react';

interface HeaderProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  isOnline: boolean;
  lowBandwidthMode: boolean;
  onToggleLowBandwidth: () => void;
  onLaunchDemoScenario: () => void;
  onResetDemo: () => void;
  activeEmergenciesCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  onRoleChange,
  isOnline,
  lowBandwidthMode,
  onToggleLowBandwidth,
  onLaunchDemoScenario,
  onResetDemo,
  activeEmergenciesCount
}) => {
  const roles: Array<{ id: UserRole; label: string; icon: any }> = [
    { id: 'PATIENT', label: 'Patient / Citizen', icon: User },
    { id: 'RESPONDER', label: 'Ambulance Unit', icon: Truck },
    { id: 'DISPATCHER', label: 'Control Dispatch', icon: Radio },
    { id: 'HOSPITAL', label: 'Hospital Triage', icon: HospitalIcon },
    { id: 'ADMIN', label: 'GIS Ops', icon: Sliders }
  ];

  return (
    <header className="bg-[#050505] border-b border-white/15 text-white sticky top-0 z-50 select-none">
      {/* Top Banner / Brand & Global Controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        {/* Logo & Tagline */}
        <div className="flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center font-black">
            <ShieldAlert className="w-5 h-5 text-black" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <span className="text-xl sm:text-2xl font-black tracking-[-0.04em] uppercase text-white font-sans">
                ARLIS
              </span>
              <div className="px-2.5 py-0.5 border border-white/20 rounded-full text-[9px] font-bold uppercase tracking-[0.2em] text-white/80">
                Spatial Intelligence 2026
              </div>
            </div>
            <p className="text-[11px] uppercase tracking-[0.15em] text-white/50 font-medium hidden sm:block">
              Rural Last-Mile Approach • Chebrolu Cluster
            </p>
          </div>
        </div>

        {/* Global Action Bar */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Interactive Demo Launcher Button */}
          <button
            onClick={onLaunchDemoScenario}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white hover:bg-white/90 text-black font-black text-[11px] uppercase tracking-wider transition-all transform active:scale-95 cursor-pointer shadow-sm"
            title="Launch Interactive Master Scenario (Guntur/Chebrolu rural rescue)"
          >
            <Play className="w-3 h-3 fill-black" />
            <span>Demo Walkthrough</span>
          </button>

          {/* Reset button */}
          <button
            onClick={onResetDemo}
            className="px-3 py-1.5 rounded-full border border-white/20 hover:border-white/40 text-white/70 hover:text-white transition cursor-pointer text-[11px] uppercase tracking-wider flex items-center gap-1.5"
            title="Reset system state to initial"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden md:inline">Reset</span>
          </button>

          {/* Low Bandwidth Toggle */}
          <button
            onClick={onToggleLowBandwidth}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] uppercase tracking-wider font-bold transition cursor-pointer ${
              lowBandwidthMode
                ? 'border-amber-400 bg-amber-400/10 text-amber-400'
                : 'border-white/20 text-white/60 hover:text-white hover:border-white/40'
            }`}
            title="Low Bandwidth Mode for 2G/3G rural networks"
          >
            <Zap className={`w-3 h-3 ${lowBandwidthMode ? 'text-amber-400 fill-amber-400' : 'text-white/60'}`} />
            <span className="hidden sm:inline">2G Mode</span>
          </button>

          {/* Live Status Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/20 bg-white/5 text-[11px] uppercase tracking-wider">
            {isOnline ? (
              <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                <Wifi className="w-3 h-3" />
                <span className="hidden lg:inline text-[10px]">Live Sync</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-amber-400 font-bold">
                <WifiOff className="w-3 h-3" />
                <span className="text-[10px]">Offline</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Role Navigation Bar */}
      <div className="border-t border-white/10 px-4 sm:px-6 py-2 bg-[#090909]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 overflow-x-auto no-scrollbar">
          <nav className="flex items-center gap-1.5 sm:gap-2">
            <span className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] hidden md:inline mr-2">
              PORTAL:
            </span>
            {roles.map(r => {
              const Icon = r.icon;
              const isActive = currentRole === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => onRoleChange(r.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-white text-black font-black shadow-md'
                      : 'text-white/60 hover:text-white border border-white/10 hover:border-white/30 bg-white/5'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-black' : 'text-white/60'}`} />
                  <span>{r.label}</span>
                  {r.id === 'DISPATCHER' && activeEmergenciesCount > 0 && (
                    <span className={`px-1.5 py-0.2 rounded-full font-black text-[9px] ${
                      isActive ? 'bg-black text-white' : 'bg-red-600 text-white'
                    }`}>
                      {activeEmergenciesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="text-[10px] uppercase tracking-[0.2em] text-white/40 hidden lg:flex items-center gap-2 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-white/80"></span>
            <span>Guntur — Chebrolu Rural (AP)</span>
          </div>
        </div>
      </div>
    </header>
  );
};
