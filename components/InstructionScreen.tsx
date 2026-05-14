"use client";

import { LucideIcon, ArrowRight } from "lucide-react";

interface InstructionScreenProps {
  icon: LucideIcon;
  heading: string;
  bullets: string[];
  buttonText: string;
  onBegin: () => void;
}

export default function InstructionScreen({
  icon: Icon,
  heading,
  bullets,
  buttonText,
  onBegin,
}: InstructionScreenProps) {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-700">
      <div className="max-w-xl w-full space-y-12">
        {/* Icon */}
        <div className="flex justify-center animate-in zoom-in-95 duration-700 delay-150 fill-mode-both">
          <div className="relative">
            <div className="absolute inset-0 bg-purple-100 rounded-full scale-150 blur-2xl opacity-60" />
            <div className="relative w-20 h-20 bg-white border border-purple-100 rounded-3xl flex items-center justify-center shadow-xl shadow-purple-100/50">
              <Icon className="w-10 h-10 text-purple-700" strokeWidth={1.5} />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700 delay-300 fill-mode-both">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900 leading-tight">
            {heading}
          </h1>

          <ul className="space-y-4 text-left max-w-sm mx-auto">
            {bullets.map((bullet, index) => (
              <li
                key={index}
                className="flex items-start gap-3 text-gray-600 animate-in slide-in-from-left-4 duration-500 fill-mode-both"
                style={{ animationDelay: `${500 + index * 100}ms` }}
              >
                <div className="mt-2 w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0" />
                <span className="text-lg leading-relaxed">{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Button */}
        <div className="pt-4 animate-in fade-in duration-700 delay-1000 fill-mode-both">
          <button
            onClick={onBegin}
            className="group relative inline-flex items-center gap-3 px-10 py-5 bg-purple-700 hover:bg-purple-800 text-white rounded-full font-semibold text-lg transition-all shadow-2xl shadow-purple-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            {buttonText}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
