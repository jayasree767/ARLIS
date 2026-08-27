export type UserRole = 'PATIENT' | 'RESPONDER' | 'AMBULANCE_DRIVER' | 'HOSPITAL' | 'DISPATCHER' | 'ADMIN';

export type EmergencySeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type EmergencyStatus = 
  | 'CREATED'
  | 'GPS_ACQUIRED'
  | 'LOCATION_ANALYZED'
  | 'LOCATION_CONFIRMED'
  | 'AMBULANCE_ASSIGNED'
  | 'AMBULANCE_DISPATCHED'
  | 'AMBULANCE_EN_ROUTE'
  | 'AMBULANCE_APPROACHING'
  | 'AMBULANCE_ARRIVED_APPROACH'
  | 'PATIENT_REACHED'
  | 'PATIENT_TRANSPORTING'
  | 'HOSPITAL_ARRIVED'
  | 'COMPLETED'
  | 'CANCELLED';

export type LocationSource = 
  | 'GPS'
  | 'NETWORK'
  | 'MANUAL'
  | 'LANDMARK'
  | 'PHOTO'
  | 'AI_INFERENCE'
  | 'RESPONDER_CORRECTION'
  | 'GPS_AI_GIS';

export type LandmarkType = 
  | 'SCHOOL'
  | 'TEMPLE'
  | 'MOSQUE'
  | 'CHURCH'
  | 'HOSPITAL'
  | 'CLINIC'
  | 'POLICE_STATION'
  | 'FIRE_STATION'
  | 'WATER_TANK'
  | 'BUS_STOP'
  | 'BRIDGE'
  | 'CANAL'
  | 'JUNCTION'
  | 'SHOP'
  | 'GOVERNMENT_BUILDING'
  | 'TREE'
  | 'PLAYGROUND'
  | 'RAILWAY_CROSSING'
  | 'OTHER';

export type LandmarkVerificationStatus = 'UNVERIFIED' | 'VERIFIED' | 'OUTDATED' | 'REMOVED';

export interface Landmark {
  id: string;
  name: string;
  aliases: string[];
  type: LandmarkType;
  latitude: number;
  longitude: number;
  village: string;
  district: string;
  state: string;
  source: string;
  confidence: number;
  verification_status: LandmarkVerificationStatus;
  verified_by?: string;
  verified_at?: string;
  last_seen?: string;
  description?: string;
}

export type RoadType = 
  | 'HIGHWAY'
  | 'MAIN_ROAD'
  | 'VILLAGE_ROAD'
  | 'LANE'
  | 'UNPAVED_ROAD'
  | 'FOOTPATH'
  | 'BRIDGE'
  | 'RESTRICTED'
  | 'UNKNOWN';

export interface RoadSegment {
  id: string;
  name: string;
  road_type: RoadType;
  surface: 'PAVED' | 'GRAVEL' | 'MUD' | 'CONCRETE';
  width_meters: number;
  vehicle_access: boolean;
  ambulance_access: boolean;
  seasonal: boolean;
  bridge: boolean;
  road_condition: 'GOOD' | 'FAIR' | 'POOR' | 'BLOCKED';
  coordinates: [number, number][]; // [lat, lng] array
  village: string;
  last_verified: string;
}

export interface CandidateLocation {
  id: string;
  title: string;
  latitude: number;
  longitude: number;
  confidence: number; // 0 to 100
  estimated_accuracy_meters: number;
  evidence_summary: string[];
  scores: {
    gps_evidence: number;        // 35%
    landmark_evidence: number;   // 20%
    road_network_evidence: number; // 15%
    nl_description_evidence: number; // 15%
    photo_evidence: number;      // 10%
    historical_evidence: number; // 5%
  };
  matched_landmarks: Array<{
    landmark: Landmark;
    relation: string;
    distance_meters: number;
    match_score: number;
  }>;
  matched_road?: {
    road_name: string;
    road_type: RoadType;
    ambulance_access: boolean;
    distance_meters: number;
  };
  house_info?: {
    house_number?: string;
    entrance_known: boolean;
    door_color?: string;
    notes?: string;
  };
  approach_point: {
    latitude: number;
    longitude: number;
    road_name: string;
    walking_distance_meters: number;
    ambulance_stopping_point: boolean;
    last_mile_instructions: string[];
  };
}

export interface LocationInterpretation {
  raw_text: string;
  detected_language: 'en' | 'te' | 'hi' | 'other';
  translated_text?: string;
  extracted_landmarks: string[];
  relationships: Array<{
    relation: 'near' | 'behind' | 'beside' | 'opposite' | 'in_front_of' | 'after' | 'before' | 'next_to' | 'left_of' | 'right_of';
    reference: string;
  }>;
  road_reference?: string;
  street_sequence?: number;
  visual_cues?: string[];
  confidence: number;
}

export interface Ambulance {
  id: string;
  call_sign: string;
  vehicle_number: string;
  type: 'ADVANCED_LIFE_SUPPORT' | 'BASIC_LIFE_SUPPORT' | 'FIRST_RESPONDER_BIKE' | 'PATIENT_TRANSPORT';
  latitude: number;
  longitude: number;
  status: 'AVAILABLE' | 'DISPATCHED' | 'EN_ROUTE' | 'ON_SCENE' | 'TRANSPORTING' | 'MAINTENANCE' | 'OFF_DUTY';
  speed_kmh: number;
  heading: number;
  driver_name: string;
  driver_phone: string;
  base_station: string;
  equipment: string[];
  assigned_emergency_id?: string;
}

export interface Hospital {
  id: string;
  name: string;
  type: 'DISTRICT_HOSPITAL' | 'AREA_HOSPITAL' | 'PRIMARY_HEALTH_CENTRE' | 'TERTIARY_TRAUMA_CARE' | 'PRIVATE_EMERGENCY';
  trauma_level: 'LEVEL_1' | 'LEVEL_2' | 'LEVEL_3' | 'BASIC';
  latitude: number;
  longitude: number;
  address: string;
  phone: string;
  available_icu_beds: number;
  available_general_beds: number;
  emergency_readiness: 'READY' | 'NEAR_CAPACITY' | 'FULL';
  specialties: string[];
  blood_bank_available: boolean;
  distance_km?: number;
  eta_minutes?: number;
  trauma_score?: number; // Calculated match score
}

export interface IncidentTimelineEvent {
  id: string;
  status: EmergencyStatus;
  title: string;
  description: string;
  timestamp: string;
  actor: string;
}

export interface EmergencyRecord {
  emergency_id: string;
  patient_id?: string;
  patient_name?: string;
  patient_phone?: string;
  status: EmergencyStatus;
  severity: EmergencySeverity;
  chief_complaint?: string;
  created_at: string;
  updated_at: string;
  
  // Locations
  raw_gps?: {
    latitude: number;
    longitude: number;
    accuracy: number;
    altitude?: number;
    heading?: number;
    speed?: number;
    timestamp: string;
    source: LocationSource;
  };
  
  natural_language_description?: string;
  voice_recording_url?: string;
  photo_urls?: string[];
  photo_analysis?: {
    detected_features: string[];
    landmark_matches: string[];
    confidence: number;
  };
  
  ai_interpretation?: LocationInterpretation;
  candidate_locations: CandidateLocation[];
  selected_candidate?: CandidateLocation;
  
  confirmed_location?: {
    latitude: number;
    longitude: number;
    accuracy_meters: number;
    confidence: number;
    source: LocationSource;
    village: string;
    district: string;
    state: string;
  };
  
  approach_point?: {
    latitude: number;
    longitude: number;
    road_name: string;
    walking_distance_meters: number;
    instructions: string[];
  };

  house_entrance?: {
    latitude: number;
    longitude: number;
    description: string;
  };
  
  assigned_ambulance_id?: string;
  assigned_ambulance?: Ambulance;
  assigned_hospital_id?: string;
  assigned_hospital?: Hospital;
  
  route?: {
    distance_meters: number;
    eta_seconds: number;
    steps: Array<{
      instruction: string;
      distance_meters: number;
      road_type: RoadType;
      coordinate: [number, number];
      is_last_mile_walk?: boolean;
    }>;
    path_coordinates: [number, number][];
    approach_coordinate: [number, number];
    patient_coordinate: [number, number];
  };

  timeline: IncidentTimelineEvent[];
  responder_feedback?: {
    location_accurate: boolean;
    landmark_accurate: boolean;
    route_accurate: boolean;
    road_inaccessible: boolean;
    house_entrance_incorrect: boolean;
    comments?: string;
    reported_at: string;
  };
}

export interface FeedbackRecord {
  id: string;
  emergency_id: string;
  responder_id: string;
  location_accurate: boolean;
  landmark_accurate: boolean;
  route_accurate: boolean;
  road_accessible: boolean;
  actual_approach_distance: number;
  notes: string;
  submitted_at: string;
}

export interface AnalyticsSummary {
  total_emergencies: number;
  avg_response_time_minutes: number;
  avg_location_confidence: number;
  avg_last_mile_distance_meters: number;
  location_correction_rate: number;
  road_accessibility_failure_rate: number;
  active_emergencies_count: number;
  available_ambulances_count: number;
  top_landmarks_used: Array<{ name: string; count: number; verification: string }>;
  emergencies_by_severity: { critical: number; high: number; medium: number; low: number };
}
