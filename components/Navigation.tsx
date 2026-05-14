"use client";

import React from "react";
import { ChevronLeft } from "lucide-react";
import { useAppContext, Stage } from "@/lib/AppContext";

const STAGES: { id: Stage; label: string }[] = [
  { id: "selection", label: "Selection" },
  { id: "tournament", label: "Tournament" },
  { id: "definitions", label: "Definitions" },
  { id: "wheel", label: "Wheel" },
  { id: "summary", label: "Summary" },
];

export default function Navigation() {
  const { stage, goBack } = useAppContext();

  const currentStageIndex = STAGES.findIndex((s) => s.id === stage);

  return (
    <header className="sticky top-0 z-[100] bg-white/80 backdrop-blur-xl border-b border-gray-200/60 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between relative">

        {/* HCC Logo */}
        <div className="w-24 flex items-center">
          {/* Replace /hcc-logo.png with the actual logo file in your /public folder */}
          <img
            src="/hcc-logo.png"
            alt="HCC Global"
            className="h-9 w-auto object-contain"
            onError={(e) => {
              // Fallback badge if logo file not found
              const target = e.currentTarget;
              target.style.display = "none";
              const fallback = target.nextElementSibling as HTMLElement;
              if (fallback) fallback.style.display = "flex";
            }}
          />
          <div
            className="hidden items-center justify-center h-9 w-9 rounded-lg bg-purple-700 text-white text-xs font-bold"
          >
            HCC
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="flex-1 flex justify-center max-w-2xl px-4">
          <nav className="flex items-center justify-between w-full relative">
            {/* Background Line */}
            <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-gray-100 -translate-y-1/2 z-0" />

            {/* Active Progress Line */}
            <div
              className="absolute top-1/2 left-0 h-[2px] bg-purple-600 -translate-y-1/2 z-0 transition-all duration-700 ease-in-out"
              style={{ width: `${(currentStageIndex / (STAGES.length - 1)) * 100}%` }}
            />

            {STAGES.map((s, index) => {
              const isCompleted = index < currentStageIndex;
              const isActive = index === currentStageIndex;

              return (
                <div key={s.id} className="relative z-10 flex flex-col items-center">
                  <div
                    className={`
                      w-3 h-3 rounded-full border-2 transition-all duration-500
                      ${isCompleted ? "bg-purple-600 border-purple-600" : ""}
                      ${isActive ? "bg-white border-purple-600 scale-125 ring-4 ring-purple-600/20" : ""}
                      ${!isCompleted && !isActive ? "bg-white border-gray-200 shadow-sm" : ""}
                    `}
                  />
                  <span
                    className={`
                      absolute top-6 whitespace-nowrap text-[10px] font-bold uppercase tracking-widest transition-all duration-300
                      ${isActive ? "text-purple-700 opacity-100 translate-y-0" : "text-gray-400 opacity-0 translate-y-1 sm:opacity-100 sm:translate-y-0 sm:text-[9px]"}
                    `}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Back Button */}
        <div className="w-24 flex justify-end">
          {currentStageIndex > 0 && (
            <button
              onClick={goBack}
              className="group flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-gray-900 transition-all"
            >
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 border border-gray-200 group-hover:border-purple-300 group-hover:bg-purple-50 group-hover:scale-110 transition-all">
                <ChevronLeft className="w-4 h-4" />
              </div>
              <span className="hidden sm:inline">Back</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
