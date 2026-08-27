import React, { useState, useEffect, useCallback } from 'react';
import { 
  UserRole, 
  EmergencyRecord, 
  Landmark, 
  RoadSegment, 
  Ambulance, 
  Hospital, 
  AnalyticsSummary 
} from './types/index.js';
import { 
  fetchEmergencies, 
  fetchLandmarks, 
  fetchRoads, 
  fetchAmbulances, 
  fetchHospitals, 
  fetchAnalytics, 
  subscribeToEvents,
  createEmergency,
  analyzeEmergencyLocation,
  confirmEmergencyLocation,
  dispatchAmbulance,
  updateEmergencyStatus
} from './services/api.js';

import { Header } from './components/common/Header.js';
import { PatientView } from './components/patient/PatientView.js';
import { ResponderView } from './components/responder/ResponderView.js';
import { ControlCenterView } from './components/control-center/ControlCenterView.js';
import { HospitalView } from './components/hospital/HospitalView.js';
import { AdminView } from './components/admin/AdminView.js';
import { ScenarioGuideModal } from './components/demo/ScenarioGuideModal.js';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('PATIENT');
  const [emergencies, setEmergencies] = useState<EmergencyRecord[]>([]);
  const [activeEmergencyId, setActiveEmergencyId] = useState<string | null>(null);
  
  const [landmarks, setLandmarks] = useState<Landmark[]>([]);
  const [roads, setRoads] = useState<RoadSegment[]>([]);
  const [ambulances, setAmbulances] = useState<Ambulance[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);

  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [lowBandwidthMode, setLowBandwidthMode] = useState<boolean>(false);
  const [isScenarioModalOpen, setIsScenarioModalOpen] = useState<boolean>(false);
  const [scenarioStep, setScenarioStep] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load all initial state
  const loadData = useCallback(async () => {
    try {
      const [emList, lmList, rdList, ambList, hospList, anData] = await Promise.all([
        fetchEmergencies(),
        fetchLandmarks(),
        fetchRoads(),
        fetchAmbulances(),
        fetchHospitals(),
        fetchAnalytics()
      ]);

      setEmergencies(emList);
      if (emList.length > 0 && !activeEmergencyId) {
        setActiveEmergencyId(emList[0].emergency_id);
      }
      setLandmarks(lmList);
      setRoads(rdList);
      setAmbulances(ambList);
      setHospitals(hospList);
      setAnalytics(anData);
      setIsOnline(true);
    } catch (err) {
      console.warn('Initial data load warning:', err);
      setIsOnline(false);
    } finally {
      setIsLoading(false);
    }
  }, [activeEmergencyId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Real-time Server-Sent Events (SSE) listener
  useEffect(() => {
    const unsubscribe = subscribeToEvents((event, data) => {
      console.log(`[SSE EVENT: ${event}]`, data);
      setIsOnline(true);

      if (event === 'emergency.created') {
        setEmergencies(prev => {
          const exists = prev.some(e => e.emergency_id === data.emergency_id);
          return exists ? prev : [data, ...prev];
        });
        setActiveEmergencyId(data.emergency_id);
      } else if (
        event === 'location.analyzed' || 
        event === 'location.confirmed' || 
        event === 'location.updated' ||
        event === 'ambulance.assigned' ||
        event === 'emergency.status_updated'
      ) {
        setEmergencies(prev => 
          prev.map(e => e.emergency_id === data.emergency_id ? data : e)
        );
      } else if (event === 'ambulance.location_updated') {
        setAmbulances(prev => 
          prev.map(a => a.id === data.id ? data : a)
        );
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Update a single emergency in local state
  const handleEmergencyUpdated = (updated: EmergencyRecord) => {
    setEmergencies(prev => {
      const idx = prev.findIndex(e => e.emergency_id === updated.emergency_id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return [updated, ...prev];
    });
    setActiveEmergencyId(updated.emergency_id);
  };

  // Find currently active emergency
  const activeEmergency = emergencies.find(e => e.emergency_id === activeEmergencyId) || emergencies[0] || null;

  // Execute steps of the Master Demo Scenario
  const handleExecuteScenarioStep = async (step: number) => {
    setScenarioStep(step);
    try {
      if (step === 1) {
        // Step 1: Patient triggers emergency
        setCurrentRole('PATIENT');
        const em = await createEmergency({
          patient_name: 'Srinivasa Rao',
          patient_phone: '+91 98492 88712',
          severity: 'HIGH',
          chief_complaint: 'Severe chest pain and shortness of breath',
          latitude: 16.1974,
          longitude: 80.5310,
          accuracy: 28
        });
        handleEmergencyUpdated(em);
      } else if (step === 2) {
        // Step 2: Natural Language description
        setCurrentRole('PATIENT');
        if (activeEmergency) {
          const em = await analyzeEmergencyLocation(activeEmergency.emergency_id, {
            description: 'My house is behind the government school, near the blue water tank, second street from the canal road.',
            selected_landmark_ids: ['lm-gnt-001', 'lm-gnt-002']
          });
          handleEmergencyUpdated(em);
        }
      } else if (step === 3) {
        // Step 3: Confirm Candidate A
        setCurrentRole('PATIENT');
        if (activeEmergency) {
          const candidateId = activeEmergency.candidate_locations[0]?.id || 'cand-1';
          const em = await confirmEmergencyLocation(activeEmergency.emergency_id, {
            candidate_id: candidateId
          });
          handleEmergencyUpdated(em);
        }
      } else if (step === 4) {
        // Step 4: Dispatch Ambulance from Control Center
        setCurrentRole('DISPATCHER');
        if (activeEmergency) {
          const em = await dispatchAmbulance(activeEmergency.emergency_id, {
            ambulance_id: 'amb-gnt-108-01',
            hospital_id: 'hosp-gnt-ggu'
          });
          handleEmergencyUpdated(em);
        }
      } else if (step === 5) {
        // Step 5: Responder views approach navigation
        setCurrentRole('RESPONDER');
        if (activeEmergency) {
          const em = await updateEmergencyStatus(activeEmergency.emergency_id, 'AMBULANCE_EN_ROUTE', 'Ambulance en route to Chebrolu rural approach point.', 'Responder');
          handleEmergencyUpdated(em);
        }
      } else if (step === 6) {
        // Step 6: Patient tracking instructions
        setCurrentRole('PATIENT');
      } else if (step === 7) {
        // Step 7: Hospital Reception & Triage Intake
        setCurrentRole('HOSPITAL');
      } else if (step === 8) {
        // Step 8: Mission Completed & Learning Feedback
        setCurrentRole('RESPONDER');
        if (activeEmergency) {
          const em = await updateEmergencyStatus(activeEmergency.emergency_id, 'COMPLETED', 'Mission completed. Patient safely handed over to GGH Guntur.', 'Responder');
          handleEmergencyUpdated(em);
        }
      }
    } catch (err) {
      console.error(`Failed to execute scenario step ${step}:`, err);
    }
  };

  // Reset entire system to fresh demo state
  const handleResetDemo = async () => {
    setIsLoading(true);
    await loadData();
    setIsLoading(false);
    alert('ARLIS demo state refreshed!');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col antialiased selection:bg-white selection:text-black">
      {/* Top Navigation & Role Bar */}
      <Header
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        isOnline={isOnline}
        lowBandwidthMode={lowBandwidthMode}
        onToggleLowBandwidth={() => setLowBandwidthMode(!lowBandwidthMode)}
        onLaunchDemoScenario={() => setIsScenarioModalOpen(true)}
        onResetDemo={handleResetDemo}
        activeEmergenciesCount={emergencies.filter(e => !['COMPLETED', 'CANCELLED'].includes(e.status)).length}
      />

      {/* Main Role-Based View Container */}
      <main className="flex-1 pb-12">
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full border-2 border-white/20 border-t-white animate-spin mx-auto"></div>
              <div className="space-y-1">
                <p className="font-black text-xs uppercase tracking-[0.2em] text-white">Initializing ARLIS Engine</p>
                <p className="text-[11px] text-white/50 tracking-wider">Loading rural spatial knowledge graph...</p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {currentRole === 'PATIENT' && (
              <PatientView
                activeEmergency={activeEmergency}
                onEmergencyUpdated={handleEmergencyUpdated}
                landmarks={landmarks}
                roads={roads}
                ambulances={ambulances}
                hospitals={hospitals}
                lowBandwidthMode={lowBandwidthMode}
              />
            )}

            {currentRole === 'RESPONDER' && (
              <ResponderView
                activeEmergency={activeEmergency}
                onEmergencyUpdated={handleEmergencyUpdated}
                landmarks={landmarks}
                roads={roads}
                ambulances={ambulances}
                hospitals={hospitals}
                lowBandwidthMode={lowBandwidthMode}
              />
            )}

            {currentRole === 'DISPATCHER' && (
              <ControlCenterView
                emergencies={emergencies}
                activeEmergencyId={activeEmergencyId}
                onSelectEmergency={setActiveEmergencyId}
                onEmergencyUpdated={handleEmergencyUpdated}
                landmarks={landmarks}
                roads={roads}
                ambulances={ambulances}
                hospitals={hospitals}
                analytics={analytics}
                lowBandwidthMode={lowBandwidthMode}
              />
            )}

            {currentRole === 'HOSPITAL' && (
              <HospitalView
                emergencies={emergencies}
                hospitals={hospitals}
                onEmergencyUpdated={handleEmergencyUpdated}
              />
            )}

            {currentRole === 'ADMIN' && (
              <AdminView
                landmarks={landmarks}
                roads={roads}
                analytics={analytics}
                onLandmarkUpdated={loadData}
              />
            )}
          </>
        )}
      </main>

      {/* Interactive Scenario Walkthrough Guide Modal */}
      <ScenarioGuideModal
        isOpen={isScenarioModalOpen}
        onClose={() => setIsScenarioModalOpen(false)}
        onSelectRole={setCurrentRole}
        onExecuteStep={handleExecuteScenarioStep}
        currentStep={scenarioStep}
      />
    </div>
  );
}
