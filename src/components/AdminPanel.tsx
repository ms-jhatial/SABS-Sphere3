import React, { useState, useEffect } from "react";
import { User, DocumentItem, Post } from "../types";
import { 
  Users, FileCheck, Check, X, Shield, AlertCircle, 
  GraduationCap, Calendar, Landmark, Award, BookOpen, Clock, Loader2 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AdminPanelProps {
  user: User;
  onActionCompleted: () => void;
}

export default function AdminPanel({ user, onActionCompleted }: AdminPanelProps) {
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [pendingDocs, setPendingDocs] = useState<DocumentItem[]>([]);
  const [pendingPosts, setPendingPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"registrations" | "content" | "customization">("registrations");
  const [error, setError] = useState<string | null>(null);
  
  const [settings, setSettings] = useState<any>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
      }
    } catch (err) {
      console.error("Failed to load settings in AdminPanel", err);
    }
  };

  const fetchPendingData = async () => {
    setLoading(true);
    try {
      const uRes = await fetch("/api/admin/pending-registrations");
      const uData = await uRes.json();
      
      const cRes = await fetch("/api/admin/pending-content");
      const cData = await cRes.json();

      if (uRes.ok && cRes.ok) {
        setPendingUsers(uData);
        setPendingDocs(cData.documents || []);
        setPendingPosts(cData.posts || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingData();
    fetchSettings();
  }, [user]);

  const handleApproveUser = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/approve-registration/${id}`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to approve");
      setPendingUsers(pendingUsers.filter((u) => u.id !== id));
      onActionCompleted();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleRejectUser = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/reject-registration/${id}`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to reject");
      setPendingUsers(pendingUsers.filter((u) => u.id !== id));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleApproveContent = async (type: "document" | "post", id: string) => {
    try {
      const res = await fetch(`/api/admin/approve-content/${type}/${id}`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to approve content");
      
      if (type === "document") {
        setPendingDocs(pendingDocs.filter((d) => d.id !== id));
      } else {
        setPendingPosts(pendingPosts.filter((p) => p.id !== id));
      }
      onActionCompleted();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleRejectContent = async (type: "document" | "post", id: string) => {
    try {
      const res = await fetch(`/api/admin/reject-content/${type}/${id}`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to reject content");

      if (type === "document") {
        setPendingDocs(pendingDocs.filter((d) => d.id !== id));
      } else {
        setPendingPosts(pendingPosts.filter((p) => p.id !== id));
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSuccess(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error("Failed to save settings");
      setSettingsSuccess(true);
      onActionCompleted(); // Triggers real-time re-fetch in App.tsx!
      setTimeout(() => setSettingsSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="py-6 max-w-6xl mx-auto px-4 font-sans text-[#1A1A1A]" id="admin-panel-section">
      <div className="bg-[#1A1A1A] text-[#FDFCFB] rounded-none p-6 md:p-8 border border-[#1A1A1A] shadow-none mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-[#FDFCFB]/10 border border-[#FDFCFB]/20 text-white px-3 py-1 rounded-none text-[10px] font-mono tracking-widest uppercase mb-1">
            <Shield className="w-3.5 h-3.5" /> {user.adminSubRole || "System Administrator"} Console
          </div>
          <h2 className="font-serif text-3xl font-bold tracking-tight">Registry & Content Moderation Console</h2>
          <p className="text-white/80 text-xs font-serif italic max-w-3xl">
            Admin account: <span className="font-bold underline">{user.name}</span> ({user.adminSubRole || "System Administrator"}). You have administrative authority to approve SABS family registrations, verify academic credentials/vouchers, and authorize publications on SABS community feed.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-300 text-red-800 text-xs font-medium mb-6">
          {error}
        </div>
      )}

      {/* Admin Stat Badges */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="p-4 bg-[#F9F7F4] border border-[#1A1A1A] rounded-none">
          <span className="text-[9px] font-bold text-[#1A1A1A]/60 font-mono uppercase tracking-widest block">Pending Registrations</span>
          <span className="text-2xl font-bold font-mono text-[#1A1A1A] mt-1 block">{pendingUsers.length}</span>
        </div>
        <div className="p-4 bg-[#F9F7F4] border border-[#1A1A1A] rounded-none">
          <span className="text-[9px] font-bold text-[#1A1A1A]/60 font-mono uppercase tracking-widest block">Pending Portfolio Items</span>
          <span className="text-2xl font-bold font-mono text-[#1A1A1A] mt-1 block">{pendingDocs.length}</span>
        </div>
        <div className="p-4 bg-[#F9F7F4] border border-[#1A1A1A] rounded-none">
          <span className="text-[9px] font-bold text-[#1A1A1A]/60 font-mono uppercase tracking-widest block">Pending Feed Posts</span>
          <span className="text-2xl font-bold font-mono text-[#1A1A1A] mt-1 block">{pendingPosts.length}</span>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-[#1A1A1A] mb-6">
        <button
          onClick={() => setActiveTab("registrations")}
          className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer ${
            activeTab === "registrations"
              ? "border-[#1A1A1A] text-[#1A1A1A]"
              : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
          }`}
        >
          Student Registrations ({pendingUsers.length})
        </button>
        <button
          onClick={() => setActiveTab("content")}
          className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer ${
            activeTab === "content"
              ? "border-[#1A1A1A] text-[#1A1A1A]"
              : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
          }`}
        >
          Content Publishing Queue ({pendingDocs.length + pendingPosts.length})
        </button>
        <button
          onClick={() => setActiveTab("customization")}
          className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer ${
            activeTab === "customization"
              ? "border-[#1A1A1A] text-[#1A1A1A]"
              : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
          }`}
        >
          System Customization (UI/UX)
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-[#1A1A1A]/60 text-xs font-serif italic flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#1A1A1A]" /> Gathering administrative pipelines...
        </div>
      ) : activeTab === "registrations" ? (
        <div className="space-y-4">
          <h3 className="text-[10px] font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest mb-2">Pending Academic Registrations</h3>
          
          {pendingUsers.length === 0 ? (
            <div className="text-center py-12 bg-[#F9F7F4] border border-dashed border-[#1A1A1A] rounded-none text-[#1A1A1A]/60 text-xs italic">
              All SABS student registration records are up to date!
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {pendingUsers.map((u) => (
                <div key={u.id} className="p-5 bg-[#FDFCFB] border border-[#1A1A1A] rounded-none flex justify-between items-start">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-[#F2EDE7] border border-[#1A1A1A] text-[#1A1A1A]">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wide text-[#1A1A1A] leading-none">{u.name}</h4>
                        <span className="text-[10px] text-[#1A1A1A]/60 font-mono mt-0.5 block">{u.email}</span>
                      </div>
                    </div>

                    <div className="text-xs space-y-1 font-sans text-[#1A1A1A]">
                      <p><strong>Department:</strong> {u.department}</p>
                      {u.bio && <p className="italic font-serif text-[#1A1A1A]/70">"{u.bio}"</p>}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      onClick={() => handleApproveUser(u.id)}
                      className="px-3 py-1.5 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold text-[9px] uppercase tracking-wider rounded-none border border-[#1A1A1A] flex items-center justify-center gap-1 cursor-pointer transition"
                    >
                      <Check className="w-3 h-3" /> Approve
                    </button>
                    <button
                      onClick={() => handleRejectUser(u.id)}
                      className="px-3 py-1.5 bg-[#F2EDE7] hover:bg-[#1A1A1A]/10 text-[#1A1A1A] border border-[#1A1A1A]/30 font-bold text-[9px] uppercase tracking-wider rounded-none flex items-center justify-center gap-1 cursor-pointer transition"
                    >
                      <X className="w-3 h-3" /> Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : activeTab === "content" ? (
        <div className="space-y-8">
          {/* Documents Approvals Section */}
          <div>
            <h3 className="text-[10px] font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest mb-4">Document & Portfolio Vault Approvals</h3>
            
            {pendingDocs.length === 0 ? (
              <div className="text-center py-8 bg-[#F9F7F4] border border-dashed border-[#1A1A1A] rounded-none text-[#1A1A1A]/60 text-xs italic">
                No official portfolio files or fee vouchers pending verification.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {pendingDocs.map((doc: any) => (
                  <div key={doc.id} className="p-5 bg-[#FDFCFB] border border-[#1A1A1A] rounded-none flex justify-between items-start">
                    <div className="space-y-3 flex-1 pr-4">
                      <div>
                        <span className="text-[9px] font-mono font-bold tracking-wider text-[#1A1A1A] bg-[#F2EDE7] px-2 py-0.5 border border-[#1A1A1A] uppercase">
                          {doc.type}
                        </span>
                        <h4 className="font-serif text-base font-bold text-[#1A1A1A] leading-snug mt-2.5">{doc.title}</h4>
                      </div>

                      <div className="p-3 bg-[#F9F7F4] border border-[#1A1A1A]/20 text-xs font-serif italic text-[#1A1A1A]/80 leading-relaxed max-h-24 overflow-y-auto whitespace-pre-wrap">
                        {doc.content}
                      </div>

                      <div className="text-[10px] text-[#1A1A1A]/60 font-mono space-y-0.5 uppercase tracking-tight">
                        <p><strong>Submitted By:</strong> {doc.userName} ({doc.department})</p>
                        <p><strong>Date:</strong> {new Date(doc.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 shrink-0">
                      <button
                        onClick={() => handleApproveContent("document", doc.id)}
                        className="px-3 py-1.5 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold text-[9px] uppercase tracking-wider rounded-none border border-[#1A1A1A] flex items-center justify-center gap-1 cursor-pointer transition"
                      >
                        <Check className="w-3 h-3" /> Approve
                      </button>
                      <button
                        onClick={() => handleRejectContent("document", doc.id)}
                        className="px-3 py-1.5 bg-[#F2EDE7] hover:bg-[#1A1A1A]/10 text-[#1A1A1A] border border-[#1A1A1A]/30 font-bold text-[9px] uppercase tracking-wider rounded-none flex items-center justify-center gap-1 cursor-pointer transition"
                      >
                        <X className="w-3 h-3" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Social Posts Approvals Section */}
          <div className="border-t border-[#1A1A1A] pt-6">
            <h3 className="text-[10px] font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest mb-4">Milestone Social Post Approvals</h3>
            
            {pendingPosts.length === 0 ? (
              <div className="text-center py-8 bg-[#F9F7F4] border border-dashed border-[#1A1A1A] rounded-none text-[#1A1A1A]/60 text-xs italic">
                No automated student milestone publications currently in queue.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {pendingPosts.map((post) => (
                  <div key={post.id} className="p-5 bg-[#FDFCFB] border border-[#1A1A1A] rounded-none flex justify-between items-start">
                    <div className="space-y-3 flex-1 pr-4">
                      <div>
                        <span className="text-[9px] font-mono font-bold tracking-widest text-[#1A1A1A]/60 uppercase">ID: {post.id}</span>
                        <h4 className="font-serif text-base font-bold text-[#1A1A1A] leading-snug mt-1">{post.title}</h4>
                      </div>

                      <div className="p-3 bg-[#F9F7F4] border border-[#1A1A1A]/20 text-xs font-serif italic text-[#1A1A1A]/80 leading-relaxed max-h-24 overflow-y-auto whitespace-pre-wrap">
                        {post.textContent}
                      </div>

                      <div className="text-[10px] text-[#1A1A1A]/60 font-mono space-y-0.5 uppercase tracking-tight">
                        <p><strong>Creator:</strong> {post.userName}</p>
                        <p><strong>Tags:</strong> {post.hashtags}</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 shrink-0">
                      <button
                        onClick={() => handleApproveContent("post", post.id)}
                        className="px-3 py-1.5 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold text-[9px] uppercase tracking-wider rounded-none border border-[#1A1A1A] flex items-center justify-center gap-1 cursor-pointer transition"
                      >
                        <Check className="w-3 h-3" /> Approve
                      </button>
                      <button
                        onClick={() => handleRejectContent("post", post.id)}
                        className="px-3 py-1.5 bg-[#F2EDE7] hover:bg-[#1A1A1A]/10 text-[#1A1A1A] border border-[#1A1A1A]/30 font-bold text-[9px] uppercase tracking-wider rounded-none flex items-center justify-center gap-1 cursor-pointer transition"
                      >
                        <X className="w-3 h-3" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSaveSettings} className="space-y-8 bg-white border border-[#1A1A1A] p-6 md:p-8 rounded-none">
          {settingsSuccess && (
            <div className="p-4 bg-green-50 border border-green-300 text-green-800 text-xs font-semibold">
              ✨ Global UI/UX settings saved successfully and applied across the SABS ecosystem in real-time!
            </div>
          )}

          <div className="border-b border-[#1A1A1A] pb-4 mb-6">
            <h3 className="font-serif text-lg font-bold">University Portal Customization Panel</h3>
            <p className="text-xs text-[#1A1A1A]/60 italic font-serif">Tailor the visual identity, activate/deactivate modules, and post sitewide emergency/notification banners.</p>
          </div>

          {settings ? (
            <div className="space-y-6 text-xs text-[#1A1A1A]">
              {/* BRANDING SECTION */}
              <div className="space-y-4">
                <h4 className="text-[9px] font-mono font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100 pb-1">1. Branding & Identity Settings</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold">Portal Application Name</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs"
                      value={settings.appName || ""}
                      onChange={(e) => setSettings({ ...settings, appName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold">Primary Brand Accent Color</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs font-mono"
                        value={settings.primaryColor || ""}
                        onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                        placeholder="#1A1A1A"
                        required
                      />
                      <input
                        type="color"
                        className="w-10 h-8 border border-[#1A1A1A] rounded-none p-0 cursor-pointer"
                        value={settings.primaryColor && settings.primaryColor.startsWith("#") ? settings.primaryColor : "#1A1A1A"}
                        onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <label className="font-bold flex items-center justify-between">
                    <span>Website Logo URL (Leave empty for default Sparkles icon)</span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setSettings({ ...settings, logoUrl: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=200&h=200" })}
                        className="px-2 py-0.5 bg-[#F2EDE7] hover:bg-[#1A1A1A]/10 text-[#1A1A1A] border border-[#1A1A1A]/20 text-[9px] rounded-none uppercase cursor-pointer"
                      >
                        Abstract Art Preset
                      </button>
                      <button
                        type="button"
                        onClick={() => setSettings({ ...settings, logoUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=200&h=200" })}
                        className="px-2 py-0.5 bg-[#F2EDE7] hover:bg-[#1A1A1A]/10 text-[#1A1A1A] border border-[#1A1A1A]/20 text-[9px] rounded-none uppercase cursor-pointer"
                      >
                        Fine Arts Palette Preset
                      </button>
                      <button
                        type="button"
                        onClick={() => setSettings({ ...settings, logoUrl: "" })}
                        className="px-2 py-0.5 bg-[#F2EDE7] hover:bg-[#1A1A1A]/10 text-[#1A1A1A] border border-[#1A1A1A]/20 text-[9px] rounded-none uppercase cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  </label>
                  <input
                    type="url"
                    placeholder="https://example.com/logo.png"
                    className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs font-mono"
                    value={settings.logoUrl || ""}
                    onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                  />
                  <p className="text-[9px] text-gray-500 italic mt-0.5">
                    Provide any direct image URL (PNG, JPG, SVG). It will automatically replace the default logo in the header and login screens in real-time.
                  </p>
                </div>

                {/* SABS DEPARTMENTS LIST CONFIGURABILITY */}
                <div className="space-y-1">
                  <label className="font-bold flex items-center justify-between">
                    <span>SABS University Departments (Comma-Separated)</span>
                    <button
                      type="button"
                      onClick={() => setSettings({ ...settings, departments: "Fine Arts, Communication Design, Textile Design, Product Design, Ceramics, Architecture, Fashion Design" })}
                      className="px-2 py-0.5 bg-[#F2EDE7] hover:bg-[#1A1A1A]/10 text-[#1A1A1A] border border-[#1A1A1A]/20 text-[9px] rounded-none uppercase cursor-pointer font-mono"
                    >
                      Reset to Defaults
                    </button>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Fine Arts, Communication Design, Textile Design, Product Design, Ceramics, Architecture, Fashion Design"
                    className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs font-mono"
                    value={settings.departments || ""}
                    onChange={(e) => setSettings({ ...settings, departments: e.target.value })}
                  />
                  <p className="text-[9px] text-gray-500 italic mt-0.5">
                    Admins can easily add, edit, or delete university departments. These will dynamically update registration options, portfolio tags, and search filters across the entire SABS-Sphere platform!
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold">Hero Welcome Title</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs"
                      value={settings.heroTitle || ""}
                      onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold">Hero Welcome Subtitle</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs"
                      value={settings.heroSubtitle || ""}
                      onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* DESIGN STYLE & MOOD */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h4 className="text-[9px] font-mono font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100 pb-1">2. Core UX Theme & Style Preset</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold">Theme Vibe</label>
                    <select
                      className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs"
                      value={settings.themeVibe || "classic"}
                      onChange={(e) => setSettings({ ...settings, themeVibe: e.target.value })}
                    >
                      <option value="classic">SABS Classic (Sand & Charcoal Canvas)</option>
                      <option value="modern">Crisp Modern (White Canvas & Minimalist Slate)</option>
                      <option value="warm">Warm Editorial (Cream Canvas & Terracotta Accent)</option>
                      <option value="dark">Immersive Dark (Slate Black Canvas & Cosmic Glow)</option>
                      <option value="brutalist">Brutalist (Heavy Borders, Flat Shadows & Raw Accents)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold">System Sans Font Style</label>
                    <select
                      className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs"
                      value={settings.fontSans || "Inter"}
                      onChange={(e) => setSettings({ ...settings, fontSans: e.target.value })}
                    >
                      <option value="Inter">Inter (SABS standard clean sans-serif)</option>
                      <option value="Space Grotesk">Space Grotesk (Tech/Engineering vibe)</option>
                      <option value="JetBrains Mono">JetBrains Mono (Editorial developer look)</option>
                      <option value="Playfair Display">Playfair Display (Premium arts & history look)</option>
                    </select>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4 pt-2">
                  <div className="space-y-1">
                    <label className="font-bold text-[11px] block">Layout Density & Spacing</label>
                    <select
                      className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs"
                      value={settings.layoutDensity || "spacious"}
                      onChange={(e) => setSettings({ ...settings, layoutDensity: e.target.value })}
                    >
                      <option value="spacious">Spacious (Breathe room, high visual focus)</option>
                      <option value="compact">Compact (Efficient, higher-density rows)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[11px] block">Buttons & Card Corners</label>
                    <select
                      className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs"
                      value={settings.cornerRadius || "none"}
                      onChange={(e) => setSettings({ ...settings, cornerRadius: e.target.value })}
                    >
                      <option value="none">None (SABS raw architectural sharp edges)</option>
                      <option value="sm">Soft (Refined 4px radius edges)</option>
                      <option value="lg">Rounded (Fluid 8px curves)</option>
                      <option value="full">Pills (Full organic circle caps)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[11px] block">Canvas Background Texture</label>
                    <select
                      className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs"
                      value={settings.bgTexture || "solid"}
                      onChange={(e) => setSettings({ ...settings, bgTexture: e.target.value })}
                    >
                      <option value="solid">Minimalist Solid Colors</option>
                      <option value="grain">Textured Velvet (Fine noise feel)</option>
                      <option value="grid">Drafting Grid (Blueprint mesh texture)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* ACTIVE FEATURES CONTROLS */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h4 className="text-[9px] font-mono font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100 pb-1">3. Modular Feature Enablement (Toggle Tabs)</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-[#F9F7F4] p-4 border border-[#1A1A1A]/15">
                  <label className="flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-black"
                      checked={settings.enableFeed !== "false"}
                      onChange={(e) => setSettings({ ...settings, enableFeed: e.target.checked ? "true" : "false" })}
                    />
                    <span>Academic Feed</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-black"
                      checked={settings.enableLounge !== "false"}
                      onChange={(e) => setSettings({ ...settings, enableLounge: e.target.checked ? "true" : "false" })}
                    />
                    <span>Lounge Chat Room</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-black"
                      checked={settings.enableGigs !== "false"}
                      onChange={(e) => setSettings({ ...settings, enableGigs: e.target.checked ? "true" : "false" })}
                    />
                    <span>Freelance Gigs Module</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-black"
                      checked={settings.enableStore !== "false"}
                      onChange={(e) => setSettings({ ...settings, enableStore: e.target.checked ? "true" : "false" })}
                    />
                    <span>Art Store / E-commerce</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-black"
                      checked={settings.enableResearch !== "false"}
                      onChange={(e) => setSettings({ ...settings, enableResearch: e.target.checked ? "true" : "false" })}
                    />
                    <span>SABS Research Hub</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-black"
                      checked={settings.introEnabled !== "false"}
                      onChange={(e) => setSettings({ ...settings, introEnabled: e.target.checked ? "true" : "false" })}
                    />
                    <span>Landing Intro Animation</span>
                  </label>
                </div>
              </div>

              {/* ANNOUNCEMENT BANNER */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h4 className="text-[9px] font-mono font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100 pb-1">4. Sitewide Alert & Announcement Banner</h4>
                <div className="grid md:grid-cols-4 gap-4 items-start">
                  <div className="space-y-1">
                    <label className="font-bold">Banner Active Status</label>
                    <select
                      className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs"
                      value={settings.bannerActive || "false"}
                      onChange={(e) => setSettings({ ...settings, bannerActive: e.target.value })}
                    >
                      <option value="false">Inactive / Hidden</option>
                      <option value="true">Active / Displayed</option>
                    </select>
                  </div>
                  <div className="md:col-span-3 space-y-1">
                    <label className="font-bold">Emergency Announcement Banner Message</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs"
                      value={settings.bannerMessage || ""}
                      placeholder="e.g. 🚨 EMERGENCY: CAMPUS CLOSED TOMORROW DUE TO HEAVY RAIN AND FLOOD WARNING."
                      onChange={(e) => setSettings({ ...settings, bannerMessage: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Preloader / Splash Screen Settings */}
              <div className="p-5 border border-[#1A1A1A] bg-[#FDFCFB] space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A] border-b border-[#1A1A1A] pb-2 flex items-center gap-1.5 font-mono">
                  ✨ Preloader / Splash Screen Settings
                </h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-[10px] uppercase tracking-wider block">Custom Preloader Text</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs"
                      value={settings.preloadText || ""}
                      placeholder="e.g. Preparing SABS-Sphere Intelligent Academic Environment..."
                      onChange={(e) => setSettings({ ...settings, preloadText: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-[10px] uppercase tracking-wider block">Custom Preloader Image/GIF URL</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-[#1A1A1A] rounded-none bg-white text-xs"
                      value={settings.preloadImageUrl || ""}
                      placeholder="e.g. https://example.com/logo.gif (Leave empty for default spinner)"
                      onChange={(e) => setSettings({ ...settings, preloadImageUrl: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* SUBMIT BUTTON */}
              <div className="pt-6 border-t border-[#1A1A1A] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab("registrations")}
                  className="px-5 py-2.5 bg-[#F2EDE7] hover:bg-[#1A1A1A]/10 text-[#1A1A1A] border border-[#1A1A1A]/30 font-bold uppercase text-[10px] tracking-wider rounded-none transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-6 py-2.5 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold uppercase text-[10px] tracking-wider rounded-none border border-[#1A1A1A] flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
                >
                  {savingSettings ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                    </>
                  ) : (
                    "Save & Apply Settings"
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500 italic text-xs">
              Fetching active configuration blocks...
            </div>
          )}
        </form>
      )}
    </div>
  );
}
