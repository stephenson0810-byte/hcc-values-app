"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/lib/AppContext";
import { Loader2 } from "lucide-react";

export default function RootPage() {
  const { user, loading } = useAppContext();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.push("/dashboard");
      } else {
        router.push("/login");
      }
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-purple-300 mx-auto" />
        <p className="text-sm font-medium text-gray-400 animate-pulse tracking-widest uppercase">
          HCC Global Access
        </p>
      </div>
    </div>
  );
}
