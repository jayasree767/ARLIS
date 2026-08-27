import { Hospital, EmergencySeverity } from '../src/types/index.js';
import { db } from './db.js';
import { haversineDistance } from './gis.js';

export interface HospitalRankingResult {
  hospital: Hospital;
  distance_km: number;
  eta_minutes: number;
  trauma_score: number; // 0-100 match score
  match_reasons: string[];
}

export function rankHospitalsForEmergency(
  patientLat: number,
  patientLng: number,
  severity: EmergencySeverity = 'HIGH',
  requiredSpecialty?: string
): HospitalRankingResult[] {
  const allHospitals = db.getAllHospitals();

  return allHospitals.map(hosp => {
    const distMeters = haversineDistance(patientLat, patientLng, hosp.latitude, hosp.longitude);
    const distKm = parseFloat((distMeters / 1000).toFixed(1));
    // Avg rural road speed: 45 km/h for highway/major connections + 3 min intake buffer
    const etaMin = Math.max(4, Math.round((distKm / 45) * 60 + 3));

    // Calculate Trauma Suitability Score
    let traumaScore = 50;
    const matchReasons: string[] = [];

    // Distance factor (closer is higher, max 30 pts)
    const distanceScore = Math.max(0, 30 - distKm * 0.8);
    traumaScore += distanceScore;
    matchReasons.push(`${distKm} km (${etaMin} mins) transit distance`);

    // Severity & Trauma Level Match
    if (severity === 'CRITICAL') {
      if (hosp.trauma_level === 'LEVEL_1') {
        traumaScore += 25;
        matchReasons.push('Level-1 Tertiary Trauma Care & 24/7 Surgeon on duty');
      } else if (hosp.trauma_level === 'LEVEL_2') {
        traumaScore += 15;
        matchReasons.push('Level-2 Area Hospital with ICU');
      } else {
        traumaScore -= 10;
        matchReasons.push('Primary centre (Stabilization only before transfer)');
      }
    } else {
      if (hosp.trauma_level === 'LEVEL_1' || hosp.trauma_level === 'LEVEL_2') {
        traumaScore += 20;
      } else {
        traumaScore += 15;
        matchReasons.push('Rapid local stabilization centre');
      }
    }

    // ICU and Bed Availability (max 20 pts)
    if (hosp.available_icu_beds > 5) {
      traumaScore += 15;
      matchReasons.push(`${hosp.available_icu_beds} ICU beds available`);
    } else if (hosp.available_icu_beds > 0) {
      traumaScore += 8;
      matchReasons.push(`${hosp.available_icu_beds} ICU bed ready`);
    } else {
      traumaScore -= 15;
      matchReasons.push('ICU at capacity (transfer needed)');
    }

    // Blood Bank
    if (hosp.blood_bank_available) {
      traumaScore += 10;
      matchReasons.push('24x7 Blood Bank operational');
    }

    // Specialty matching
    if (requiredSpecialty && hosp.specialties.some(s => s.toLowerCase().includes(requiredSpecialty.toLowerCase()))) {
      traumaScore += 15;
      matchReasons.push(`Direct specialty match: ${requiredSpecialty}`);
    }

    const normalizedScore = Math.min(99, Math.max(20, Math.round(traumaScore)));

    return {
      hospital: {
        ...hosp,
        distance_km: distKm,
        eta_minutes: etaMin,
        trauma_score: normalizedScore
      },
      distance_km: distKm,
      eta_minutes: etaMin,
      trauma_score: normalizedScore,
      match_reasons: matchReasons
    };
  }).sort((a, b) => b.trauma_score - a.trauma_score);
}
