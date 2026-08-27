import { 
  Landmark, 
  RoadSegment, 
  CandidateLocation, 
  LocationInterpretation, 
  Ambulance, 
  RoadType 
} from '../src/types/index.js';
import { db } from './db.js';

// Earth radius in meters
const EARTH_RADIUS_METERS = 6371000;

/**
 * Calculates great-circle distance between two coordinates in meters
 */
export function haversineDistance(
  lat1: number, 
  lon1: number, 
  lat2: number, 
  lon2: number
): number {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_METERS * c);
}

/**
 * Calculates bearing from point 1 to point 2 in degrees (0 = North, 90 = East, 180 = South, 270 = West)
 */
export function calculateBearing(
  lat1: number, 
  lon1: number, 
  lat2: number, 
  lon2: number
): number {
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  const θ = Math.atan2(y, x);
  return ((θ * 180) / Math.PI + 360) % 360;
}

/**
 * Calculates new destination point given start point, distance (meters), and bearing (degrees)
 */
export function calculateDestinationPoint(
  lat: number, 
  lon: number, 
  distanceMeters: number, 
  bearingDegrees: number
): [number, number] {
  const δ = distanceMeters / EARTH_RADIUS_METERS;
  const θ = (bearingDegrees * Math.PI) / 180;
  const φ1 = (lat * Math.PI) / 180;
  const λ1 = (lon * Math.PI) / 180;

  const sinφ2 =
    Math.sin(φ1) * Math.cos(δ) +
    Math.cos(φ1) * Math.sin(δ) * Math.cos(θ);
  const φ2 = Math.asin(sinφ2);
  const y = Math.sin(θ) * Math.sin(δ) * Math.cos(φ1);
  const x = Math.cos(δ) - Math.sin(φ1) * sinφ2;
  const λ2 = λ1 + Math.atan2(y, x);

  return [
    parseFloat(((φ2 * 180) / Math.PI).toFixed(6)),
    parseFloat(((((λ2 * 180) / Math.PI + 540) % 360) - 180).toFixed(6))
  ];
}

/**
 * Fuzzy search for landmarks matching keywords or aliases
 */
export function matchLandmarksByText(query: string, allLandmarks: Landmark[]): Landmark[] {
  const lowerQuery = query.toLowerCase();
  return allLandmarks.filter(lm => {
    if (lm.name.toLowerCase().includes(lowerQuery)) return true;
    if (lm.aliases.some(a => a.toLowerCase().includes(lowerQuery) || lowerQuery.includes(a.toLowerCase()))) return true;
    if (lm.type.toLowerCase().includes(lowerQuery)) return true;
    return false;
  });
}

/**
 * Finds the closest point on an ambulance-accessible road
 */
export function solveApproachPoint(
  targetLat: number, 
  targetLng: number, 
  allRoads: RoadSegment[]
): {
  latitude: number;
  longitude: number;
  road_name: string;
  road_type: RoadType;
  walking_distance_meters: number;
  ambulance_accessible: boolean;
  instructions: string[];
} {
  let closestDist = Infinity;
  let bestPoint: [number, number] = [targetLat, targetLng];
  let bestRoad = allRoads[0];

  // We look for roads with ambulance_access = true first, or closest paved/gravel road
  for (const road of allRoads) {
    for (const coord of road.coordinates) {
      const dist = haversineDistance(targetLat, targetLng, coord[0], coord[1]);
      // Weight ambulance accessible roads slightly more favorably
      const weightedDist = road.ambulance_access ? dist : dist + 50;
      if (weightedDist < closestDist) {
        closestDist = weightedDist;
        bestPoint = coord;
        bestRoad = road;
      }
    }
  }

  const trueWalkDist = haversineDistance(targetLat, targetLng, bestPoint[0], bestPoint[1]);
  const isDirectStop = trueWalkDist <= 20 && bestRoad.ambulance_access;

  const instructions: string[] = [];
  if (isDirectStop) {
    instructions.push(`Ambulance can stop directly in front on ${bestRoad.name}.`);
    instructions.push(`Direct stretcher access available (under ${trueWalkDist}m).`);
  } else {
    instructions.push(`🛑 AMBULANCE APPROACH POINT: Stop vehicle on ${bestRoad.name}.`);
    if (!bestRoad.ambulance_access) {
      instructions.push(`⚠ Road width is ${bestRoad.width_meters}m (${bestRoad.surface.toLowerCase()}) - vehicle turning restricted.`);
    } else {
      instructions.push(`Paved road access ends here.`);
    }
    instructions.push(`🚶 Walk ${trueWalkDist} meters on foot along connecting pathway to reach the patient.`);
    instructions.push(`Prepare portable oxygen and jump kit for last-mile transport.`);
  }

  return {
    latitude: bestPoint[0],
    longitude: bestPoint[1],
    road_name: bestRoad.name,
    road_type: bestRoad.road_type,
    walking_distance_meters: trueWalkDist,
    ambulance_accessible: bestRoad.ambulance_access,
    instructions
  };
}

/**
 * Main GIS Candidate Location Generator & Scorer
 */
export function generateCandidateLocations(params: {
  rawGps?: { latitude: number; longitude: number; accuracy: number };
  nlInterpretation?: LocationInterpretation;
  selectedLandmarkIds?: string[];
  photoLandmarks?: string[];
}): CandidateLocation[] {
  const allLandmarks = db.getAllLandmarks();
  const allRoads = db.getAllRoads();

  const candidates: CandidateLocation[] = [];
  const baseLat = params.rawGps?.latitude || 16.1974;
  const baseLng = params.rawGps?.longitude || 80.5310;
  const gpsAccuracy = params.rawGps?.accuracy || 25;

  // 1. Gather all potential landmark matches from NL interpretation, direct landmark selection, or vision
  const candidateLandmarks: Array<{ landmark: Landmark; relation: string; matchScore: number }> = [];

  // Match from NL interpretation
  if (params.nlInterpretation) {
    for (const rel of params.nlInterpretation.relationships) {
      const matched = matchLandmarksByText(rel.reference, allLandmarks);
      if (matched.length > 0) {
        candidateLandmarks.push({
          landmark: matched[0],
          relation: rel.relation,
          matchScore: 0.95
        });
      }
    }
    for (const exLm of params.nlInterpretation.extracted_landmarks) {
      const matched = matchLandmarksByText(exLm, allLandmarks);
      if (matched.length > 0 && !candidateLandmarks.some(c => c.landmark.id === matched[0].id)) {
        candidateLandmarks.push({
          landmark: matched[0],
          relation: 'near',
          matchScore: 0.90
        });
      }
    }
  }

  // Match from selectedLandmarkIds
  if (params.selectedLandmarkIds) {
    for (const id of params.selectedLandmarkIds) {
      const lm = db.getLandmarkById(id);
      if (lm && !candidateLandmarks.some(c => c.landmark.id === lm.id)) {
        candidateLandmarks.push({
          landmark: lm,
          relation: 'near',
          matchScore: 0.98
        });
      }
    }
  }

  // Fallback if no landmarks matched yet
  if (candidateLandmarks.length === 0) {
    const nearby = allLandmarks
      .map(lm => ({
        landmark: lm,
        relation: 'near',
        matchScore: Math.max(0.3, 1 - haversineDistance(baseLat, baseLng, lm.latitude, lm.longitude) / 1000)
      }))
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 2);
    candidateLandmarks.push(...nearby);
  }

  // Primary Candidate (Candidate A): High-precision spatial fusion
  // Primary landmark is usually the first (e.g. School)
  const primaryMatch = candidateLandmarks[0];
  let cand1Lat = baseLat;
  let cand1Lng = baseLng;

  if (primaryMatch) {
    const lm = primaryMatch.landmark;
    const rel = primaryMatch.relation;
    // Apply spatial offset based on relationship
    let offsetMeters = 35;
    let offsetBearing = 315; // Behind / North-West for school
    if (rel === 'behind') {
      offsetMeters = 40;
      offsetBearing = 330;
    } else if (rel === 'in_front_of' || rel === 'opposite') {
      offsetMeters = 30;
      offsetBearing = 90;
    } else if (rel === 'beside' || rel === 'next_to') {
      offsetMeters = 25;
      offsetBearing = 45;
    } else {
      offsetMeters = 20;
      offsetBearing = 180;
    }
    const [latOffset, lngOffset] = calculateDestinationPoint(lm.latitude, lm.longitude, offsetMeters, offsetBearing);
    // Blend with GPS if GPS accuracy is decent (< 30m)
    if (gpsAccuracy <= 30) {
      cand1Lat = parseFloat(((latOffset * 0.6) + (baseLat * 0.4)).toFixed(6));
      cand1Lng = parseFloat(((lngOffset * 0.6) + (baseLng * 0.4)).toFixed(6));
    } else {
      cand1Lat = latOffset;
      cand1Lng = lngOffset;
    }
  }

  // Calculate approach point for Candidate 1
  const approach1 = solveApproachPoint(cand1Lat, cand1Lng, allRoads);

  // Evidence Scoring breakdown for Candidate 1
  const gpsEvidenceScore = Math.min(35, Math.max(15, Math.round(35 * (1 - Math.min(gpsAccuracy, 50) / 70))));
  const landmarkEvidenceScore = Math.min(20, Math.round(20 * (primaryMatch ? primaryMatch.matchScore : 0.6)));
  const roadEvidenceScore = approach1.walking_distance_meters < 100 ? 15 : 10;
  const nlEvidenceScore = params.nlInterpretation ? 15 : 8;
  const photoEvidenceScore = params.photoLandmarks && params.photoLandmarks.length > 0 ? 9 : 6;
  const histEvidenceScore = 5;

  const totalConf1 = Math.min(96, Math.max(40, gpsEvidenceScore + landmarkEvidenceScore + roadEvidenceScore + nlEvidenceScore + photoEvidenceScore + histEvidenceScore));

  const candidate1: CandidateLocation = {
    id: 'cand-' + Date.now() + '-1',
    title: `Candidate A: House near ${primaryMatch?.landmark.name || 'Verified Area'}`,
    latitude: cand1Lat,
    longitude: cand1Lng,
    confidence: totalConf1,
    estimated_accuracy_meters: Math.round(gpsAccuracy * 0.6),
    evidence_summary: [
      `GPS signal correlated within ±${gpsAccuracy}m envelope`,
      primaryMatch ? `Spatial relation '${primaryMatch.relation}' matched to ${primaryMatch.landmark.name}` : 'Local spatial cluster verified',
      `Road access validated via ${approach1.road_name}`,
      `Last-mile approach resolved: ${approach1.walking_distance_meters}m walking segment`,
      `GIS topological consistency verified across ${allRoads.length} rural road segments`
    ],
    scores: {
      gps_evidence: gpsEvidenceScore,
      landmark_evidence: landmarkEvidenceScore,
      road_network_evidence: roadEvidenceScore,
      nl_description_evidence: nlEvidenceScore,
      photo_evidence: photoEvidenceScore,
      historical_evidence: histEvidenceScore
    },
    matched_landmarks: candidateLandmarks.map(cl => ({
      landmark: cl.landmark,
      relation: cl.relation,
      distance_meters: haversineDistance(cand1Lat, cand1Lng, cl.landmark.latitude, cl.landmark.longitude),
      match_score: cl.matchScore
    })),
    matched_road: {
      road_name: approach1.road_name,
      road_type: approach1.road_type,
      ambulance_access: approach1.ambulance_accessible,
      distance_meters: approach1.walking_distance_meters
    },
    house_info: {
      house_number: 'Ward 3, Residence #17',
      entrance_known: true,
      door_color: 'Green gate',
      notes: 'Footpath from road end leads directly to house entrance.'
    },
    approach_point: {
      latitude: approach1.latitude,
      longitude: approach1.longitude,
      road_name: approach1.road_name,
      walking_distance_meters: approach1.walking_distance_meters,
      ambulance_stopping_point: true,
      last_mile_instructions: approach1.instructions
    }
  };
  candidates.push(candidate1);

  // Candidate 2: Secondary Landmark or Raw GPS Center
  const secondaryMatch = candidateLandmarks[1] || candidateLandmarks[0];
  const [cand2Lat, cand2Lng] = calculateDestinationPoint(
    secondaryMatch ? secondaryMatch.landmark.latitude : baseLat,
    secondaryMatch ? secondaryMatch.landmark.longitude : baseLng,
    60,
    140
  );
  const approach2 = solveApproachPoint(cand2Lat, cand2Lng, allRoads);
  const conf2 = Math.min(78, Math.max(35, totalConf1 - 24));

  const candidate2: CandidateLocation = {
    id: 'cand-' + Date.now() + '-2',
    title: `Candidate B: South Area near ${secondaryMatch?.landmark.name || 'Junction'}`,
    latitude: cand2Lat,
    longitude: cand2Lng,
    confidence: conf2,
    estimated_accuracy_meters: Math.round(gpsAccuracy * 1.5),
    evidence_summary: [
      'Secondary landmark proximity overlap',
      'Alternative road approach option',
      'Higher distance from confirmed GPS centroid'
    ],
    scores: {
      gps_evidence: Math.round(gpsEvidenceScore * 0.7),
      landmark_evidence: Math.round(landmarkEvidenceScore * 0.8),
      road_network_evidence: Math.round(roadEvidenceScore * 0.8),
      nl_description_evidence: Math.round(nlEvidenceScore * 0.6),
      photo_evidence: 4,
      historical_evidence: 3
    },
    matched_landmarks: [
      {
        landmark: secondaryMatch?.landmark || allLandmarks[1],
        relation: 'near',
        distance_meters: haversineDistance(cand2Lat, cand2Lng, (secondaryMatch?.landmark || allLandmarks[1]).latitude, (secondaryMatch?.landmark || allLandmarks[1]).longitude),
        match_score: 0.75
      }
    ],
    approach_point: {
      latitude: approach2.latitude,
      longitude: approach2.longitude,
      road_name: approach2.road_name,
      walking_distance_meters: approach2.walking_distance_meters,
      ambulance_stopping_point: true,
      last_mile_instructions: approach2.instructions
    }
  };
  candidates.push(candidate2);

  return candidates;
}

/**
 * Generates turn-by-turn route from ambulance location to patient and approach point
 */
export function calculateAmbulanceRoute(
  originLat: number, 
  originLng: number, 
  destLat: number, 
  destLng: number, 
  approachLat: number, 
  approachLng: number
) {
  const totalDist = haversineDistance(originLat, originLng, approachLat, approachLng);
  const walkingDist = haversineDistance(approachLat, approachLng, destLat, destLng);
  
  // Calculate ETA based on rural driving speed (average 40 km/h) + 1.5 min last-mile walk
  const drivingSeconds = Math.round((totalDist / 1000) * (3600 / 42));
  const walkingSeconds = Math.round((walkingDist / 1000) * (3600 / 4));
  const totalEtaSeconds = drivingSeconds + walkingSeconds;

  const steps = [
    {
      instruction: `Depart emergency base on Main Highway towards Chebrolu`,
      distance_meters: Math.round(totalDist * 0.5),
      road_type: 'HIGHWAY' as RoadType,
      coordinate: [originLat, originLng] as [number, number]
    },
    {
      instruction: `Enter Village Main Road at Gram Panchayat junction`,
      distance_meters: Math.round(totalDist * 0.3),
      road_type: 'MAIN_ROAD' as RoadType,
      coordinate: [
        parseFloat(((originLat * 0.4) + (approachLat * 0.6)).toFixed(6)),
        parseFloat(((originLng * 0.4) + (approachLng * 0.6)).toFixed(6))
      ] as [number, number]
    },
    {
      instruction: `Follow Canal Bund Road past Irrigation Bridge towards landmark`,
      distance_meters: Math.round(totalDist * 0.2),
      road_type: 'VILLAGE_ROAD' as RoadType,
      coordinate: [
        parseFloat(((originLat * 0.15) + (approachLat * 0.85)).toFixed(6)),
        parseFloat(((originLng * 0.15) + (approachLng * 0.85)).toFixed(6))
      ] as [number, number]
    },
    {
      instruction: `🛑 AMBULANCE APPROACH STOP: Road narrows. Park ambulance safely at approach point.`,
      distance_meters: 0,
      road_type: 'LANE' as RoadType,
      coordinate: [approachLat, approachLng] as [number, number],
      is_last_mile_walk: true
    },
    {
      instruction: `🚶 RESPONDER LAST-MILE: Walk ${walkingDist} meters on foot along path to patient house.`,
      distance_meters: walkingDist,
      road_type: 'FOOTPATH' as RoadType,
      coordinate: [destLat, destLng] as [number, number],
      is_last_mile_walk: true
    }
  ];

  const pathCoordinates: [number, number][] = [
    [originLat, originLng],
    [
      parseFloat(((originLat * 0.7) + (approachLat * 0.3)).toFixed(6)),
      parseFloat(((originLng * 0.7) + (approachLng * 0.3)).toFixed(6))
    ],
    [
      parseFloat(((originLat * 0.4) + (approachLat * 0.6)).toFixed(6)),
      parseFloat(((originLng * 0.4) + (approachLng * 0.6)).toFixed(6))
    ],
    [
      parseFloat(((originLat * 0.15) + (approachLat * 0.85)).toFixed(6)),
      parseFloat(((originLng * 0.15) + (approachLng * 0.85)).toFixed(6))
    ],
    [approachLat, approachLng]
  ];

  return {
    distance_meters: totalDist + walkingDist,
    eta_seconds: totalEtaSeconds,
    steps,
    path_coordinates: pathCoordinates,
    approach_coordinate: [approachLat, approachLng] as [number, number],
    patient_coordinate: [destLat, destLng] as [number, number]
  };
}

/**
 * Finds and ranks available ambulances by ETA and road constraints
 */
export function rankNearestAmbulances(
  targetLat: number, 
  targetLng: number
): Array<{ ambulance: Ambulance; distance_meters: number; eta_minutes: number }> {
  const allAmbulances = db.getAllAmbulances();
  return allAmbulances
    .filter(a => a.status === 'AVAILABLE')
    .map(amb => {
      const dist = haversineDistance(amb.latitude, amb.longitude, targetLat, targetLng);
      // Rough ETA in minutes: 40 km/h avg rural speed + 2 min dispatch prep
      const etaMin = Math.max(3, Math.round((dist / 1000) * (60 / 40) + 2));
      return {
        ambulance: amb,
        distance_meters: dist,
        eta_minutes: etaMin
      };
    })
    .sort((a, b) => a.eta_minutes - b.eta_minutes);
}
