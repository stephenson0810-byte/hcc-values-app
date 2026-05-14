"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { supabase } from "./supabase";
import { User } from "@supabase/supabase-js";

export type ValueItem = {
  id: string;
  name: string;
};

export type Stage = "selection" | "tournament" | "definitions" | "wheel" | "summary";

interface TournamentState {
  currentIndex: number;
  scores: Record<string, number>;
  isFinished: boolean;
}

interface AppContextType {
  user: User | null;
  loading: boolean;
  stage: Stage;
  setStage: (stage: Stage) => void;
  coreValues: ValueItem[];
  setCoreValues: React.Dispatch<React.SetStateAction<ValueItem[]>>;
  rankedValues: ValueItem[];
  setRankedValues: React.Dispatch<React.SetStateAction<ValueItem[]>>;
  tournamentState: TournamentState;
  setTournamentState: React.Dispatch<React.SetStateAction<TournamentState>>;
  // Elimination Stage Internal State
  eliminationStage: "selection" | "elimination";
  setEliminationStage: React.Dispatch<React.SetStateAction<"selection" | "elimination">>;
  selectedIds: string[];
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  eliminatedIds: string[];
  setEliminatedIds: React.Dispatch<React.SetStateAction<string[]>>;
  definitions: Record<string, string>;
  setDefinitions: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  dbRowIds: Record<string, number | string>;
  setDbRowIds: React.Dispatch<React.SetStateAction<Record<string, number | string>>>;
  wheelData: Record<string, { current: number; ideal: number }>;
  setWheelData: React.Dispatch<React.SetStateAction<Record<string, { current: number; ideal: number }>>>;
  sessionId: string;
  goBack: () => void;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [stage, setStageState] = useState<Stage>("selection");
  const [coreValues, setCoreValues] = useState<ValueItem[]>([]);
  const [rankedValues, setRankedValues] = useState<ValueItem[]>([]);
  const [tournamentState, setTournamentState] = useState<TournamentState>({
    currentIndex: 0,
    scores: {},
    isFinished: false,
  });
  const [eliminationStage, setEliminationStage] = useState<"selection" | "elimination">("selection");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [definitions, setDefinitions] = useState<Record<string, string>>({});
  const [dbRowIds, setDbRowIds] = useState<Record<string, number | string>>({});
  const [wheelData, setWheelData] = useState<Record<string, { current: number; ideal: number }>>({});
  const [sessionId] = useState(() => crypto.randomUUID());

  useEffect(() => {
    // Check active sessions and sets the user
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for changes on auth state (sign in, sign out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Persist stage to Supabase if user is logged in
  const setStage = useCallback(async (newStage: Stage) => {
    setStageState(newStage);
    if (user) {
      // Note: We use upsert on a user_progress table.
      // We wrap it in a try-catch to avoid crashing if the table doesn't exist yet.
      try {
        await supabase
          .from("user_progress")
          .upsert({ 
            user_id: user.id, 
            current_stage: newStage,
            updated_at: new Date().toISOString()
          }, { onConflict: 'user_id' });
      } catch (e) {
        console.error("Error updating user progress:", e);
      }
    }
  }, [user]);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const goBack = useCallback(() => {
    const stageOrder: Stage[] = ["selection", "tournament", "definitions", "wheel", "summary"];
    const currentIndex = stageOrder.indexOf(stage);
    if (currentIndex > 0) {
      setStage(stageOrder[currentIndex - 1]);
    }
  }, [stage, setStage]);

  return (
    <AppContext.Provider
      value={{
        user,
        loading,
        stage,
        setStage,
        coreValues,
        setCoreValues,
        rankedValues,
        setRankedValues,
        tournamentState,
        setTournamentState,
        eliminationStage,
        setEliminationStage,
        selectedIds,
        setSelectedIds,
        eliminatedIds,
        setEliminatedIds,
        definitions,
        setDefinitions,
        dbRowIds,
        setDbRowIds,
        wheelData,
        setWheelData,
        sessionId,
        goBack,
        signOut,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppContextProvider");
  }
  return context;
};
