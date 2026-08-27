import React, { useState } from 'react';
import { 
  EmergencyRecord, 
  Landmark, 
  RoadSegment, 
  Ambulance, 
  Hospital 
} from '../../types/index.js';
import { ArlisMap } from '../map/ArlisMap.js';
import { 
  updateEmergencyStatus, 
  submitFeedback 
} from '../../services/api.js';
import { 
  Truck, 
  Navigation, 
  Phone, 
  MapPin, 
  AlertTriangle, 
  CheckCircle2, 
  Footprints, 
  Radio, 
  ShieldCheck, 
  Clock, 
  ChevronRight, 
  Send,
  MessageSquare,
  Sparkles,
  Layers
} from 'lucide-react';

interface ResponderViewProps {
  activeEmergency: EmergencyRecord | null;
  onEmergencyUpdated: (emergency: EmergencyRecord) => void;
  landmarks: Landmark[];
  roads: RoadSegment[];
  ambulances: Ambulance[];
  hospitals: Hospital[];
  lowBandwidthMode: boolean;
}

export const ResponderView: React.FC<ResponderViewProps> = ({
  activeEmergency,
  onEmergencyUpdated,
  landmarks,
  roads,
  ambulances,
  hospitals,
  lowBandwidthMode
}) => {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackState, setFeedbackState] = useState({
    location_accurate: true,
    landmark_accurate: true,
    route_accurate: true,
    road_accessible: true,
    actual_approach_distance: 72,
    notes: 'Landmark descriptions (behind school, water tank) were accurate. Footpath clear.'
  });
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  // Quick radio messages to patient
  const quickMessages = [
    'Ambulance approaching village. Please turn on your outside porch light.',
    'Please send one family member to the ambulance approach point near the water tank.',
    'Paramedic on foot with trauma kit now walking along the footpath towards House #17.'
  ];

  const handleStatusUpdate = async (newStatus: string) => {
    if (!activeEmergency) return;
    try {
      const updated = await updateEmergencyStatus(activeEmergency.emergency_id, newStatus, undefined, 'Ambulance Responder AP-07');
      onEmergencyUpdated(updated);
      if (newStatus === 'COMPLETED') {
        setShowFeedbackModal(true);
      }
    } catch (err) {
      console.error('Failed to update emergency status:', err);
    }
  };

  const handleSendQuickMessage = (msg: string) => {
    alert(`[RADIO MESSAGE SENT TO PATIENT]: "${msg}"`);
  };

  const handleSubmitFeedback = async () => {
    if (!activeEmergency) return;
    setIsSubmittingFeedback(true);
    try {
      await submitFeedback({
        emergency_id: activeEmergency.emergency_id,
        responder_id: 'PARAMEDIC_AP07_108',
        ...feedbackState
      });
      setShowFeedbackModal(false);
      alert('Responder feedback submitted to ARLIS Learning System!');
    } catch (err) {
      console.error('Feedback submit failed:', err);
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  if (!activeEmergency) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4 text-center space-y-6 font-sans">
        <div className="w-20 h-20 rounded-full bg-[#121212] border border-white/20 text-white/60 mx-auto flex items-center justify-center shadow-xl">
          <Truck className="w-10 h-10 text-white" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">
            NO ACTIVE EMERGENCY ASSIGNED
          </h2>
          <p className="text-white/60 text-xs max-w-md mx-auto leading-relaxed">
            Unit is in STANDBY at Chebrolu Base Station. When an emergency is dispatched by Control, live navigation and last-mile approach guidance will appear here.
          </p>
        </div>
      </div>
    );
  }

  const approachPoint = activeEmergency.approach_point || activeEmergency.selected_candidate?.approach_point;
  const routeSteps = activeEmergency.route?.steps || [];
  const distanceKm = activeEmergency.route ? (activeEmergency.route.distance_meters / 1000).toFixed(1) : '4.8';
  const etaMins = activeEmergency.route ? Math.round(activeEmergency.route.eta_seconds / 60) : 11;
  const assignedAmb = activeEmergency.assigned_ambulance || ambulances[0];

  return (
    <div className="max-w-7xl mx-auto py-4 px-3 sm:px-6 space-y-4 font-sans text-white">
      {/* Tactical Status Banner */}
      <div className="bg-[#0a0a0a] text-white p-4 sm:p-5 rounded-2xl shadow-xl border border-white/20 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-white text-black flex items-center justify-center font-black text-lg shadow-lg">
            🚑
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-black text-sm tracking-wider text-white bg-white/10 px-2 py-0.5 rounded border border-white/15">
                {activeEmergency.emergency_id}
              </span>
              <span className="bg-red-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                {activeEmergency.severity}
              </span>
              <span className="bg-white text-black text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                {activeEmergency.status.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-xs text-white/70 mt-1 uppercase tracking-wider font-semibold">
              PATIENT: <b className="text-white">{activeEmergency.patient_name}</b> // {activeEmergency.chief_complaint}
            </p>
          </div>
        </div>

        {/* Tactical ETA & Metrics */}
        <div className="flex items-center gap-5 text-xs">
          <div className="text-right">
            <span className="text-[9px] uppercase font-black tracking-widest text-white/50 block">Distance</span>
            <span className="text-base font-black text-white font-mono">{distanceKm} KM</span>
          </div>
          <div className="text-right pl-4 border-l border-white/15">
            <span className="text-[9px] uppercase font-black tracking-widest text-white/50 block">Estimated ETA</span>
            <span className="text-2xl font-black text-white font-mono tracking-tight">{etaMins} MINS</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Tactical Navigation & GIS Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Turn-by-Turn & Approach Vector Guide */}
        <div className="lg:col-span-5 space-y-4">
          {/* Last-Mile Approach Point Intelligence Card */}
          <div className="bg-[#121212] border border-white/20 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                <span>🛑</span>
                <span>Ambulance Stop Vector</span>
              </span>
              <span className="bg-white text-black font-black text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full font-mono">
                WALK {approachPoint?.walking_distance_meters || 72}M
              </span>
            </div>

            <div className="text-xs space-y-2">
              <p className="font-bold text-white uppercase tracking-wide">
                {approachPoint?.road_name || 'Second Street Culvert'}
              </p>
              <div className="bg-[#181818] p-3 rounded-xl border border-white/10 text-[11px] space-y-1.5 text-white/80">
                <p className="font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Access Constraint:</span>
                </p>
                <p className="text-white/70 leading-relaxed font-normal">
                  Vehicle road narrows to <b>2.8 meters unpaved</b> past the blue water tank. Park ambulance at culvert. Carry portable trauma kit on foot along school backyard footpath.
                </p>
              </div>
            </div>
          </div>

          {/* Turn-by-Turn Routing List */}
          <div className="bg-[#0a0a0a] p-4 sm:p-5 rounded-2xl shadow-xl border border-white/15 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-black text-white text-xs uppercase tracking-widest flex items-center gap-2">
                <Navigation className="w-4 h-4 text-white" />
                <span>Turn-by-Turn Route ({routeSteps.length} Steps)</span>
              </h3>
              <span className="text-[10px] text-white/50 font-mono uppercase tracking-wider">
                {distanceKm} km
              </span>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {routeSteps.map((step, idx) => {
                const isWalking = step.is_last_mile_walk || step.road_type === 'FOOTPATH';
                const isCurrent = activeStepIndex === idx;

                return (
                  <div
                    key={idx}
                    onClick={() => setActiveStepIndex(idx)}
                    className={`p-3 rounded-xl border transition cursor-pointer text-xs space-y-1 ${
                      isCurrent
                        ? 'bg-white text-black border-white shadow-lg'
                        : isWalking
                        ? 'bg-[#181818] border-amber-500/40 text-white'
                        : 'bg-[#121212] border-white/15 text-white/80 hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5 ${
                          isCurrent
                            ? 'bg-black text-white'
                            : isWalking
                            ? 'bg-amber-400 text-black'
                            : 'bg-white/10 text-white/80'
                        }`}>
                          {idx + 1}
                        </span>
                        <span className="font-bold text-[11px] leading-snug">
                          {step.instruction}
                        </span>
                      </div>
                      {step.distance_meters > 0 && (
                        <span className={`text-[10px] font-mono shrink-0 ${isCurrent ? 'text-black/70' : 'text-white/50'}`}>
                          {step.distance_meters}m
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Patient Intercom & Messages */}
          <div className="bg-[#0a0a0a] p-4 rounded-2xl shadow-xl border border-white/15 space-y-3">
            <h4 className="font-black text-xs uppercase tracking-widest text-white flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-white" />
                <span>Patient Intercom:</span>
              </span>
              <a
                href={`tel:${activeEmergency.patient_phone || '+919849288712'}`}
                className="flex items-center gap-1 text-white font-black text-[10px] uppercase tracking-wider hover:underline"
              >
                <Phone className="w-3 h-3" />
                <span>Call</span>
              </a>
            </h4>

            <div className="space-y-2">
              {quickMessages.map((qm, i) => (
                <button
                  key={i}
                  onClick={() => handleSendQuickMessage(qm)}
                  className="w-full text-left p-2.5 bg-[#121212] hover:bg-white hover:text-black text-[11px] text-white/80 rounded-xl border border-white/15 transition flex items-center justify-between gap-2 cursor-pointer font-medium"
                >
                  <span className="truncate">{qm}</span>
                  <Send className="w-3.5 h-3.5 shrink-0 opacity-60" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Tactical Live GIS Map & Mission Control Status Bar */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-[#0a0a0a] p-4 rounded-2xl shadow-xl border border-white/15 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-white text-xs uppercase tracking-widest flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-white" />
                <span>Tactical GIS Navigation View</span>
              </h3>
              <div className="flex items-center gap-2 text-[10px] text-white/60 font-mono uppercase tracking-wider">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-white"></span>
                  <span>Unit: {assignedAmb.vehicle_number}</span>
                </span>
              </div>
            </div>

            <ArlisMap
              center={[
                approachPoint?.latitude || 16.1971,
                approachPoint?.longitude || 80.5314
              ]}
              zoom={17}
              emergency={activeEmergency}
              landmarks={landmarks}
              roads={roads}
              ambulances={ambulances}
              hospitals={hospitals}
              lowBandwidthMode={lowBandwidthMode}
              height="440px"
            />
          </div>

          {/* Mission Status State Machine Controller */}
          <div className="bg-[#0a0a0a] text-white p-5 rounded-2xl shadow-xl border border-white/20 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-xs font-black text-white uppercase tracking-widest">
                Mission Execution Controller
              </span>
              <span className="text-[10px] text-white/60 font-mono uppercase tracking-wider">
                State: {activeEmergency.status}
              </span>
            </div>

            {/* Transition Action Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <button
                onClick={() => handleStatusUpdate('AMBULANCE_EN_ROUTE')}
                className={`py-2.5 px-3 rounded-full text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-1 cursor-pointer ${
                  activeEmergency.status === 'AMBULANCE_EN_ROUTE'
                    ? 'bg-white text-black shadow-lg'
                    : 'bg-[#141414] text-white/70 border border-white/15 hover:border-white'
                }`}
              >
                <span>1. En Route</span>
              </button>

              <button
                onClick={() => handleStatusUpdate('AMBULANCE_ARRIVED_APPROACH')}
                className={`py-2.5 px-3 rounded-full text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-1 cursor-pointer ${
                  activeEmergency.status === 'AMBULANCE_ARRIVED_APPROACH'
                    ? 'bg-white text-black shadow-lg'
                    : 'bg-[#141414] text-white/70 border border-white/15 hover:border-white'
                }`}
              >
                <span>2. At Stop</span>
              </button>

              <button
                onClick={() => handleStatusUpdate('PATIENT_REACHED')}
                className={`py-2.5 px-3 rounded-full text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-1 cursor-pointer ${
                  activeEmergency.status === 'PATIENT_REACHED'
                    ? 'bg-white text-black shadow-lg'
                    : 'bg-[#141414] text-white/70 border border-white/15 hover:border-white'
                }`}
              >
                <span>3. Contact</span>
              </button>

              <button
                onClick={() => handleStatusUpdate('PATIENT_TRANSPORTING')}
                className={`py-2.5 px-3 rounded-full text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-1 cursor-pointer ${
                  activeEmergency.status === 'PATIENT_TRANSPORTING'
                    ? 'bg-white text-black shadow-lg'
                    : 'bg-[#141414] text-white/70 border border-white/15 hover:border-white'
                }`}
              >
                <span>4. Transport</span>
              </button>

              <button
                onClick={() => handleStatusUpdate('HOSPITAL_ARRIVED')}
                className={`py-2.5 px-3 rounded-full text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-1 cursor-pointer ${
                  activeEmergency.status === 'HOSPITAL_ARRIVED'
                    ? 'bg-white text-black shadow-lg'
                    : 'bg-[#141414] text-white/70 border border-white/15 hover:border-white'
                }`}
              >
                <span>5. Hospital</span>
              </button>

              <button
                onClick={() => handleStatusUpdate('COMPLETED')}
                className="py-2.5 px-3 rounded-full text-xs font-black uppercase tracking-wider bg-white hover:bg-white/90 text-black transition flex items-center justify-center gap-1 cursor-pointer shadow-lg"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>6. Complete</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Post-Emergency Learning & Feedback Modal */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#0a0a0a] text-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-white/20">
            <div className="flex items-center justify-between pb-3 border-b border-white/15">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center font-black">
                  ✓
                </span>
                <div>
                  <h3 className="font-black text-sm uppercase tracking-wide text-white">
                    ARLIS Learning System: Post-Incident Feedback
                  </h3>
                  <p className="text-xs text-white/60 font-mono">Incident // {activeEmergency.emergency_id}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <p className="text-white/70 leading-relaxed">
                Help ARLIS refine future rural landmark extraction and road accessibility weights.
              </p>

              <div className="space-y-2.5 bg-[#121212] p-4 rounded-xl border border-white/15">
                <label className="flex items-center justify-between cursor-pointer text-white/80 font-bold uppercase tracking-wider text-[10px]">
                  <span>Location Pin Accuracy</span>
                  <input
                    type="checkbox"
                    checked={feedbackState.location_accurate}
                    onChange={e => setFeedbackState(prev => ({ ...prev, location_accurate: e.target.checked }))}
                    className="rounded accent-white cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer text-white/80 font-bold uppercase tracking-wider text-[10px]">
                  <span>Landmark (School & Tank) Verified</span>
                  <input
                    type="checkbox"
                    checked={feedbackState.landmark_accurate}
                    onChange={e => setFeedbackState(prev => ({ ...prev, landmark_accurate: e.target.checked }))}
                    className="rounded accent-white cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer text-white/80 font-bold uppercase tracking-wider text-[10px]">
                  <span>Approach Point Safe to Park</span>
                  <input
                    type="checkbox"
                    checked={feedbackState.road_accessible}
                    onChange={e => setFeedbackState(prev => ({ ...prev, road_accessible: e.target.checked }))}
                    className="rounded accent-white cursor-pointer"
                  />
                </label>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-white/60 block mb-1">
                  Actual Walked Distance (meters):
                </label>
                <input
                  type="number"
                  value={feedbackState.actual_approach_distance}
                  onChange={e => setFeedbackState(prev => ({ ...prev, actual_approach_distance: parseFloat(e.target.value) }))}
                  className="w-full px-3 py-2 bg-[#121212] border border-white/20 rounded-xl text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-white/60 block mb-1">
                  Responder Field Notes:
                </label>
                <textarea
                  rows={2}
                  value={feedbackState.notes}
                  onChange={e => setFeedbackState(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full p-2.5 bg-[#121212] border border-white/20 rounded-xl text-xs text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/15">
              <button
                onClick={() => setShowFeedbackModal(false)}
                className="px-4 py-2 rounded-full border border-white/20 hover:border-white text-white/70 hover:text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Skip
              </button>
              <button
                onClick={handleSubmitFeedback}
                disabled={isSubmittingFeedback}
                className="px-5 py-2.5 rounded-full bg-white hover:bg-white/90 text-black text-xs font-black uppercase tracking-widest transition shadow cursor-pointer"
              >
                {isSubmittingFeedback ? 'Saving...' : 'Save to Learning Loop'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
