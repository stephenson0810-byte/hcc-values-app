"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2, Download } from "lucide-react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import { useAppContext } from "@/lib/AppContext";
import { useRouter } from "next/navigation";

type ValueData = {
  id: string;
  value_id: string;
  value_name: string;
  rank: number;
  definition: string;
  current_score: number;
  ideal_score: number;
};

export default function ExecutiveSummary() {
  const { sessionId, user } = useAppContext();
  const router = useRouter();
  const effectiveSessionId = user?.id || sessionId;
  const [data, setData] = useState<ValueData[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionSteps, setActionSteps] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: rows, error } = await supabase
          .from("coachee_values")
          .select("*")
          .eq("session_id", effectiveSessionId)
          .order("rank", { ascending: true });

        if (error) throw error;
        if (rows) setData(rows);
      } catch (err) {
        console.error("Error fetching summary data", err);
      } finally {
        setLoading(false);
      }
    }

    if (effectiveSessionId) fetchData();
  }, [effectiveSessionId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    );
  }

  const radarData = data.map((v) => ({
    name: v.value_name,
    current: v.current_score || 0,
    ideal: v.ideal_score || 0,
    fullMark: 10,
  }));

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 py-12 px-6 sm:px-12">

      {/* Action bar — hidden when printing */}
      <div className="no-print max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Your Values Profile</h1>
        <button
          onClick={() => window.print()}
          className="flex items-center space-x-2 px-5 py-2.5 bg-white border border-gray-200 rounded-full hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm font-medium text-sm text-gray-700"
        >
          <Download className="w-4 h-4" />
          <span>Download Report</span>
        </button>
      </div>

      {/* Report content — this is what gets printed */}
      <div className="pdf-content max-w-4xl mx-auto bg-white border border-gray-200 shadow-sm rounded-3xl p-8 sm:p-12">

        {/* Header */}
        <div className="border-b border-gray-100 pb-8 mb-8 flex justify-between items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-purple-600 mb-2">HCC Global Coaching</p>
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 mb-1">Executive Values Summary</h2>
          </div>
          <div className="text-right text-sm text-gray-400">
            {new Date().toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
        </div>

        {/* Radar Chart */}
        <div className="mb-12">
          <h3 className="text-xl font-semibold mb-6 text-gray-900">Current Reality vs Ideal State</h3>
          <div className="w-full aspect-square max-w-[500px] mx-auto bg-slate-50 rounded-2xl p-4 border border-gray-100">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis
                  dataKey="name"
                  tick={{ fill: "#6b7280", fontSize: 12, fontWeight: 500 }}
                />
                <PolarRadiusAxis angle={30} domain={[0, 10]} tick={{ fill: "#9ca3af", fontSize: 10 }} />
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
          <div className="flex items-center justify-center space-x-6 w-full mt-6">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded bg-purple-700/25 border-2 border-purple-700" />
              <span className="text-sm font-medium text-gray-600">Current Reality</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded bg-amber-500/50 border-2 border-amber-500" />
              <span className="text-sm font-medium text-gray-600">Ideal State</span>
            </div>
          </div>
        </div>

        {/* Top 7 Values */}
        <div className="mb-12">
          <h3 className="text-xl font-semibold mb-6 text-gray-900">Your Top 7 Values</h3>
          <div className="space-y-6">
            {data.map((item, index) => (
              <div key={item.id} className="flex space-x-4">
                <div className="flex-shrink-0 mt-1">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-100 text-xs font-semibold text-purple-700">
                    {index + 1}
                  </span>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-1">{item.value_name}</h4>
                  <p className="text-gray-600 leading-relaxed">"{item.definition}"</p>
                  <div className="flex space-x-4 mt-2 text-sm text-gray-400">
                    <span>Current: {item.current_score}</span>
                    <span>Ideal: {item.ideal_score}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Plan */}
        <div className="mb-4">
          <h3 className="text-xl font-semibold mb-4 text-gray-900">Actionable Next Steps</h3>
          <p className="text-sm text-gray-500 mb-4">
            Based on the gaps between your Current Reality and Ideal State, what specific actions will you commit to taking?
          </p>
          {/* Show textarea on screen, static text when printed */}
          <textarea
            className="no-print w-full bg-slate-50 border border-gray-200 rounded-xl p-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent resize-none transition-colors"
            rows={5}
            placeholder="I commit to..."
            value={actionSteps}
            onChange={(e) => setActionSteps(e.target.value)}
          />
          {/* Printed version of action steps */}
          <div className="hidden print:block min-h-[120px] bg-slate-50 border border-gray-200 rounded-xl p-4 text-gray-900 whitespace-pre-wrap">
            {actionSteps || " "}
          </div>
        </div>

      </div>

      {/* Closing section — hidden when printing */}
      <div className="no-print max-w-4xl mx-auto mt-12 text-center text-gray-500 space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Session Complete</h3>
        <p className="max-w-xl mx-auto text-sm leading-relaxed">
          Thank you for completing the Core Values Assessment. We recommend reviewing this summary regularly to ensure your actionable steps become daily habits.
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          className="inline-flex items-center space-x-2 px-6 py-3 mt-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm font-medium text-sm text-gray-700"
        >
          <span>← Back to Dashboard</span>
        </button>
      </div>

    </div>
  );
}
