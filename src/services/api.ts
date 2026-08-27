import { 
  EmergencyRecord, 
  Landmark, 
  RoadSegment, 
  Ambulance, 
  Hospital, 
  AnalyticsSummary, 
  FeedbackRecord 
} from '../types/index.js';

export const API_BASE = '/api';

// Local storage key for offline emergency caching
const OFFLINE_EMERGENCIES_KEY = 'arlis_offline_emergencies';

export function getOfflineEmergencies(): EmergencyRecord[] {
  try {
    const raw = localStorage.getItem(OFFLINE_EMERGENCIES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveOfflineEmergency(emergency: EmergencyRecord) {
  try {
    const list = getOfflineEmergencies();
    const idx = list.findIndex(e => e.emergency_id === emergency.emergency_id);
    if (idx >= 0) list[idx] = emergency;
    else list.unshift(emergency);
    localStorage.setItem(OFFLINE_EMERGENCIES_KEY, JSON.stringify(list));
  } catch (err) {
    console.error('Failed to save offline emergency:', err);
  }
}

// REST API Methods
export async function fetchEmergencies(): Promise<EmergencyRecord[]> {
  try {
    const res = await fetch(`${API_BASE}/emergencies`);
    if (!res.ok) throw new Error('Failed to fetch');
    const data = await res.json();
    return data;
  } catch (err) {
    console.warn('Using offline emergency cache:', err);
    return getOfflineEmergencies();
  }
}

export async function fetchEmergencyById(id: string): Promise<EmergencyRecord | null> {
  try {
    const res = await fetch(`${API_BASE}/emergencies/${id}`);
    if (!res.ok) throw new Error('Failed to fetch');
    const data = await res.json();
    saveOfflineEmergency(data);
    return data;
  } catch {
    return getOfflineEmergencies().find(e => e.emergency_id === id) || null;
  }
}

export async function createEmergency(payload: {
  patient_name?: string;
  patient_phone?: string;
  severity?: string;
  chief_complaint?: string;
  latitude?: number;
  longitude?: number;
  accuracy?: number;
}): Promise<EmergencyRecord> {
  try {
    const res = await fetch(`${API_BASE}/emergencies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to create emergency');
    const data = await res.json();
    saveOfflineEmergency(data);
    return data;
  } catch (err) {
    console.warn('Network error: creating emergency in offline mode', err);
    const offlineEmergency: EmergencyRecord = {
      emergency_id: `ARLIS-OFFLINE-${Date.now()}`,
      patient_name: payload.patient_name || 'Patient (Offline)',
      patient_phone: payload.patient_phone || '+91 98480 00000',
      status: 'GPS_ACQUIRED',
      severity: (payload.severity as any) || 'HIGH',
      chief_complaint: payload.chief_complaint || 'Emergency assistance',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      raw_gps: payload.latitude ? {
        latitude: payload.latitude,
        longitude: payload.longitude || 80.5310,
        accuracy: payload.accuracy || 30,
        timestamp: new Date().toISOString(),
        source: 'GPS'
      } : undefined,
      candidate_locations: [],
      timeline: [
        {
          id: 't-off-1',
          status: 'GPS_ACQUIRED',
          title: 'Emergency Queued Locally',
          description: 'Emergency recorded in offline storage. Will synchronize when network restores.',
          timestamp: new Date().toISOString(),
          actor: 'Offline Sync Queue'
        }
      ]
    };
    saveOfflineEmergency(offlineEmergency);
    return offlineEmergency;
  }
}

export async function analyzeEmergencyLocation(
  id: string, 
  payload: { description?: string; selected_landmark_ids?: string[] }
): Promise<EmergencyRecord> {
  const res = await fetch(`${API_BASE}/emergencies/${id}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to analyze location');
  const data = await res.json();
  saveOfflineEmergency(data);
  return data;
}

export async function confirmEmergencyLocation(
  id: string,
  payload: { candidate_id?: string; manual_lat?: number; manual_lng?: number }
): Promise<EmergencyRecord> {
  const res = await fetch(`${API_BASE}/emergencies/${id}/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to confirm location');
  const data = await res.json();
  saveOfflineEmergency(data);
  return data;
}

export async function uploadEmergencyPhoto(
  id: string,
  base64Image: string
): Promise<EmergencyRecord> {
  const res = await fetch(`${API_BASE}/emergencies/${id}/photo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_base64: base64Image })
  });
  if (!res.ok) throw new Error('Failed to upload photo');
  const data = await res.json();
  saveOfflineEmergency(data);
  return data;
}

export async function dispatchAmbulance(
  id: string,
  payload: { ambulance_id?: string; hospital_id?: string }
): Promise<EmergencyRecord> {
  const res = await fetch(`${API_BASE}/emergencies/${id}/dispatch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to dispatch ambulance');
  const data = await res.json();
  saveOfflineEmergency(data);
  return data;
}

export async function updateEmergencyStatus(
  id: string,
  status: string,
  note?: string,
  actor: string = 'Responder'
): Promise<EmergencyRecord> {
  const res = await fetch(`${API_BASE}/emergencies/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, note, actor })
  });
  if (!res.ok) throw new Error('Failed to update status');
  const data = await res.json();
  saveOfflineEmergency(data);
  return data;
}

export async function fetchLandmarks(type?: string): Promise<Landmark[]> {
  const url = type ? `${API_BASE}/landmarks?type=${type}` : `${API_BASE}/landmarks`;
  const res = await fetch(url);
  return res.json();
}

export async function addLandmark(landmark: Partial<Landmark>): Promise<Landmark> {
  const res = await fetch(`${API_BASE}/landmarks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(landmark)
  });
  return res.json();
}

export async function updateLandmark(id: string, updates: Partial<Landmark>): Promise<Landmark> {
  const res = await fetch(`${API_BASE}/landmarks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  return res.json();
}

export async function fetchRoads(): Promise<RoadSegment[]> {
  const res = await fetch(`${API_BASE}/roads`);
  return res.json();
}

export async function fetchAmbulances(): Promise<Ambulance[]> {
  const res = await fetch(`${API_BASE}/ambulances`);
  return res.json();
}

export async function updateAmbulanceLocation(
  id: string,
  latitude: number,
  longitude: number,
  speed_kmh?: number,
  heading?: number
): Promise<Ambulance> {
  const res = await fetch(`${API_BASE}/ambulances/${id}/location`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ latitude, longitude, speed_kmh, heading })
  });
  return res.json();
}

export async function fetchHospitals(lat?: number, lng?: number, severity?: string): Promise<any> {
  let url = `${API_BASE}/hospitals`;
  if (lat && lng) {
    url += `?lat=${lat}&lng=${lng}&severity=${severity || 'HIGH'}`;
  }
  const res = await fetch(url);
  return res.json();
}

export async function fetchAnalytics(): Promise<AnalyticsSummary> {
  const res = await fetch(`${API_BASE}/control-center/analytics`);
  return res.json();
}

export async function submitFeedback(feedback: Partial<FeedbackRecord>): Promise<FeedbackRecord> {
  const res = await fetch(`${API_BASE}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(feedback)
  });
  return res.json();
}

export async function fetchFeedbacks(): Promise<FeedbackRecord[]> {
  const res = await fetch(`${API_BASE}/feedback`);
  return res.json();
}

// SSE Real-time Hook Helper
export function subscribeToEvents(onEvent: (event: string, data: any) => void): () => void {
  const eventSource = new EventSource(`${API_BASE}/events`);

  const eventTypes = [
    'emergency.created',
    'location.analyzed',
    'location.confirmed',
    'location.updated',
    'ambulance.assigned',
    'emergency.status_updated',
    'ambulance.location_updated'
  ];

  for (const type of eventTypes) {
    eventSource.addEventListener(type, (e: MessageEvent) => {
      try {
        const parsed = JSON.parse(e.data);
        onEvent(type, parsed);
      } catch (err) {
        console.error('Error parsing SSE payload:', err);
      }
    });
  }

  return () => {
    eventSource.close();
  };
}
