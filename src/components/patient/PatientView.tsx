import React, { useState, useEffect } from 'react';
import { 
  EmergencyRecord, 
  Landmark, 
  RoadSegment, 
  Ambulance, 
  Hospital, 
  CandidateLocation 
} from '../../types/index.js';
import { ArlisMap } from '../map/ArlisMap.js';
import { 
  createEmergency, 
  analyzeEmergencyLocation, 
  confirmEmergencyLocation, 
  uploadEmergencyPhoto,
  fetchLandmarks,
  fetchRoads
} from '../../services/api.js';
import { 
  ShieldAlert, 
  MapPin, 
  Mic, 
  MicOff, 
  Camera, 
  CheckCircle2, 
  AlertTriangle, 
  Phone, 
  Navigation, 
  Sparkles, 
  Crosshair, 
  Lightbulb, 
  RefreshCw, 
  Layers, 
  Clock, 
  Share2, 
  Info,
  Volume2
} from 'lucide-react';

interface PatientViewProps {
  activeEmergency: EmergencyRecord | null;
  onEmergencyUpdated: (emergency: EmergencyRecord) => void;
  landmarks: Landmark[];
  roads: RoadSegment[];
  ambulances: Ambulance[];
  hospitals: Hospital[];
  lowBandwidthMode: boolean;
}

export const PatientView: React.FC<PatientViewProps> = ({
  activeEmergency,
  onEmergencyUpdated,
  landmarks,
  roads,
  ambulances,
  hospitals,
  lowBandwidthMode
}) => {
  const [patientName, setPatientName] = useState('Srinivasa Rao');
  const [patientPhone, setPatientPhone] = useState('+91 98492 88712');
  const [chiefComplaint, setChiefComplaint] = useState('Severe chest pain and shortness of breath');
  const [isLocating, setIsLocating] = useState(false);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(activeEmergency?.raw_gps?.accuracy || 28);
  
  // Natural language description state
  const [descriptionText, setDescriptionText] = useState(activeEmergency?.natural_language_description || '');
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [selectedLandmarkIds, setSelectedLandmarkIds] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isManualPinning, setIsManualPinning] = useState(false);
  const [manualCoords, setManualCoords] = useState<[number, number] | null>(null);

  // Suggested bilingual quick description presets
  const sampleDescriptions = [
    {
      lang: 'en',
      label: 'Behind School + Water Tank (Chebrolu)',
      text: 'My house is behind the government school, near the blue water tank, second street from the canal road.'
    },
    {
      lang: 'te',
      label: 'తెలుగు: స్కూల్ వెనకాల (Telugu description)',
      text: 'మా ఇల్లు ప్రభుత్వ పాఠశాల వెనకాల ఉంది, నీళ్ల ట్యాంకు దగ్గర, కాలువ రోడ్డు నుంచి రెండో గల్లీ.'
    },
    {
      lang: 'en',
      label: 'Near Temple + Bridge',
      text: 'Our house is beside Sri Anjaneya Swamy temple, 100 meters after the canal bridge.'
    }
  ];

  // Acquire GPS on trigger
  const handleTriggerEmergency = async () => {
    setIsLocating(true);

    // Realistic rural GPS simulation or browser Geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          // If browser location is far away, we snap to our rural cluster for realistic emergency simulation
          const lat = position.coords.latitude || 16.1974;
          const lng = position.coords.longitude || 80.5310;
          const acc = Math.round(position.coords.accuracy || 28);

          setGpsAccuracy(acc);
          setIsLocating(false);

          const newEmergency = await createEmergency({
            patient_name: patientName,
            patient_phone: patientPhone,
            severity: 'HIGH',
            chief_complaint: chiefComplaint,
            latitude: lat,
            longitude: lng,
            accuracy: acc
          });
          onEmergencyUpdated(newEmergency);
        },
        async (error) => {
          console.warn('Geolocation failed or denied, using simulated rural GPS coordinates:', error);
          const simLat = 16.1974;
          const simLng = 80.5310;
          const simAcc = 28;

          setGpsAccuracy(simAcc);
          setIsLocating(false);

          const newEmergency = await createEmergency({
            patient_name: patientName,
            patient_phone: patientPhone,
            severity: 'HIGH',
            chief_complaint: chiefComplaint,
            latitude: simLat,
            longitude: simLng,
            accuracy: simAcc
          });
          onEmergencyUpdated(newEmergency);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      setIsLocating(false);
      const newEmergency = await createEmergency({
        patient_name: patientName,
        patient_phone: patientPhone,
        severity: 'HIGH',
        chief_complaint: chiefComplaint,
        latitude: 16.1974,
        longitude: 80.5310,
        accuracy: 28
      });
      onEmergencyUpdated(newEmergency);
    }
  };

  // Run AI & GIS location analysis
  const handleAnalyzeLocation = async (overrideText?: string) => {
    if (!activeEmergency) return;
    setIsAnalyzing(true);
    try {
      const textToUse = overrideText || descriptionText;
      const updated = await analyzeEmergencyLocation(activeEmergency.emergency_id, {
        description: textToUse,
        selected_landmark_ids: selectedLandmarkIds
      });
      onEmergencyUpdated(updated);
    } catch (err) {
      console.error('Analysis failed:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Toggle landmark selection
  const toggleLandmarkSelection = (id: string) => {
    setSelectedLandmarkIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  // Confirm selected candidate
  const handleConfirmCandidate = async (candidateId: string) => {
    if (!activeEmergency) return;
    try {
      const updated = await confirmEmergencyLocation(activeEmergency.emergency_id, {
        candidate_id: candidateId,
        manual_lat: manualCoords ? manualCoords[0] : undefined,
        manual_lng: manualCoords ? manualCoords[1] : undefined
      });
      onEmergencyUpdated(updated);
    } catch (err) {
      console.error('Confirmation failed:', err);
    }
  };

  // Simulated Voice Input
  const handleVoiceInput = () => {
    if (isRecordingVoice) {
      setIsRecordingVoice(false);
      return;
    }

    setIsRecordingVoice(true);
    // Voice recognition simulation
    setTimeout(() => {
      setIsRecordingVoice(false);
      const recognized = 'My house is behind the government school, near the blue water tank, second street from the canal road.';
      setDescriptionText(recognized);
      handleAnalyzeLocation(recognized);
    }, 2200);
  };

  // Photo upload & CV analyzer
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeEmergency) return;

    setIsUploadingPhoto(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      setPhotoPreview(event.target?.result as string);
      try {
        const updated = await uploadEmergencyPhoto(activeEmergency.emergency_id, base64);
        onEmergencyUpdated(updated);
      } catch (err) {
        console.error('Photo analysis failed:', err);
      } finally {
        setIsUploadingPhoto(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Click on map to adjust pin
  const handleMapLocationSelect = (lat: number, lng: number) => {
    if (isManualPinning && activeEmergency) {
      setManualCoords([lat, lng]);
      setIsManualPinning(false);
    }
  };

  // GPS Accuracy Badge helper
  const getGpsQuality = (acc: number) => {
    if (acc <= 10) return { label: 'High Accuracy', color: 'text-white bg-white/10 border-white/30' };
    if (acc <= 30) return { label: 'Moderate Accuracy (Rural)', color: 'text-amber-300 bg-amber-400/10 border-amber-400/30' };
    return { label: 'Low Accuracy / Weak Signal', color: 'text-red-300 bg-red-400/10 border-red-400/30' };
  };

  // 1. Initial State: Simple high-contrast emergency trigger screen
  if (!activeEmergency) {
    return (
      <div className="max-w-lg mx-auto py-8 px-4 sm:px-6 font-sans">
        <div className="bg-[#0a0a0a] rounded-3xl shadow-2xl border border-white/20 overflow-hidden text-center p-6 sm:p-10 space-y-8">
          {/* Emergency Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/10 text-white font-black text-[10px] tracking-[0.25em] uppercase border border-white/20">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
            ARLIS // RURAL EMERGENCY RESPONSE
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-[-0.04em]">
              NEED HELP NOW?
            </h2>
            <p className="text-white/60 text-xs sm:text-sm font-normal max-w-sm mx-auto leading-relaxed">
              Trigger 1-touch emergency dispatch. ARLIS fuses GPS, landmarks, and road geometry to pin your exact location.
            </p>
          </div>

          {/* Large Accessible Emergency Button */}
          <div className="py-4">
            <button
              onClick={handleTriggerEmergency}
              disabled={isLocating}
              className="w-48 h-48 sm:w-56 sm:h-56 mx-auto rounded-full bg-white hover:bg-white/90 text-black font-black text-2xl sm:text-3xl shadow-2xl border-4 border-white/30 active:scale-95 transition flex flex-col items-center justify-center gap-2 cursor-pointer group"
            >
              <ShieldAlert className="w-14 h-14 sm:w-16 sm:h-16 text-black group-hover:scale-110 transition" />
              <span className="tracking-tight uppercase">{isLocating ? 'LOCATING' : 'SOS DISPATCH'}</span>
              <span className="text-[10px] font-bold text-black/70 tracking-widest uppercase font-mono">
                {isLocating ? 'Measuring GPS...' : '1-Touch Trigger'}
              </span>
            </button>
          </div>

          {/* Pre-fill Patient Details */}
          <div className="bg-[#121212] p-5 rounded-2xl text-left text-xs space-y-4 border border-white/15">
            <p className="font-black text-white uppercase tracking-wider text-[11px] flex items-center justify-between">
              <span>Patient Contact Profile</span>
              <span className="text-white/40 font-mono text-[9px]">OPTIONAL</span>
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-white/50 text-[9px] uppercase font-black tracking-widest block mb-1">Patient Name</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={e => setPatientName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1a1a1a] border border-white/20 rounded-lg text-xs text-white placeholder-white/30 focus:outline-none focus:border-white font-medium"
                />
              </div>
              <div>
                <label className="text-white/50 text-[9px] uppercase font-black tracking-widest block mb-1">Phone Number</label>
                <input
                  type="text"
                  value={patientPhone}
                  onChange={e => setPatientPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1a1a1a] border border-white/20 rounded-lg text-xs text-white placeholder-white/30 focus:outline-none focus:border-white font-mono"
                />
              </div>
            </div>
            <div>
              <label className="text-white/50 text-[9px] uppercase font-black tracking-widest block mb-1">Chief Medical Complaint</label>
              <input
                type="text"
                value={chiefComplaint}
                onChange={e => setChiefComplaint(e.target.value)}
                className="w-full px-3 py-2 bg-[#1a1a1a] border border-white/20 rounded-lg text-xs text-white placeholder-white/30 focus:outline-none focus:border-white font-medium"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Active Emergency: Step-by-Step Location Refinement & Live Responder Tracking
  const isConfirmed = activeEmergency.status !== 'CREATED' && activeEmergency.status !== 'GPS_ACQUIRED' && activeEmergency.status !== 'LOCATION_ANALYZED';
  const selectedCandidate = activeEmergency.selected_candidate || activeEmergency.candidate_locations[0];
  const gpsQuality = getGpsQuality(gpsAccuracy || 28);

  return (
    <div className="max-w-5xl mx-auto py-4 px-3 sm:px-6 space-y-4 font-sans text-white">
      {/* Emergency Header Banner */}
      <div className="bg-[#0a0a0a] text-white p-4 sm:p-5 rounded-2xl shadow-xl border border-white/20 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center font-black text-lg">
            🚨
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-black text-sm tracking-wider bg-white/10 px-2 py-0.5 rounded border border-white/20">
                {activeEmergency.emergency_id}
              </span>
              <span className="bg-white text-black text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                {activeEmergency.status.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-xs text-white/70 mt-1 uppercase tracking-wider font-semibold">
              {activeEmergency.patient_name} // {activeEmergency.chief_complaint}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-right">
            <span className="text-[9px] uppercase font-black tracking-widest text-white/50 block">Spatial Fix</span>
            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border inline-block uppercase tracking-wider ${gpsQuality.color}`}>
              ±{gpsAccuracy}m • {gpsQuality.label}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Interactive GIS Map */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-[#0a0a0a] p-4 rounded-2xl shadow-xl border border-white/15 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-white text-xs uppercase tracking-widest flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-white" />
                <span>Emergency Location Intelligence Map</span>
              </h3>
              <span className="text-[10px] text-white/50 uppercase font-mono tracking-widest">
                Sector // Chebrolu
              </span>
            </div>

            <ArlisMap
              center={[
                activeEmergency.confirmed_location?.latitude || selectedCandidate?.latitude || 16.1974,
                activeEmergency.confirmed_location?.longitude || selectedCandidate?.longitude || 80.5312
              ]}
              zoom={17}
              emergency={activeEmergency}
              candidateLocations={activeEmergency.candidate_locations}
              landmarks={landmarks}
              roads={roads}
              ambulances={ambulances}
              hospitals={hospitals}
              onLocationSelect={handleMapLocationSelect}
              interactivePinPlacement={isManualPinning}
              lowBandwidthMode={lowBandwidthMode}
              height="380px"
            />

            {/* Approach Vector Summary Pill */}
            {selectedCandidate?.approach_point && (
              <div className="bg-[#121212] p-3.5 rounded-xl border border-white/15 text-xs space-y-1.5">
                <div className="flex items-center justify-between font-black uppercase tracking-wider text-white">
                  <span className="flex items-center gap-1.5">
                    <span>🛑</span>
                    <span>Ambulance Stop Point:</span>
                  </span>
                  <span className="bg-white text-black px-2 py-0.5 rounded-full text-[10px] font-black">
                    {selectedCandidate.approach_point.walking_distance_meters}m walk to door
                  </span>
                </div>
                <p className="text-white/80 text-[11px] font-medium">
                  {selectedCandidate.approach_point.road_name}
                </p>
                <p className="text-white/60 text-[11px]">
                  {selectedCandidate.approach_point.last_mile_instructions[0]}
                </p>
              </div>
            )}
          </div>

          {/* Active Ambulance Tracking Card (Once Dispatched) */}
          {activeEmergency.assigned_ambulance && (
            <div className="bg-[#0a0a0a] text-white p-5 rounded-2xl shadow-xl border border-white/20 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center text-base font-black animate-pulse">
                    🚑
                  </span>
                  <div>
                    <h4 className="font-black text-sm uppercase tracking-wide text-white">
                      Ambulance En Route // {activeEmergency.assigned_ambulance.call_sign}
                    </h4>
                    <p className="text-xs text-white/60 uppercase tracking-widest font-mono">
                      {activeEmergency.assigned_ambulance.vehicle_number} • {activeEmergency.assigned_ambulance.type.replace(/_/g, ' ')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-white/50 block uppercase font-black tracking-widest">ETA</span>
                  <span className="text-2xl font-black text-white font-mono tracking-tight">
                    {Math.round((activeEmergency.route?.eta_seconds || 420) / 60)} MINS
                  </span>
                </div>
              </div>

              {/* Paramedic Actions */}
              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
                <a
                  href={`tel:${activeEmergency.assigned_ambulance.driver_phone}`}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-white hover:bg-white/90 text-black font-black text-xs uppercase tracking-wider transition cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Paramedic</span>
                </a>
                <button
                  onClick={() => alert(`Emergency ID ${activeEmergency.emergency_id} link copied!`)}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-white/20 hover:border-white text-white font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Status</span>
                </button>
              </div>

              {/* Patient Tactical Instructions */}
              <div className="bg-[#141414] p-3.5 rounded-xl border border-white/15 text-xs space-y-2 text-white/80">
                <p className="font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>Rendezvous Guidance:</span>
                </p>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-white/70">
                  <li>Turn on your outside porch light or street torch.</li>
                  <li>Send a family member to the <b>Ambulance Stopping Point (near Water Tank culvert)</b>.</li>
                  <li>Keep this phone line free so responders can reach you directly.</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: AI Location Extraction & Candidate Confirmation */}
        <div className="lg:col-span-5 space-y-4">
          {/* If NOT confirmed yet: Location Intelligence Input Options */}
          {!isConfirmed ? (
            <div className="bg-[#0a0a0a] p-5 rounded-2xl shadow-xl border border-white/15 space-y-4">
              <div className="space-y-1">
                <h3 className="font-black text-white text-sm uppercase tracking-wide flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-white" />
                  <span>Natural Language & Landmarks</span>
                </h3>
                <p className="text-white/60 text-xs leading-relaxed">
                  Describe surrounding landmarks to help ARLIS AI pin the exact house entrance.
                </p>
              </div>

              {/* Voice & Text Description Box */}
              <div className="space-y-2">
                <div className="relative">
                  <textarea
                    rows={3}
                    value={descriptionText}
                    onChange={e => setDescriptionText(e.target.value)}
                    placeholder="e.g. Behind government school, near blue water tank, second street from canal road..."
                    className="w-full p-3 text-xs bg-[#121212] border border-white/20 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white font-medium"
                  />
                  <button
                    onClick={handleVoiceInput}
                    className={`absolute bottom-2.5 right-2.5 p-2 rounded-full text-black shadow-md transition cursor-pointer ${
                      isRecordingVoice ? 'bg-red-500 text-white animate-pulse' : 'bg-white hover:bg-white/90'
                    }`}
                    title="Speak in Telugu or English"
                  >
                    {isRecordingVoice ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                </div>

                {/* Quick Presets Chips */}
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Presets:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {sampleDescriptions.map((sample, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setDescriptionText(sample.text);
                          handleAnalyzeLocation(sample.text);
                        }}
                        className="px-2.5 py-1 bg-[#141414] hover:bg-white hover:text-black border border-white/15 rounded-full text-[10px] text-white/80 font-bold uppercase tracking-wider transition text-left cursor-pointer"
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Landmark Selection Grid */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/60 flex items-center justify-between">
                  <span>Tag Nearby Landmarks:</span>
                  <span className="text-[9px] text-white/40 font-mono">TAP TO SELECT</span>
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                  {landmarks.map(lm => {
                    const isSelected = selectedLandmarkIds.includes(lm.id);
                    return (
                      <button
                        key={lm.id}
                        onClick={() => toggleLandmarkSelection(lm.id)}
                        className={`p-2 rounded-xl border text-[11px] text-left transition flex items-center gap-2 cursor-pointer ${
                          isSelected
                            ? 'bg-white text-black border-white font-black'
                            : 'bg-[#141414] border-white/15 text-white/80 hover:border-white/30'
                        }`}
                      >
                        <span className="text-xs">
                          {lm.type === 'SCHOOL' ? '🏫' : lm.type === 'WATER_TANK' ? '💧' : lm.type === 'TEMPLE' ? '🛕' : '📍'}
                        </span>
                        <span className="truncate">{lm.name.split('(')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Photo Upload with Computer Vision */}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#141414] hover:bg-white hover:text-black text-white/80 border border-white/20 text-[11px] font-bold uppercase tracking-wider cursor-pointer transition">
                  <Camera className="w-3.5 h-3.5" />
                  <span>{isUploadingPhoto ? 'Analyzing...' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>

                <button
                  onClick={() => setIsManualPinning(!isManualPinning)}
                  className={`px-3 py-2 rounded-full border text-[11px] font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 ${
                    isManualPinning
                      ? 'bg-white text-black border-white'
                      : 'bg-[#141414] text-white/80 border-white/20 hover:border-white'
                  }`}
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>{isManualPinning ? 'Tap Map to Pin' : 'Pin On Map'}</span>
                </button>
              </div>

              {/* Analyze Button */}
              <button
                onClick={() => handleAnalyzeLocation()}
                disabled={isAnalyzing}
                className="w-full py-3 rounded-full bg-white hover:bg-white/90 text-black font-black text-xs uppercase tracking-widest shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Processing AI + GIS Fusion...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Compute Candidate Locations</span>
                  </>
                )}
              </button>

              {/* Candidate Locations List */}
              {activeEmergency.candidate_locations.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white uppercase tracking-widest">
                      Candidates ({activeEmergency.candidate_locations.length})
                    </span>
                    <span className="text-[9px] text-white/50 uppercase font-mono tracking-widest">AI Evidence Breakdown</span>
                  </div>

                  {activeEmergency.candidate_locations.map((cand, idx) => {
                    const isTop = idx === 0;
                    return (
                      <div
                        key={cand.id}
                        className={`p-4 rounded-2xl border transition space-y-3 ${
                          isTop
                            ? 'bg-[#141414] border-white/40 shadow-xl ring-1 ring-white/20'
                            : 'bg-[#0f0f0f] border-white/15'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-black text-sm text-white uppercase tracking-tight block">
                              {cand.title}
                            </span>
                            <span className="text-[11px] text-white/60 font-mono">
                              Accuracy: ±{cand.estimated_accuracy_meters}m
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="px-2.5 py-1 rounded-full font-black text-xs bg-white text-black uppercase tracking-wider font-mono">
                              {cand.confidence}%
                            </span>
                          </div>
                        </div>

                        {/* Evidence Score Breakdown */}
                        <div className="grid grid-cols-3 gap-1.5 bg-[#090909] p-2.5 rounded-xl border border-white/10 text-[10px] text-white/70 font-mono">
                          <div>GPS: <b className="text-white">{cand.scores.gps_evidence}/35</b></div>
                          <div>Landmark: <b className="text-white">{cand.scores.landmark_evidence}/20</b></div>
                          <div>Road: <b className="text-white">{cand.scores.road_network_evidence}/15</b></div>
                          <div>NL: <b className="text-white">{cand.scores.nl_description_evidence}/15</b></div>
                          <div>Vision: <b className="text-white">{cand.scores.photo_evidence}/10</b></div>
                          <div>History: <b className="text-white">{cand.scores.historical_evidence}/5</b></div>
                        </div>

                        {/* Evidence bullet points */}
                        <ul className="text-[11px] text-white/70 space-y-1 list-disc list-inside">
                          {cand.evidence_summary.slice(0, 3).map((ev, i) => (
                            <li key={i}>{ev}</li>
                          ))}
                        </ul>

                        {/* Confirm Button */}
                        <button
                          onClick={() => handleConfirmCandidate(cand.id)}
                          className="w-full py-2.5 rounded-full bg-white hover:bg-white/90 text-black font-black text-xs uppercase tracking-widest shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Confirm This Location</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* If ALREADY confirmed: Live Confirmed Emergency Intelligence Card */
            <div className="bg-[#0a0a0a] p-5 rounded-2xl shadow-xl border border-white/15 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2 text-white font-black text-xs uppercase tracking-widest">
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Confirmed Location</span>
                </div>
                <span className="bg-white text-black font-black text-xs px-2.5 py-0.5 rounded-full uppercase font-mono">
                  {activeEmergency.confirmed_location?.confidence || 91}% CONFIDENCE
                </span>
              </div>

              {/* House Location & Entrance */}
              <div className="bg-[#121212] p-4 rounded-xl border border-white/15 text-xs space-y-2">
                <p className="font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                  <span>🏠</span>
                  <span>Target House Profile</span>
                </p>
                <p className="text-white/70 font-mono text-[11px]">
                  <b>Coords:</b> {activeEmergency.confirmed_location?.latitude}, {activeEmergency.confirmed_location?.longitude}
                </p>
                <p className="text-white/80">
                  <b>Entrance:</b> {selectedCandidate?.house_info?.door_color || 'Green gate, narrow path access'}
                </p>
                <p className="text-white/80">
                  <b>Sector:</b> {activeEmergency.confirmed_location?.village || 'Chebrolu'}, {activeEmergency.confirmed_location?.district || 'Guntur'}
                </p>
              </div>

              {/* Last-Mile Approach Guide */}
              <div className="bg-[#141414] p-4 rounded-xl border border-white/15 text-xs space-y-2 text-white">
                <p className="font-black uppercase tracking-wider flex items-center gap-1.5 text-white">
                  <span>🛑</span>
                  <span>Ambulance Stop Vector</span>
                </p>
                <p className="text-[11px] text-white/80 font-medium">
                  {activeEmergency.approach_point?.road_name}
                </p>
                <p className="text-[11px] text-white/70">
                  Footpath Walk: <b className="text-white">{activeEmergency.approach_point?.walking_distance_meters} meters</b> to house entrance.
                </p>
                <div className="bg-[#0a0a0a] p-3 rounded-lg border border-white/10 text-[11px] space-y-1">
                  <p className="font-black uppercase tracking-wider text-white">Tactical Instructions:</p>
                  {activeEmergency.approach_point?.instructions.map((inst, idx) => (
                    <p key={idx} className="text-white/70">• {inst}</p>
                  ))}
                </div>
              </div>

              {/* Status Timeline */}
              <div className="space-y-3 pt-2">
                <h4 className="font-black text-xs uppercase tracking-widest text-white flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-white/60" />
                  <span>Incident Timeline</span>
                </h4>
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {activeEmergency.timeline.map((event) => (
                    <div key={event.id} className="text-[11px] border-l-2 border-white/30 pl-3 py-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white uppercase tracking-wider">{event.title}</span>
                        <span className="text-[9px] text-white/50 font-mono">
                          {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-white/60 text-[10px] mt-0.5">{event.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
