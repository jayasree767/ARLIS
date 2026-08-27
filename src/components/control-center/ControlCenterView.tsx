import React, { useState } from 'react';
import { 
  EmergencyRecord, 
  Landmark, 
  RoadSegment, 
  Ambulance, 
  Hospital, 
  AnalyticsSummary 
} from '../../types/index.js';
import { ArlisMap } from '../map/ArlisMap.js';
import { 
  dispatchAmbulance, 
  updateEmergencyStatus 
} from '../../services/api.js';
import { 
  Radio, 
  ShieldAlert, 
  MapPin, 
  Truck, 
  Hospital as HospitalIcon, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  ChevronRight, 
  Send, 
  Sparkles, 
  Layers, 
  TrendingUp, 
  Activity, 
  Zap,
  Phone,
  BarChart3
} from 'lucide-react';

interface ControlCenterViewProps {
  emergencies: EmergencyRecord[];
  activeEmergencyId: string | null;
  onSelectEmergency: (id: string) => void;
  onEmergencyUpdated: (emergency: EmergencyRecord) => void;
  landmarks: Landmark[];
  roads: RoadSegment[];
  ambulances: Ambulance[];
  hospitals: Hospital[];
  analytics: AnalyticsSummary | null;
  lowBandwidthMode: boolean;
}

export const ControlCenterView: React.FC<ControlCenterViewProps> = ({
  emergencies,
  activeEmergencyId,
  onSelectEmergency,
  onEmergencyUpdated,
  landmarks,
  roads,
  ambulances,
  hospitals,
  analytics,
  lowBandwidthMode
}) => {
  const [selectedAmbulanceId, setSelectedAmbulanceId] = useState<string>('');
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>('');
  const [isDispatching, setIsDispatching] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const activeEmergency = emergencies.find(e => e.emergency_id === activeEmergencyId) || emergencies[0] || null;

  const filteredEmergencies = emergencies.filter(e => {
    if (filterStatus === 'ALL') return true;
    if (filterStatus === 'ACTIVE') return !['COMPLETED', 'CANCELLED'].includes(e.status);
    if (filterStatus === 'COMPLETED') return e.status === 'COMPLETED';
    return true;
  });

  const handleDispatch = async () => {
    if (!activeEmergency) return;
    setIsDispatching(true);
    try {
      const updated = await dispatchAmbulance(activeEmergency.emergency_id, {
        ambulance_id: selectedAmbulanceId || undefined,
        hospital_id: selectedHospitalId || undefined
      });
      onEmergencyUpdated(updated);
      alert(`Ambulance dispatched for Incident ${activeEmergency.emergency_id}!`);
    } catch (err) {
      console.error('Dispatch failed:', err);
    } finally {
      setIsDispatching(false);
    }
  };

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'CRITICAL': return 'bg-red-600 text-white';
      case 'HIGH': return 'bg-amber-500 text-black font-black';
      case 'MEDIUM': return 'bg-white/20 text-white font-bold';
      default: return 'bg-white/10 text-white/70 font-medium';
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-4 px-3 sm:px-6 space-y-4 font-sans text-white">
      {/* Top Operations KPI Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-[#0a0a0a] text-white p-4 rounded-2xl border border-white/15 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] uppercase font-black tracking-widest text-white/50 block">Active Incidents</span>
            <span className="text-2xl font-black text-red-500 block font-mono tracking-tight">
              {emergencies.filter(e => !['COMPLETED', 'CANCELLED'].includes(e.status)).length}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center font-bold text-lg border border-white/15">
            🚨
          </div>
        </div>

        <div className="bg-[#0a0a0a] text-white p-4 rounded-2xl border border-white/15 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] uppercase font-black tracking-widest text-white/50 block">Available Fleet</span>
            <span className="text-2xl font-black text-white block font-mono tracking-tight">
              {ambulances.filter(a => a.status === 'AVAILABLE').length} / {ambulances.length}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center font-bold text-lg border border-white/15">
            🚑
          </div>
        </div>

        <div className="bg-[#0a0a0a] text-white p-4 rounded-2xl border border-white/15 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] uppercase font-black tracking-widest text-white/50 block">Location Confidence</span>
            <span className="text-2xl font-black text-white block font-mono tracking-tight">
              {analytics?.avg_location_confidence || 91}%
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center font-bold text-lg border border-white/15">
            🎯
          </div>
        </div>

        <div className="bg-[#0a0a0a] text-white p-4 rounded-2xl border border-white/15 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] uppercase font-black tracking-widest text-white/50 block">Avg Walk Distance</span>
            <span className="text-2xl font-black text-white block font-mono tracking-tight">
              {analytics?.avg_last_mile_distance_meters || 72}M
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center font-bold text-lg border border-white/15">
            🚶
          </div>
        </div>
      </div>

      {/* Main Grid: Incident Feed, Central Map, and Incident Intelligence Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Live Emergency Feed */}
        <div className="lg:col-span-3 space-y-3">
          <div className="bg-[#0a0a0a] p-4 rounded-2xl shadow-xl border border-white/15 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="font-black text-white text-xs uppercase tracking-widest flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-red-500 animate-pulse" />
                <span>Queue ({filteredEmergencies.length})</span>
              </h3>
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                className="text-[10px] bg-[#141414] border border-white/20 rounded-full px-2.5 py-1 text-white font-bold uppercase tracking-wider"
              >
                <option value="ALL">All</option>
                <option value="ACTIVE">Active</option>
                <option value="COMPLETED">Done</option>
              </select>
            </div>

            {/* Incidents Scroll list */}
            <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
              {filteredEmergencies.map(em => {
                const isSelected = em.emergency_id === activeEmergency?.emergency_id;
                const conf = em.confirmed_location?.confidence || em.selected_candidate?.confidence || 85;

                return (
                  <div
                    key={em.emergency_id}
                    onClick={() => onSelectEmergency(em.emergency_id)}
                    className={`p-3 rounded-xl border transition cursor-pointer text-xs space-y-1.5 ${
                      isSelected
                        ? 'bg-white text-black border-white shadow-xl'
                        : 'bg-[#121212] hover:bg-[#181818] border-white/15 text-white/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="font-mono font-black text-[11px] truncate tracking-wider">
                        {em.emergency_id}
                      </span>
                      <span className={`px-2 py-0.5 text-[9px] font-black rounded-full uppercase tracking-wider ${getSeverityBadge(em.severity)}`}>
                        {em.severity}
                      </span>
                    </div>

                    <p className={`text-[11px] font-bold truncate uppercase tracking-tight ${isSelected ? 'text-black' : 'text-white'}`}>
                      {em.patient_name}
                    </p>
                    <p className={`text-[10px] truncate ${isSelected ? 'text-black/70' : 'text-white/60'}`}>
                      {em.chief_complaint}
                    </p>

                    <div className={`flex items-center justify-between text-[10px] pt-1.5 border-t ${isSelected ? 'border-black/10' : 'border-white/10'}`}>
                      <span className={`font-mono font-bold ${isSelected ? 'text-black' : 'text-white/70'}`}>
                        Conf: {conf}%
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                        isSelected ? 'bg-black text-white' : 'bg-white/10 text-white/80'
                      }`}>
                        {em.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Center Column: Live GIS Operational Map */}
        <div className="lg:col-span-5 space-y-3">
          <div className="bg-[#0a0a0a] p-4 rounded-2xl shadow-xl border border-white/15 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="font-black text-white text-xs uppercase tracking-widest flex items-center gap-2">
                <MapPin className="w-4 h-4 text-white" />
                <span>Geospatial Operations Canvas</span>
              </h3>
              <span className="text-[10px] text-white/60 font-mono uppercase tracking-wider">
                {activeEmergency ? activeEmergency.emergency_id : 'Chebrolu Cluster'}
              </span>
            </div>

            <ArlisMap
              center={[
                activeEmergency?.confirmed_location?.latitude || activeEmergency?.raw_gps?.latitude || 16.1974,
                activeEmergency?.confirmed_location?.longitude || activeEmergency?.raw_gps?.longitude || 80.5312
              ]}
              zoom={16}
              emergency={activeEmergency}
              landmarks={landmarks}
              roads={roads}
              ambulances={ambulances}
              hospitals={hospitals}
              lowBandwidthMode={lowBandwidthMode}
              height="580px"
            />
          </div>
        </div>

        {/* Right Column: Detailed Emergency Intelligence Record & Dispatch Controller */}
        <div className="lg:col-span-4 space-y-3">
          {activeEmergency ? (
            <div className="bg-[#0a0a0a] p-5 rounded-2xl shadow-xl border border-white/15 space-y-4 max-h-[640px] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-white/15">
                <div>
                  <h3 className="font-black text-sm uppercase tracking-wide text-white">
                    Incident Intelligence Record
                  </h3>
                  <span className="font-mono text-xs text-white/60">{activeEmergency.emergency_id}</span>
                </div>
                <span className="bg-red-600 text-white font-black text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  {activeEmergency.severity}
                </span>
              </div>

              {/* Patient Info */}
              <div className="bg-[#121212] p-3.5 rounded-xl border border-white/15 text-xs space-y-1.5">
                <p className="font-bold text-white uppercase tracking-wide">
                  PATIENT: {activeEmergency.patient_name} ({activeEmergency.patient_phone})
                </p>
                <p className="text-white/80">{activeEmergency.chief_complaint}</p>
                <p className="text-white/50 text-[10px] font-mono">
                  LOGGED: {new Date(activeEmergency.created_at).toLocaleTimeString()}
                </p>
              </div>

              {/* AI Natural Language Interpretation Entity Box */}
              {activeEmergency.ai_interpretation && (
                <div className="bg-[#141414] p-3.5 rounded-xl border border-white/20 text-xs space-y-2">
                  <p className="font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                    <span>AI Location Extraction ({activeEmergency.ai_interpretation.detected_language.toUpperCase()}):</span>
                  </p>
                  <p className="text-white/80 italic text-[11px] bg-[#1a1a1a] p-2.5 rounded-lg border border-white/10">
                    "{activeEmergency.natural_language_description}"
                  </p>
                  <div className="bg-[#101010] p-2.5 rounded-lg text-[10px] space-y-1 text-white/70 border border-white/10">
                    <p><b>Extracted Landmarks:</b> {activeEmergency.ai_interpretation.extracted_landmarks.join(', ')}</p>
                    <p><b>Spatial Relations:</b> {activeEmergency.ai_interpretation.relationships.map(r => `${r.relation} ${r.reference}`).join(', ')}</p>
                    {activeEmergency.ai_interpretation.road_reference && (
                      <p><b>Road Reference:</b> {activeEmergency.ai_interpretation.road_reference}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Confidence Score & Evidence Breakdown */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider">
                  <span className="text-white/70">Confidence:</span>
                  <span className="text-white font-mono text-sm">
                    {activeEmergency.confirmed_location?.confidence || activeEmergency.selected_candidate?.confidence || 91}%
                  </span>
                </div>
                <div className="w-full bg-[#181818] rounded-full h-2 overflow-hidden border border-white/15">
                  <div 
                    className="bg-white h-full rounded-full transition-all" 
                    style={{ width: `${activeEmergency.confirmed_location?.confidence || activeEmergency.selected_candidate?.confidence || 91}%` }}
                  />
                </div>
              </div>

              {/* Last Mile Approach Card */}
              {activeEmergency.approach_point && (
                <div className="bg-[#121212] p-3 rounded-xl border border-white/20 text-xs space-y-1 text-white">
                  <p className="font-black uppercase tracking-wider flex items-center gap-1.5">
                    <span>🛑</span>
                    <span>Ambulance Approach Stopping Point:</span>
                  </p>
                  <p className="text-[11px] text-white/80 font-bold">
                    {activeEmergency.approach_point.road_name}
                  </p>
                  <p className="text-white/60 text-[11px]">
                    Last-Mile Footpath Distance: <b className="text-white">{activeEmergency.approach_point.walking_distance_meters}m</b>
                  </p>
                </div>
              )}

              {/* Dispatch Action Section */}
              <div className="space-y-3 pt-3 border-t border-white/15">
                <h4 className="font-black text-xs uppercase tracking-widest text-white">
                  Assign Ambulance & Trauma Center:
                </h4>

                <div>
                  <label className="text-[10px] uppercase font-black tracking-widest text-white/50 block mb-1">
                    Select Ambulance:
                  </label>
                  <select
                    value={selectedAmbulanceId || activeEmergency.assigned_ambulance_id || ''}
                    onChange={e => setSelectedAmbulanceId(e.target.value)}
                    className="w-full text-xs p-2.5 bg-[#121212] border border-white/20 rounded-xl text-white font-medium"
                  >
                    {ambulances.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.call_sign} ({a.vehicle_number}) • {a.status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-black tracking-widest text-white/50 block mb-1">
                    Designated Trauma Centre:
                  </label>
                  <select
                    value={selectedHospitalId || activeEmergency.assigned_hospital_id || ''}
                    onChange={e => setSelectedHospitalId(e.target.value)}
                    className="w-full text-xs p-2.5 bg-[#121212] border border-white/20 rounded-xl text-white font-medium"
                  >
                    {hospitals.map(h => (
                      <option key={h.id} value={h.id}>
                        {h.name} • {h.trauma_level.replace('_', ' ')} ({h.available_icu_beds} ICU Beds)
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleDispatch}
                  disabled={isDispatching}
                  className="w-full py-3 rounded-full bg-white hover:bg-white/90 text-black font-black text-xs uppercase tracking-widest shadow-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Truck className="w-4 h-4" />
                  <span>{isDispatching ? 'Transmitting Dispatch...' : 'Confirm & Dispatch Fleet'}</span>
                </button>
              </div>

              {/* Timeline Events */}
              <div className="space-y-2 pt-3 border-t border-white/15">
                <h4 className="font-black text-xs uppercase tracking-widest text-white/80 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-white/60" />
                  <span>Incident Timeline</span>
                </h4>
                <div className="space-y-2.5 max-h-40 overflow-y-auto pr-1">
                  {activeEmergency.timeline.map((event) => (
                    <div key={event.id} className="text-[11px] border-l-2 border-white/30 pl-3 py-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white uppercase tracking-tight">{event.title}</span>
                        <span className="text-[9px] text-white/40 font-mono">
                          {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-white/60 text-[10px]">{event.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#0a0a0a] p-8 rounded-2xl shadow-xl border border-white/15 text-center text-white/50 text-xs">
              Select an incident from the queue to view full intelligence details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
