"use client";

import { useState, useMemo } from "react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import { supabase } from "@/lib/supabase";
import { Loader2, CheckCircle2 } from "lucide-react";

type ValueItem = {
  id: string;
  name: string;
};

type Props = {
  values: ValueItem[];
  sessionId: string;
  onComplete: () => void;
};

import { useEffect } from "react";
import { useAppContext } from "@/lib/AppContext";

export default function ValuesWheel({ values, sessionId, onComplete }: Props) {
  const { wheelData: scores, setWheelData: setScores, goBack } = useAppContext();

  useEffect(() => {
    if (!values || values.length === 0) return;
    const missing = values.some(v => !scores[v.id]);
    if (missing) {
      setScores(prev => {
        const next = { ...prev };
        values.forEach(v => {
          if (!next[v.id]) {
            next[v.id] = { current: 5, ideal: 10 };
          }
        });
        return next;
      });
    }
  }, [values, scores, setScores]);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!values || values.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-gray-900 p-6">
        <div className="text-center space-y-6 max-w-md">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Session Data Not Found</h2>
          <p className="text-gray-500">
            It looks like your values data was lost — this can happen after a page refresh.
            Please go back to an earlier stage to re-select your values.
          </p>
          <button
            onClick={goBack}
            className="px-8 py-3.5 bg-purple-700 hover:bg-purple-800 text-white rounded-full font-medium transition-colors shadow-lg shadow-purple-200"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const handleScoreChange = (id: string, type: "current" | "ideal", val: number) => {
    setScores(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        [type]: val
      }
    }));
  };

  const activeValues = useMemo(() => {
    return values.map(v => ({
      name: v.name,
      current: scores[v.id]?.current ?? 5,
      ideal: scores[v.id]?.ideal ?? 10,
      fullMark: 10
    }));
  }, [values, scores]);

  const handleExport = async () => {
    setSaving(true);
    setSaved(false);
    try {
      for (const val of values) {
        const currentScore = scores[val.id]?.current ?? 5;
        const idealScore = scores[val.id]?.ideal ?? 10;

        const { error } = await supabase
          .from("coachee_values")
          .update({
            current_score: currentScore,
            ideal_score: idealScore
          })
          .eq("session_id", sessionId)
          .eq("value_id", val.id);

        if (error) {
          console.error("Error updating score for", val.name, error);
        }
      }
      setSaved(true);
      setTimeout(() => {
        onComplete();
      }, 1500);
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-gray-900 p-6 sm:p-12">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white border border-gray-200 rounded-3xl p-8 lg:p-12 shadow-sm">

        {/* Left Side: Sliders */}
        <div className="space-y-8 flex flex-col h-full">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-2">The Values Wheel</h1>
            <p className="text-gray-500">
              For each of your top 7 values, rate your &quot;Current Reality&quot; and &quot;Ideal State&quot; on a scale of 0 to 10.
            </p>
          </div>

          <div className="flex-1 space-y-8 overflow-y-auto pr-4">
            {values.map((v, i) => (
              <div key={v.id} className="space-y-4">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-100 text-xs font-semibold text-purple-700">
                    {i + 1}
                  </span>
                  <h3 className="text-lg font-semibold text-gray-900">{v.name}</h3>
                </div>

                {/* Current Reality Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 font-medium">Current Reality</span>
                    <span className="text-gray-900 font-semibold">{scores[v.id]?.current ?? 5}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="1"
                    value={scores[v.id]?.current ?? 5}
                    onChange={(e) => handleScoreChange(v.id, "current", parseInt(e.target.value))}
                    className="w-full accent-purple-700 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Ideal State Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 font-medium">Ideal State</span>
                    <span className="text-gray-900 font-semibold">{scores[v.id]?.ideal ?? 10}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="1"
                    value={scores[v.id]?.ideal ?? 10}
                    onChange={(e) => handleScoreChange(v.id, "ideal", parseInt(e.target.value))}
                    className="w-full accent-amber-500 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Radar Chart and Actions */}
        <div className="flex flex-col items-center justify-center space-y-8 h-full">
          <div className="w-full aspect-square max-w-[500px] border border-gray-100 rounded-2xl bg-slate-50 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={activeValues}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis
                  dataKey="name"
                  tick={{ fill: '#6b7280', fontSize: 12, fontWeight: 500 }}
                />
                <PolarRadiusAxis angle={30} domain={[0, 10]} tick={{ fill: '#9ca3af', fontSize: 10 }} />

                <Radar
                  name="Current Reality"
                  dataKey="current"
                  stroke="#7c3aed"
                  fill="#7c3aed"
                  fillOpacity={0.25}
                />
                <Radar
                  name="Ideal State"
                  dataKey="ideal"
                  stroke="#f59e0b"
                  fill="#f59e0b"
                  fillOpacity={0.4}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center space-x-6 w-full">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded bg-purple-700/25 border-2 border-purple-700"></div>
              <span className="text-sm font-medium text-gray-600">Current Reality</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded bg-amber-500/50 border-2 border-amber-500"></div>
              <span className="text-sm font-medium text-gray-600">Ideal State</span>
            </div>
          </div>

          <div className="pt-4 flex flex-col items-center space-y-4 w-full px-12">
            <button
              onClick={handleExport}
              disabled={saving}
              className="w-full flex items-center justify-center space-x-2 px-8 py-4 bg-purple-700 hover:bg-purple-800 text-white rounded-full font-semibold transition-colors shadow-lg shadow-purple-200 disabled:opacity-70"
            >
              {saving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : saved ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Saved! Continuing...</span>
                </>
              ) : (
                <span>Save and Continue</span>
              )}
            </button>
            {saved && (
              <p className="text-sm text-emerald-600 font-medium">
                Your values profile has been securely saved.
              </p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
