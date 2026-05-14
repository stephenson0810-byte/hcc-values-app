"use client";

import { useState, useMemo } from "react";
import { ArrowRight, Trophy } from "lucide-react";

type ValueItem = {
  id: string;
  name: string;
};

import { useAppContext } from "@/lib/AppContext";

export default function PairwiseTournament({
  values,
  onComplete,
}: {
  values: ValueItem[];
  onComplete: (rankedValues: ValueItem[]) => void;
}) {
  const { tournamentState, setTournamentState } = useAppContext();
  const { currentIndex, scores, isFinished } = tournamentState;

  const pairs = useMemo(() => {
    const allPairs: [ValueItem, ValueItem][] = [];
    for (let i = 0; i < values.length; i++) {
      for (let j = i + 1; j < values.length; j++) {
        if ((i + j) % 2 === 0) {
          allPairs.push([values[i], values[j]]);
        } else {
          allPairs.push([values[j], values[i]]);
        }
      }
    }
    return allPairs;
  }, [values]);

  const totalComparisons = pairs.length;
  const currentPair = pairs[currentIndex];

  const handlePick = (winnerId: string) => {
    const nextScores = {
      ...scores,
      [winnerId]: (scores[winnerId] || 0) + 1,
    };

    if (currentIndex < totalComparisons - 1) {
      setTournamentState({
        currentIndex: currentIndex + 1,
        scores: nextScores,
        isFinished: false,
      });
    } else {
      setTournamentState({
        currentIndex: currentIndex,
        scores: nextScores,
        isFinished: true,
      });
    }
  };

  const rankedValues = useMemo(() => {
    if (!isFinished) return [];
    return [...values].sort((a, b) => {
      const scoreA = scores[a.id] || 0;
      const scoreB = scores[b.id] || 0;
      return scoreB - scoreA;
    });
  }, [isFinished, values, scores]);

  if (isFinished) {
    return (
      <div className="min-h-screen bg-slate-50 text-gray-900 font-sans pb-24">
        <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200 shadow-sm">
          <div className="max-w-3xl mx-auto px-6 py-4">
            <h1 className="text-xl font-semibold tracking-tight text-center text-gray-900">Results</h1>
            <p className="text-sm text-gray-500 text-center mt-1">
              Your values, ranked from most to least important.
            </p>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-6 pt-10">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm overflow-hidden">
            <div className="space-y-3">
              {rankedValues.map((val, index) => {
                const isTop = index === 0;
                return (
                  <div
                    key={val.id}
                    className={`flex items-center gap-4 p-4 rounded-xl transition-colors ${
                      isTop
                        ? "bg-amber-50 border border-amber-200"
                        : "bg-gray-50 border border-gray-100"
                    }`}
                  >
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                        isTop
                          ? "bg-amber-100 text-amber-700"
                          : "bg-purple-100 text-purple-700"
                      }`}
                    >
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <span className={`font-medium ${isTop ? "text-lg text-amber-900" : "text-base text-gray-800"}`}>
                        {val.name}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-gray-400 uppercase tracking-widest text-right">
                      {scores[val.id] || 0} Wins
                    </div>
                    {isTop && <Trophy className="w-5 h-5 text-amber-500 ml-2" />}
                  </div>
                );
              })}
            </div>
          </div>
        </main>

        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
          <button
            onClick={() => onComplete(rankedValues)}
            className="flex items-center gap-3 px-8 py-4 bg-purple-700 hover:bg-purple-800 text-white rounded-full font-medium shadow-2xl shadow-purple-200 hover:scale-105 transition-all"
          >
            Proceed to Definitions
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 font-sans flex flex-col">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200 shadow-sm pb-1">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-gray-900">This or That</h1>
            <p className="text-sm text-gray-500 mt-1">
              Select the value that is more important to you
            </p>
          </div>
          <div className="text-right">
            <span className="block text-2xl font-light tracking-tighter text-gray-900">
              {currentIndex + 1} <span className="text-lg text-gray-400">/ {totalComparisons}</span>
            </span>
            <span className="block text-xs font-medium uppercase tracking-wider text-gray-500 mt-1">
              Comparison
            </span>
          </div>
        </div>
        {/* Progress Bar */}
        <div className="max-w-4xl mx-auto px-6">
          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-purple-600 transition-all duration-300 ease-out"
              style={{ width: `${((currentIndex + 1) / totalComparisons) * 100}%` }}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center max-w-5xl mx-auto px-6 w-full py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 w-full place-items-stretch">
          <button
            onClick={() => handlePick(currentPair[0].id)}
            className="group relative flex items-center justify-center p-12 md:p-20 bg-white border-2 border-gray-200 rounded-3xl shadow-sm hover:border-purple-500 hover:shadow-xl hover:shadow-purple-100/50 transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 cursor-pointer"
          >
            <span className="text-2xl md:text-4xl font-semibold tracking-tight text-center break-words text-gray-800 group-hover:text-purple-800 transition-colors">
              {currentPair && currentPair[0]?.name}
            </span>
          </button>

          <div className="relative md:hidden flex justify-center items-center my-2">
            <div className="bg-gray-100 px-4 py-2 rounded-full text-sm font-semibold tracking-widest uppercase text-gray-400">
              OR
            </div>
            <div className="absolute top-1/2 left-0 right-0 h-px bg-gray-200 -z-10" />
          </div>

          <button
            onClick={() => handlePick(currentPair[1].id)}
            className="group relative flex items-center justify-center p-12 md:p-20 bg-white border-2 border-gray-200 rounded-3xl shadow-sm hover:border-purple-500 hover:shadow-xl hover:shadow-purple-100/50 transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 cursor-pointer"
          >
            <span className="text-2xl md:text-4xl font-semibold tracking-tight text-center break-words text-gray-800 group-hover:text-purple-800 transition-colors">
              {currentPair && currentPair[1]?.name}
            </span>
          </button>
        </div>

        {/* Desktop OR divider */}
        <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center pointer-events-none mt-10">
          <div className="bg-slate-50 p-4 rounded-full shadow-[0_0_20px_10px_rgba(248,250,252,1)]">
            <div className="bg-gray-100 w-12 h-12 flex items-center justify-center rounded-full text-sm font-bold tracking-widest text-gray-400">
              OR
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
