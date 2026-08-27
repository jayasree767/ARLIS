import React, { useState } from 'react';
import { 
  EmergencyRecord, 
  Hospital, 
  Ambulance 
} from '../../types/index.js';
import { updateEmergencyStatus } from '../../services/api.js';
import { 
  Hospital as HospitalIcon, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Phone, 
  ShieldAlert, 
  Bed, 
  Activity, 
  Heart, 
  Radio, 
  FileText 
} from 'lucide-react';

interface HospitalViewProps {
  emergencies: EmergencyRecord[];
  hospitals: Hospital[];
  onEmergencyUpdated: (emergency: EmergencyRecord) => void;
}

export const HospitalView: React.FC<HospitalViewProps> = ({
  emergencies,
  hospitals,
  onEmergencyUpdated
}) => {
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>(hospitals[0]?.id || 'hosp-gnt-ggu');
  const currentHospital = hospitals.find(h => h.id === selectedHospitalId) || hospitals[0];

  // Incoming patients destined for this hospital or in transit
  const incomingEmergencies = emergencies.filter(e => 
    !['COMPLETED', 'CANCELLED'].includes(e.status) && 
    (e.assigned_hospital_id === currentHospital?.id || !e.assigned_hospital_id)
  );

  const handleAcknowledgeIncoming = async (emergencyId: string) => {
    try {
      const updated = await updateEmergencyStatus(
        emergencyId,
        'HOSPITAL_ARRIVED',
        'Hospital trauma desk acknowledged patient arrival. Triage intake in progress.',
        currentHospital.name
      );
      onEmergencyUpdated(updated);
      alert('Patient intake acknowledged and recorded in hospital EHR.');
    } catch (err) {
      console.error('Failed to update hospital status:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-4 px-3 sm:px-6 space-y-4 font-sans text-white">
      {/* Hospital Selector & Trauma Readiness Header */}
      <div className="bg-[#0a0a0a] text-white p-5 rounded-2xl shadow-xl border border-white/20 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-white text-black flex items-center justify-center font-black text-lg shadow-lg">
            🏥
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-black text-white uppercase tracking-tight">
                {currentHospital?.name || 'Hospital Emergency Desk'}
              </h2>
              <span className="bg-white/10 text-white font-mono text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-white/15">
                {currentHospital?.trauma_level.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-white/60 uppercase tracking-wider mt-0.5">
              {currentHospital?.address} // Phone: {currentHospital?.phone}
            </p>
          </div>
        </div>

        {/* Hospital Switcher */}
        <div className="flex items-center gap-2">
          <label className="text-[9px] uppercase font-black tracking-widest text-white/50">Facility:</label>
          <select
            value={selectedHospitalId}
            onChange={e => setSelectedHospitalId(e.target.value)}
            className="bg-[#141414] border border-white/20 text-white text-xs rounded-full px-3 py-1.5 font-bold uppercase tracking-wider"
          >
            {hospitals.map(h => (
              <option key={h.id} value={h.id}>
                {h.name} ({h.trauma_level.replace('_', ' ')})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bed & Capacity Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-[#0a0a0a] p-4 rounded-2xl border border-white/15 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black text-white/50 uppercase tracking-widest block">Available ICU Beds</span>
            <span className="text-2xl font-black text-white block font-mono tracking-tight">
              {currentHospital?.available_icu_beds || 8}
            </span>
          </div>
          <Bed className="w-8 h-8 text-white/40" />
        </div>

        <div className="bg-[#0a0a0a] p-4 rounded-2xl border border-white/15 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black text-white/50 uppercase tracking-widest block">General Beds</span>
            <span className="text-2xl font-black text-white block font-mono tracking-tight">
              {currentHospital?.available_general_beds || 45}
            </span>
          </div>
          <Activity className="w-8 h-8 text-white/40" />
        </div>

        <div className="bg-[#0a0a0a] p-4 rounded-2xl border border-white/15 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black text-white/50 uppercase tracking-widest block">24x7 Blood Bank</span>
            <span className="text-xs font-bold text-emerald-400 block mt-1 uppercase tracking-wider">
              {currentHospital?.blood_bank_available ? '✓ Fully Stocked' : 'Limited Reserves'}
            </span>
          </div>
          <Heart className="w-8 h-8 text-white/40" />
        </div>

        <div className="bg-[#0a0a0a] p-4 rounded-2xl border border-white/15 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black text-white/50 uppercase tracking-widest block">Incoming Triage</span>
            <span className="text-2xl font-black text-red-500 block font-mono tracking-tight">
              {incomingEmergencies.length}
            </span>
          </div>
          <ShieldAlert className="w-8 h-8 text-red-500/50" />
        </div>
      </div>

      {/* Incoming Patients Triage List */}
      <div className="bg-[#0a0a0a] p-5 rounded-2xl shadow-xl border border-white/15 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/15">
          <h3 className="font-black text-white text-xs uppercase tracking-widest flex items-center gap-2">
            <Radio className="w-4 h-4 text-white" />
            <span>Incoming Ambulance Intakes & Triage Board</span>
          </h3>
          <span className="text-[10px] text-white/50 font-mono uppercase tracking-wider">
            ARLIS Rural Telemetry Integration
          </span>
        </div>

        {incomingEmergencies.length === 0 ? (
          <div className="text-center py-16 text-white/40 text-xs space-y-3">
            <CheckCircle2 className="w-10 h-10 mx-auto text-white/30" />
            <p className="uppercase tracking-wider font-bold">No active incoming rural ambulances for this facility right now.</p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {incomingEmergencies.map((em) => {
              const etaMins = em.route ? Math.round(em.route.eta_seconds / 60) : 13;
              const amb = em.assigned_ambulance;

              return (
                <div
                  key={em.emergency_id}
                  className="bg-[#121212] p-5 rounded-2xl border border-white/15 shadow-lg space-y-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-black text-sm text-white">
                        {em.emergency_id}
                      </span>
                      <span className="bg-red-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        {em.severity}
                      </span>
                      <span className="bg-white text-black text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        {em.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[9px] uppercase font-black tracking-widest text-white/50">ETA to Hospital:</span>
                      <span className="text-lg font-black text-white font-mono tracking-tight">
                        {etaMins} MINS
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    {/* Patient & Complaint */}
                    <div className="space-y-1">
                      <p className="text-[9px] font-black uppercase tracking-widest text-white/40">Patient Details</p>
                      <p className="font-bold text-white uppercase tracking-tight">{em.patient_name} ({em.patient_phone})</p>
                      <p className="text-white/70">{em.chief_complaint}</p>
                    </div>

                    {/* Rural Origin Location */}
                    <div className="space-y-1">
                      <p className="text-[9px] font-black uppercase tracking-widest text-white/40">Rural Location Context</p>
                      <p className="text-white font-medium">
                        Village: {em.confirmed_location?.village || 'Chebrolu'}, {em.confirmed_location?.district || 'Guntur'}
                      </p>
                      <p className="text-white/50 text-[11px]">
                        Near: {em.ai_interpretation?.extracted_landmarks.join(', ') || 'Government School, Water Tank'}
                      </p>
                    </div>

                    {/* Ambulance In-Transit Info */}
                    <div className="space-y-1">
                      <p className="text-[9px] font-black uppercase tracking-widest text-white/40">Transporting Unit</p>
                      <p className="font-bold text-white">
                        {amb?.call_sign || 'ARLIS-108-ALPHA'} ({amb?.vehicle_number || 'AP 07 EM 1082'})
                      </p>
                      <p className="text-white/70 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-white" />
                        <span>Driver: {amb?.driver_name} ({amb?.driver_phone})</span>
                      </p>
                    </div>
                  </div>

                  {/* Hospital Preparation Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                    <div className="flex items-center gap-2 text-[11px] text-white/70">
                      <span className="w-2 h-2 rounded-full bg-white"></span>
                      <span>Trauma Bay 2 Allocated • Cardiac Team on Alert</span>
                    </div>

                    <button
                      onClick={() => handleAcknowledgeIncoming(em.emergency_id)}
                      className="px-5 py-2 rounded-full bg-white hover:bg-white/90 text-black font-black text-xs uppercase tracking-widest shadow-lg transition cursor-pointer"
                    >
                      Acknowledge Handover & Triage Intake
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
