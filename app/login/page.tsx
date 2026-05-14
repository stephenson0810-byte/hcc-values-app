"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/Card";
import { Loader2, Mail, Lock, ArrowRight, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

type AuthMode = "login" | "signup" | "magic-link" | "forgot-password";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [mode, setMode] = useState<AuthMode>("login");
  const router = useRouter();

  const getUKErrorMessage = (error: any) => {
    const msg = error.message || "";
    if (msg.includes("User already registered") || msg.includes("already exists")) {
      return "An account with this email already exists.";
    }
    if (msg.includes("Invalid login credentials")) {
      return "Incorrect email or password. Please try again.";
    }
    if (msg.includes("Email not confirmed")) {
      return "Please confirm your email address before signing in.";
    }
    return msg || "An error occurred during authentication.";
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push("/dashboard");
      } else if (mode === "signup") {
        const { error, data } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
          },
        });
        if (error) throw error;
        
        // If auto-login is enabled on Supabase side, data.session will be present
        if (data?.session) {
          router.push("/dashboard");
        } else {
          setMessage({ 
            type: "success", 
            text: "Account created! Please check your email to confirm your registration." 
          });
        }
      } else if (mode === "magic-link") {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
          },
        });
        if (error) throw error;
        setMessage({ type: "success", text: "Magic link sent! Check your inbox." });
      } else if (mode === "forgot-password") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/dashboard?reset=true`,
        });
        if (error) throw error;
        setMessage({ type: "success", text: "Password reset link sent! Check your inbox." });
      }
    } catch (error: any) {
      setMessage({ type: "error", text: getUKErrorMessage(error) });
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    switch (mode) {
      case "signup": return "Create Account";
      case "forgot-password": return "Reset Password";
      case "magic-link": return "Magic Link";
      default: return "Authentication";
    }
  };

  const getDescription = () => {
    switch (mode) {
      case "signup": return "Join the Executive Values Journey";
      case "forgot-password": return "Enter your email to receive a reset link";
      case "magic-link": return "Enter your email for secure access link";
      default: return "Enter your credentials to access your dashboard";
    }
  };

  const getButtonText = () => {
    switch (mode) {
      case "signup": return "Create Account";
      case "forgot-password": return "Send Reset Link";
      case "magic-link": return "Send Magic Link";
      default: return "Sign In";
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-purple-50 to-indigo-50 p-6 relative overflow-hidden">

      {/* Geometric decorative elements */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Large purple ring — top right */}
        <svg className="absolute -top-24 -right-24 w-96 h-96 opacity-20" viewBox="0 0 384 384" fill="none">
          <circle cx="192" cy="192" r="160" stroke="#7C3AED" strokeWidth="48"/>
        </svg>
        {/* Solid square — bottom left */}
        <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-purple-600 opacity-10 rounded-3xl rotate-12" />
        {/* Small filled circle — mid left */}
        <div className="absolute top-1/3 -left-8 w-20 h-20 bg-violet-400 opacity-15 rounded-full" />
        {/* Thin diamond outline — bottom right */}
        <svg className="absolute bottom-12 right-12 w-24 h-24 opacity-20" viewBox="0 0 96 96" fill="none">
          <rect x="8" y="8" width="56" height="56" stroke="#7C3AED" strokeWidth="4" transform="rotate(45 48 48)"/>
        </svg>
        {/* Small square dot cluster — top left */}
        <div className="absolute top-16 left-16 w-3 h-3 bg-purple-500 opacity-30 rounded-sm" />
        <div className="absolute top-20 left-24 w-2 h-2 bg-violet-400 opacity-25 rounded-sm" />
        <div className="absolute top-24 left-14 w-2 h-2 bg-purple-600 opacity-20 rounded-sm" />
      </div>

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center mb-4">
            <img
              src="/hcc-logo.png"
              alt="HCC Global"
              className="h-20 w-auto object-contain"
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = "none";
                const fallback = target.nextElementSibling as HTMLElement;
                if (fallback) fallback.style.display = "flex";
              }}
            />
            <div className="hidden items-center justify-center w-16 h-16 rounded-2xl bg-purple-700 text-white shadow-lg shadow-purple-200">
              <span className="text-2xl font-bold">HCC</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Global Portal
          </h1>
          <p className="text-gray-500">
            Welcome to the Executive Values Journey.
          </p>
        </div>

        <Card className="border-gray-200 shadow-xl bg-white overflow-hidden">
          <CardHeader className="space-y-1 pb-6 text-center relative">
            {mode !== "login" && (
              <button
                onClick={() => setMode("login")}
                className="absolute left-4 top-6 text-gray-400 hover:text-gray-700 transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            <CardTitle className="text-xl text-gray-900">{getTitle()}</CardTitle>
            <CardDescription className="text-gray-500">
              {getDescription()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAuth} className="space-y-4">
              <div className="space-y-2">
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="email"
                    placeholder="Email Address"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              {(mode === "login" || mode === "signup") && (
                <div className="space-y-2">
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <input
                      type="password"
                      placeholder="Password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    />
                  </div>
                  {mode === "login" && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setMode("forgot-password")}
                        className="text-xs font-medium text-purple-600 hover:text-purple-800 transition-colors"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}
                </div>
              )}

              {message && (
                <div className={`p-3 rounded-lg text-xs font-medium ${
                  message.type === "success"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                    : "bg-red-50 text-red-700 border border-red-100"
                }`}>
                  {message.text}
                </div>
              )}

              <Button
                type="submit"
                className="w-full py-6 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold shadow-md shadow-purple-200 transition-all group"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>{getButtonText()}</span>
                    <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 pb-8">
            <div className="relative w-full">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-400">
                  {mode === "login" ? "New here?" : "Already have an account?"}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-center space-y-2">
              {mode === "login" ? (
                <>
                  <button
                    type="button"
                    onClick={() => setMode("signup")}
                    className="text-sm font-semibold text-purple-700 hover:text-purple-900 hover:underline transition-colors"
                  >
                    Create an Account
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("magic-link")}
                    className="text-xs font-medium text-gray-400 hover:text-purple-700 transition-colors"
                  >
                    Sign in with Magic Link
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="text-sm font-semibold text-purple-700 hover:text-purple-900 hover:underline transition-colors"
                >
                  Return to Login
                </button>
              )}
            </div>
          </CardFooter>
        </Card>

        <p className="text-center text-xs text-gray-400">
          UK English | Secure Executive Access
        </p>
      </div>
    </div>
  );
}
