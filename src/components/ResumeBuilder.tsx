import React, { useState, useEffect } from "react";
import { User, Resume } from "../types";
import { 
  FileText, Sparkles, Award, GraduationCap, Briefcase, Plus, Trash, 
  Eye, Check, Loader2, ArrowLeft, Printer, Shield, Save, CheckCircle
} from "lucide-react";
import DynamicSectionsManager from "./DynamicSectionsManager";

interface ResumeBuilderProps {
  user: User;
  onUpdateUser?: (updatedUser: User) => void;
}

export default function ResumeBuilder({ user, onUpdateUser }: ResumeBuilderProps) {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [activeResume, setActiveResume] = useState<Resume | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Form Fields
  const [title, setTitle] = useState("My SABS Graduate CV");
  const [templateType, setTemplateType] = useState<'ats' | 'modern' | 'creative' | 'minimal' | 'academic' | 'artist'>('ats');
  const [fullName, setFullName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("Jamshoro, Sindh, Pakistan");
  const [website, setWebsite] = useState("");
  const [summaryText, setSummaryText] = useState("");
  const [experienceText, setExperienceText] = useState("");
  const [educationText, setEducationText] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [awardsText, setAwardsText] = useState("");
  const [customSections, setCustomSections] = useState<{ id: string; heading: string; body: string }[]>([]);

  useEffect(() => {
    fetchResumes();
  }, [user]);

  const fetchResumes = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/resumes/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setResumes(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNewClick = () => {
    setActiveResume(null);
    setTitle("My SABS Graduate CV");
    setTemplateType("ats");
    setFullName(user.name);
    setEmail(user.email);
    setPhone("");
    setLocation("Jamshoro, Sindh, Pakistan");
    setWebsite("");
    setSummaryText(`SABS ${user.department} graduate with an academic focus on heritage preservation, contemporary visual assets, and high-quality portfolio execution.`);
    setExperienceText(`- Junior Designer, SABS Creative Studio (2025 - Present)
Created modern brand assets and visual portfolios celebrating regional themes of Sindh.

- Exhibition Apprentice, SABS Thesis Exhibition (2024)
Curated art galleries and managed spatial installations for 100+ visitors.`);
    setEducationText(`Bachelors in ${user.department}, Shaheed Allah Buksh Soomro University (2022 - 2026)
GPA: 3.8/4.0. Core modules include: Spatial Curation, Traditional Crafts.`);
    setSkillsText("Figma, Adobe Creative Suite, Design Thinking, Visual Communication, Traditional Sketching");
    setAwardsText("- Honorable Mention, SABS Fine Arts Showcase (2025)\n- Merit Scholarship Holder, Government of Sindh (2022-2026)");
    setCustomSections([
      { id: "custom-1", heading: "Exhibitions & Group Shows", body: "- Karachi Biennale SABS Pavilion (2025)\n- Pakistan National Council of Arts Annual Exhibition (2024)" },
      { id: "custom-2", heading: "Research Projects", body: "- Sindh Heritage Field Curation Study: Hala Pottery (2023)" }
    ]);
    setIsEditing(true);
  };

  const handleEditClick = (cv: Resume) => {
    setActiveResume(cv);
    setTitle(cv.title);
    setTemplateType(cv.templateType);
    setFullName(cv.fullName);
    setEmail(cv.email);
    setPhone(cv.phone || "");
    setLocation(cv.location || "");
    setWebsite(cv.website || "");
    setSummaryText(cv.summaryText || "");
    setExperienceText(cv.experienceText || "");
    setEducationText(cv.educationText || "");
    setSkillsText(cv.skillsText || "");
    setAwardsText(cv.awardsText || "");
    
    let parsedCustom = [];
    try {
      if (cv.customSections) {
        parsedCustom = typeof cv.customSections === "string" ? JSON.parse(cv.customSections) : cv.customSections;
      }
    } catch {
      parsedCustom = [];
    }
    setCustomSections(parsedCustom || []);
    setIsEditing(true);
  };

  const handleSaveResume = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const payload = {
      userId: user.id,
      title,
      templateType,
      fullName,
      email,
      phone,
      location,
      website,
      summaryText,
      experienceText,
      educationText,
      skillsText,
      awardsText,
      customSections: JSON.stringify(customSections)
    };

    try {
      const res = await fetch("/api/resumes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to compile CV");

      setMessage(`ATS Score Evaluated successfully: ${data.atsScore}% Rating!`);
      setIsEditing(false);
      fetchResumes();
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteResume = async (id: string) => {
    if (!confirm("Are you sure you want to delete this CV record?")) return;
    try {
      const res = await fetch(`/api/resumes/${id}`, { method: "DELETE" });
      if (res.ok) {
        setResumes(resumes.filter(r => r.id !== id));
        if (activeResume?.id === id) setActiveResume(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="py-2 max-w-6xl mx-auto text-[#1A1A1A] font-sans" id="resume-builder-section">
      {/* Printable Area Specific styling embedded */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-cv-view, #printable-cv-view * {
            visibility: visible;
          }
          #printable-cv-view {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
            padding: 24px !important;
            border: none !important;
          }
          #resume-builder-section, #app-container, header, footer {
            display: none !important;
          }
          .print-prevent-break {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          /* Unlimited page support */
          html, body {
            height: auto !important;
            overflow: visible !important;
          }
        }
      `}</style>

      {/* Main title banner */}
      <div className="bg-[#1A1A1A] text-white p-6 mb-8 border border-[#1A1A1A] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 bg-[#F2EDE7]/10 border border-white/20 px-2.5 py-0.5 text-[9px] uppercase tracking-widest text-[#F2EDE7] font-mono">
            <Sparkles className="w-3 h-3 text-amber-400" /> Professional SABS CV Studio
          </div>
          <h2 className="font-serif text-2xl font-bold">Resume & CV Builder with AI ATS Analysis</h2>
          <p className="text-white/80 text-xs italic font-serif">Compose and verify world-class resumes tailored for global galleries, design studios, and engineering consultancies.</p>
        </div>

        {!isEditing && (
          <button
            onClick={handleCreateNewClick}
            className="px-4 py-2.5 bg-white text-black font-bold uppercase tracking-wider text-[10px] rounded-none border border-black hover:bg-[#F2EDE7] transition cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Start New CV
          </button>
        )}
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold mb-6 rounded-none flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-700" />
          <span>{message}</span>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-xs italic font-serif text-[#1A1A1A]/60 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#1A1A1A]" /> Auditing CV records...
        </div>
      ) : !isEditing ? (
        // DASHBOARD VIEW
        <div className="grid md:grid-cols-3 gap-8">
          {/* List of Resumes */}
          <div className="md:col-span-1 space-y-4">
            <h3 className="text-[10px] font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest">My Saved CV Documents</h3>
            {resumes.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-[#1A1A1A] bg-[#F9F7F4] text-xs text-[#1A1A1A]/50 italic">
                No resumes compiled yet. Click 'Start New CV' to begin.
              </div>
            ) : (
              <div className="space-y-3">
                {resumes.map((cv) => (
                  <div 
                    key={cv.id} 
                    className={`p-4 border cursor-pointer transition flex flex-col justify-between ${
                      activeResume?.id === cv.id ? "bg-[#F2EDE7] border-2 border-[#1A1A1A]" : "bg-[#FDFCFB] border-[#1A1A1A]/30 hover:border-[#1A1A1A]"
                    }`}
                    onClick={() => setActiveResume(cv)}
                  >
                    <div>
                      <div className="flex justify-between items-start gap-1">
                        <h4 className="font-serif font-bold text-sm text-[#1A1A1A] truncate">{cv.title}</h4>
                        <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 border border-[#1A1A1A] bg-[#FDFCFB] text-[#1A1A1A] shrink-0">
                          {cv.atsScore || 70}% ATS
                        </span>
                      </div>
                      <span className="text-[9px] font-mono uppercase text-[#1A1A1A]/60 block mt-1">Format: {cv.templateType} style</span>
                    </div>

                    <div className="flex justify-end gap-2 mt-4 pt-2 border-t border-[#1A1A1A]/10">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleEditClick(cv); }}
                        className="p-1.5 border border-[#1A1A1A] text-[#1A1A1A] bg-[#FDFCFB] text-[9px] uppercase font-mono cursor-pointer hover:bg-[#1A1A1A] hover:text-white"
                      >
                        Edit
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteResume(cv.id); }}
                        className="p-1.5 border border-red-400 text-red-600 bg-red-50 text-[9px] uppercase font-mono cursor-pointer hover:bg-red-600 hover:text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* CV Live Visual Preview */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-[10px] font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest">Active Visual Preview</h3>
              {activeResume && (
                <button
                  onClick={handlePrint}
                  className="px-3 py-1.5 bg-[#1A1A1A] text-white font-mono text-[9px] uppercase tracking-wide flex items-center gap-1 hover:bg-[#1A1A1A]/90"
                >
                  <Printer className="w-3.5 h-3.5" /> Print/Save PDF
                </button>
              )}
            </div>

            {activeResume ? (
              <div className="border border-[#1A1A1A] bg-[#F9F7F4] p-1 shadow-inner max-h-[600px] overflow-y-auto">
                {/* Visual rendering of styles */}
                <div id="printable-cv-view" className={`bg-white p-8 font-sans border border-[#1A1A1A]/20 shadow-sm ${
                  activeResume.templateType === 'academic' || activeResume.templateType === 'artist' ? 'font-serif' : 'font-sans'
                }`}>
                  {/* ATS STYLE */}
                  {activeResume.templateType === 'ats' && (
                    <div className="space-y-6 text-black text-xs text-left">
                      <div className="text-center space-y-1 border-b border-black pb-4">
                        <h1 className="text-xl font-bold uppercase tracking-tight">{activeResume.fullName}</h1>
                        <p className="font-mono text-[10px] text-gray-600">
                          {activeResume.email} | {activeResume.phone || "No phone"} | {activeResume.location} | {activeResume.website}
                        </p>
                      </div>
                      
                      <div className="space-y-1">
                        <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-gray-300 pb-1">Professional Summary</h2>
                        <p className="leading-relaxed text-gray-700">{activeResume.summaryText}</p>
                      </div>

                      <div className="space-y-1">
                        <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-gray-300 pb-1">Core Skills</h2>
                        <p className="leading-relaxed text-gray-700 font-mono">{activeResume.skillsText}</p>
                      </div>

                      <div className="space-y-1">
                        <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-gray-300 pb-1">Professional Experience</h2>
                        <div className="whitespace-pre-wrap text-gray-700 leading-relaxed font-serif">{activeResume.experienceText}</div>
                      </div>

                      <div className="space-y-1">
                        <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-gray-300 pb-1">Education</h2>
                        <div className="whitespace-pre-wrap text-gray-700 leading-relaxed font-serif">{activeResume.educationText}</div>
                      </div>

                      {activeResume.awardsText && (
                        <div className="space-y-1">
                          <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-gray-300 pb-1">Awards & Honors</h2>
                          <div className="whitespace-pre-wrap text-gray-700 leading-relaxed font-serif">{activeResume.awardsText}</div>
                        </div>
                      )}

                      {/* Dynamic Custom Sections */}
                      {(() => {
                        let parsedCustom: any[] = [];
                        try {
                          if (activeResume.customSections) {
                            parsedCustom = typeof activeResume.customSections === "string" 
                              ? JSON.parse(activeResume.customSections) 
                              : activeResume.customSections;
                          }
                        } catch {
                          parsedCustom = [];
                        }
                        if (!Array.isArray(parsedCustom)) parsedCustom = [];
                        return parsedCustom.map((sect: any) => (
                          <div key={sect.id} className="space-y-1 print-prevent-break">
                            <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-gray-300 pb-1">{sect.heading}</h2>
                            <div className="whitespace-pre-wrap text-gray-700 leading-relaxed font-serif text-xs">{sect.body}</div>
                          </div>
                        ));
                      })()}
                    </div>
                  )}

                  {/* MODERN STYLE */}
                  {activeResume.templateType === 'modern' && (
                    <div className="space-y-6 text-left text-xs">
                      <div className="bg-[#1A1A1A] text-white p-5 -m-8 mb-6 flex justify-between items-center">
                        <div>
                          <h1 className="text-2xl font-serif font-bold tracking-tight">{activeResume.fullName}</h1>
                          <p className="text-[10px] text-white/70 font-mono uppercase tracking-widest">Candidate Portfolio CV</p>
                        </div>
                        <div className="text-right text-[9px] font-mono space-y-0.5 text-white/80">
                          <p>{activeResume.email}</p>
                          <p>{activeResume.location}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-6 pt-2">
                        <div className="col-span-1 space-y-4 border-r border-gray-200 pr-4">
                          <div className="space-y-1.5">
                            <h3 className="font-bold uppercase tracking-widest text-indigo-700 text-[10px]">Skills Index</h3>
                            <div className="flex flex-col gap-1.5 font-mono text-[9px] text-gray-600">
                              {activeResume.skillsText.split(",").map((s, idx) => (
                                <span key={idx} className="bg-gray-100 px-2 py-1 border-b border-gray-200 font-bold">{s.trim()}</span>
                              ))}
                            </div>
                          </div>
                          
                          <div className="space-y-1.5">
                            <h3 className="font-bold uppercase tracking-widest text-indigo-700 text-[10px]">Contact</h3>
                            <p className="font-mono text-[9px]">{activeResume.phone || "No direct phone"}</p>
                            <p className="font-mono text-[9px] text-gray-500 underline truncate">{activeResume.website}</p>
                          </div>
                        </div>

                        <div className="col-span-2 space-y-5">
                          <div className="space-y-1">
                            <h3 className="font-serif text-sm font-bold text-gray-900 pb-1 border-b-2 border-indigo-700">Executive Summary</h3>
                            <p className="text-gray-700 font-serif leading-relaxed italic">"{activeResume.summaryText}"</p>
                          </div>

                          <div className="space-y-1">
                            <h3 className="font-serif text-sm font-bold text-gray-900 pb-1 border-b-2 border-indigo-700">Project Timeline</h3>
                            <div className="whitespace-pre-wrap text-gray-700 leading-relaxed font-serif">{activeResume.experienceText}</div>
                          </div>

                          <div className="space-y-1">
                            <h3 className="font-serif text-sm font-bold text-gray-900 pb-1 border-b-2 border-indigo-700">Education</h3>
                            <div className="whitespace-pre-wrap text-gray-700 leading-relaxed font-serif">{activeResume.educationText}</div>
                          </div>

                          {/* Dynamic Custom Sections (Modern Style) */}
                          {(() => {
                            let parsedCustom: any[] = [];
                            try {
                              if (activeResume.customSections) {
                                parsedCustom = typeof activeResume.customSections === "string" 
                                  ? JSON.parse(activeResume.customSections) 
                                  : activeResume.customSections;
                              }
                            } catch {
                              parsedCustom = [];
                            }
                            if (!Array.isArray(parsedCustom)) parsedCustom = [];
                            return parsedCustom.map((sect: any) => (
                              <div key={sect.id} className="space-y-1 pt-3 print-prevent-break">
                                <h3 className="font-serif text-sm font-bold text-gray-900 pb-1 border-b border-indigo-200">{sect.heading}</h3>
                                <div className="whitespace-pre-wrap text-gray-700 leading-relaxed font-serif text-xs">{sect.body}</div>
                              </div>
                            ));
                          })()}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* CREATIVE / ARTIST STYLE */}
                  {(activeResume.templateType === 'creative' || activeResume.templateType === 'artist' || activeResume.templateType === 'minimal' || activeResume.templateType === 'academic') && (
                    <div className="space-y-6 text-left">
                      <div className="border-b-4 border-[#1A1A1A] pb-3">
                        <span className="font-mono text-[9px] uppercase tracking-widest text-gray-400">SABS Academic Portfolio</span>
                        <h1 className="font-serif text-3xl font-black tracking-tight uppercase mt-0.5">{activeResume.fullName}</h1>
                        <div className="flex justify-between items-center mt-2 font-mono text-[9px] text-gray-500 uppercase tracking-wider">
                          <span>{activeResume.location}</span>
                          <span>{activeResume.email}</span>
                        </div>
                      </div>

                      <p className="font-serif italic text-sm text-gray-800 bg-gray-50 p-4 border-l-4 border-black leading-relaxed">
                        "{activeResume.summaryText}"
                      </p>

                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h3 className="font-mono text-[10px] uppercase font-bold text-gray-500 tracking-widest">Creative History</h3>
                          <div className="whitespace-pre-wrap font-serif text-xs text-gray-800 leading-relaxed pt-1 pl-2 border-l border-gray-300">{activeResume.experienceText}</div>
                        </div>

                        <div className="space-y-1">
                          <h3 className="font-mono text-[10px] uppercase font-bold text-gray-500 tracking-widest">Academic Background</h3>
                          <div className="whitespace-pre-wrap font-serif text-xs text-gray-800 leading-relaxed pt-1 pl-2 border-l border-gray-300">{activeResume.educationText}</div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <h3 className="font-mono text-[10px] uppercase font-bold text-gray-500 tracking-widest">Skills Matrix</h3>
                            <p className="font-mono text-xs text-gray-700">{activeResume.skillsText}</p>
                          </div>
                          {activeResume.awardsText && (
                            <div className="space-y-1">
                              <h3 className="font-mono text-[10px] uppercase font-bold text-gray-500 tracking-widest">Awards Index</h3>
                              <div className="whitespace-pre-wrap font-serif text-xs text-gray-800">{activeResume.awardsText}</div>
                            </div>
                          )}
                        </div>

                        {/* Render Custom Sections (Creative/Artist style) */}
                        {(() => {
                          let parsedCustom: any[] = [];
                          try {
                            if (activeResume.customSections) {
                              parsedCustom = typeof activeResume.customSections === "string" 
                                ? JSON.parse(activeResume.customSections) 
                                : activeResume.customSections;
                            }
                          } catch {
                            parsedCustom = [];
                          }
                          if (!Array.isArray(parsedCustom)) parsedCustom = [];
                          return parsedCustom.map((sect: any) => (
                            <div key={sect.id} className="space-y-1 pt-2 print-prevent-break">
                              <h3 className="font-mono text-[10px] uppercase font-bold text-gray-500 tracking-widest">{sect.heading}</h3>
                              <div className="whitespace-pre-wrap font-serif text-xs text-gray-800 leading-relaxed pt-1 pl-2 border-l border-gray-300">{sect.body}</div>
                            </div>
                          ));
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-96 border border-dashed border-[#1A1A1A]/30 flex items-center justify-center bg-[#F9F7F4] text-xs text-[#1A1A1A]/50 italic">
                Select a completed resume card from the sidebar to inspect its layout.
              </div>
            )}
          </div>
        </div>
      ) : (
        // EDIT MODE COMPILER FORM
        <form onSubmit={handleSaveResume} className="p-6 bg-[#FDFCFB] border border-[#1A1A1A] space-y-6">
          <div className="flex justify-between items-center border-b border-[#1A1A1A]/10 pb-4">
            <div>
              <h3 className="font-serif text-lg font-bold">Compose Professional CV Credentials</h3>
              <p className="text-xs text-[#1A1A1A]/60 italic font-serif">Calculate SABS AI ATS rankings instantly upon compilation.</p>
            </div>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-3 py-1.5 bg-[#F2EDE7] border border-[#1A1A1A]/30 text-[#1A1A1A] text-[9px] uppercase font-mono cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">CV Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Fine Art Graduate Resume"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Candidate Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">CV Styling Template</label>
              <select
                value={templateType}
                onChange={(e: any) => setTemplateType(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none text-[#1A1A1A]"
              >
                <option value="ats">ATS Friendly (Clean standard)</option>
                <option value="modern">Modern Executive</option>
                <option value="creative">Creative Visual Artist</option>
                <option value="minimal">Minimalist Slate</option>
                <option value="academic">Academic CV Format</option>
                <option value="artist">Traditional Art Portfolio</option>
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Contact Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +92 300 1234567"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Website / Portfolio Link</label>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="e.g. behance.net/username"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Professional Summary</label>
            <textarea
              required
              value={summaryText}
              onChange={(e) => setSummaryText(e.target.value)}
              placeholder="Introduce your creative focus, primary SABS tools, and long-term research ambitions..."
              className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none h-20 font-serif"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Professional Experience & Key Projects</label>
              <textarea
                required
                value={experienceText}
                onChange={(e) => setExperienceText(e.target.value)}
                placeholder="Use bullet points for clarity. Detail positions, exhibition highlights, and gallery timelines..."
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none h-44 font-serif"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Academic Education</label>
              <textarea
                required
                value={educationText}
                onChange={(e) => setEducationText(e.target.value)}
                placeholder="List degree details, graduation years, GPA, and notable SABS thesis studies..."
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none h-44 font-serif"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Core Skills (Comma-separated)</label>
              <input
                type="text"
                required
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="e.g. Adobe Illustrator, Weaving, Fine Art Oil Painting, UI Wireframing"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Awards & Honors</label>
              <textarea
                value={awardsText}
                onChange={(e) => setAwardsText(e.target.value)}
                placeholder="Honors, merit awards, and contest highlights..."
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none h-20 font-serif"
              />
            </div>
          </div>

          {/* DYNAMIC CUSTOM SECTIONS BUILDER */}
          <div className="bg-neutral-50 p-5 border border-[#1A1A1A]/20 space-y-4 text-left">
            <div className="flex justify-between items-center border-b border-[#1A1A1A]/10 pb-2">
              <h4 className="font-mono text-[10px] uppercase font-bold text-[#1A1A1A]/70 tracking-widest">
                Additional / Custom CV Sections (e.g. Exhibitions, Publications, Research)
              </h4>
              <button
                type="button"
                onClick={() => {
                  setCustomSections([
                    ...customSections,
                    { id: "custom-" + Date.now(), heading: "New Custom Section", body: "- Item details here..." }
                  ]);
                }}
                className="px-2.5 py-1 bg-white border border-[#1A1A1A] hover:bg-neutral-100 transition text-[9px] font-mono uppercase cursor-pointer"
              >
                + Add Section
              </button>
            </div>

            {customSections.length === 0 ? (
              <p className="text-[10px] font-mono text-neutral-400 italic">No custom sections added yet to this resume. Click "+ Add Section" to add items like exhibitions, conferences, or research field studies.</p>
            ) : (
              <div className="space-y-4">
                {customSections.map((section, sIdx) => (
                  <div key={section.id} className="p-4 bg-white border border-neutral-200 relative space-y-3">
                    <button
                      type="button"
                      onClick={() => {
                        setCustomSections(customSections.filter(s => s.id !== section.id));
                      }}
                      className="absolute top-3 right-3 text-[9.5px] font-mono font-bold text-red-500 hover:underline cursor-pointer bg-transparent border-none"
                    >
                      [Remove Section]
                    </button>

                    <div className="grid sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-1 space-y-1">
                        <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Section Heading</label>
                        <input
                          type="text"
                          required
                          value={section.heading}
                          onChange={(e) => {
                            const updated = [...customSections];
                            updated[sIdx].heading = e.target.value;
                            setCustomSections(updated);
                          }}
                          placeholder="e.g. Solo Exhibitions, Workshops"
                          className="w-full px-3 py-1.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2 space-y-1">
                        <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Section Details / Content</label>
                        <textarea
                          required
                          value={section.body}
                          onChange={(e) => {
                            const updated = [...customSections];
                            updated[sIdx].body = e.target.value;
                            setCustomSections(updated);
                          }}
                          placeholder="List your items (markdown/bullet list style recommended)..."
                          rows={3}
                          className="w-full px-3 py-1.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs font-serif focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-[#1A1A1A] hover:bg-black text-white font-bold text-[11px] uppercase tracking-wider rounded-none border border-black flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save & Run AI ATS Analysis
          </button>
        </form>
      )}

      <DynamicSectionsManager user={user} pageKey="resume" onUpdateUser={onUpdateUser} />
    </div>
  );
}
