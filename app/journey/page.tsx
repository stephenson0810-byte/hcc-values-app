"use client";

import { useEffect, useState } from "react";
import EliminationGrid from "@/components/EliminationGrid";
import PairwiseTournament from "@/components/PairwiseTournament";
import DefinitionsScreen from "@/components/DefinitionsScreen";
import ValuesWheel from "@/components/ValuesWheel";
import ExecutiveSummary from "@/components/ExecutiveSummary";
import valuesData from "@/data/values.json";
import Navigation from "@/components/Navigation";
import { useAppContext, Stage } from "@/lib/AppContext";
import { useRouter } from "next/navigation";
import { Loader2, Filter, Swords, Brain, Scale } from "lucide-react";
import InstructionScreen from "@/components/InstructionScreen";

const INTRO_CONTENT: Record<string, {
  icon: any;
  heading: string;
  bullets: string[];
  buttonText: string;
}> = {
  selection: {
    icon: Filter,
    heading: "Select Your Core Values",
    bullets: [
      "Narrow down 100+ values to your top 30 that resonate most.",
      "Refine your selection until you have exactly 7 core values.",
      "This foundational step defines the rest of your values journey.",
    ],
    buttonText: "Begin Selection",
  },
  tournament: {
    icon: Swords,
    heading: "The Values Tournament",
    bullets: [
      "Make 21 'This or That' choices to rank your core 7 values.",
      "Compare values side-by-side to determine true priority.",
      "Establish a clear hierarchy of what matters most to you.",
    ],
    buttonText: "Begin Tournament",
  },
  definitions: {
    icon: Brain,
    heading: "Define Your Values",
    bullets: [
      "Articulate what each core value means to you personally.",
      "Use the guiding questions to help articulate your thoughts.",
      "Personal definitions turn abstract concepts into actionable guides.",
    ],
    buttonText: "Begin Defining",
  },
  wheel: {
    icon: Scale,
    heading: "Values Wheel Mapping",
    bullets: [
      "Map your 'Current Reality' against your 'Ideal State' for each value.",
      "Visualise the alignment between your actions and your values.",
      "Identify specific areas for growth and focus.",
    ],
    buttonText: "Begin Mapping",
  },
};

export default function JourneyPage() {
  const { 
    user,
    loading,
    stage, 
    setStage, 
    coreValues, 
    setCoreValues, 
    rankedValues, 
    setRankedValues, 
    sessionId 
  } = useAppContext();
  const router = useRouter();
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  // Reset intro when stage changes
  useEffect(() => {
    setShowIntro(true);
  }, [stage]);

  if (loading || (!user && !loading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    );
  }

  const handleEliminationComplete = (values: any[]) => {
    setCoreValues(values);
    setStage("tournament");
  };

  const handleTournamentComplete = (ranked: any[]) => {
    setRankedValues(ranked);
    setStage("definitions");
  };

  const handleDefinitionsComplete = () => {
    setStage("wheel");
  };

  const renderActiveTask = () => {
    if (showIntro && INTRO_CONTENT[stage]) {
      return (
        <InstructionScreen
          {...INTRO_CONTENT[stage]}
          onBegin={() => setShowIntro(false)}
        />
      );
    }

    switch (stage) {
      case "selection":
        return <EliminationGrid initialValues={valuesData} onConfirm={handleEliminationComplete} />;
      case "tournament":
        return <PairwiseTournament values={coreValues} onComplete={handleTournamentComplete} />;
      case "definitions":
        return <DefinitionsScreen rankedValues={rankedValues} onComplete={handleDefinitionsComplete} />;
      case "wheel":
        return <ValuesWheel values={rankedValues} sessionId={user?.id || sessionId} onComplete={() => setStage("summary")} />;
      case "summary":
        return <ExecutiveSummary />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navigation />
      <main className="flex-1">
        {renderActiveTask()}
      </main>
    </div>
  );
}
