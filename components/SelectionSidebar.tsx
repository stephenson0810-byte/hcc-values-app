"use client";

import { X, ChevronRight, ChevronLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { ValueItem } from "@/lib/AppContext";

interface SelectionSidebarProps {
  selectedValues: ValueItem[];
  onUnselect: (id: string) => void;
  isOpen?: boolean;
  onToggle?: () => void;
  stage: "selection" | "elimination";
}

export default function SelectionSidebar({
  selectedValues,
  onUnselect,
  isOpen: propsIsOpen,
  onToggle,
  stage
}: SelectionSidebarProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [internalIsOpen, setInternalIsOpen] = useState(true);

  const isOpen = onToggle ? propsIsOpen : internalIsOpen;
  const toggle = onToggle || (() => setInternalIsOpen(!internalIsOpen));

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const containerVariants = {
    open: {
      x: 0,
      width: isMobile ? "100%" : "320px",
      transition: { type: "spring" as const, damping: 25, stiffness: 200 }
    },
    closed: {
      x: isMobile ? "0" : "100%",
      width: isMobile ? "100%" : "0px",
      height: isMobile ? "64px" : "100vh",
      transition: { type: "spring" as const, damping: 25, stiffness: 200 }
    }
  };

  return (
    <>
      {/* Desktop Sidebar / Mobile Drawer */}
      <motion.aside
        initial={false}
        animate={isOpen ? "open" : "closed"}
        variants={containerVariants}
        className={`fixed right-0 top-0 z-40 bg-white border-l border-gray-200 shadow-2xl flex flex-col ${
          isMobile ? "bottom-0 top-auto h-auto max-h-[80vh] border-l-0 border-t" : "h-screen"
        }`}
      >
        {/* Toggle Button — Desktop */}
        {!isMobile && (
          <button
            onClick={toggle}
            className="absolute left-0 top-1/2 -translate-x-full h-16 w-6 bg-white border border-r-0 border-gray-200 rounded-l-xl flex items-center justify-center text-gray-400 hover:text-purple-600 transition-colors shadow-[-4px_0_12px_rgba(0,0,0,0.05)]"
          >
            {isOpen ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        )}

        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-purple-50/60">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-purple-400">
              Selection
            </h2>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-light tracking-tighter text-purple-700">
                {selectedValues.length}
              </span>
              <span className="text-xs font-medium text-gray-500">Values Selected</span>
            </div>
          </div>
          {isMobile && (
            <button
              onClick={toggle}
              className="p-2 rounded-full bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors"
            >
              {isOpen ? <X size={20} /> : <span className="text-xs font-bold px-2">VIEW</span>}
            </button>
          )}
        </div>

        {/* Content — Chips Grid */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-gray-200">
          <AnimatePresence mode="popLayout">
            <div className="flex flex-wrap gap-2">
              {selectedValues.length === 0 ? (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-sm text-gray-400 italic"
                >
                  No values selected yet...
                </motion.p>
              ) : (
                selectedValues.map((val) => (
                  <motion.button
                    key={val.id}
                    layout
                    initial={{ scale: 0.8, opacity: 0, y: 10 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.8, opacity: 0, scaleX: 0.5 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onUnselect(val.id)}
                    className="group flex items-center gap-2 px-3 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-full text-sm font-medium shadow-sm transition-colors"
                  >
                    {val.name}
                    <X size={14} className="opacity-50 group-hover:opacity-100 transition-opacity" />
                  </motion.button>
                ))
              )}
            </div>
          </AnimatePresence>
        </div>

        {/* Footer hint */}
        {isOpen && selectedValues.length >= 7 && (
          <div className="p-6 border-t border-gray-100 bg-white">
            <p className="text-[10px] text-gray-400 uppercase tracking-widest text-center">
              {stage === "selection"
                ? "Goal: Select approximately 30"
                : "Goal: Eliminate down to 7"}
            </p>
          </div>
        )}
      </motion.aside>

      {/* Mobile Overlay */}
      {isMobile && isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={toggle}
          className="fixed inset-0 z-30 bg-black/20 backdrop-blur-sm"
        />
      )}
    </>
  );
}
