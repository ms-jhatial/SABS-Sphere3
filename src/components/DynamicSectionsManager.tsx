import React, { useState } from "react";
import { User } from "../types";
import { 
  Plus, Trash2, ChevronLeft, ChevronRight, Play, Video, 
  Image as ImageIcon, Type, Upload, ArrowUp, ArrowDown, Check, X, Layers
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export interface SectionItem {
  id: string;
  type: "image" | "gallery" | "carousel" | "video" | "textbox";
  title: string;
  content?: string; // For text content or single media URL
  mediaList?: string[]; // For gallery/carousel URLs
  caption?: string; // Optional caption
}

interface DynamicSectionsManagerProps {
  user: User;
  pageKey: string;
  onUpdateUser?: (updatedUser: User) => void;
  readOnly?: boolean;
  overrideSections?: SectionItem[]; // Optional sections list for read-only view of another user
}

export default function DynamicSectionsManager({ 
  user, 
  pageKey, 
  onUpdateUser, 
  readOnly = false,
  overrideSections
}: DynamicSectionsManagerProps) {
  // Parse existing custom sections
  const getSectionsMap = (): Record<string, SectionItem[]> => {
    try {
      return JSON.parse(user.customSections || "{}");
    } catch {
      return {};
    }
  };

  const sectionsMap = getSectionsMap();
  const currentSections = overrideSections || sectionsMap[pageKey] || [];

  // Local state
  const [isAdding, setIsAdding] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Form states for adding/editing
  const [type, setType] = useState<"image" | "gallery" | "carousel" | "video" | "textbox">("textbox");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mediaList, setMediaList] = useState<string[]>([]);
  const [caption, setCaption] = useState("");
  const [newMediaUrl, setNewMediaUrl] = useState("");

  // Carousel current index map
  const [carouselIndices, setCarouselIndices] = useState<Record<string, number>>({});

  const saveSections = async (updatedSections: SectionItem[]) => {
    if (readOnly || !onUpdateUser) return;
    setLoading(true);
    const newMap = { ...sectionsMap, [pageKey]: updatedSections };
    const serialized = JSON.stringify(newMap);

    try {
      const res = await fetch("/api/users/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: user.id,
          bio: user.bio || "",
          profilePic: user.profilePic || "",
          coverImage: user.coverImage || "",
          skills: user.skills || "",
          languages: user.languages || "",
          experience: user.experience || "",
          education: user.education || "",
          awards: user.awards || "",
          publications: user.publications || "",
          socialLinks: user.socialLinks || "",
          availability: user.availability || "full-time",
          freelanceStatus: user.freelanceStatus || "open",
          portfolioWorks: user.portfolioWorks || "[]",
          themeColor: user.themeColor || "classic",
          customSections: serialized
        })
      });

      if (res.ok) {
        const updatedUser = await res.json();
        onUpdateUser(updatedUser);
        setIsAdding(false);
        setEditingSectionId(null);
        resetForm();
      }
    } catch (err) {
      console.error("Failed to save custom sections", err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setType("textbox");
    setTitle("");
    setContent("");
    setMediaList([]);
    setCaption("");
    setNewMediaUrl("");
  };

  const handleAddSection = () => {
    setIsAdding(true);
    setEditingSectionId(null);
    resetForm();
  };

  const handleEditSection = (sec: SectionItem) => {
    setEditingSectionId(sec.id);
    setIsAdding(false);
    setType(sec.type);
    setTitle(sec.title);
    setContent(sec.content || "");
    setMediaList(sec.mediaList || []);
    setCaption(sec.caption || "");
  };

  const handleDeleteSection = (id: string) => {
    if (window.confirm("Are you sure you want to delete this custom section?")) {
      const updated = currentSections.filter(s => s.id !== id);
      saveSections(updated);
    }
  };

  const handleMoveSection = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentSections.length) return;

    const updated = [...currentSections];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    saveSections(updated);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newSection: SectionItem = {
      id: editingSectionId || `sec_${Date.now()}`,
      type,
      title,
      content,
      mediaList,
      caption
    };

    let updated: SectionItem[];
    if (editingSectionId) {
      updated = currentSections.map(s => s.id === editingSectionId ? newSection : s);
    } else {
      updated = [...currentSections, newSection];
    }

    saveSections(updated);
  };

  const handleAddMediaUrl = () => {
    if (newMediaUrl.trim()) {
      setMediaList([...mediaList, newMediaUrl.trim()]);
      setNewMediaUrl("");
    }
  };

  const handleRemoveMediaItem = (idx: number) => {
    setMediaList(mediaList.filter((_, i) => i !== idx));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, appendToMedia = false) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          if (appendToMedia) {
            setMediaList([...mediaList, reader.result]);
          } else {
            setContent(reader.result);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCarouselNav = (secId: string, dir: "prev" | "next", total: number) => {
    const currentIdx = carouselIndices[secId] || 0;
    let nextIdx = dir === "next" ? currentIdx + 1 : currentIdx - 1;
    if (nextIdx < 0) nextIdx = total - 1;
    if (nextIdx >= total) nextIdx = 0;
    setCarouselIndices({ ...carouselIndices, [secId]: nextIdx });
  };

  return (
    <div className="mt-12 pt-8 border-t border-[#1A1A1A]/10 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-serif text-lg font-bold flex items-center gap-2 text-[#1A1A1A]">
            <Layers className="w-4 h-4 text-[#1A1A1A]/70" />
            Custom Curations & Layouts
          </h3>
          <p className="text-[11px] text-[#1A1A1A]/60 font-mono">Personalized exhibition panels created specifically for this tab.</p>
        </div>
        {!readOnly && !isAdding && !editingSectionId && (
          <button
            onClick={handleAddSection}
            className="px-3 py-1.5 bg-[#1A1A1A] text-[#FDFCFB] text-[10px] font-mono font-bold uppercase tracking-wider hover:bg-[#1A1A1A]/90 transition flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Panel Section
          </button>
        )}
      </div>

      {/* Adding / Editing Panel form */}
      {(isAdding || editingSectionId) && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 border border-[#1A1A1A] bg-[#FDFCFB] space-y-4 shadow-sm"
        >
          <div className="flex justify-between items-center border-b border-[#1A1A1A]/10 pb-2">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#1A1A1A]">
              {editingSectionId ? "Edit Custom Section" : "Add Custom Section Panel"}
            </h4>
            <button onClick={() => { setIsAdding(false); setEditingSectionId(null); }} className="text-[#1A1A1A]/60 hover:text-[#1A1A1A]">
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            {/* Type selector */}
            <div className="grid grid-cols-5 gap-2">
              {(["textbox", "image", "gallery", "carousel", "video"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => { setType(t); }}
                  className={`py-2 px-1 text-[9px] font-mono uppercase font-bold tracking-wider border flex flex-col items-center gap-1.5 transition ${
                    type === t 
                      ? "border-[#1A1A1A] bg-[#1A1A1A] text-white" 
                      : "border-[#1A1A1A]/20 hover:border-[#1A1A1A] text-[#1A1A1A]/70"
                  }`}
                >
                  {t === "textbox" && <Type className="w-3.5 h-3.5" />}
                  {t === "image" && <ImageIcon className="w-3.5 h-3.5" />}
                  {t === "gallery" && <Layers className="w-3.5 h-3.5" />}
                  {t === "carousel" && <ChevronRight className="w-3.5 h-3.5" />}
                  {t === "video" && <Video className="w-3.5 h-3.5" />}
                  {t}
                </button>
              ))}
            </div>

            {/* Title */}
            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Section Header Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a descriptive title for this section"
                className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none"
              />
            </div>

            {/* TEXTBOX: Content */}
            {type === "textbox" && (
              <div className="space-y-1">
                <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Body Content</label>
                <textarea
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Enter your custom narrative or structured notes..."
                  className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none h-32"
                />
              </div>
            )}

            {/* SINGLE IMAGE / VIDEO */}
            {(type === "image" || type === "video") && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">
                    Upload file or Paste Media URL
                  </label>
                  <div className="flex gap-2">
                    <label className="cursor-pointer bg-[#1A1A1A] text-white hover:bg-[#1A1A1A]/80 text-[10px] uppercase font-mono font-bold tracking-wider px-3 py-2 flex items-center gap-1.5 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      Choose File
                      <input
                        type="file"
                        accept={type === "image" ? "image/*" : "video/*"}
                        className="hidden"
                        onChange={(e) => handleFileChange(e)}
                      />
                    </label>
                    <input
                      type="text"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder={`Or paste direct ${type} URL`}
                      className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none"
                    />
                  </div>
                </div>

                {/* Preview */}
                {content && (
                  <div className="p-2 border border-[#1A1A1A]/10 bg-[#F9F7F4] flex justify-center items-center">
                    {type === "image" ? (
                      <img src={content} alt="Preview" className="max-h-40 object-contain" />
                    ) : (
                      <video src={content} className="max-h-40 object-contain" controls />
                    )}
                  </div>
                )}

                {/* Caption */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Optional Caption / Footer Narrative</label>
                  <input
                    type="text"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="E.g. Hala clay model, scale 1:10"
                    className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* GALLERY & CAROUSEL */}
            {(type === "gallery" || type === "carousel") && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">
                    Add Images to Collection
                  </label>
                  <div className="flex gap-2">
                    <label className="cursor-pointer bg-[#1A1A1A] text-white hover:bg-[#1A1A1A]/80 text-[10px] uppercase font-mono font-bold tracking-wider px-3 py-2 flex items-center gap-1.5 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      Upload Pic
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileChange(e, true)}
                      />
                    </label>
                    <input
                      type="text"
                      value={newMediaUrl}
                      onChange={(e) => setNewMediaUrl(e.target.value)}
                      placeholder="Or paste image URL"
                      className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddMediaUrl}
                      className="bg-[#1A1A1A] text-white text-[10px] font-mono uppercase tracking-wider px-3.5 py-2 hover:bg-[#1A1A1A]/80 font-bold"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Media list preview items */}
                {mediaList.length > 0 && (
                  <div className="grid grid-cols-5 gap-2 p-3 bg-[#F9F7F4] border border-[#1A1A1A]/10">
                    {mediaList.map((m, idx) => (
                      <div key={idx} className="relative aspect-square border border-[#1A1A1A]/20 bg-white group overflow-hidden">
                        <img src={m} alt={`Item ${idx}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveMediaItem(idx)}
                          className="absolute inset-0 bg-red-600/80 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition duration-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Caption */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Optional Collection Summary Caption</label>
                  <input
                    type="text"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Describe this gallery/carousel exhibition group"
                    className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex justify-end gap-2 pt-2 border-t border-[#1A1A1A]/10">
              <button
                type="button"
                onClick={() => { setIsAdding(false); setEditingSectionId(null); }}
                className="px-4 py-2 border border-[#1A1A1A] text-[#1A1A1A] text-[10px] font-mono font-bold uppercase tracking-wider hover:bg-[#1A1A1A]/5 rounded-none"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-[#1A1A1A] text-white text-[10px] font-mono font-bold uppercase tracking-wider hover:bg-[#1A1A1A]/90 rounded-none flex items-center gap-1"
              >
                {loading ? "Saving..." : <><Check className="w-3.5 h-3.5" /> Save Panel</>}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Render existing sections */}
      <div className="space-y-8">
        {currentSections.length === 0 ? (
          <div className="p-8 border border-[#1A1A1A]/10 bg-[#F9F7F4]/40 text-center font-serif text-xs italic text-[#1A1A1A]/50">
            No custom exhibition panels added here yet.
          </div>
        ) : (
          currentSections.map((sec, idx) => {
            const carouselIdx = carouselIndices[sec.id] || 0;
            const hasMedia = sec.mediaList && sec.mediaList.length > 0;

            return (
              <div 
                key={sec.id} 
                className="group/sec relative p-6 bg-[#FDFCFB] border border-[#1A1A1A] space-y-4 shadow-sm"
              >
                {/* Management controls */}
                {!readOnly && (
                  <div className="absolute top-4 right-4 flex items-center gap-1.5 opacity-0 group-hover/sec:opacity-100 transition duration-200 z-10 bg-[#FDFCFB]/90 px-2 py-1 border border-[#1A1A1A]/15">
                    <button
                      onClick={() => handleMoveSection(idx, "up")}
                      disabled={idx === 0}
                      className="text-[#1A1A1A]/60 hover:text-[#1A1A1A] disabled:opacity-35"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleMoveSection(idx, "down")}
                      disabled={idx === currentSections.length - 1}
                      className="text-[#1A1A1A]/60 hover:text-[#1A1A1A] disabled:opacity-35"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleEditSection(sec)}
                      className="text-amber-700 hover:text-amber-950 font-mono text-[9px] uppercase font-bold tracking-widest px-1"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteSection(sec.id)}
                      className="text-red-700 hover:text-red-950"
                      title="Delete Section"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Section Header */}
                <div>
                  <h4 className="font-serif text-lg font-bold tracking-tight text-[#1A1A1A]">{sec.title}</h4>
                  <div className="w-12 h-[1.5px] bg-[#1A1A1A] mt-1.5"></div>
                </div>

                {/* Section Body */}
                {/* TEXTBOX */}
                {sec.type === "textbox" && (
                  <p className="text-xs text-[#1A1A1A]/80 leading-relaxed font-serif whitespace-pre-wrap italic">
                    "{sec.content}"
                  </p>
                )}

                {/* SINGLE IMAGE */}
                {sec.type === "image" && sec.content && (
                  <div className="space-y-2">
                    <div className="border border-[#1A1A1A]/10 overflow-hidden bg-[#F2EDE7]/10 flex justify-center max-h-[420px]">
                      <img 
                        src={sec.content} 
                        alt={sec.title} 
                        className="object-contain w-full max-h-[420px] hover:scale-[1.01] transition duration-300"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    {sec.caption && (
                      <p className="text-[10px] font-mono font-medium text-[#1A1A1A]/60 text-center uppercase tracking-wider">
                        — {sec.caption} —
                      </p>
                    )}
                  </div>
                )}

                {/* SINGLE VIDEO */}
                {sec.type === "video" && sec.content && (
                  <div className="space-y-2">
                    <div className="border border-[#1A1A1A]/15 overflow-hidden bg-black flex justify-center">
                      <video src={sec.content} controls className="w-full max-h-[420px] object-contain" />
                    </div>
                    {sec.caption && (
                      <p className="text-[10px] font-mono font-medium text-[#1A1A1A]/60 text-center uppercase tracking-wider">
                        — {sec.caption} —
                      </p>
                    )}
                  </div>
                )}

                {/* GALLERY */}
                {sec.type === "gallery" && hasMedia && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {sec.mediaList?.map((img, i) => (
                        <div key={i} className="aspect-square border border-[#1A1A1A]/15 bg-[#F2EDE7]/10 overflow-hidden relative group/img">
                          <img 
                            src={img} 
                            alt={`Gallery ${i}`} 
                            className="w-full h-full object-cover group-hover/img:scale-105 transition duration-500" 
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ))}
                    </div>
                    {sec.caption && (
                      <p className="text-[10px] font-mono font-medium text-[#1A1A1A]/60 uppercase tracking-wider italic text-center pt-1">
                        * {sec.caption} *
                      </p>
                    )}
                  </div>
                )}

                {/* CAROUSEL */}
                {sec.type === "carousel" && hasMedia && sec.mediaList && (
                  <div className="space-y-3">
                    <div className="relative border border-[#1A1A1A]/15 bg-[#1A1A1A]/5 overflow-hidden aspect-[16/9] flex items-center justify-center">
                      <img 
                        src={sec.mediaList[carouselIdx]} 
                        alt={`Carousel ${carouselIdx}`} 
                        className="w-full h-full object-contain" 
                        referrerPolicy="no-referrer"
                      />
                      
                      {sec.mediaList.length > 1 && (
                        <>
                          <button
                            onClick={() => handleCarouselNav(sec.id, "prev", sec.mediaList!.length)}
                            className="absolute left-3 bg-[#FDFCFB]/80 hover:bg-[#FDFCFB] border border-[#1A1A1A] p-1.5 text-[#1A1A1A] hover:scale-105 transition"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleCarouselNav(sec.id, "next", sec.mediaList!.length)}
                            className="absolute right-3 bg-[#FDFCFB]/80 hover:bg-[#FDFCFB] border border-[#1A1A1A] p-1.5 text-[#1A1A1A] hover:scale-105 transition"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </>
                      )}

                      <div className="absolute bottom-3 right-3 bg-black/70 px-2.5 py-1 text-[9px] font-mono text-white tracking-widest uppercase">
                        {carouselIdx + 1} / {sec.mediaList.length}
                      </div>
                    </div>
                    {sec.caption && (
                      <p className="text-[10px] font-mono font-medium text-[#1A1A1A]/60 uppercase tracking-wider text-center">
                        — {sec.caption} —
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
