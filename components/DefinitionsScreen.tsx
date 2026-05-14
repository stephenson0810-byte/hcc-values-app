"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";

type ValueItem = {
  id: string;
  name: string;
};

type Props = {
  rankedValues: ValueItem[];
  onComplete: () => void;
};

import { useAppContext } from "@/lib/AppContext";

export default function DefinitionsScreen({ rankedValues, onComplete }: Props) {
  const { definitions, setDefinitions, dbRowIds, setDbRowIds, user } = useAppContext();
  const [saveStatus, setSaveStatus] = useState<Record<string, "saving" | "saved" | "error">>({});
  const lastSavedRef = useRef<Record<string, string>>({});

  const handleTextChange = (id: string, text: string) => {
    setDefinitions((prev) => ({
      ...prev,
      [id]: text,
    }));

    if (saveStatus[id] === "saved" || saveStatus[id] === "error") {
      setSaveStatus((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const handleSave = async (value: ValueItem, text: string) => {
    const trimmedText = text?.trim() || "";
    if (!trimmedText) return;
    if (!user?.id) return;
    if (lastSavedRef.current[value.id] === trimmedText) return;

    setSaveStatus((prev) => ({ ...prev, [value.id]: "saving" }));

    try {
      const rank = rankedValues.findIndex(v => v.id === value.id) + 1;
      const existingRowId = dbRowIds[value.id];

      if (existingRowId) {
        const { error } = await supabase
          .from("coachee_values")
          .update({ definition: trimmedText, rank, value_name: value.name })
          .eq("id", existingRowId)
          .eq("session_id", user.id);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("coachee_values")
          .insert({
            session_id: user.id,
            value_id: value.id,
            value_name: value.name,
            rank,
            definition: trimmedText,
          })
          .select("id")
          .single();

        if (error) throw error;
        if (data && data.id) {
          setDbRowIds(prev => ({ ...prev, [value.id]: data.id }));
        }
      }
      lastSavedRef.current[value.id] = trimmedText;
      setSaveStatus((prev) => ({ ...prev, [value.id]: "saved" }));
    } catch (err: any) {
      console.error("Error saving definition to Supabase:", err);
      if (err.message) console.error("Error message:", err.message);
      setSaveStatus((prev) => ({ ...prev, [value.id]: "error" }));
    }
  };

  useEffect(() => {
    const timers: Record<string, NodeJS.Timeout> = {};

    Object.entries(definitions).forEach(([id, text]) => {
      const value = rankedValues.find(v => v.id === id);
      if (!value || !text?.trim()) return;
      if (text.trim() === lastSavedRef.current[id]) return;

      timers[id] = setTimeout(() => {
        handleSave(value, text);
      }, 1500);
    });

    return () => {
      Object.values(timers).forEach(timer => clearTimeout(timer));
    };
  }, [definitions, rankedValues, user?.id]);

  const isComplete = rankedValues.every((v) => {
    const text = definitions[v.id]?.trim() || "";
    return text.length > 0;
  });

  return (
    <div className="min-h-screen flex flex-col items-center bg-slate-50 text-gray-900 p-6 sm:p-12">
      <div className="w-full max-w-2xl space-y-8">

        {/* Header */}
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Define Your Values
          </h1>
          <p className="text-gray-500">
            You have selected your top 7 values. Now, in your own words, briefly define what each value means to you personally in a professional context.
            These will be saved automatically as you type.
          </p>
        </div>

        {/* Values List */}
        <div className="space-y-8">
          {rankedValues.map((value, index) => {
            const status = saveStatus[value.id];

            return (
              <div
                key={value.id}
                className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm transition-all focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-transparent animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center justify-center w-10 h-10 rounded-2xl bg-purple-100 text-sm font-bold text-purple-700">
                      {index + 1}
                    </span>
                    <h2 className="text-xl font-bold text-gray-900 uppercase tracking-tight">
                      {value.name}
                    </h2>
                  </div>

                  {/* Status Indicator */}
                  <div className="flex items-center h-6 text-sm">
                    {status === "saving" && (
                      <span className="flex items-center text-gray-400 font-medium">
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </span>
                    )}
                    {status === "saved" && (
                      <span className="flex items-center text-emerald-600 font-medium">
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Saved
                      </span>
                    )}
                    {status === "error" && (
                      <span className="flex items-center text-red-600 font-medium">
                        <AlertCircle className="w-4 h-4 mr-2" />
                        Error saving
                      </span>
                    )}
                  </div>
                </div>

                {/* Guiding Questions */}
                <div className="mb-6 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-widest text-purple-400">Guiding Questions</p>
                  <ul className="space-y-2">
                    {[
                      `How does ${value.name.toLowerCase()} manifest in your daily life?`,
                      "Can you describe a specific moment recently that showed this value is important to you?",
                      "How would a colleague or friend see you living this value?"
                    ].map((q, i) => (
                      <li key={i} className="text-sm text-gray-500 flex gap-2">
                        <span className="text-purple-200 select-none">•</span>
                        {q}
                      </li>
                    ))}
                  </ul>
                </div>

                <textarea
                  className="w-full bg-slate-50 border border-gray-200 rounded-2xl p-6 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent resize-none transition-all min-h-[140px] leading-relaxed"
                  placeholder={`Define what ${value.name.toLowerCase()} means to you...`}
                  value={definitions[value.id] || ""}
                  onChange={(e) => handleTextChange(value.id, e.target.value)}
                  onBlur={() => handleSave(value, definitions[value.id])}
                />
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-center pt-6 pb-12">
          {isComplete ? (
            <button
              onClick={onComplete}
              className="px-8 py-3.5 bg-purple-700 hover:bg-purple-800 text-white rounded-full font-medium transition-colors shadow-lg shadow-purple-200"
            >
              Proceed to Values Wheel
            </button>
          ) : (
            <div className="text-sm text-gray-500 text-center px-4 py-3 bg-gray-100 rounded-full">
              Please provide a definition for all 7 values to proceed.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
