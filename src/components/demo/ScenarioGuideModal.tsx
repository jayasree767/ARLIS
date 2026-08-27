import React, { useState } from 'react';
import { UserRole } from '../../types/index.js';
import { 
  Play, 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft, 
  ShieldAlert, 
  Sparkles, 
  Truck, 
  Radio, 
  Hospital as HospitalIcon, 
  Sliders, 
  Check, 
  RotateCcw,
  Footprints,
  Eye
} from 'lucide-react';

interface ScenarioGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectRole: (role: UserRole) => void;
  onExecuteStep: (stepNumber: number) => void;
  currentStep: number;
}

export const ScenarioGuideModal: React.FC<ScenarioGuideModalProps> = ({
  isOpen,
  onClose,
  onSelectRole,
  onExecuteStep,
  currentStep
}) => {
  if (!isOpen) return null;

  const scenarioSteps = [
    {
      step: 1,
      title: 'PHASE 01 // PATIENT GPS TRIGGER & UNCERTAINTY',
      role: 'PATIENT' as UserRole,
      summary: 'Patient in Chebrolu rural cluster triggers emergency. Raw cellular/GPS lock presents ±28m spatial uncertainty.',
      actionLabel: 'Trigger Patient GPS & Voice Prompt',
      details: 'Demonstrates 1-touch accessible mobile trigger and GPS uncertainty radius visualization.'
    },
    {
      step: 2,
      title: 'PHASE 02 // NATURAL LANGUAGE & LANDMARK EXTRACTION',
      role: 'PATIENT' as UserRole,
      summary: 'Patient provides natural description: "Behind government school, near blue water tank, second street from canal road".',
      actionLabel: 'Run Gemini AI Location Fusion',
      details: 'Gemini NLP parses landmarks and spatial relationships, fusing GPS, landmarks, road geometry, and computer vision.'
    },
    {
      step: 3,
      title: 'PHASE 03 // 0-100 CONFIDENCE & CANDIDATE LOCK',
      role: 'PATIENT' as UserRole,
      summary: 'Spatial fusion engine renders Candidate A with 91% confidence breakdown across 6 evidence dimensions.',
      actionLabel: 'Confirm Candidate A (91% Confidence)',
      details: 'Shows transparent evidence metrics and locks the verified patient house coordinates.'
    },
    {
      step: 4,
      title: 'PHASE 04 // CONTROL DISPATCH & TRAUMA MATCHING',
      role: 'DISPATCHER' as UserRole,
      summary: 'Dispatcher selects optimal ambulance (ARLIS-108-ALPHA, 4.8 km) and matches Level-1 GGH Guntur.',
      actionLabel: 'Dispatch Ambulance & Route',
      details: 'GIS engine matches response units and calculates driving distance and ETA.'
    },
    {
      step: 5,
      title: 'PHASE 05 // APPROACH POINT SOLVER & WALKING VECTOR',
      role: 'RESPONDER' as UserRole,
      summary: 'Road narrows to 2.8m unpaved past the water tank. Solves Approach Point 72m before house with dashed footpath.',
      actionLabel: 'View Responder Approach Navigation',
      details: 'Dual-phase navigation: Driving route + stopping point at culvert + 72m dashed footpath walk vector.'
    },
    {
      step: 6,
      title: 'PHASE 06 // PATIENT RENDEZVOUS GUIDANCE',
      role: 'PATIENT' as UserRole,
      summary: 'Patient receives live ambulance telemetry, paramedic contact, and instructions: "Turn on porch light, send guide to water tank".',
      actionLabel: 'Inspect Patient Tracking Card',
      details: 'Ensures coordinated rendezvous between rural family and approaching paramedics.'
    },
    {
      step: 7,
      title: 'PHASE 07 // HOSPITAL TRAUMA DESK RECEPTION',
      role: 'HOSPITAL' as UserRole,
      summary: 'GGH Guntur emergency desk receives incoming patient telemetry and pre-allocates trauma ICU bed.',
      actionLabel: 'Open Hospital Trauma Desk',
      details: 'Pre-arrival hospital notification and clinical telemetry intake.'
    },
    {
      step: 8,
      title: 'PHASE 08 // CLOSED-LOOP LEARNING FEEDBACK',
      role: 'RESPONDER' as UserRole,
      summary: 'Paramedic completes mission, verifies landmark accuracy, logs 72m walking distance, and feeds spatial weights back into ARLIS.',
      actionLabel: 'Complete Mission & Submit Feedback',
      details: 'Closed-loop continuous learning refines future rural GIS navigation and spatial weights.'
    }
  ];

  const currentStepData = scenarioSteps[currentStep - 1] || scenarioSteps[0];

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6 font-sans">
      <div className="bg-[#0a0a0a] text-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-white/20">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-white/15">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-white/50">
                SCENARIO WALKTHROUGH
              </span>
            </div>
            <h3 className="font-black text-xl sm:text-2xl tracking-[-0.03em] uppercase text-white">
              Rural Incident Master Flow
            </h3>
            <p className="text-[11px] uppercase tracking-[0.15em] text-white/60">
              Chebrolu — Tenali — Guntur Rural Sector (AP)
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-white/20 hover:border-white text-white/60 hover:text-white flex items-center justify-center text-sm font-bold transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Step Progression Indicators */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 no-scrollbar">
          {scenarioSteps.map((s) => {
            const isDone = s.step < currentStep;
            const isCurrent = s.step === currentStep;

            return (
              <button
                key={s.step}
                onClick={() => {
                  onSelectRole(s.role);
                  onExecuteStep(s.step);
                }}
                className={`flex items-center justify-center w-8 h-8 rounded-full text-[11px] font-black tracking-wider transition shrink-0 cursor-pointer ${
                  isCurrent
                    ? 'bg-white text-black ring-4 ring-white/20 shadow-lg'
                    : isDone
                    ? 'bg-white/20 text-white border border-white/40'
                    : 'bg-white/5 text-white/40 border border-white/10 hover:border-white/30'
                }`}
                title={s.title}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : s.step}
              </button>
            );
          })}
        </div>

        {/* Active Step Details Card */}
        <div className="bg-[#121212] p-5 sm:p-6 rounded-xl space-y-4 border border-white/15">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-white uppercase tracking-[0.25em] font-mono">
              [STEP 0{currentStep} / 0{scenarioSteps.length}]
            </span>
            <span className="px-3 py-1 rounded-full border border-white/20 bg-white/5 text-[10px] font-bold uppercase tracking-widest text-white/80">
              Role: {currentStepData.role}
            </span>
          </div>

          <h4 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">
            {currentStepData.title}
          </h4>

          <p className="text-xs text-white/80 leading-relaxed font-normal">
            {currentStepData.summary}
          </p>

          <div className="bg-[#181818] p-3.5 rounded-lg border border-white/10 text-xs text-white/70 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 shrink-0 text-white mt-0.5" />
            <span className="leading-snug">{currentStepData.details}</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
          <button
            onClick={() => {
              if (currentStep > 1) {
                const prev = currentStep - 1;
                onSelectRole(scenarioSteps[prev - 1].role);
                onExecuteStep(prev);
              }
            }}
            disabled={currentStep === 1}
            className="px-4 py-2.5 rounded-full border border-white/20 hover:border-white/40 text-white/70 hover:text-white font-bold text-xs uppercase tracking-wider transition flex items-center gap-1.5 disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev</span>
          </button>

          <button
            onClick={() => {
              onSelectRole(currentStepData.role);
              onExecuteStep(currentStep);
            }}
            className="flex-1 py-3 px-5 rounded-full bg-white hover:bg-white/90 text-black font-black text-xs uppercase tracking-widest transition flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-[0.98]"
          >
            <span>▶ EXECUTE: {currentStepData.actionLabel}</span>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              if (currentStep < scenarioSteps.length) {
                const next = currentStep + 1;
                onSelectRole(scenarioSteps[next - 1].role);
                onExecuteStep(next);
              } else {
                onClose();
              }
            }}
            className="px-4 py-2.5 rounded-full border border-white/20 hover:border-white/40 text-white/70 hover:text-white font-bold text-xs uppercase tracking-wider transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>{currentStep === scenarioSteps.length ? 'Close' : 'Next'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
