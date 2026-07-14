import React, { useState } from "react";
import { CareerRecommendation, User } from "../types";
import { Sparkles, BrainCircuit, Compass, Award, FileText, ArrowRight, CheckCircle } from "lucide-react";
import { motion } from "motion/react";
import DynamicSectionsManager from "./DynamicSectionsManager";

interface KnowYourselfProps {
  user: User;
  onNavigateToVault: () => void;
  onNavigateToLounge?: () => void;
  onUpdateUser?: (updatedUser: User) => void;
}

export default function KnowYourself({ user, onNavigateToVault, onNavigateToLounge, onUpdateUser }: KnowYourselfProps) {
  const [profileText, setProfileText] = useState(
    user.bio || "I love sketching historic Sindhi monuments and creating colorful digital patterns. I would love to build products or brand visuals that fuse traditional culture with modern web technologies."
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CareerRecommendation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/ai/know-yourself", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: profileText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to analyze");
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 font-sans" id="know-yourself-section">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-[#1A1A1A] text-white px-3.5 py-1.5 uppercase tracking-widest text-[9px] font-bold mb-4 font-mono">
          <BrainCircuit className="w-3.5 h-3.5 text-white" /> SABS AI Career Discovery
        </div>
        <h2 className="font-display text-4xl md:text-5xl font-black text-[#1A1A1A] tracking-tighter uppercase font-serif">
          SABS “Know Yourself” Profiler
        </h2>
        <p className="text-[#1A1A1A]/70 text-sm mt-3 max-w-xl mx-auto italic leading-relaxed font-serif">
          "Express your creative passions, interests, crafts, or research topics. SABS' official AI advisor will analyze your description and map your talents to academic streams and professional paths."
        </p>
      </div>

      <div className="bg-[#FDFCFB] border border-[#1A1A1A] overflow-hidden mb-8 grid md:grid-cols-5 shadow-xs">
        <div className="p-6 md:col-span-3 border-b md:border-b-0 md:border-r border-[#1A1A1A]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-2">Tell SABS AI Advisor about yourself:</h3>
          <p className="text-[11px] text-[#1A1A1A]/60 mb-4 leading-relaxed italic">
            Include what medium you prefer (pencils, canvas, digital clay, textiles), what inspires you (Sindhi heritage, modern architecture, gaming graphics), and what you want to construct.
          </p>
          <textarea
            value={profileText}
            onChange={(e) => setProfileText(e.target.value)}
            className="w-full h-44 p-4 border border-[#1A1A1A] bg-[#F9F7F4] text-xs text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] resize-none font-sans leading-relaxed"
            placeholder="Write freely here..."
          />
          <div className="mt-4 flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-[#1A1A1A]/60">{profileText.length} characters</span>
            <button
              onClick={handleAnalyze}
              disabled={loading || !profileText.trim()}
              className="px-5 py-2.5 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 disabled:opacity-50 text-white font-bold text-[10px] uppercase tracking-widest transition duration-200 flex items-center gap-2 cursor-pointer"
            >
              {loading ? "Analyzing Talents..." : "Discover Career Paths"}
              <Compass className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="p-6 bg-[#F2EDE7] md:col-span-2 flex flex-col justify-between">
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#1A1A1A] mb-4 pb-1 border-b border-[#1A1A1A]">SABS Jamshoro Streams</h4>
            <div className="space-y-4">
              {[
                { name: "Communication Design", desc: "UX/UI, Graphic Design, Brand" },
                { name: "Fine Arts", desc: "Contemporary Painting, Miniature, Sculpture" },
                { name: "Architecture", desc: "Sustainable Drafts, Heritage Preservation" },
                { name: "Textile Design", desc: "Weaving, Fashion Print Integration" }
              ].map((stream, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#1A1A1A] text-white flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-[#1A1A1A] leading-tight">{stream.name}</h5>
                    <p className="text-[10px] text-[#1A1A1A]/60 font-serif italic mt-0.5">{stream.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t border-[#1A1A1A] pt-4 text-[11px] text-[#1A1A1A]/80 font-serif leading-relaxed italic">
            Need custom advice? Head over to the <span onClick={onNavigateToLounge} className="font-bold underline cursor-pointer hover:text-[#991B1B] transition duration-150">SABS Interactive Lounge</span> to text the SABS AI Assistant in real-time.
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-medium mb-6">
          {error}
        </div>
      )}

      {/* Career Analysis Results Panel */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-[#FDFCFB] border border-[#1A1A1A] p-6 md:p-8 space-y-8"
        >
          {/* Summary */}
          <div>
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#1A1A1A]" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#1A1A1A]">Your Talent Assessment Summary</h3>
              </div>
              {result.isLocalFallback && (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-[#1A1A1A] bg-[#F2EDE7] text-[#1A1A1A] text-[9px] font-mono uppercase font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                  SABS Local Intelligence Mode Active
                </span>
              )}
            </div>
            <p className="text-xs text-[#1A1A1A] leading-relaxed font-serif italic bg-[#F2EDE7] p-4 border border-[#1A1A1A]">
              {result.summary}
            </p>
          </div>

          {/* Department mapping score */}
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#1A1A1A]/70 mb-4 border-b border-[#1A1A1A] pb-1">SABS Department Match Analytics</h4>
            <div className="grid md:grid-cols-2 gap-6">
              {result.departments?.map((dept, idx) => (
                <div key={idx} className="p-5 border border-[#1A1A1A] bg-[#F9F7F4] space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-serif text-lg font-bold text-[#1A1A1A]">{dept.name}</span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-[#1A1A1A] text-white">
                        {dept.score}% MATCH
                      </span>
                    </div>

                    {/* Visual Match bar */}
                    <div className="w-full h-1.5 bg-[#1A1A1A]/10 rounded-none overflow-hidden my-2">
                      <div 
                        className="h-full bg-[#1A1A1A] rounded-none transition-all duration-500" 
                        style={{ width: `${dept.score}%` }}
                      />
                    </div>

                    <p className="text-xs text-[#1A1A1A]/80 leading-relaxed font-serif italic mt-2">"{dept.reason}"</p>
                  </div>

                  <div className="border-t border-[#1A1A1A]/20 pt-3">
                    <span className="text-[9px] font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-wider block mb-1.5">Recommended Roles:</span>
                    <div className="flex flex-wrap gap-1">
                      {dept.careers?.map((career, cidx) => (
                        <span key={cidx} className="text-[10px] px-2 py-0.5 bg-[#F2EDE7] border border-[#1A1A1A]/30 text-[#1A1A1A] font-medium">
                          {career}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Materials suggested */}
          <div className="border-t border-[#1A1A1A] pt-6">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#1A1A1A]/70 mb-4">Suggested Portfolio Materials to Build</h4>
            <div className="grid sm:grid-cols-3 gap-4">
              {result.materialsSuggested?.map((item, idx) => (
                <div key={idx} className="p-4 border border-[#1A1A1A] bg-[#F9F7F4] hover:bg-[#F2EDE7] transition duration-200 flex items-start gap-3">
                  <Award className="w-4 h-4 text-[#1A1A1A] shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-bold text-[#1A1A1A] mb-1 leading-snug">{item}</h5>
                    <p className="text-[10px] text-[#1A1A1A]/60 italic font-serif">Add to your SABS Document Vault to receive faculty review.</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <button
                onClick={onNavigateToVault}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold text-[10px] uppercase tracking-widest cursor-pointer shadow-sm"
              >
                Go to Document Vault to Add Materials
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}

      <DynamicSectionsManager user={user} pageKey="know-yourself" onUpdateUser={onUpdateUser} />
    </div>
  );
}
