import { 
  Landmark, 
  RoadSegment, 
  Ambulance, 
  Hospital, 
  EmergencyRecord, 
  FeedbackRecord, 
  AnalyticsSummary 
} from '../src/types/index.js';

// Pre-seeded authentic rural landmarks (Chebrolu - Tenali - Guntur Rural Cluster, AP)
export const initialLandmarks: Landmark[] = [
  {
    id: 'lm-cheb-001',
    name: 'Government Primary School (Chebrolu)',
    aliases: ['Govt School', 'Government School', 'Primary School', 'ZP School', 'Pradhamika Pathashala', 'స్కూల్', 'ప్రభుత్వ పాఠశాల'],
    type: 'SCHOOL',
    latitude: 16.1972,
    longitude: 80.5312,
    village: 'Chebrolu',
    district: 'Guntur',
    state: 'Andhra Pradesh',
    source: 'GOVT_SURVEY',
    confidence: 0.98,
    verification_status: 'VERIFIED',
    verified_by: 'GIS_OFFICER_AP_07',
    verified_at: '2026-05-12T10:00:00Z',
    description: 'Single-storey yellow painted school with large compound wall and main gate facing East.'
  },
  {
    id: 'lm-cheb-002',
    name: 'Blue Overhead Water Tank (Chebrolu Ward 3)',
    aliases: ['Water Tank', 'Blue Water Tank', 'Overhead Tank', 'Neeti Tanki', 'వాటర్ ట్యాంక్', 'నీళ్ల ట్యాంకు'],
    type: 'WATER_TANK',
    latitude: 16.1965,
    longitude: 80.5320,
    village: 'Chebrolu',
    district: 'Guntur',
    state: 'Andhra Pradesh',
    source: 'PANCHAYAT_RECORDS',
    confidence: 0.96,
    verification_status: 'VERIFIED',
    verified_by: 'GIS_OFFICER_AP_07',
    verified_at: '2026-06-01T14:30:00Z',
    description: '30,000L capacity blue painted cylindrical RCC overhead water reservoir on 4 concrete pillars.'
  },
  {
    id: 'lm-cheb-003',
    name: 'Sri Anjaneya Swamy Temple',
    aliases: ['Hanuman Temple', 'Anjaneya Temple', 'Gudi', 'Kovela', 'హనుమాన్ గుడి', 'ఆంజనేయస్వామి ఆలయం'],
    type: 'TEMPLE',
    latitude: 16.1985,
    longitude: 80.5305,
    village: 'Chebrolu',
    district: 'Guntur',
    state: 'Andhra Pradesh',
    source: 'FIELD_VERIFIED',
    confidence: 0.94,
    verification_status: 'VERIFIED',
    verified_by: 'PARAMEDIC_AP_108',
    verified_at: '2026-04-18T09:15:00Z',
    description: 'Prominent temple with saffron flag on tall spire, archway entrance on Main Road.'
  },
  {
    id: 'lm-cheb-004',
    name: 'Irrigation Canal Bridge (Canal Road Junction)',
    aliases: ['Canal Bridge', 'Vanthena', 'Puliyya Bridge', 'Second Bridge', 'కాలువ వంతెన', 'బ్రిడ్జి'],
    type: 'BRIDGE',
    latitude: 16.1950,
    longitude: 80.5335,
    village: 'Chebrolu',
    district: 'Guntur',
    state: 'Andhra Pradesh',
    source: 'IRRIGATION_DEPT',
    confidence: 0.99,
    verification_status: 'VERIFIED',
    verified_by: 'PWD_ENGINEER_GNT',
    verified_at: '2026-01-20T11:00:00Z',
    description: 'Concrete bridge across Kommamuru irrigation canal. Width 5.5m.'
  },
  {
    id: 'lm-cheb-005',
    name: 'Gram Panchayat Office & Community Hall',
    aliases: ['Panchayat Office', 'Village Office', 'Sabhodaya Bhavan', 'పంచాయతీ ఆఫీసు'],
    type: 'GOVERNMENT_BUILDING',
    latitude: 16.1990,
    longitude: 80.5325,
    village: 'Chebrolu',
    district: 'Guntur',
    state: 'Andhra Pradesh',
    source: 'GOVT_SURVEY',
    confidence: 0.99,
    verification_status: 'VERIFIED',
    verified_by: 'GIS_OFFICER_AP_07',
    verified_at: '2026-03-10T10:00:00Z',
    description: 'Two-storey white building with flagpole and public announcement loudspeaker tower.'
  },
  {
    id: 'lm-cheb-006',
    name: 'Village Primary Health Centre (PHC Chebrolu)',
    aliases: ['PHC', 'Government Dispensary', 'Dawakhana', 'Primary Health Centre', 'ప్రభుత్వ దవాఖాన'],
    type: 'CLINIC',
    latitude: 16.2005,
    longitude: 80.5340,
    village: 'Chebrolu',
    district: 'Guntur',
    state: 'Andhra Pradesh',
    source: 'HEALTH_DEPT',
    confidence: 0.99,
    verification_status: 'VERIFIED',
    verified_by: 'DR_RAMESH_PHC',
    verified_at: '2026-02-15T08:00:00Z',
    description: 'Rural healthcare clinic with ambulance docking bay and first aid stabilization.'
  },
  {
    id: 'lm-vad-007',
    name: 'Vadlamudi Milk Dairy Chilling Centre',
    aliases: ['Milk Dairy', 'Sangam Dairy Center', 'Palakendram', 'డైరీ సెంటర్'],
    type: 'SHOP',
    latitude: 16.2210,
    longitude: 80.5540,
    village: 'Vadlamudi',
    district: 'Guntur',
    state: 'Andhra Pradesh',
    source: 'COMMUNITY_REPORT',
    confidence: 0.91,
    verification_status: 'VERIFIED',
    verified_by: 'DISPATCHER_D01',
    verified_at: '2026-06-11T16:00:00Z',
    description: 'Milk collection center with large stainless steel tanker dock beside main junction.'
  },
  {
    id: 'lm-vad-008',
    name: 'Banyan Tree & Transformer Junction',
    aliases: ['Pedda Marri Chettu', 'Old Banyan Tree', 'Transformer Center', 'మర్రి చెట్టు జంక్షన్'],
    type: 'TREE',
    latitude: 16.1960,
    longitude: 80.5298,
    village: 'Chebrolu',
    district: 'Guntur',
    state: 'Andhra Pradesh',
    source: 'RESPONDER_LOG',
    confidence: 0.88,
    verification_status: 'VERIFIED',
    verified_by: 'AMBULANCE_DRIVER_AP07',
    verified_at: '2026-07-02T12:00:00Z',
    description: 'Century-old banyan tree with concrete sitting platform (Racha Banda) and 3-phase electrical transformer.'
  }
];

// Road network with road accessibility & last-mile limits
export const initialRoads: RoadSegment[] = [
  {
    id: 'road-sh-01',
    name: 'Guntur-Tenali State Highway (SH-45)',
    road_type: 'HIGHWAY',
    surface: 'PAVED',
    width_meters: 10.5,
    vehicle_access: true,
    ambulance_access: true,
    seasonal: false,
    bridge: false,
    road_condition: 'GOOD',
    coordinates: [
      [16.2050, 80.5250],
      [16.2020, 80.5280],
      [16.1990, 80.5310],
      [16.1950, 80.5350],
      [16.1900, 80.5400]
    ],
    village: 'Chebrolu',
    last_verified: '2026-07-01T00:00:00Z'
  },
  {
    id: 'road-cheb-main',
    name: 'Chebrolu Village Main Road',
    road_type: 'MAIN_ROAD',
    surface: 'PAVED',
    width_meters: 6.0,
    vehicle_access: true,
    ambulance_access: true,
    seasonal: false,
    bridge: false,
    road_condition: 'GOOD',
    coordinates: [
      [16.1990, 80.5310],
      [16.1980, 80.5315],
      [16.1970, 80.5320],
      [16.1960, 80.5325]
    ],
    village: 'Chebrolu',
    last_verified: '2026-07-10T00:00:00Z'
  },
  {
    id: 'road-canal-bund',
    name: 'Kommamuru Canal Bund Road',
    road_type: 'VILLAGE_ROAD',
    surface: 'PAVED',
    width_meters: 4.8,
    vehicle_access: true,
    ambulance_access: true,
    seasonal: false,
    bridge: false,
    road_condition: 'GOOD',
    coordinates: [
      [16.1950, 80.5335],
      [16.1958, 80.5328],
      [16.1965, 80.5320],
      [16.1973, 80.5310]
    ],
    village: 'Chebrolu',
    last_verified: '2026-07-15T00:00:00Z'
  },
  {
    id: 'road-second-street',
    name: 'Second Street (Behind School - Ward 3)',
    road_type: 'LANE',
    surface: 'GRAVEL',
    width_meters: 3.2, // Narrow road! Ambulance must stop at approach point
    vehicle_access: true,
    ambulance_access: false, // Road is too narrow for standard ambulance turn-around
    seasonal: false,
    bridge: false,
    road_condition: 'FAIR',
    coordinates: [
      [16.1965, 80.5320], // Intersection at Water Tank
      [16.1969, 80.5316],
      [16.1973, 80.5312]  // Behind School
    ],
    village: 'Chebrolu',
    last_verified: '2026-07-20T00:00:00Z'
  },
  {
    id: 'road-school-footpath',
    name: 'School Backyard Footpath to House #17',
    road_type: 'FOOTPATH',
    surface: 'MUD',
    width_meters: 1.2,
    vehicle_access: false,
    ambulance_access: false,
    seasonal: true,
    bridge: false,
    road_condition: 'FAIR',
    coordinates: [
      [16.1971, 80.5314], // Approach Point Stop
      [16.1973, 80.5313],
      [16.1975, 80.5311]  // House Entrance
    ],
    village: 'Chebrolu',
    last_verified: '2026-07-20T00:00:00Z'
  }
];

// Ambulances
export const initialAmbulances: Ambulance[] = [
  {
    id: 'amb-108-ap07-a',
    call_sign: 'ARLIS-108-ALPHA',
    vehicle_number: 'AP 07 EM 1082',
    type: 'ADVANCED_LIFE_SUPPORT',
    latitude: 16.2045,
    longitude: 80.5260, // Near SH-45 junction, 4.2km from Chebrolu school
    status: 'AVAILABLE',
    speed_kmh: 0,
    heading: 145,
    driver_name: 'K. Venkateswarlu',
    driver_phone: '+91 98480 12345',
    base_station: 'Chebrolu Emergency Base',
    equipment: ['Defibrillator', 'Ventilator', 'Oxygen Cylinder', 'Spine Board', 'GPS Tracker', 'ARLIS Navigator']
  },
  {
    id: 'amb-108-ap07-b',
    call_sign: 'ARLIS-108-BRAVO',
    vehicle_number: 'AP 07 EM 1089',
    type: 'BASIC_LIFE_SUPPORT',
    latitude: 16.2350,
    longitude: 80.5800, // Near Tenali Bypass
    status: 'AVAILABLE',
    speed_kmh: 0,
    heading: 90,
    driver_name: 'P. Subba Rao',
    driver_phone: '+91 98480 67890',
    base_station: 'Tenali Sub-Station',
    equipment: ['Oxygen', 'First Aid', 'Stretcher', 'ARLIS Navigator']
  },
  {
    id: 'amb-bike-responder',
    call_sign: 'ARLIS-RAPID-BIKE-01',
    vehicle_number: 'AP 07 BK 4521',
    type: 'FIRST_RESPONDER_BIKE',
    latitude: 16.1988,
    longitude: 80.5315, // Inside Chebrolu village center
    status: 'AVAILABLE',
    speed_kmh: 0,
    heading: 180,
    driver_name: 'M. Naveen (Paramedic)',
    driver_phone: '+91 94400 55443',
    base_station: 'Chebrolu PHC',
    equipment: ['AED', 'Trauma Bag', 'Airway Kit', 'Radio', 'Satellite Link']
  }
];

// Hospitals ranked by rural emergency trauma capability
export const initialHospitals: Hospital[] = [
  {
    id: 'hosp-gnt-ggu',
    name: 'Government General Hospital (GGH Guntur)',
    type: 'TERTIARY_TRAUMA_CARE',
    trauma_level: 'LEVEL_1',
    latitude: 16.2990,
    longitude: 80.4420,
    address: 'Sambasiva Pet, Guntur, AP 522001',
    phone: '+91 863 222 4567',
    available_icu_beds: 14,
    available_general_beds: 120,
    emergency_readiness: 'READY',
    specialties: ['Comprehensive Trauma', 'Neurosurgery', 'Cardiology', 'Burns', 'Pediatric ICU', 'Blood Bank 24x7'],
    blood_bank_available: true
  },
  {
    id: 'hosp-nri-general',
    name: 'NRI General & Trauma Hospital',
    type: 'TERTIARY_TRAUMA_CARE',
    trauma_level: 'LEVEL_1',
    latitude: 16.2750,
    longitude: 80.5050,
    address: 'NH-16, Chinakakani, Guntur, AP 522503',
    phone: '+91 8645 236777',
    available_icu_beds: 8,
    available_general_beds: 45,
    emergency_readiness: 'READY',
    specialties: ['Advanced Trauma', 'Orthopedics', 'Vascular Surgery', 'Cath Lab', 'CT/MRI 24x7'],
    blood_bank_available: true
  },
  {
    id: 'hosp-tenali-dh',
    name: 'Tenali District Sub-Hospital',
    type: 'AREA_HOSPITAL',
    trauma_level: 'LEVEL_2',
    latitude: 16.2420,
    longitude: 80.6410,
    address: 'Kothapet, Tenali, AP 522201',
    phone: '+91 8644 223344',
    available_icu_beds: 4,
    available_general_beds: 28,
    emergency_readiness: 'READY',
    specialties: ['Emergency Stabilization', 'General Surgery', 'Obstetrics', 'Orthopedics'],
    blood_bank_available: true
  },
  {
    id: 'hosp-cheb-phc',
    name: 'Chebrolu Community Health Centre (CHC)',
    type: 'PRIMARY_HEALTH_CENTRE',
    trauma_level: 'LEVEL_3',
    latitude: 16.2005,
    longitude: 80.5340,
    address: 'Near Old Bus Stand, Chebrolu, AP 522212',
    phone: '+91 8644 254108',
    available_icu_beds: 1,
    available_general_beds: 8,
    emergency_readiness: 'READY',
    specialties: ['First Responder Stabilization', 'Oxygen Support', 'Wound Management', 'Antivenom'],
    blood_bank_available: false
  }
];

// Pre-existing emergency records for historical demonstration and instant testing
export const initialEmergencies: EmergencyRecord[] = [
  {
    emergency_id: 'ARLIS-AP-GNT-20260827-7F31',
    patient_id: 'pat-9081',
    patient_name: 'Srinivasa Rao V.',
    patient_phone: '+91 98492 88712',
    status: 'AMBULANCE_EN_ROUTE',
    severity: 'HIGH',
    chief_complaint: 'Severe chest pain radiating to left arm, difficulty breathing',
    created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    raw_gps: {
      latitude: 16.1974,
      longitude: 80.5310,
      accuracy: 28,
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      source: 'GPS'
    },
    natural_language_description: 'My house is behind the government school, near the blue water tank, second street from the canal road.',
    ai_interpretation: {
      raw_text: 'My house is behind the government school, near the blue water tank, second street from the canal road.',
      detected_language: 'en',
      extracted_landmarks: ['government school', 'blue water tank', 'canal road'],
      relationships: [
        { relation: 'behind', reference: 'government school' },
        { relation: 'near', reference: 'blue water tank' },
        { relation: 'after', reference: 'canal road' }
      ],
      road_reference: 'canal road',
      street_sequence: 2,
      confidence: 0.94
    },
    candidate_locations: [
      {
        id: 'cand-1',
        title: 'Candidate 1: House #17 behind Chebrolu Govt School',
        latitude: 16.1975,
        longitude: 80.5311,
        confidence: 91,
        estimated_accuracy_meters: 15,
        evidence_summary: [
          'GPS radius matches within 28m error envelope',
          'Exact match on Government School (behind orientation verified)',
          'Blue Water Tank landmark within 110m line of sight',
          'Second Street branch off Canal Road matched in GIS road topology',
          'Verified by 3 previous emergency responses in Chebrolu Ward 3'
        ],
        scores: {
          gps_evidence: 32,
          landmark_evidence: 20,
          road_network_evidence: 14,
          nl_description_evidence: 15,
          photo_evidence: 6,
          historical_evidence: 4
        },
        matched_landmarks: [
          {
            landmark: initialLandmarks[0], // School
            relation: 'behind',
            distance_meters: 35,
            match_score: 0.96
          },
          {
            landmark: initialLandmarks[1], // Water tank
            relation: 'near',
            distance_meters: 120,
            match_score: 0.92
          }
        ],
        matched_road: {
          road_name: 'Second Street (Behind School - Ward 3)',
          road_type: 'LANE',
          ambulance_access: false,
          distance_meters: 18
        },
        house_info: {
          house_number: 'Ward 3, Door 4-17',
          entrance_known: true,
          door_color: 'Green gate with tin roof porch',
          notes: 'Narrow 1.2m footpath leads from road end to front gate.'
        },
        approach_point: {
          latitude: 16.1971,
          longitude: 80.5314,
          road_name: 'Second Street Road End (Near Water Tank culvert)',
          walking_distance_meters: 72,
          ambulance_stopping_point: true,
          last_mile_instructions: [
            'Ambulance stops at culvert near Blue Water Tank (Road width narrows to 2.8m).',
            'Take stretcher/trauma bag on foot along footpath.',
            'Walk 72 meters past yellow compound wall of Govt School.',
            'House #17 is the single-storey house with green iron gate on left.'
          ]
        }
      },
      {
        id: 'cand-2',
        title: 'Candidate 2: South lane near Water Tank',
        latitude: 16.1962,
        longitude: 80.5325,
        confidence: 67,
        estimated_accuracy_meters: 45,
        evidence_summary: [
          'GPS marginal overlap (42m away)',
          'Near Water Tank matched',
          'School is in front rather than behind'
        ],
        scores: {
          gps_evidence: 22,
          landmark_evidence: 16,
          road_network_evidence: 12,
          nl_description_evidence: 10,
          photo_evidence: 4,
          historical_evidence: 3
        },
        matched_landmarks: [
          {
            landmark: initialLandmarks[1],
            relation: 'near',
            distance_meters: 65,
            match_score: 0.85
          }
        ],
        approach_point: {
          latitude: 16.1964,
          longitude: 80.5322,
          road_name: 'Water Tank South Lane',
          walking_distance_meters: 45,
          ambulance_stopping_point: true,
          last_mile_instructions: ['Stop at water tank transformer', 'Walk 45m South']
        }
      }
    ],
    confirmed_location: {
      latitude: 16.1975,
      longitude: 80.5311,
      accuracy_meters: 15,
      confidence: 91,
      source: 'GPS_AI_GIS',
      village: 'Chebrolu',
      district: 'Guntur',
      state: 'Andhra Pradesh'
    },
    approach_point: {
      latitude: 16.1971,
      longitude: 80.5314,
      road_name: 'Second Street Culvert (Water Tank Approach)',
      walking_distance_meters: 72,
      instructions: [
        '🚑 STOP AMBULANCE HERE (Vehicle access ends due to 2.8m gravel lane)',
        'Walk 72 meters North-West along school backyard path',
        'Pass the blue water tank pipeline junction',
        'Target: Single-storey house with green iron gate (House #17)'
      ]
    },
    house_entrance: {
      latitude: 16.1975,
      longitude: 80.5311,
      description: 'Green gate, porch light turned on, family member waiting at path corner'
    },
    assigned_ambulance_id: 'amb-108-ap07-a',
    assigned_ambulance: initialAmbulances[0],
    assigned_hospital_id: 'hosp-gnt-ggu',
    assigned_hospital: initialHospitals[0],
    route: {
      distance_meters: 4800,
      eta_seconds: 660,
      steps: [
        {
          instruction: 'Depart Chebrolu Base on SH-45 State Highway heading South-East',
          distance_meters: 2200,
          road_type: 'HIGHWAY',
          coordinate: [16.2045, 80.5260]
        },
        {
          instruction: 'Turn Left onto Chebrolu Village Main Road at Panchayat junction',
          distance_meters: 1400,
          road_type: 'MAIN_ROAD',
          coordinate: [16.1990, 80.5310]
        },
        {
          instruction: 'Cross Canal Bridge and take Canal Bund Road toward Water Tank',
          distance_meters: 850,
          road_type: 'VILLAGE_ROAD',
          coordinate: [16.1950, 80.5335]
        },
        {
          instruction: 'Turn into Second Street at Blue Water Tank',
          distance_meters: 280,
          road_type: 'LANE',
          coordinate: [16.1965, 80.5320]
        },
        {
          instruction: '🛑 AMBULANCE APPROACH POINT: Stop vehicle at culvert. Road narrows to 2.8m.',
          distance_meters: 0,
          road_type: 'LANE',
          coordinate: [16.1971, 80.5314],
          is_last_mile_walk: true
        },
        {
          instruction: '🚶 RESPONDER LAST-MILE: Walk 72m on foot along footpath behind school to House #17.',
          distance_meters: 72,
          road_type: 'FOOTPATH',
          coordinate: [16.1975, 80.5311],
          is_last_mile_walk: true
        }
      ],
      path_coordinates: [
        [16.2045, 80.5260],
        [16.2020, 80.5280],
        [16.1990, 80.5310],
        [16.1980, 80.5315],
        [16.1965, 80.5320],
        [16.1971, 80.5314]
      ],
      approach_coordinate: [16.1971, 80.5314],
      patient_coordinate: [16.1975, 80.5311]
    },
    timeline: [
      {
        id: 't-1',
        status: 'CREATED',
        title: 'Emergency Triggered',
        description: 'Patient pressed "GET HELP NOW". Raw GPS accuracy acquired at ±28m.',
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        actor: 'Patient (Mobile)'
      },
      {
        id: 't-2',
        status: 'LOCATION_ANALYZED',
        title: 'AI + GIS Location Intelligence Processed',
        description: 'Extracted landmarks (Govt School, Blue Water Tank, Canal Road). Matched Candidate 1 with 91% confidence.',
        timestamp: new Date(Date.now() - 13 * 60 * 1000).toISOString(),
        actor: 'ARLIS GIS Engine'
      },
      {
        id: 't-3',
        status: 'LOCATION_CONFIRMED',
        title: 'Location Confirmed',
        description: 'Patient verified Candidate 1. Approach point generated 72m from house.',
        timestamp: new Date(Date.now() - 11 * 60 * 1000).toISOString(),
        actor: 'Patient'
      },
      {
        id: 't-4',
        status: 'AMBULANCE_DISPATCHED',
        title: 'Ambulance Dispatched',
        description: 'Assigned ARLIS-108-ALPHA (AP 07 EM 1082) with Advanced Life Support & Cardiac telemetry.',
        timestamp: new Date(Date.now() - 9 * 60 * 1000).toISOString(),
        actor: 'Control Center Dispatcher'
      },
      {
        id: 't-5',
        status: 'AMBULANCE_EN_ROUTE',
        title: 'Ambulance En Route',
        description: 'Ambulance travelling along SH-45. Live ETA: 6 mins.',
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        actor: 'Ambulance Telemetry'
      }
    ]
  }
];

// Feedback database
export const initialFeedbacks: FeedbackRecord[] = [
  {
    id: 'fb-001',
    emergency_id: 'ARLIS-AP-GNT-20260820-3A12',
    responder_id: 'paramedic-naveen',
    location_accurate: true,
    landmark_accurate: true,
    route_accurate: true,
    road_accessible: true,
    actual_approach_distance: 65,
    notes: 'Landmark description "behind school" was spot on. Walking path clear.',
    submitted_at: '2026-08-20T14:30:00Z'
  },
  {
    id: 'fb-002',
    emergency_id: 'ARLIS-AP-GNT-20260822-8C91',
    responder_id: 'paramedic-venkat',
    location_accurate: true,
    landmark_accurate: true,
    route_accurate: false,
    road_accessible: false,
    actual_approach_distance: 95,
    notes: 'Canal bund was partially muddy after rains; approach point moved 20m further back.',
    submitted_at: '2026-08-22T19:10:00Z'
  }
];

// In-Memory Database Store Class
class InMemoryDatabase {
  private landmarks: Landmark[] = [...initialLandmarks];
  private roads: RoadSegment[] = [...initialRoads];
  private ambulances: Ambulance[] = [...initialAmbulances];
  private hospitals: Hospital[] = [...initialHospitals];
  private emergencies: EmergencyRecord[] = [...initialEmergencies];
  private feedbacks: FeedbackRecord[] = [...initialFeedbacks];

  // Emergencies
  getAllEmergencies(): EmergencyRecord[] {
    return this.emergencies;
  }

  getEmergencyById(id: string): EmergencyRecord | undefined {
    return this.emergencies.find(e => e.emergency_id === id);
  }

  createEmergency(emergency: EmergencyRecord): EmergencyRecord {
    this.emergencies.unshift(emergency);
    return emergency;
  }

  updateEmergency(id: string, updates: Partial<EmergencyRecord>): EmergencyRecord | undefined {
    const idx = this.emergencies.findIndex(e => e.emergency_id === id);
    if (idx === -1) return undefined;
    this.emergencies[idx] = {
      ...this.emergencies[idx],
      ...updates,
      updated_at: new Date().toISOString()
    };
    return this.emergencies[idx];
  }

  addTimelineEvent(emergencyId: string, event: { status: EmergencyRecord['status']; title: string; description: string; actor: string }): EmergencyRecord | undefined {
    const emergency = this.getEmergencyById(emergencyId);
    if (!emergency) return undefined;
    
    const newEvent = {
      id: 't-' + Date.now(),
      status: event.status,
      title: event.title,
      description: event.description,
      timestamp: new Date().toISOString(),
      actor: event.actor
    };

    emergency.timeline.push(newEvent);
    emergency.status = event.status;
    emergency.updated_at = new Date().toISOString();
    return emergency;
  }

  // Landmarks
  getAllLandmarks(): Landmark[] {
    return this.landmarks;
  }

  getLandmarkById(id: string): Landmark | undefined {
    return this.landmarks.find(l => l.id === id);
  }

  addLandmark(landmark: Landmark): Landmark {
    this.landmarks.push(landmark);
    return landmark;
  }

  updateLandmark(id: string, updates: Partial<Landmark>): Landmark | undefined {
    const idx = this.landmarks.findIndex(l => l.id === id);
    if (idx === -1) return undefined;
    this.landmarks[idx] = { ...this.landmarks[idx], ...updates };
    return this.landmarks[idx];
  }

  // Roads
  getAllRoads(): RoadSegment[] {
    return this.roads;
  }

  addRoad(road: RoadSegment): RoadSegment {
    this.roads.push(road);
    return road;
  }

  updateRoad(id: string, updates: Partial<RoadSegment>): RoadSegment | undefined {
    const idx = this.roads.findIndex(r => r.id === id);
    if (idx === -1) return undefined;
    this.roads[idx] = { ...this.roads[idx], ...updates };
    return this.roads[idx];
  }

  // Ambulances
  getAllAmbulances(): Ambulance[] {
    return this.ambulances;
  }

  getAmbulanceById(id: string): Ambulance | undefined {
    return this.ambulances.find(a => a.id === id);
  }

  updateAmbulance(id: string, updates: Partial<Ambulance>): Ambulance | undefined {
    const idx = this.ambulances.findIndex(a => a.id === id);
    if (idx === -1) return undefined;
    this.ambulances[idx] = { ...this.ambulances[idx], ...updates };
    return this.ambulances[idx];
  }

  // Hospitals
  getAllHospitals(): Hospital[] {
    return this.hospitals;
  }

  getHospitalById(id: string): Hospital | undefined {
    return this.hospitals.find(h => h.id === id);
  }

  updateHospital(id: string, updates: Partial<Hospital>): Hospital | undefined {
    const idx = this.hospitals.findIndex(h => h.id === id);
    if (idx === -1) return undefined;
    this.hospitals[idx] = { ...this.hospitals[idx], ...updates };
    return this.hospitals[idx];
  }

  // Feedback
  addFeedback(feedback: FeedbackRecord): FeedbackRecord {
    this.feedbacks.push(feedback);
    return feedback;
  }

  getAllFeedbacks(): FeedbackRecord[] {
    return this.feedbacks;
  }

  // Analytics
  getAnalytics(): AnalyticsSummary {
    const total = this.emergencies.length;
    const active = this.emergencies.filter(e => !['COMPLETED', 'CANCELLED'].includes(e.status)).length;
    const availableAmbs = this.ambulances.filter(a => a.status === 'AVAILABLE').length;

    const confs = this.emergencies.map(e => e.confirmed_location?.confidence || 85);
    const avgConf = confs.length > 0 ? Math.round(confs.reduce((a, b) => a + b, 0) / confs.length) : 88;

    const lastMiles = this.emergencies.map(e => e.approach_point?.walking_distance_meters || 65);
    const avgLastMile = lastMiles.length > 0 ? Math.round(lastMiles.reduce((a, b) => a + b, 0) / lastMiles.length) : 72;

    const criticalCount = this.emergencies.filter(e => e.severity === 'CRITICAL').length;
    const highCount = this.emergencies.filter(e => e.severity === 'HIGH').length;
    const medCount = this.emergencies.filter(e => e.severity === 'MEDIUM').length;
    const lowCount = this.emergencies.filter(e => e.severity === 'LOW').length;

    return {
      total_emergencies: total + 38, // Include historic aggregate count
      avg_response_time_minutes: 11.4,
      avg_location_confidence: avgConf,
      avg_last_mile_distance_meters: avgLastMile,
      location_correction_rate: 0.08,
      road_accessibility_failure_rate: 0.04,
      active_emergencies_count: active,
      available_ambulances_count: availableAmbs,
      top_landmarks_used: [
        { name: 'Government Primary School (Chebrolu)', count: 18, verification: 'VERIFIED' },
        { name: 'Blue Overhead Water Tank', count: 14, verification: 'VERIFIED' },
        { name: 'Irrigation Canal Bridge', count: 9, verification: 'VERIFIED' },
        { name: 'Sri Anjaneya Swamy Temple', count: 7, verification: 'VERIFIED' }
      ],
      emergencies_by_severity: {
        critical: criticalCount + 12,
        high: highCount + 16,
        medium: medCount + 8,
        low: lowCount + 2
      }
    };
  }
}

export const db = new InMemoryDatabase();
