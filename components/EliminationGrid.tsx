"use client";

import { useState } from "react";
import { Undo2, CheckCircle2, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import SelectionSidebar from "./SelectionSidebar";
import { useAppContext, ValueItem } from "@/lib/AppContext";

export default function EliminationGrid({
  initialValues,
  onConfirm
}: {
  initialValues: ValueItem[],
  onConfirm?: (values: ValueItem[]) => void
}) {
  const {
    eliminationStage: stage,
    setEliminationStage: setStage,
    selectedIds,
    setSelectedIds,
    eliminatedIds,
    setEliminatedIds
  } = useAppContext();

  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleToggleSelection = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((sId) => sId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const proceedToElimination = () => {
    setStage("elimination");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleElimination = (id: string) => {
    if (eliminatedIds.includes(id)) {
      setEliminatedIds(eliminatedIds.filter((elimId) => elimId !== id));
    } else {
      if (isComplete) return;
      setEliminatedIds([...eliminatedIds, id]);
    }
  };

  const handleUndo = () => {
    if (eliminatedIds.length === 0) return;
    setEliminatedIds(eliminatedIds.slice(0, -1));
  };

  const remainingCount = selectedIds.length - eliminatedIds.length;
  const isComplete = remainingCount === 7;

  const selectedValuesList = initialValues.filter(v =>
    selectedIds.includes(v.id) && (stage === "selection" || !eliminatedIds.includes(v.id))
  );

  const handleSidebarUnselect = (id: string) => {
    if (stage === "selection") {
      handleToggleSelection(id);
    } else {
      handleToggleElimination(id);
    }
  };

  const handleConfirm = () => {
    const finalValues = initialValues.filter(
      (v) => selectedIds.includes(v.id) && !eliminatedIds.includes(v.id)
    );
    if (onConfirm) {
      onConfirm(finalValues);
    }
  };

  const displayedValues = stage === "selection"
    ? initialValues
    : initialValues.filter((v) => selectedIds.includes(v.id));

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 font-sans pb-24">
      <SelectionSidebar
        selectedValues={selectedValuesList}
        onUnselect={handleSidebarUnselect}
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        stage={stage}
      />

      {/* Sticky Header */}
      <header className={`sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-gray-200 shadow-sm transition-all duration-300 ${isSidebarOpen ? "lg:mr-80" : ""}`}>
        <div className="max-w-5xl mx-auto px-6 py-4">

          {/* Sub-progress breadcrumb */}
          <div className="flex items-center gap-3 text-xs font-semibold tracking-wider uppercase text-gray-400 mb-4">
            <span className={`transition-colors ${stage === "selection" ? "text-purple-700" : ""}`}>Selection</span>
            <ArrowRight className="w-3 h-3" />
            <span className={`transition-colors ${stage === "elimination" ? "text-purple-700" : ""}`}>Elimination</span>
            <ArrowRight className="w-3 h-3" />
            <span>Tournament</span>
          </div>

          <div className="flex items-end justify-between">
            <div className="flex flex-col">
              <h1 className="text-xl font-semibold tracking-tight text-gray-900">Core Values</h1>
              <p className="text-sm text-gray-500 mt-1">
                {stage === "selection"
                  ? "Quickly select ~30 values that reflect your world."
                  : "Eliminate down to exactly 7."}
              </p>
            </div>

            <div className="flex items-center gap-6">
              {stage === "elimination" && (
                <div className="flex items-center gap-6">
                  {/* Focus Mode Toggle */}
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <div className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={isFocusMode}
                        onChange={(e) => setIsFocusMode(e.target.checked)}
                      />
                      <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
                    </div>
                    <span className="text-sm font-medium text-gray-500 group-hover:text-gray-900 transition-colors">
                      Hide Eliminated
                    </span>
                  </label>

                  <button
                    onClick={handleUndo}
                    disabled={eliminatedIds.length === 0}
                    className="flex items-center justify-center p-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm"
                    aria-label="Undo last elimination"
                    title="Undo Last"
                  >
                    <Undo2 className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className={`max-w-5xl mx-auto px-6 pt-10 transition-all duration-300 ${isSidebarOpen ? "lg:mr-80" : ""}`}>
        <motion.div
          layout
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          <AnimatePresence mode="popLayout">
            {displayedValues.map((val) => {
              if (stage === "selection") {
                const isSelected = selectedIds.includes(val.id);
                return (
                  <motion.button
                    key={val.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => handleToggleSelection(val.id)}
                    className={`
                      relative flex items-center justify-center p-6 rounded-xl border transition-all duration-300 ease-out cursor-pointer
                      ${isSelected
                        ? "ring-2 ring-purple-600 border-purple-600 bg-purple-50 shadow-sm"
                        : "bg-white border-gray-200 hover:border-purple-300 hover:bg-purple-50/40 hover:-translate-y-0.5"
                      }
                    `}
                    whileHover={isSelected ? {} : { y: -2 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span className={`font-medium tracking-wide ${isSelected ? "text-purple-800" : "text-gray-800"}`}>
                      {val.name}
                    </span>
                  </motion.button>
                );
              } else {
                // Elimination Stage
                const isEliminated = eliminatedIds.includes(val.id);
                if (isFocusMode && isEliminated) return null;

                const isDisabled = isComplete && !isEliminated;

                return (
                  <motion.button
                    key={val.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => handleToggleElimination(val.id)}
                    disabled={isDisabled}
                    className={`
                      relative flex items-center justify-center p-6 rounded-xl border transition-all duration-300 ease-out cursor-pointer
                      ${isEliminated
                          ? "bg-transparent border-gray-200 text-gray-300 opacity-40 scale-[0.98] hover:opacity-60"
                          : "bg-white border-gray-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_16px_rgba(0,0,0,0.06)] hover:border-purple-300 hover:-translate-y-0.5"
                      }
                      ${isComplete && !isEliminated
                          ? "ring-2 ring-purple-600 border-purple-600 cursor-default hover:-translate-y-0 shadow-lg"
                          : ""
                      }
                    `}
                    whileHover={isEliminated || isDisabled ? {} : { y: -2 }}
                    whileTap={isEliminated || isDisabled ? {} : { scale: 0.98 }}
                  >
                    <span className={`font-medium tracking-wide transition-all ${isEliminated ? "line-through decoration-gray-300" : isComplete ? "text-purple-800" : "text-gray-800"}`}>
                      {val.name}
                    </span>
                  </motion.button>
                );
              }
            })}
          </AnimatePresence>
        </motion.div>
      </main>

      {/* Floating Action Bar — Selection */}
      {stage === "selection" && selectedIds.length >= 10 && (
        <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-20 animate-in fade-in slide-in-from-bottom-5 duration-500 ${isSidebarOpen ? "lg:left-[calc(50%-160px)]" : ""}`}>
          <button
            onClick={proceedToElimination}
            className="flex items-center gap-3 px-8 py-4 bg-purple-700 hover:bg-purple-800 text-white rounded-full font-medium shadow-2xl shadow-purple-200 hover:scale-105 transition-all"
          >
            Proceed to Elimination ({selectedIds.length} Selected)
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Floating Action Bar — Elimination */}
      {stage === "elimination" && isComplete && (
        <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-20 animate-in fade-in slide-in-from-bottom-5 duration-500 ${isSidebarOpen ? "lg:left-[calc(50%-160px)]" : ""}`}>
          <button
            onClick={handleConfirm}
            className="flex items-center gap-3 px-8 py-4 bg-purple-700 hover:bg-purple-800 text-white rounded-full font-medium shadow-2xl shadow-purple-200 hover:scale-105 transition-all"
          >
            Confirm Core 7
            <CheckCircle2 className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
