"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  Building2,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Clock,
  User,
  Layers,
  Globe,
  KeyRound,
  X,
  LogOut,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login, requestAccount, currentUser, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<"signin" | "signup">("signin");

  // Sign In state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberTerminal, setRememberTerminal] = useState(true);

  // Sign Up state
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] = useState(false);

  // Forgot Password modal state
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  // Status
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPendingAlert, setIsPendingAlert] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsPendingAlert(false);
    setSuccessMsg(null);
    setIsLoading(true);

    try {
      const res = await login(email.trim(), password);
      setIsLoading(false);
      if (!res.success) {
        if (res.isPending) {
          setIsPendingAlert(true);
        }
        setErrorMsg(res.error || "Authentication failed. Please verify your credentials.");
      } else {
        setSuccessMsg("Credentials authenticated. Initializing sales floor cockpit...");
        setTimeout(() => {
          router.push("/dashboard/radar");
        }, 350);
      }
    } catch {
      setIsLoading(false);
      setErrorMsg("Unable to reach the authentication server. Please check your network connection.");
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsPendingAlert(false);
    setSuccessMsg(null);

    if (!signupName.trim() || !signupEmail.trim() || !signupPassword) {
      setErrorMsg("All registration fields are required.");
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      setErrorMsg("Passwords do not match. Please verify both fields.");
      return;
    }

    if (signupPassword.length < 5) {
      setErrorMsg("Password must be at least 5 characters long.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await requestAccount(signupName.trim(), signupEmail.trim(), signupPassword);
      setIsLoading(false);

      if (!res.success) {
        setErrorMsg(res.error || "Failed to submit registration request.");
      } else {
        setSuccessMsg(
          `Staff application submitted for ${signupName.trim()}. The Agency Owner (Ali Khan) will review your account, assign your floor role, and configure your Western sales persona.`
        );
        setEmail(signupEmail.trim());
        setPassword(signupPassword);
        setSignupName("");
        setSignupEmail("");
        setSignupPassword("");
        setSignupConfirmPassword("");
        setActiveTab("signin");
      }
    } catch {
      setIsLoading(false);
      setErrorMsg("Failed to submit registration request due to network connection error.");
    }
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotSubmitted(true);
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* LEFT COLUMN: Enterprise Value, Architecture & Security (Desktop) */}
      <div className="relative hidden lg:flex lg:w-[50%] xl:w-[54%] flex-col justify-between p-12 xl:p-16 overflow-hidden border-r border-slate-800/80 bg-gradient-to-br from-slate-950 via-[#0a0f1d] to-[#0c1427]">
        {/* Ambient Glows */}
        <div className="absolute top-0 -left-20 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-0 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top: Brand Header */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 border border-indigo-400/30">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-white">OmniPublish</span>
                <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
                  BPO Cockpit
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-400 tracking-wide">
                Multi-Brand Publishing & Ghostwriting Operations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-[11px] text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Floor Engine Online</span>
          </div>
        </div>

        {/* Middle: Value & Architecture Pillars */}
        <div className="relative z-10 my-auto py-10 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-4">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            <span>Enterprise Floor Infrastructure</span>
          </div>

          <h1 className="text-3xl xl:text-4xl font-extrabold text-white tracking-tight leading-snug">
            Mission-critical CRM built for high-velocity publishing sales floors.
          </h1>

          <p className="mt-3 text-sm text-slate-400 leading-relaxed font-normal">
            Unified multi-tenant architecture designed specifically for offshore book publishing sales floors. Enforce brand isolation, automate customer-facing Western persona masking, and manage pipeline transactions with direct PostgreSQL integrity.
          </p>

          {/* 3 Pillars */}
          <div className="mt-8 space-y-3.5">
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
              <div className="w-8 h-8 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0 mt-0.5">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-200">Multi-Brand Tenant Isolation</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                  Apex Publishing Hub, Royal Ghostwriters, and Starlight Literary operate independently under strict Delaware legal compliance without cross-brand data leakage.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-200">Dual-Identity Western Persona Routing</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                  Offshore agent identities are automatically mapped to customer-facing Western aliases, specialized titles, and dedicated virtual phone DIDs.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-200">Direct PostgreSQL Ledger & Escrow</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                  Persistent relational tracking of 50% milestone deposits, legal NDA turnaround SLAs, and complete audit trail for owner oversight.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom: Security & Compliance */}
        <div className="relative z-10 pt-6 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            <span>256-Bit TLS • Role-Based Floor Access Control</span>
          </div>
          <span>Cloud Database Synchronized</span>
        </div>
      </div>

      {/* RIGHT COLUMN: Authentication Canvas */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-10 lg:p-14 bg-white text-slate-900 min-h-screen">
        <div className="w-full max-w-md">
          {/* Mobile Brand Banner (visible on mobile only) */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center text-white shadow-md">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-slate-900">OmniPublish</span>
              <p className="text-xs text-slate-500 font-medium">BPO Sales Floor Gateway</p>
            </div>
          </div>

          {/* ACTIVE SESSION CARD (If user already has an active session cookie) */}
          {currentUser ? (
            <div className="space-y-6 animate-in fade-in">
              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 shadow-sm text-center">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-sky-500 text-white font-extrabold text-lg flex items-center justify-center mx-auto mb-3 shadow-md shadow-indigo-500/20">
                  {currentUser.realFullName
                    .split(" ")
                    .map(n => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>

                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Active Session Detected
                </div>

                <h2 className="text-lg font-bold text-slate-900">{currentUser.realFullName}</h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {currentUser.loginEmail} &bull;{" "}
                  <span className="font-bold text-indigo-700 uppercase">
                    {currentUser.role.replace("_", " ")}
                  </span>
                </p>

                {currentUser.westernPersonaName && currentUser.westernPersonaName !== currentUser.realFullName && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    Sales Alias: <strong className="text-slate-600">{currentUser.westernPersonaName}</strong>
                  </p>
                )}

                <div className="mt-6 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => router.push("/dashboard/radar")}
                    className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Launch Cockpit Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      setEmail("");
                      setPassword("");
                    }}
                    className="w-full py-2 px-4 rounded-xl border border-slate-200 text-slate-600 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 font-medium text-xs transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out & Switch Account</span>
                  </button>
                </div>
              </div>

              <p className="text-center text-[11px] text-slate-400">
                Logged in on secure sales floor terminal &bull; Session protected
              </p>
            </div>
          ) : (
            /* STANDARD AUTHENTICATION INTERFACE */
            <div>
              {/* Form Header */}
              <div className="mb-6">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  {activeTab === "signin" ? "Sign In to Cockpit" : "Staff Account Registration"}
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  {activeTab === "signin"
                    ? "Enter your corporate credentials to access your sales terminal."
                    : "Apply for a terminal account on the OmniPublish sales floor."}
                </p>
              </div>

              {/* Tab Switcher (Sleek Segmented Pill) */}
              <div className="flex p-1 bg-slate-100 rounded-xl mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("signin");
                    setErrorMsg(null);
                    setIsPendingAlert(false);
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                    activeTab === "signin"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Staff Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("signup");
                    setErrorMsg(null);
                    setIsPendingAlert(false);
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                    activeTab === "signup"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Request Account
                </button>
              </div>

              {/* Status & Error Alerts */}
              {isPendingAlert && (
                <div className="mb-5 p-4 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-start gap-3 text-xs text-amber-900">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold mb-0.5">Account Pending Owner Review</p>
                    <p className="text-amber-800 leading-relaxed font-normal">
                      Your registration has been received. Agency Owner Ali Khan must review your application, assign your sales floor role, and configure your Western persona alias before access is unlocked.
                    </p>
                  </div>
                </div>
              )}

              {errorMsg && !isPendingAlert && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-xs text-rose-700">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="font-medium">{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-xs text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed font-medium">{successMsg}</span>
                </div>
              )}

              {/* TAB 1: SIGN IN */}
              {activeTab === "signin" ? (
                <form onSubmit={handleSignIn} className="space-y-4">
                  {/* Work Email */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Work Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="e.g. name@omnipublish.com"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-xs font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotEmail(email);
                          setForgotSubmitted(false);
                          setIsForgotModalOpen(true);
                        }}
                        className="text-[11px] text-indigo-600 font-semibold hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-xs font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Remember Terminal Checkbox */}
                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 select-none">
                      <input
                        type="checkbox"
                        checked={rememberTerminal}
                        onChange={e => setRememberTerminal(e.target.checked)}
                        className="w-3.5 h-3.5 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                      />
                      <span>Remember this floor terminal</span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-700 hover:to-sky-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {isLoading ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Authenticate & Enter Cockpit</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                /* TAB 2: SIGN UP / REQUEST ACCOUNT */
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100 text-xs text-slate-700">
                    <div className="flex items-center gap-1.5 font-bold text-indigo-900 mb-1">
                      <ShieldCheck className="w-4 h-4 text-indigo-600" />
                      <span>Floor Onboarding Governance</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      All new accounts require Agency Owner review. Upon submission, Ali Khan will approve your account, designate your brand assignments, and allocate your Western persona alias.
                    </p>
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Full Legal Real Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        required
                        value={signupName}
                        onChange={e => setSignupName(e.target.value)}
                        placeholder="e.g. Tariq Mehmood"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-xs font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Work Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        required
                        value={signupEmail}
                        onChange={e => setSignupEmail(e.target.value)}
                        placeholder="e.g. tariq@omnipublish.com"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-xs font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Create Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showSignupPassword ? "text" : "password"}
                        required
                        value={signupPassword}
                        onChange={e => setSignupPassword(e.target.value)}
                        placeholder="Minimum 5 characters"
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-xs font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPassword(!showSignupPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showSignupPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showSignupConfirmPassword ? "text" : "password"}
                        required
                        value={signupConfirmPassword}
                        onChange={e => setSignupConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-xs font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupConfirmPassword(!showSignupConfirmPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showSignupConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-700 hover:to-sky-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {isLoading ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Submit Registration Application</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* Security Footer */}
              <div className="mt-8 pt-6 border-t border-slate-100 text-center text-[11px] text-slate-400 space-y-1">
                <p className="font-semibold text-slate-500">OmniPublish BPO Enterprise Operations Platform</p>
                <p>Authorized personnel only. All access attempts are logged for compliance.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FORGOT PASSWORD MODAL */}
      {isForgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 text-slate-900 relative">
            <button
              type="button"
              onClick={() => setIsForgotModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer p-1 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
              <KeyRound className="w-5 h-5" />
            </div>

            <h3 className="text-base font-bold text-slate-900">Floor Password Recovery</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Sales floor security policies require password updates to be verified by an Agency Owner or Shift Supervisor.
            </p>

            {forgotSubmitted ? (
              <div className="mt-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                <p className="font-bold mb-1">Reset Request Dispatched</p>
                <p className="leading-relaxed">
                  A verification token has been routed to Agency Owner Ali Khan for <strong>{forgotEmail}</strong>. You will receive an operational reset PIN once authorized.
                </p>
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(false)}
                  className="mt-3 w-full py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition cursor-pointer"
                >
                  Return to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Registered Work Email
                  </label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={e => setForgotEmail(e.target.value)}
                    placeholder="e.g. name@omnipublish.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                  />
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsForgotModalOpen(false)}
                    className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs hover:bg-slate-50 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition cursor-pointer"
                  >
                    Dispatch Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
