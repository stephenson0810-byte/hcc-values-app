"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/lib/AppContext";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Loader2, LogOut, Play, RotateCcw, Award, CheckCircle2, ArrowRight } from "lucide-react";

export default function DashboardPage() {
  const { user, loading, setStage, signOut } = useAppContext();
  const router = useRouter();
  const [dbLoading, setDbLoading] = useState(true);
  const [progress, setProgress] = useState<{ stage: string; completed: boolean } | null>(null);
  const [topValues, setTopValues] = useState<{ value_name: string; definition: string }[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    async function fetchUserStatus() {
      if (!user) return;
      setDbLoading(true);
      try {
        const { data: progressData } = await supabase
          .from("user_progress")
          .select("current_stage")
          .eq("user_id", user.id)
          .single();

        const { data: valuesData } = await supabase
          .from("coachee_values")
          .select("value_name, definition, rank")
          .eq("session_id", user.id)
          .order("rank", { ascending: true })
          .limit(3);

        if (progressData) {
          setProgress({ stage: progressData.current_stage, completed: progressData.current_stage === "summary" });
        }

        if (valuesData && valuesData.length > 0) {
          setTopValues(valuesData);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setDbLoading(false);
      }
    }

    if (user) {
      fetchUserStatus();
    }
  }, [user]);

  if (loading || dbLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    );
  }

  const handleAction = async () => {
    if (progress?.stage) {
      setStage(progress.stage as any);
    } else {
      setStage("selection");
    }
    router.push("/journey");
  };

  const userName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Steve";

  return (
    <div className="min-h-screen bg-slate-50 p-6 sm:p-12">
      <div className="max-w-5xl mx-auto space-y-12">

        {/* Top Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-widest text-purple-600 mb-1">HCC Global</p>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Welcome back, {userName}
            </h1>
            <p className="text-gray-500">
              Your personal Values Journey portal.
            </p>
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 bg-white text-gray-600 hover:text-gray-900 hover:border-gray-300 text-sm font-medium shadow-sm transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Main Action Card */}
          <Card className="lg:col-span-2 border-gray-200 shadow-sm overflow-hidden flex flex-col bg-white">
            <CardHeader className="bg-purple-700 text-white pb-8">
              <CardTitle className="text-2xl pt-2">
                {!progress ? "Start Your Journey" : progress.completed ? "Your Journey Complete" : "Resume Your Journey"}
              </CardTitle>
              <CardDescription className="text-purple-200">
                {!progress
                  ? "Discover the core values that drive your professional excellence."
                  : progress.completed
                    ? "You have successfully mapped your executive values profile."
                    : `You are currently at the ${progress.stage} stage.`}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-8">
              <div className="space-y-6">
                {!progress ? (
                  <div className="space-y-4">
                    <p className="text-gray-600 leading-relaxed">
                      The Values Journey is an elite coaching exercise designed to bring clarity to your decision-making and professional alignment.
                    </p>
                    <ul className="space-y-3">
                      {["Identify your core professional values", "Determine your priority through competition", "Define what excellence looks like for you", "Map your current versus ideal reality"].map((item, i) => (
                        <li key={i} className="flex items-center text-sm text-gray-500">
                          <CheckCircle2 className="w-4 h-4 mr-3 text-emerald-500 shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-6 bg-purple-50 rounded-2xl border border-purple-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-purple-400">Current Status</span>
                        <span className="text-xs font-semibold px-2 py-0.5 bg-purple-700 text-white rounded-full">
                          {progress.completed ? "Complete" : "In Progress"}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {progress.completed ? "Values Alignment Achieved" : `Next Step: ${progress.stage.charAt(0).toUpperCase() + progress.stage.slice(1)}`}
                      </h3>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
            <div className="p-8 pt-0 mt-auto">
              <button
                onClick={handleAction}
                className="w-full flex items-center justify-center gap-3 py-4 rounded-xl text-lg font-bold bg-purple-700 hover:bg-purple-800 text-white shadow-lg shadow-purple-200 transition-all group"
              >
                {!progress ? (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    Start My Values Journey
                  </>
                ) : progress.completed ? (
                  <>
                    <RotateCcw className="w-5 h-5" />
                    Review My Values
                  </>
                ) : (
                  <>
                    <span>Resume My Journey</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </Card>

          {/* Sidebar Cards */}
          <div className="space-y-8">
            {/* Top 3 Values Card */}
            {topValues.length > 0 && (
              <Card className="border-gray-200 shadow-sm bg-purple-700 text-white overflow-hidden">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center text-white">
                      <Award className="w-5 h-5 mr-2" />
                      Your Top 3
                    </CardTitle>
                    <button className="text-xs text-purple-200 hover:text-white transition-colors underline underline-offset-4">View All</button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {topValues.map((v, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-purple-300">#{i + 1}</span>
                        <span className="font-semibold text-white">{v.value_name}</span>
                      </div>
                      <p className="text-xs text-purple-200 line-clamp-2 italic leading-relaxed">
                        "{v.definition}"
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Profile Info Card */}
            <Card className="border-gray-200 shadow-sm bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-gray-400">Account Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-400">Email Address</label>
                  <p className="text-sm font-semibold text-gray-900">{user?.email}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-400">Last Active</label>
                  <p className="text-sm font-semibold text-gray-900">
                    {user?.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleDateString("en-GB", { day: 'numeric', month: 'short', year: 'numeric' }) : "Today"}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

      </div>
    </div>
  );
}
