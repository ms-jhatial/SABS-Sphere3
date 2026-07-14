import React, { useState, useEffect } from "react";
import { User } from "../types";
import { Shield, Sparkles, BookOpen, GraduationCap, ArrowRight, CheckCircle2, Lock, KeyRound, Palette } from "lucide-react";
import { motion } from "motion/react";

interface AuthProps {
  onLoginSuccess: (user: User) => void;
  onBack?: () => void;
  initialIsLogin?: boolean;
}

export default function Auth({ onLoginSuccess, onBack, initialIsLogin = true }: AuthProps) {
  const [isLogin, setIsLogin] = useState(initialIsLogin);
  const [settings, setSettings] = useState<any>(null);

  // Theme palettes for visual flexibility (from User requests)
  const palettes = [
    { 
      id: "navy", 
      name: "SABS Classic Navy & Crimson", 
      bg: "bg-[#111A35]", 
      text: "text-[#111A35]", 
      border: "border-[#111A35]", 
      bgSecondary: "bg-[#FDFCFB]", 
      textWhite: "text-white", 
      hexBg: "#111A35", 
      hexAccent: "#B91C1C",
      btnBg: "bg-[#B91C1C] hover:bg-[#991B1B]",
      accentText: "text-[#EF4444]"
    },
    { 
      id: "emerald", 
      name: "Sindh Emerald Heritage", 
      bg: "bg-[#064E3B]", 
      text: "text-[#064E3B]", 
      border: "border-[#064E3B]", 
      bgSecondary: "bg-[#FDFBF7]", 
      textWhite: "text-white", 
      hexBg: "#064E3B", 
      hexAccent: "#D97706",
      btnBg: "bg-[#064E3B] hover:bg-[#043E2E]",
      accentText: "text-[#D97706]"
    },
    { 
      id: "rust", 
      name: "Ajrak Terracotta Clay", 
      bg: "bg-[#8F2D19]", 
      text: "text-[#8F2D19]", 
      border: "border-[#8F2D19]", 
      bgSecondary: "bg-[#F6ECE5]", 
      textWhite: "text-white", 
      hexBg: "#8F2D19", 
      hexAccent: "#D27C2C",
      btnBg: "bg-[#8F2D19] hover:bg-[#722010]",
      accentText: "text-[#D27C2C]"
    },
    { 
      id: "indigo", 
      name: "Royal SABS Lavender", 
      bg: "bg-[#2D1F57]", 
      text: "text-[#2D1F57]", 
      border: "border-[#2D1F57]", 
      bgSecondary: "bg-[#F2EEFC]", 
      textWhite: "text-white", 
      hexBg: "#2D1F57", 
      hexAccent: "#7C3AED",
      btnBg: "bg-[#2D1F57] hover:bg-[#1E143B]",
      accentText: "text-[#7C3AED]"
    },
    { 
      id: "charcoal", 
      name: "Monochrome Obsidian Gold", 
      bg: "bg-[#22252A]", 
      text: "text-[#22252A]", 
      border: "border-[#22252A]", 
      bgSecondary: "bg-[#FAF7F2]", 
      textWhite: "text-white", 
      hexBg: "#22252A", 
      hexAccent: "#C5A880",
      btnBg: "bg-[#22252A] hover:bg-[#141619]",
      accentText: "text-[#C5A880]"
    }
  ];

  const [isRegisteredUnlock, setIsRegisteredUnlock] = useState(() => {
    return localStorage.getItem("sabs_registered_unlock") === "true";
  });
  const [customBgHex, setCustomBgHex] = useState(() => {
    return localStorage.getItem("sabs_custom_bg") || "#111A35";
  });
  const [customAccentHex, setCustomAccentHex] = useState(() => {
    return localStorage.getItem("sabs_custom_accent") || "#B91C1C";
  });

  const [selectedPaletteId, setSelectedPaletteId] = useState(() => {
    return localStorage.getItem("sabs_auth_palette") || "navy";
  });

  const activePalette = selectedPaletteId === "custom" ? {
    id: "custom",
    name: "My Custom Palette",
    bg: "bg-custom",
    text: "text-[#1A1A1A]",
    border: "border-custom",
    bgSecondary: "bg-[#FDFCFB]",
    textWhite: "text-white",
    hexBg: customBgHex,
    hexAccent: customAccentHex,
    btnBg: "bg-custom-btn",
    accentText: "text-custom-accent"
  } : (palettes.find(p => p.id === selectedPaletteId) || palettes[0]);

  useEffect(() => {
    localStorage.setItem("sabs_auth_palette", selectedPaletteId);
  }, [selectedPaletteId]);

  useEffect(() => {
    localStorage.setItem("sabs_custom_bg", customBgHex);
  }, [customBgHex]);

  useEffect(() => {
    localStorage.setItem("sabs_custom_accent", customAccentHex);
  }, [customAccentHex]);

  useEffect(() => {
    localStorage.setItem("sabs_registered_unlock", String(isRegisteredUnlock));
  }, [isRegisteredUnlock]);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Failed to load settings");
      })
      .then((data) => setSettings(data))
      .catch((err) => console.error(err));
  }, []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("student");
  const [adminSubRole, setAdminSubRole] = useState("System Administrator");
  const [department, setDepartment] = useState("Fine Arts");
  const [bio, setBio] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Forgot Password flow states
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: Request OTP, 2: Reset Password
  const [otpCode, setOtpCode] = useState("");
  const [receivedOtp, setReceivedOtp] = useState(""); // Sandy convenience
  const [newPassword, setNewPassword] = useState("");

  const departments = settings?.departments 
    ? settings.departments.split(",").map((d: string) => d.trim()) 
    : [
        "Fine Arts",
        "Communication Design",
        "Textile Design",
        "Product Design",
        "Ceramics",
        "Architecture",
        "Fashion Design"
      ];

  // Force first department option if list changes dynamically
  useEffect(() => {
    if (departments.length > 0 && !departments.includes(department)) {
      setDepartment(departments[0]);
    }
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (isLogin) {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Login failed");
        onLoginSuccess(data);
      } else {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            email, 
            name, 
            password, 
            department, 
            bio,
            role,
            adminSubRole: role === "admin" ? adminSubRole : undefined
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Registration failed");
        
        setSuccessMsg(`SABS Registry request submitted! Your account (${role.toUpperCase()}) requires administrator or registrar approval before platform access.`);
        setIsLogin(true);
        setPassword("");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not start password recovery");

      setSuccessMsg(data.message);
      if (data.otp) {
        setReceivedOtp(data.otp);
      }
      setForgotStep(2);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-and-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpCode, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reset password");

      setSuccessMsg(data.message);
      setIsForgotPassword(false);
      setForgotStep(1);
      setOtpCode("");
      setReceivedOtp("");
      setPassword("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoAdmin = () => {
    setEmail("admin@sabsu.edu.pk");
    setPassword("admin");
    setRole("admin");
    setIsLogin(true);
  };

  const handleQuickDemoStudent = () => {
    setEmail("student@sabsu.edu.pk");
    setPassword("sabs");
    setRole("student");
    setIsLogin(true);
  };

  const handleEnterAsGuest = () => {
    onLoginSuccess({
      id: "public-guest-id",
      email: "guest@sabsu.edu.pk",
      name: "SABS Public Patron",
      role: "guest",
      department: "Public Directory",
      status: "approved",
      bio: "A registered SABS university public patron looking to inspect master portfolios, purchase artwork pieces, and hire/contact creative talent.",
      createdAt: new Date().toISOString()
    });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row text-[#1A1A1A] font-sans transition-colors duration-500" style={{ backgroundColor: activePalette.hexBg }} id="auth-page">
      {/* Visual Identity Section */}
      <div 
        className={`md:w-1/2 ${activePalette.id === "custom" ? "" : activePalette.bg} text-white flex flex-col justify-between p-8 md:p-16 relative overflow-hidden border-b md:border-b-0 md:border-r border-[#1A1A1A]/20 transition-all duration-500`}
        style={activePalette.id === "custom" ? { backgroundColor: customBgHex } : undefined}
      >
        {/* Subtle Decorative Grid Pattern */}
        <div className="absolute inset-0 opacity-5 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:32px_32px] z-0"></div>

        <div className="relative z-10 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {settings?.logoUrl ? (
              <div className="bg-white p-0.5 rounded-none border border-[#1A1A1A]/20 flex items-center justify-center">
                <img
                  src={settings.logoUrl}
                  className="h-10 w-10 object-contain rounded-none"
                  alt="Logo"
                  referrerPolicy="no-referrer"
                />
              </div>
            ) : (
              <div className="bg-white p-2 rounded-none border border-[#1A1A1A]/20">
                <Sparkles className="w-5 h-5 text-[#111A35]" />
              </div>
            )}
            <span className="font-serif text-2xl font-black uppercase tracking-widest text-white">
              {settings?.appName || "SABS-Sphere"}
            </span>
          </div>

          {/* PALETTE THEME CONTROLLER FOR FLEXIBILITY */}
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2 bg-black/30 px-3 py-1.5 border border-white/10 rounded-full">
              <Palette className="w-3.5 h-3.5 text-white/70" />
              <div className="flex gap-1">
                {palettes.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPaletteId(p.id)}
                    title={p.name}
                    className={`w-3.5 h-3.5 rounded-full border cursor-pointer transition ${
                      selectedPaletteId === p.id ? "border-white scale-125" : "border-white/20 scale-100 hover:scale-110"
                    }`}
                    style={{ backgroundColor: p.hexBg }}
                  />
                ))}
                
                {/* Custom Palette Option - Rainbow circle */}
                <button
                  type="button"
                  onClick={() => {
                    if (!isRegisteredUnlock) {
                      alert("Custom color styling is an exclusive feature for registered SABS family members. Please toggle 'Registered Member' below to unlock the full color picker!");
                      return;
                    }
                    setSelectedPaletteId("custom");
                  }}
                  title="My Custom SABS Palette (Registered Users Only)"
                  className={`w-3.5 h-3.5 rounded-full border cursor-pointer transition bg-[linear-gradient(135deg,#ff007f,#7f00ff)] ${
                    selectedPaletteId === "custom" ? "border-white scale-125" : "border-white/20 scale-100 hover:scale-110"
                  } ${!isRegisteredUnlock ? "opacity-40" : "opacity-100"}`}
                />
              </div>
            </div>

            {/* Registered user toggle and pickers */}
            <div className="flex flex-col items-end gap-1.5 mt-1 bg-black/25 border border-white/5 p-2 rounded-lg text-right">
              <label className="flex items-center gap-1.5 cursor-pointer text-[9px] uppercase font-mono tracking-widest text-white/80">
                <input
                  type="checkbox"
                  checked={isRegisteredUnlock}
                  onChange={(e) => {
                    setIsRegisteredUnlock(e.target.checked);
                    if (!e.target.checked && selectedPaletteId === "custom") {
                      setSelectedPaletteId("navy");
                    }
                  }}
                  className="rounded-none accent-[#B91C1C]"
                />
                Registered SABS Member Color Unlock
              </label>

              {isRegisteredUnlock && (
                <div className="flex items-center gap-3 mt-1.5 pt-1.5 border-t border-white/10">
                  <div className="flex items-center gap-1">
                    <span className="text-[8px] text-white/60 font-mono">BG:</span>
                    <input
                      type="color"
                      value={customBgHex}
                      onChange={(e) => {
                        setCustomBgHex(e.target.value);
                        setSelectedPaletteId("custom");
                      }}
                      className="w-4 h-4 bg-transparent border-0 cursor-pointer p-0"
                      title="Pick Custom Background Color"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[8px] text-white/60 font-mono">ACCENT:</span>
                    <input
                      type="color"
                      value={customAccentHex}
                      onChange={(e) => {
                        setCustomAccentHex(e.target.value);
                        setSelectedPaletteId("custom");
                      }}
                      className="w-4 h-4 bg-transparent border-0 cursor-pointer p-0"
                      title="Pick Custom Button Color"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="my-auto py-12 relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white px-3.5 py-1.5 rounded-none text-[10px] font-mono tracking-widest uppercase mb-2">
            <GraduationCap className="w-3.5 h-3.5" /> SABS Unified Platform
          </div>
          <h1 className="font-serif text-4xl md:text-5xl font-bold tracking-tight leading-tight">
            The intelligent hub for the entire <span className="underline decoration-1 underline-offset-8 decoration-white/40">SABS Family</span>.
          </h1>
          <p className="text-white/80 text-sm max-w-lg leading-relaxed font-serif italic">
            "An inclusive creative ecosystem built for students, prestigious alumni, academic faculty, officers, and administration at Shaheed Allah Buksh Soomro University, Jamshoro."
          </p>

          <div className="grid grid-cols-2 gap-4 max-w-md pt-4">
            <div className="flex gap-3 items-start p-3 bg-white/5 border border-white/10 rounded-none">
              <BookOpen className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-white">SABS Family Hub</h4>
                <p className="text-[10px] text-white/60">Supporting students, alumni, faculty & officers.</p>
              </div>
            </div>
            <div className="flex gap-3 items-start p-3 bg-white/5 border border-white/10 rounded-none">
              <Shield className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-white">Registry Verification</h4>
                <p className="text-[10px] text-white/60">Strict administrative control and security.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[10px] font-mono text-white/50 uppercase tracking-wider pt-6 border-t border-white/10">
          <span>© 2026 Shaheed Allah Buksh Soomro University</span>
          <span>Jamshoro, Sindh, Pakistan</span>
        </div>
      </div>

      {/* Form Section */}
      <div className={`md:w-1/2 flex flex-col justify-center items-center p-6 md:p-16 relative transition-colors duration-500`} style={{ backgroundColor: activePalette.bgSecondary }}>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="absolute top-6 right-6 flex items-center gap-1.5 px-3 py-1.5 border border-[#1A1A1A]/20 hover:border-[#1A1A1A] text-[10px] font-mono uppercase tracking-widest transition-all cursor-pointer"
          >
            ← Back to Showcase
          </button>
        )}
        <div className="w-full max-w-md space-y-8">
          
          {/* FORGOT PASSWORD SCREEN OR NORMAL REGISTER / LOGIN */}
          {isForgotPassword ? (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-3xl font-black text-[#1A1A1A] tracking-tight uppercase flex items-center gap-2">
                  <KeyRound className="w-7 h-7 text-[#B91C1C]" /> Recover Password
                </h2>
                <p className="text-[#1A1A1A]/70 text-xs font-serif italic mt-1">
                  Secure SABS-Sphere credential recovery process.
                </p>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-300 text-red-800 text-xs font-semibold rounded-none">
                  {error}
                </div>
              )}

              {successMsg && (
                <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-medium rounded-none flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>{successMsg}</div>
                </div>
              )}

              {forgotStep === 1 ? (
                <form onSubmit={handleRequestOtp} className="space-y-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Enter Registered Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. student@sabsu.edu.pk"
                      className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold uppercase tracking-wider text-[11px] rounded-none border border-[#1A1A1A] flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
                  >
                    {loading ? "Verifying SABS Email..." : "Send Verification Code"}
                    {!loading && <ArrowRight className="w-4 h-4" />}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyAndReset} className="space-y-4">
                  {receivedOtp && (
                    <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-none text-indigo-900 text-xs space-y-1">
                      <span className="font-bold block text-[10px] uppercase font-mono tracking-wider">SANDBOX SIMULATION OTP:</span>
                      <p>Your 6-digit SABS recovery code is <strong className="font-mono text-sm bg-indigo-100 px-1.5 py-0.5 text-indigo-700 font-black">{receivedOtp}</strong></p>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Verification Code (6 Digits)</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="Enter SABS verification code"
                      className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none font-mono tracking-widest text-center text-lg"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">New Password</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold uppercase tracking-wider text-[11px] rounded-none border border-[#1A1A1A] flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
                  >
                    {loading ? "Updating Credentials..." : "Reset SABS Password & Login"}
                    {!loading && <ArrowRight className="w-4 h-4" />}
                  </button>
                </form>
              )}

              <div className="text-center text-[11px] uppercase tracking-wider font-mono pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsForgotPassword(false);
                    setForgotStep(1);
                    setError(null);
                    setSuccessMsg(null);
                  }}
                  className="text-black font-bold underline cursor-pointer"
                >
                  ← Back to Login
                </button>
              </div>
            </div>
          ) : (
            <>
              <div>
                <h2 className="font-serif text-3xl font-black text-[#1A1A1A] tracking-tight uppercase">
                  {isLogin ? "Sign In" : "Register SABS Account"}
                </h2>
                <p className="text-[#1A1A1A]/70 text-xs font-serif italic mt-1">
                  {isLogin 
                    ? "Enter your credentials to manage your academic profile." 
                    : "Fill in your details to join the SABS-Sphere family registry."}
                </p>
              </div>

              {/* Quick Demo Credentials */}
              <div className="p-4 bg-[#F9F7F4] border border-[#1A1A1A] rounded-none space-y-3">
                <span className="text-[9px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/60 block">Quick Entrance Presets:</span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={handleQuickDemoStudent}
                    className="py-2 px-1 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-mono uppercase tracking-wider text-[8px] rounded-none border border-[#1A1A1A] transition duration-200 cursor-pointer text-center"
                  >
                    SABS Scholar
                  </button>
                  <button
                    type="button"
                    onClick={handleQuickDemoAdmin}
                    className="py-2 px-1 bg-[#F2EDE7] hover:bg-[#1A1A1A]/10 text-[#1A1A1A] font-mono uppercase tracking-wider text-[8px] rounded-none border border-[#1A1A1A]/30 transition duration-200 cursor-pointer text-center"
                  >
                    SABS Admin
                  </button>
                  <button
                    type="button"
                    onClick={handleEnterAsGuest}
                    className="py-2 px-1 bg-[#4F46E5] hover:bg-[#4338CA] text-white font-mono uppercase tracking-wider text-[8px] rounded-none border border-[#4338CA] transition duration-200 cursor-pointer text-center font-bold"
                  >
                    Public Patron
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-300 text-red-800 text-xs font-semibold rounded-none">
                  {error}
                </div>
              )}

              {successMsg && (
                <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-medium rounded-none flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>{successMsg}</div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Full Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none"
                      />
                    </div>

                    {/* SABS FAMILY ROLE SELECTION (FROM USER REQUESTS) */}
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">SABS Family Role</label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none font-bold"
                      >
                        <option value="student">Student (Current Scholar)</option>
                        <option value="alumni">Alumni (SABS Graduate)</option>
                        <option value="faculty">Faculty (Academic Mentor)</option>
                        <option value="officer">Officer (Staff / Registrar)</option>
                        <option value="admin">Administration (Manager/Admin)</option>
                      </select>
                    </div>

                    {/* DYNAMIC ADMIN SUB-ROLE */}
                    {role === "admin" && (
                      <div className="space-y-1 bg-[#F2EDE7] p-3 border border-[#1A1A1A]">
                        <label className="block text-[9px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Admin Specific Role</label>
                        <select
                          value={adminSubRole}
                          onChange={(e) => setAdminSubRole(e.target.value)}
                          className="w-full mt-1 px-3 py-1.5 bg-[#FDFCFB] border border-[#1A1A1A] text-[11px] font-mono focus:outline-none rounded-none"
                        >
                          <option value="System Administrator">System Administrator (Full Settings)</option>
                          <option value="Department Coordinator">Department Coordinator (Moderator)</option>
                          <option value="Registrar Officer">Registrar Officer (Verification)</option>
                          <option value="Creative Director">Creative Director (Showcase Editor)</option>
                        </select>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">SABS Department</label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none"
                      >
                        {departments.map((dept: string) => (
                          <option key={dept} value={dept}>{dept}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Short Professional Bio</label>
                      <textarea
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Briefly state your academic focus, career path or creative goals inside SABS..."
                        className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none h-20 resize-none font-serif"
                      />
                    </div>
                  </>
                )}

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">University/Registry Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. user@sabsu.edu.pk"
                    className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Password</label>
                    {isLogin && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsForgotPassword(true);
                          setForgotStep(1);
                          setError(null);
                          setSuccessMsg(null);
                        }}
                        className="text-[10px] text-red-800 hover:underline cursor-pointer uppercase font-mono font-bold"
                      >
                        Forgot Password? 🔒
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold uppercase tracking-wider text-[11px] rounded-none border border-[#1A1A1A] flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
                  style={{ backgroundColor: activePalette.hexBg }}
                >
                  {loading ? "Processing..." : isLogin ? "Sign In" : "Submit Registry Registration"}
                  {!loading && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>

              <div className="text-center text-[11px] uppercase tracking-wider font-mono">
                {isLogin ? (
                  <p>
                    Don't have an account?{" "}
                    <button
                      type="button"
                      onClick={() => setIsLogin(false)}
                      className="text-black font-bold underline cursor-pointer"
                    >
                      Register SABS Account
                    </button>
                  </p>
                ) : (
                  <p>
                    Already have an approved SABS account?{" "}
                    <button
                      type="button"
                      onClick={() => setIsLogin(true)}
                      className="text-black font-bold underline cursor-pointer"
                    >
                      Sign In
                    </button>
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
