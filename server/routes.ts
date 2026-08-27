import { Router, Request, Response } from 'express';
import { db } from './db.js';
import { 
  generateCandidateLocations, 
  calculateAmbulanceRoute, 
  rankNearestAmbulances,
  solveApproachPoint 
} from './gis.js';
import { parseLocationDescription, analyzePhotoLocation } from './ai.js';
import { rankHospitalsForEmergency } from './hospital.js';
import { 
  EmergencyRecord, 
  EmergencyStatus, 
  EmergencySeverity, 
  FeedbackRecord,
  Landmark 
} from '../src/types/index.js';

export const apiRouter = Router();

// Server-Sent Events (SSE) subscribers
const sseClients: Response[] = [];

export function broadcastEvent(eventType: string, data: any) {
  const payload = `event: ${eventType}\ndata: ${JSON.stringify(data)}\n\n`;
  for (let i = sseClients.length - 1; i >= 0; i--) {
    try {
      sseClients[i].write(payload);
    } catch {
      sseClients.splice(i, 1);
    }
  }
}

// SSE endpoint
apiRouter.get('/events', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  sseClients.push(res);
  res.write(`event: connected\ndata: {"status": "connected", "clients": ${sseClients.length}}\n\n`);

  req.on('close', () => {
    const idx = sseClients.indexOf(res);
    if (idx !== -1) sseClients.splice(idx, 1);
  });
});

// Helper to generate unique human-readable Emergency ID
function generateEmergencyId(): string {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randHex = Math.random().toString(16).substring(2, 6).toUpperCase();
  return `ARLIS-AP-GNT-${dateStr}-${randHex}`;
}

// ==================== EMERGENCIES ====================

// GET /api/emergencies
apiRouter.get('/emergencies', (req: Request, res: Response) => {
  const list = db.getAllEmergencies();
  res.json(list);
});

// GET /api/emergencies/:id
apiRouter.get('/emergencies/:id', (req: Request, res: Response) => {
  const item = db.getEmergencyById(req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Emergency not found' });
    return;
  }
  res.json(item);
});

// POST /api/emergencies
apiRouter.post('/emergencies', (req: Request, res: Response) => {
  const { 
    patient_name, 
    patient_phone, 
    severity = 'HIGH', 
    chief_complaint = 'Emergency Assistance Needed',
    latitude, 
    longitude, 
    accuracy = 25 
  } = req.body;

  const emergencyId = generateEmergencyId();
  const now = new Date().toISOString();

  const newEmergency: EmergencyRecord = {
    emergency_id: emergencyId,
    patient_id: 'pat-' + Math.random().toString(36).substring(2, 8),
    patient_name: patient_name || 'Emergency Patient',
    patient_phone: patient_phone || '+91 98480 00000',
    status: latitude ? 'GPS_ACQUIRED' : 'CREATED',
    severity: severity as EmergencySeverity,
    chief_complaint,
    created_at: now,
    updated_at: now,
    raw_gps: latitude && longitude ? {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      accuracy: parseFloat(accuracy),
      timestamp: now,
      source: 'GPS'
    } : undefined,
    candidate_locations: [],
    timeline: [
      {
        id: 't-' + Date.now(),
        status: latitude ? 'GPS_ACQUIRED' : 'CREATED',
        title: 'Emergency Triggered',
        description: latitude 
          ? `Emergency initiated. GPS acquired with ±${accuracy}m accuracy.` 
          : 'Emergency initiated. Awaiting GPS or landmark description.',
        timestamp: now,
        actor: 'Patient Mobile App'
      }
    ]
  };

  // If GPS is provided, generate initial candidate locations
  if (latitude && longitude) {
    const candidates = generateCandidateLocations({
      rawGps: { latitude: parseFloat(latitude), longitude: parseFloat(longitude), accuracy: parseFloat(accuracy) }
    });
    newEmergency.candidate_locations = candidates;
    if (candidates.length > 0) {
      newEmergency.selected_candidate = candidates[0];
    }
  }

  const created = db.createEmergency(newEmergency);
  broadcastEvent('emergency.created', created);
  res.status(201).json(created);
});

// POST /api/emergencies/:id/analyze
apiRouter.post('/emergencies/:id/analyze', async (req: Request, res: Response) => {
  const emergency = db.getEmergencyById(req.params.id);
  if (!emergency) {
    res.status(404).json({ error: 'Emergency not found' });
    return;
  }

  const { description, selected_landmark_ids } = req.body;

  let nlInterpretation = emergency.ai_interpretation;
  if (description) {
    emergency.natural_language_description = description;
    nlInterpretation = await parseLocationDescription(description);
    emergency.ai_interpretation = nlInterpretation;
  }

  const candidates = generateCandidateLocations({
    rawGps: emergency.raw_gps,
    nlInterpretation,
    selectedLandmarkIds: selected_landmark_ids,
    photoLandmarks: emergency.photo_analysis?.landmark_matches
  });

  emergency.candidate_locations = candidates;
  if (candidates.length > 0) {
    emergency.selected_candidate = candidates[0];
  }

  db.addTimelineEvent(emergency.emergency_id, {
    status: 'LOCATION_ANALYZED',
    title: 'AI + GIS Location Analyzed',
    description: `Analyzed description. Generated ${candidates.length} candidate locations. Top candidate confidence: ${candidates[0]?.confidence || 0}%.`,
    actor: 'ARLIS Intelligence Engine'
  });

  broadcastEvent('location.analyzed', emergency);
  res.json(emergency);
});

// POST /api/emergencies/:id/confirm
apiRouter.post('/emergencies/:id/confirm', (req: Request, res: Response) => {
  const emergency = db.getEmergencyById(req.params.id);
  if (!emergency) {
    res.status(404).json({ error: 'Emergency not found' });
    return;
  }

  const { candidate_id, manual_lat, manual_lng } = req.body;
  let selected = emergency.candidate_locations.find(c => c.id === candidate_id);

  if (!selected && manual_lat && manual_lng) {
    const allRoads = db.getAllRoads();
    const approach = solveApproachPoint(manual_lat, manual_lng, allRoads);
    selected = {
      id: 'cand-manual-' + Date.now(),
      title: 'Manually Refined Location',
      latitude: manual_lat,
      longitude: manual_lng,
      confidence: 94,
      estimated_accuracy_meters: 10,
      evidence_summary: ['Confirmed by user via interactive GIS pin refinement'],
      scores: {
        gps_evidence: 30,
        landmark_evidence: 18,
        road_network_evidence: 15,
        nl_description_evidence: 15,
        photo_evidence: 8,
        historical_evidence: 8
      },
      matched_landmarks: [],
      approach_point: {
        latitude: approach.latitude,
        longitude: approach.longitude,
        road_name: approach.road_name,
        walking_distance_meters: approach.walking_distance_meters,
        ambulance_stopping_point: true,
        last_mile_instructions: approach.instructions
      }
    };
  }

  if (!selected && emergency.candidate_locations.length > 0) {
    selected = emergency.candidate_locations[0];
  }

  if (selected) {
    emergency.selected_candidate = selected;
    emergency.confirmed_location = {
      latitude: selected.latitude,
      longitude: selected.longitude,
      accuracy_meters: selected.estimated_accuracy_meters,
      confidence: selected.confidence,
      source: 'GPS_AI_GIS',
      village: 'Chebrolu',
      district: 'Guntur',
      state: 'Andhra Pradesh'
    };
    emergency.approach_point = {
      latitude: selected.approach_point.latitude,
      longitude: selected.approach_point.longitude,
      road_name: selected.approach_point.road_name,
      walking_distance_meters: selected.approach_point.walking_distance_meters,
      instructions: selected.approach_point.last_mile_instructions
    };
    emergency.house_entrance = {
      latitude: selected.latitude,
      longitude: selected.longitude,
      description: selected.house_info?.door_color || 'House entrance'
    };
  }

  db.addTimelineEvent(emergency.emergency_id, {
    status: 'LOCATION_CONFIRMED',
    title: 'Location Confirmed',
    description: `Confirmed location at [${emergency.confirmed_location?.latitude}, ${emergency.confirmed_location?.longitude}] with ${emergency.confirmed_location?.confidence}% confidence. Approach point ${emergency.approach_point?.walking_distance_meters}m from house.`,
    actor: 'Patient Confirmation'
  });

  broadcastEvent('location.confirmed', emergency);
  res.json(emergency);
});

// POST /api/emergencies/:id/photo
apiRouter.post('/emergencies/:id/photo', async (req: Request, res: Response) => {
  const emergency = db.getEmergencyById(req.params.id);
  if (!emergency) {
    res.status(404).json({ error: 'Emergency not found' });
    return;
  }

  const { image_base64, mime_type = 'image/jpeg' } = req.body;
  const analysis = await analyzePhotoLocation(image_base64, mime_type);

  emergency.photo_analysis = {
    detected_features: analysis.detected_features,
    landmark_matches: analysis.landmark_matches,
    confidence: analysis.confidence
  };

  // Re-run candidate generation with visual evidence
  const candidates = generateCandidateLocations({
    rawGps: emergency.raw_gps,
    nlInterpretation: emergency.ai_interpretation,
    photoLandmarks: analysis.landmark_matches
  });

  emergency.candidate_locations = candidates;
  if (candidates.length > 0) {
    emergency.selected_candidate = candidates[0];
  }

  db.addTimelineEvent(emergency.emergency_id, {
    status: emergency.status,
    title: 'Visual Evidence Processed',
    description: `Photo analyzed: ${analysis.detected_features.slice(0, 2).join(', ')}. Matches: ${analysis.landmark_matches.join(', ')}.`,
    actor: 'ARLIS Computer Vision'
  });

  broadcastEvent('location.updated', emergency);
  res.json(emergency);
});

// POST /api/emergencies/:id/dispatch
apiRouter.post('/emergencies/:id/dispatch', (req: Request, res: Response) => {
  const emergency = db.getEmergencyById(req.params.id);
  if (!emergency) {
    res.status(404).json({ error: 'Emergency not found' });
    return;
  }

  const { ambulance_id, hospital_id } = req.body;

  let ambulance = ambulance_id ? db.getAmbulanceById(ambulance_id) : undefined;
  if (!ambulance) {
    const available = db.getAllAmbulances().filter(a => a.status === 'AVAILABLE');
    ambulance = available[0] || db.getAllAmbulances()[0];
  }

  let hospital = hospital_id ? db.getHospitalById(hospital_id) : undefined;
  if (!hospital) {
    const rankedHospitals = rankHospitalsForEmergency(
      emergency.confirmed_location?.latitude || 16.1975,
      emergency.confirmed_location?.longitude || 80.5311,
      emergency.severity
    );
    hospital = rankedHospitals[0]?.hospital;
  }

  emergency.assigned_ambulance_id = ambulance.id;
  emergency.assigned_ambulance = ambulance;
  emergency.assigned_hospital_id = hospital?.id;
  emergency.assigned_hospital = hospital;

  // Update ambulance state
  db.updateAmbulance(ambulance.id, {
    status: 'DISPATCHED',
    assigned_emergency_id: emergency.emergency_id
  });

  // Calculate route to approach point + patient
  const targetLat = emergency.confirmed_location?.latitude || 16.1975;
  const targetLng = emergency.confirmed_location?.longitude || 80.5311;
  const approachLat = emergency.approach_point?.latitude || 16.1971;
  const approachLng = emergency.approach_point?.longitude || 80.5314;

  const route = calculateAmbulanceRoute(
    ambulance.latitude,
    ambulance.longitude,
    targetLat,
    targetLng,
    approachLat,
    approachLng
  );
  emergency.route = route;

  db.addTimelineEvent(emergency.emergency_id, {
    status: 'AMBULANCE_DISPATCHED',
    title: 'Ambulance Dispatched',
    description: `Dispatched ${ambulance.call_sign} (${ambulance.vehicle_number}). ETA: ${Math.round(route.eta_seconds / 60)} mins. Target Hospital: ${hospital?.name || 'Triage Designated'}.`,
    actor: 'Emergency Dispatcher'
  });

  broadcastEvent('ambulance.assigned', emergency);
  res.json(emergency);
});

// PATCH /api/emergencies/:id/status
apiRouter.patch('/emergencies/:id/status', (req: Request, res: Response) => {
  const { status, note, actor = 'System' } = req.body;
  const emergency = db.getEmergencyById(req.params.id);
  if (!emergency) {
    res.status(404).json({ error: 'Emergency not found' });
    return;
  }

  const titles: Record<string, string> = {
    AMBULANCE_EN_ROUTE: 'Ambulance En Route',
    AMBULANCE_APPROACHING: 'Ambulance Approaching Village',
    AMBULANCE_ARRIVED_APPROACH: 'Ambulance Arrived at Approach Point',
    PATIENT_REACHED: 'Paramedic Reached Patient',
    PATIENT_TRANSPORTING: 'Patient Stabilized & In Transit to Hospital',
    HOSPITAL_ARRIVED: 'Arrived at Hospital Trauma Centre',
    COMPLETED: 'Emergency Closed Successfully'
  };

  const descriptions: Record<string, string> = {
    AMBULANCE_EN_ROUTE: 'Ambulance is navigating via main highway towards village approach.',
    AMBULANCE_APPROACHING: 'Ambulance is within 500m of approach point.',
    AMBULANCE_ARRIVED_APPROACH: 'Ambulance stopped at approach point. Responder proceeding on foot.',
    PATIENT_REACHED: 'Paramedic has reached patient at house. Administering first response.',
    PATIENT_TRANSPORTING: 'Patient loaded onto stretcher and transferred to ambulance. Heading to hospital.',
    HOSPITAL_ARRIVED: 'Patient handed over to hospital trauma emergency team.',
    COMPLETED: 'Incident resolved.'
  };

  db.addTimelineEvent(emergency.emergency_id, {
    status: status as EmergencyStatus,
    title: titles[status] || status,
    description: note || descriptions[status] || `Status updated to ${status}`,
    actor
  });

  // If ambulance reached approach point or completed, update ambulance status accordingly
  if (emergency.assigned_ambulance_id) {
    if (status === 'AMBULANCE_ARRIVED_APPROACH' || status === 'PATIENT_REACHED') {
      db.updateAmbulance(emergency.assigned_ambulance_id, { status: 'ON_SCENE' });
    } else if (status === 'PATIENT_TRANSPORTING') {
      db.updateAmbulance(emergency.assigned_ambulance_id, { status: 'TRANSPORTING' });
    } else if (status === 'COMPLETED') {
      db.updateAmbulance(emergency.assigned_ambulance_id, { 
        status: 'AVAILABLE',
        assigned_emergency_id: undefined
      });
    }
  }

  broadcastEvent('emergency.status_updated', emergency);
  res.json(emergency);
});

// ==================== GIS & LANDMARKS ====================

// GET /api/landmarks
apiRouter.get('/landmarks', (req: Request, res: Response) => {
  const { type, village } = req.query;
  let list = db.getAllLandmarks();
  if (type) list = list.filter(l => l.type === type);
  if (village) list = list.filter(l => l.village.toLowerCase() === (village as string).toLowerCase());
  res.json(list);
});

// POST /api/landmarks
apiRouter.post('/landmarks', (req: Request, res: Response) => {
  const newLm: Landmark = {
    id: 'lm-' + Date.now(),
    name: req.body.name,
    aliases: req.body.aliases || [],
    type: req.body.type || 'OTHER',
    latitude: parseFloat(req.body.latitude),
    longitude: parseFloat(req.body.longitude),
    village: req.body.village || 'Chebrolu',
    district: req.body.district || 'Guntur',
    state: req.body.state || 'Andhra Pradesh',
    source: 'ADMIN_MANUAL',
    confidence: 0.95,
    verification_status: 'VERIFIED',
    verified_by: req.body.verified_by || 'ADMIN',
    verified_at: new Date().toISOString(),
    description: req.body.description
  };
  const added = db.addLandmark(newLm);
  res.status(201).json(added);
});

// PATCH /api/landmarks/:id
apiRouter.patch('/landmarks/:id', (req: Request, res: Response) => {
  const updated = db.updateLandmark(req.params.id, req.body);
  if (!updated) {
    res.status(404).json({ error: 'Landmark not found' });
    return;
  }
  res.json(updated);
});

// GET /api/roads
apiRouter.get('/roads', (req: Request, res: Response) => {
  res.json(db.getAllRoads());
});

// ==================== FLEET & HOSPITALS ====================

// GET /api/ambulances
apiRouter.get('/ambulances', (req: Request, res: Response) => {
  res.json(db.getAllAmbulances());
});

// PATCH /api/ambulances/:id/location
apiRouter.patch('/ambulances/:id/location', (req: Request, res: Response) => {
  const { latitude, longitude, speed_kmh, heading } = req.body;
  const updated = db.updateAmbulance(req.params.id, {
    latitude: parseFloat(latitude),
    longitude: parseFloat(longitude),
    speed_kmh: parseFloat(speed_kmh || '0'),
    heading: parseFloat(heading || '0')
  });
  if (!updated) {
    res.status(404).json({ error: 'Ambulance not found' });
    return;
  }
  broadcastEvent('ambulance.location_updated', updated);
  res.json(updated);
});

// GET /api/hospitals
apiRouter.get('/hospitals', (req: Request, res: Response) => {
  const { lat, lng, severity, specialty } = req.query;
  if (lat && lng) {
    const ranked = rankHospitalsForEmergency(
      parseFloat(lat as string),
      parseFloat(lng as string),
      (severity as EmergencySeverity) || 'HIGH',
      specialty as string
    );
    res.json(ranked);
    return;
  }
  res.json(db.getAllHospitals());
});

// ==================== CONTROL CENTER & ANALYTICS ====================

// GET /api/control-center/analytics
apiRouter.get('/control-center/analytics', (req: Request, res: Response) => {
  res.json(db.getAnalytics());
});

// POST /api/feedback
apiRouter.post('/feedback', (req: Request, res: Response) => {
  const newFeedback: FeedbackRecord = {
    id: 'fb-' + Date.now(),
    emergency_id: req.body.emergency_id,
    responder_id: req.body.responder_id || 'PARAMEDIC_AP07',
    location_accurate: req.body.location_accurate ?? true,
    landmark_accurate: req.body.landmark_accurate ?? true,
    route_accurate: req.body.route_accurate ?? true,
    road_accessible: req.body.road_accessible ?? true,
    actual_approach_distance: parseFloat(req.body.actual_approach_distance || '70'),
    notes: req.body.notes || '',
    submitted_at: new Date().toISOString()
  };
  const added = db.addFeedback(newFeedback);
  res.status(201).json(added);
});

// GET /api/feedback
apiRouter.get('/feedback', (req: Request, res: Response) => {
  res.json(db.getAllFeedbacks());
});
