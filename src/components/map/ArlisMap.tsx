import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Landmark, 
  RoadSegment, 
  Ambulance, 
  Hospital, 
  EmergencyRecord, 
  CandidateLocation 
} from '../../types/index.js';
import { 
  Layers, 
  Eye, 
  EyeOff, 
  Navigation, 
  MapPin, 
  Building2, 
  Crosshair, 
  Zap 
} from 'lucide-react';

interface ArlisMapProps {
  center?: [number, number];
  zoom?: number;
  emergency?: EmergencyRecord | null;
  candidateLocations?: CandidateLocation[];
  selectedCandidateId?: string;
  landmarks?: Landmark[];
  roads?: RoadSegment[];
  ambulances?: Ambulance[];
  hospitals?: Hospital[];
  onLocationSelect?: (lat: number, lng: number) => void;
  interactivePinPlacement?: boolean;
  lowBandwidthMode?: boolean;
  height?: string;
  showApproachPoint?: boolean;
  showWalkingVector?: boolean;
}

export const ArlisMap: React.FC<ArlisMapProps> = ({
  center = [16.1974, 80.5312],
  zoom = 16,
  emergency,
  candidateLocations = [],
  selectedCandidateId,
  landmarks = [],
  roads = [],
  ambulances = [],
  hospitals = [],
  onLocationSelect,
  interactivePinPlacement = false,
  lowBandwidthMode = false,
  height = '500px',
  showApproachPoint = true,
  showWalkingVector = true
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  // Layer toggle states
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [showRoads, setShowRoads] = useState(true);
  const [showFleet, setShowFleet] = useState(true);
  const [showHospitals, setShowHospitals] = useState(true);
  const [mapType, setMapType] = useState<'osm' | 'satellite' | 'topo'>('osm');

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [center[0], center[1]] as L.LatLngTuple,
        zoom,
        zoomControl: false,
        attributionControl: false
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Map tile provider with dark theme
      const tileUrl = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

      const tileLayer = L.tileLayer(tileUrl, {
        maxZoom: 19,
        subdomains: ['a', 'b', 'c']
      }).addTo(map);

      (map as any)._tileLayer = tileLayer;

      const lg = L.layerGroup().addTo(map);
      layerGroupRef.current = lg;

      mapInstanceRef.current = map;

      // Handle map clicks for pin placement
      map.on('click', (e: L.LeafletMouseEvent) => {
        if (onLocationSelect) {
          onLocationSelect(parseFloat(e.latlng.lat.toFixed(6)), parseFloat(e.latlng.lng.toFixed(6)));
        }
      });
    }

    return () => {
      // Cleanup on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update center when center prop changes
  useEffect(() => {
    if (mapInstanceRef.current && center) {
      mapInstanceRef.current.panTo([center[0], center[1]] as L.LatLngTuple, { animate: true, duration: 0.8 });
    }
  }, [center[0], center[1], zoom]);

  // Render all dynamic vector layers and markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const lg = layerGroupRef.current;
    if (!map || !lg) return;

    lg.clearLayers();

    // 1. Draw Road Network
    if (showRoads && roads.length > 0) {
      roads.forEach(road => {
        let color = '#3b82f6';
        let weight = 4;
        let dashArray = undefined;

        if (road.road_type === 'HIGHWAY') {
          color = '#1d4ed8';
          weight = 6;
        } else if (road.road_type === 'MAIN_ROAD') {
          color = '#2563eb';
          weight = 5;
        } else if (road.road_type === 'VILLAGE_ROAD') {
          color = '#0284c7';
          weight = 4;
        } else if (road.road_type === 'LANE') {
          color = '#d97706';
          weight = 3;
          dashArray = road.ambulance_access ? undefined : '5, 5';
        } else if (road.road_type === 'FOOTPATH') {
          color = '#15803d';
          weight = 2;
          dashArray = '3, 4';
        }

        const polyline = L.polyline(road.coordinates as L.LatLngExpression[], {
          color,
          weight,
          dashArray,
          opacity: 0.85
        });

        polyline.bindTooltip(`
          <div class="p-1 text-xs">
            <p class="font-bold">${road.name}</p>
            <p class="text-slate-600">${road.road_type} (${road.width_meters}m, ${road.surface})</p>
            <p class="${road.ambulance_access ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}">
              ${road.ambulance_access ? '✓ Ambulance Accessible' : '⚠ Ambulance Access Limited'}
            </p>
          </div>
        `);
        polyline.addTo(lg);
      });
    }

    // 2. Draw Landmarks
    if (showLandmarks && landmarks.length > 0) {
      landmarks.forEach(lm => {
        const getIconDetails = (type: string) => {
          switch (type) {
            case 'SCHOOL': return { bg: 'bg-amber-600', icon: '🏫', border: 'border-amber-400' };
            case 'WATER_TANK': return { bg: 'bg-cyan-600', icon: '💧', border: 'border-cyan-400' };
            case 'TEMPLE': return { bg: 'bg-orange-600', icon: '🛕', border: 'border-orange-400' };
            case 'BRIDGE': return { bg: 'bg-slate-700', icon: '🌉', border: 'border-slate-400' };
            case 'CLINIC': return { bg: 'bg-red-600', icon: '🏥', border: 'border-red-400' };
            case 'TREE': return { bg: 'bg-emerald-700', icon: '🌳', border: 'border-emerald-400' };
            case 'GOVERNMENT_BUILDING': return { bg: 'bg-indigo-700', icon: '🏛️', border: 'border-indigo-400' };
            default: return { bg: 'bg-blue-600', icon: '📍', border: 'border-blue-400' };
          }
        };

        const { bg, icon, border } = getIconDetails(lm.type);

        const customIcon = L.divIcon({
          className: 'custom-landmark-pin',
          html: `
            <div class="flex items-center gap-1 group cursor-pointer">
              <div class="w-7 h-7 rounded-full ${bg} ${border} border-2 text-white flex items-center justify-center text-xs shadow-md transform transition hover:scale-110">
                ${icon}
              </div>
              <span class="bg-slate-900/90 text-slate-100 text-[10px] font-medium px-1.5 py-0.5 rounded shadow-sm whitespace-nowrap pointer-events-none hidden sm:inline-block">
                ${lm.name.split('(')[0]}
              </span>
            </div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });

        const marker = L.marker([lm.latitude, lm.longitude], { icon: customIcon });
        marker.bindPopup(`
          <div class="p-2 text-xs font-sans">
            <div class="flex items-center gap-1 font-bold text-slate-900">
              <span>${icon}</span>
              <span>${lm.name}</span>
            </div>
            <p class="text-slate-600 text-[11px] mt-1">${lm.description || ''}</p>
            <div class="mt-2 flex items-center justify-between text-[10px] text-slate-500 border-t pt-1">
              <span>Status: <b class="text-emerald-700">${lm.verification_status}</b></span>
              <span>Conf: ${Math.round(lm.confidence * 100)}%</span>
            </div>
          </div>
        `);
        marker.addTo(lg);
      });
    }

    // 3. Draw Active Emergency & Candidate Locations
    const primaryLat = emergency?.confirmed_location?.latitude || emergency?.selected_candidate?.latitude || emergency?.raw_gps?.latitude;
    const primaryLng = emergency?.confirmed_location?.longitude || emergency?.selected_candidate?.longitude || emergency?.raw_gps?.longitude;
    const accuracy = emergency?.confirmed_location?.accuracy_meters || emergency?.raw_gps?.accuracy || 25;

    if (primaryLat && primaryLng) {
      // Uncertainty circle
      const circle = L.circle([primaryLat, primaryLng], {
        radius: accuracy,
        color: '#ef4444',
        fillColor: '#fee2e2',
        fillOpacity: 0.25,
        weight: 1.5,
        dashArray: '4, 4'
      });
      circle.addTo(lg);

      // Patient location marker
      const patientIcon = L.divIcon({
        className: 'patient-beacon',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="absolute -inset-2 rounded-full bg-red-500/30 animate-ping"></div>
            <div class="w-9 h-9 rounded-full bg-red-600 border-2 border-white shadow-xl flex items-center justify-center text-white font-bold text-sm">
              🚨
            </div>
            <div class="absolute -top-6 bg-red-700 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow whitespace-nowrap">
              PATIENT (${Math.round(emergency?.confirmed_location?.confidence || 91)}% Conf)
            </div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });

      const patientMarker = L.marker([primaryLat, primaryLng], { icon: patientIcon });
      patientMarker.bindPopup(`
        <div class="p-2 text-xs font-sans">
          <p class="font-bold text-red-600 flex items-center gap-1">
            <span>🚨</span>
            <span>Emergency: ${emergency?.emergency_id || 'Active'}</span>
          </p>
          <p class="text-slate-700 font-semibold mt-1">${emergency?.patient_name || 'Patient'}</p>
          <p class="text-slate-600 text-[11px]">${emergency?.chief_complaint || 'Medical Emergency'}</p>
          <div class="mt-2 bg-red-50 p-1.5 rounded border border-red-200 text-[11px]">
            <p><b>GPS Accuracy:</b> ±${accuracy}m</p>
            <p><b>Confidence:</b> ${emergency?.confirmed_location?.confidence || 91}%</p>
          </div>
        </div>
      `);
      patientMarker.addTo(lg);
    }

    // 4. Draw Approach Point (where ambulance stops)
    const approachLat = emergency?.approach_point?.latitude || emergency?.selected_candidate?.approach_point?.latitude;
    const approachLng = emergency?.approach_point?.longitude || emergency?.selected_candidate?.approach_point?.longitude;
    const walkDistance = emergency?.approach_point?.walking_distance_meters || emergency?.selected_candidate?.approach_point?.walking_distance_meters || 72;

    if (showApproachPoint && approachLat && approachLng) {
      const approachIcon = L.divIcon({
        className: 'approach-point-marker',
        html: `
          <div class="flex flex-col items-center">
            <div class="w-8 h-8 rounded-full bg-amber-500 border-2 border-white shadow-lg flex items-center justify-center text-slate-950 font-bold text-xs">
              🛑
            </div>
            <div class="bg-amber-600 text-white text-[9px] font-bold px-1 rounded shadow whitespace-nowrap mt-0.5">
              APPROACH STOP
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const approachMarker = L.marker([approachLat, approachLng], { icon: approachIcon });
      approachMarker.bindPopup(`
        <div class="p-2 text-xs font-sans">
          <p class="font-bold text-amber-600">🛑 Recommended Ambulance Stopping Point</p>
          <p class="text-slate-700 mt-1 font-medium">${emergency?.approach_point?.road_name || 'Road Access End'}</p>
          <p class="text-slate-600 text-[11px] mt-1">Ambulance road width limit reached. Walk remaining <b>${walkDistance}m</b> on foot to patient house.</p>
        </div>
      `);
      approachMarker.addTo(lg);

      // 5. Draw Walking Vector (from Approach Point to Patient House)
      if (showWalkingVector && primaryLat && primaryLng) {
        const walkingLine = L.polyline(
          [
            [approachLat, approachLng],
            [primaryLat, primaryLng]
          ],
          {
            color: '#dc2626',
            weight: 3.5,
            dashArray: '6, 6',
            opacity: 0.9
          }
        );
        walkingLine.bindTooltip(`
          <div class="p-1 text-xs font-bold text-red-700">
            🚶 Walk ${walkDistance}m to Patient House
          </div>
        `);
        walkingLine.addTo(lg);
      }
    }

    // 6. Draw Ambulance Driving Route
    if (emergency?.route?.path_coordinates && emergency.route.path_coordinates.length > 0) {
      const routeLine = L.polyline(emergency.route.path_coordinates as L.LatLngExpression[], {
        color: '#059669',
        weight: 5,
        opacity: 0.85
      });
      routeLine.bindTooltip(`
        <div class="p-1 text-xs">
          <p class="font-bold text-emerald-700">Ambulance Route</p>
          <p class="text-slate-600">Distance: ${(emergency.route.distance_meters / 1000).toFixed(1)} km</p>
          <p class="text-slate-600">ETA: ${Math.round(emergency.route.eta_seconds / 60)} mins</p>
        </div>
      `);
      routeLine.addTo(lg);
    }

    // 7. Draw Ambulances
    if (showFleet && ambulances.length > 0) {
      ambulances.forEach(amb => {
        const isAssigned = amb.id === emergency?.assigned_ambulance_id;
        const ambIcon = L.divIcon({
          className: 'ambulance-marker',
          html: `
            <div class="flex flex-col items-center">
              <div class="w-8 h-8 rounded-full ${isAssigned ? 'bg-emerald-600 animate-bounce' : 'bg-blue-600'} border-2 border-white shadow-lg flex items-center justify-center text-white text-xs">
                🚑
              </div>
              <span class="bg-slate-900 text-white text-[9px] font-bold px-1 rounded shadow whitespace-nowrap mt-0.5">
                ${amb.call_sign.split('-').pop()}
              </span>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });

        const marker = L.marker([amb.latitude, amb.longitude], { icon: ambIcon });
        marker.bindPopup(`
          <div class="p-2 text-xs font-sans">
            <p class="font-bold text-emerald-700 flex items-center gap-1">
              <span>🚑</span>
              <span>${amb.call_sign} (${amb.vehicle_number})</span>
            </p>
            <p class="text-slate-600 text-[11px]">Type: ${amb.type.replace(/_/g, ' ')}</p>
            <p class="text-slate-600 text-[11px]">Status: <b class="${amb.status === 'AVAILABLE' ? 'text-emerald-600' : 'text-amber-600'}">${amb.status}</b></p>
            <p class="text-slate-600 text-[11px]">Driver: ${amb.driver_name} (${amb.driver_phone})</p>
          </div>
        `);
        marker.addTo(lg);
      });
    }

    // 8. Draw Hospitals
    if (showHospitals && hospitals.length > 0) {
      hospitals.forEach(hosp => {
        const hospIcon = L.divIcon({
          className: 'hospital-marker',
          html: `
            <div class="w-7 h-7 rounded-full bg-purple-700 border-2 border-white shadow-md flex items-center justify-center text-white text-xs">
              🏥
            </div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });

        const marker = L.marker([hosp.latitude, hosp.longitude], { icon: hospIcon });
        marker.bindPopup(`
          <div class="p-2 text-xs font-sans">
            <p class="font-bold text-purple-800">🏥 ${hosp.name}</p>
            <p class="text-slate-600 text-[11px]">${hosp.trauma_level.replace('_', ' ')} Trauma Centre</p>
            <p class="text-slate-600 text-[11px]">ICU Beds Available: <b class="text-purple-700">${hosp.available_icu_beds}</b></p>
            <p class="text-slate-500 text-[10px] mt-1">${hosp.address}</p>
          </div>
        `);
        marker.addTo(lg);
      });
    }
  }, [
    emergency,
    candidateLocations,
    selectedCandidateId,
    landmarks,
    roads,
    ambulances,
    hospitals,
    showLandmarks,
    showRoads,
    showFleet,
    showHospitals,
    showApproachPoint,
    showWalkingVector
  ]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-[#090909]" style={{ height }}>
      {/* Interactive Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Layer Control Bar & Legend Overlay */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
        <div className="bg-[#0a0a0a]/95 backdrop-blur-md text-white p-3 rounded-xl shadow-2xl text-xs space-y-2 border border-white/15 max-w-[220px]">
          <div className="flex items-center justify-between pb-1.5 border-b border-white/10 font-black text-[10px] uppercase tracking-[0.2em] text-white">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-white" />
              <span>GIS Layers</span>
            </span>
            {lowBandwidthMode && (
              <span className="border border-amber-400 bg-amber-400/20 text-amber-300 text-[8px] font-bold px-1.5 py-0.2 rounded-full uppercase tracking-widest">
                2G
              </span>
            )}
          </div>

          <label className="flex items-center justify-between gap-2 cursor-pointer hover:text-white transition text-[11px] text-white/80">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              <span className="font-medium">Landmarks ({landmarks.length})</span>
            </span>
            <input 
              type="checkbox" 
              checked={showLandmarks} 
              onChange={e => setShowLandmarks(e.target.checked)}
              className="rounded accent-white text-xs cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-2 cursor-pointer hover:text-white transition text-[11px] text-white/80">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span className="font-medium">Roads ({roads.length})</span>
            </span>
            <input 
              type="checkbox" 
              checked={showRoads} 
              onChange={e => setShowRoads(e.target.checked)}
              className="rounded accent-white text-xs cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-2 cursor-pointer hover:text-white transition text-[11px] text-white/80">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span className="font-medium">Ambulances ({ambulances.length})</span>
            </span>
            <input 
              type="checkbox" 
              checked={showFleet} 
              onChange={e => setShowFleet(e.target.checked)}
              className="rounded accent-white text-xs cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-2 cursor-pointer hover:text-white transition text-[11px] text-white/80">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-400"></span>
              <span className="font-medium">Hospitals ({hospitals.length})</span>
            </span>
            <input 
              type="checkbox" 
              checked={showHospitals} 
              onChange={e => setShowHospitals(e.target.checked)}
              className="rounded accent-white text-xs cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Interactive Pin placement hint banner */}
      {interactivePinPlacement && (
        <div className="absolute top-3 left-3 z-10 bg-white text-black px-3.5 py-1.5 rounded-full shadow-xl text-[11px] font-black uppercase tracking-wider flex items-center gap-2 border border-white">
          <Crosshair className="w-3.5 h-3.5 animate-spin text-black" />
          <span>Click map to place location pin</span>
        </div>
      )}

      {/* Map Legend Footer */}
      <div className="absolute bottom-3 left-3 z-10 bg-[#0a0a0a]/95 backdrop-blur-md text-white/80 px-3.5 py-2 rounded-full shadow-2xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-3.5 border border-white/15 overflow-x-auto max-w-[calc(100%-80px)]">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 border border-white"></span>
          <span>Patient</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-white"></span>
          <span>Stop Point</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 border-t border-dashed border-white"></span>
          <span>Footpath</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-emerald-400"></span>
          <span>Route</span>
        </span>
      </div>
    </div>
  );
};
