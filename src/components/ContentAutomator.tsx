import React, { useState } from "react";
import { User, Post } from "../types";
import { 
  Sparkles, Share2, Facebook, Instagram, Linkedin, Mail, Send, 
  CheckCircle, ArrowRight, Image as ImageIcon, Video as VideoIcon, 
  Eye, RefreshCw, Loader2, Sparkle, FileText 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import DynamicSectionsManager from "./DynamicSectionsManager";

interface ContentAutomatorProps {
  user: User;
  onPostCreated: () => void;
  onUpdateUser?: (updatedUser: User) => void;
}

export default function ContentAutomator({ user, onPostCreated, onUpdateUser }: ContentAutomatorProps) {
  const [draft, setDraft] = useState("");
  const [style, setStyle] = useState("Fine Arts");
  const [mediaType, setMediaType] = useState<'image' | 'video' | 'text'>('image');
  const [loading, setLoading] = useState(false);
  const [aiPost, setAiPost] = useState<{
    title: string;
    textContent: string;
    hashtags: string;
    imageUrl?: string;
    videoUrl?: string;
    isLocalFallback?: boolean;
  } | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState<string | null>(null); // facebook, linkedin, instagram, etc
  const [shareSuccess, setShareSuccess] = useState(false);

  const styles = [
    "Fine Arts",
    "Communication Design",
    "Textile Design",
    "Architecture",
    "Fashion Design",
    "Product Design",
    "Ceramics"
  ];

  const handleAutomate = async () => {
    if (!draft.trim()) return;
    setLoading(true);
    setError(null);
    setAiPost(null);

    try {
      const res = await fetch("/api/ai/automate-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ textDraft: draft, style, mediaType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Automation failed");
      setAiPost(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePublishToFeed = async () => {
    if (!aiPost) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          title: aiPost.title,
          textContent: aiPost.textContent,
          imageUrl: aiPost.imageUrl,
          videoUrl: aiPost.videoUrl,
          hashtags: aiPost.hashtags,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to publish post");

      alert("Post submitted to SABS Feed registry! It will be live on the Community Feed as soon as SABS Admin approves it.");
      onPostCreated();
      // Clear automator
      setAiPost(null);
      setDraft("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const simulateShare = (platform: string) => {
    setPublishing(platform);
    setTimeout(() => {
      setPublishing(null);
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 3000);
    }, 2000);
  };

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 font-sans text-[#1A1A1A]" id="content-automator-section">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-[#1A1A1A] text-white px-3.5 py-1.5 uppercase tracking-widest text-[9px] font-bold mb-4 font-mono">
          <Sparkle className="w-3.5 h-3.5 text-white" /> SABS-Sphere AI Creative Engine
        </div>
        <h2 className="font-display text-4xl md:text-5xl font-black text-[#1A1A1A] tracking-tighter uppercase font-serif">
          Portfolio Post Automation
        </h2>
        <p className="text-[#1A1A1A]/70 text-sm mt-3 max-w-xl mx-auto italic leading-relaxed font-serif">
          "Provide your project draft details or notes, select your SABS academic discipline, and watch the SABS AI curate polished content with matching high-resolution theme graphics!"
        </p>
      </div>

      <div className="grid md:grid-cols-5 gap-8">
        {/* Left Form: Drafting details */}
        <div className="md:col-span-2 space-y-5 bg-[#FDFCFB] border border-[#1A1A1A] p-6 h-fit rounded-none">
          <h3 className="text-[10px] font-bold text-[#1A1A1A] uppercase tracking-widest border-b border-[#1A1A1A] pb-2">Draft Parameters</h3>
          
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">Academic Discipline Theme</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full px-4 py-2 bg-[#F9F7F4] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none"
            >
              {styles.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">Free Generation Output Media</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMediaType('image')}
                className={`py-2 px-1 border text-[9px] uppercase font-bold tracking-wider rounded-none transition flex flex-col items-center justify-center gap-1 ${
                  mediaType === 'image'
                    ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white'
                    : 'bg-[#F9F7F4] border-[#1A1A1A]/30 text-[#1A1A1A] hover:bg-[#F2EDE7]'
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                AI Image
              </button>
              <button
                type="button"
                onClick={() => setMediaType('video')}
                className={`py-2 px-1 border text-[9px] uppercase font-bold tracking-wider rounded-none transition flex flex-col items-center justify-center gap-1 ${
                  mediaType === 'video'
                    ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white'
                    : 'bg-[#F9F7F4] border-[#1A1A1A]/30 text-[#1A1A1A] hover:bg-[#F2EDE7]'
                }`}
              >
                <VideoIcon className="w-4 h-4" />
                AI Video Loop
              </button>
              <button
                type="button"
                onClick={() => setMediaType('text')}
                className={`py-2 px-1 border text-[9px] uppercase font-bold tracking-wider rounded-none transition flex flex-col items-center justify-center gap-1 ${
                  mediaType === 'text'
                    ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white'
                    : 'bg-[#F9F7F4] border-[#1A1A1A]/30 text-[#1A1A1A] hover:bg-[#F2EDE7]'
                }`}
              >
                <FileText className="w-4 h-4" />
                Text Only
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">Your Raw Craft Idea / Milestone Notes</label>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="e.g. Completed a clay pot with traditional blue indigo glazed patterns inside. It has details inspired by Mohenjo Daro excavation crafts. Ready for submission."
              className="w-full h-44 px-4 py-2 border border-[#1A1A1A] bg-[#F9F7F4] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] resize-none font-sans leading-relaxed rounded-none"
            />
          </div>

          <button
            onClick={handleAutomate}
            disabled={loading || !draft.trim()}
            className="w-full py-3 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold text-[10px] uppercase tracking-widest transition duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 rounded-none"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            Automate Post Content
          </button>
        </div>

        {/* Right Output: Curated content card */}
        <div className="md:col-span-3 space-y-6">
          <h3 className="text-[10px] font-bold text-[#1A1A1A] uppercase tracking-widest">AI Curated Asset Preview</h3>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {error}
            </div>
          )}

          {aiPost ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-[#FDFCFB] border border-[#1A1A1A] overflow-hidden rounded-none shadow-xs"
            >
              {/* Theme graphic select */}
              {aiPost.videoUrl ? (
                <div className="h-56 relative overflow-hidden border-b border-[#1A1A1A] bg-black">
                  <video
                    src={aiPost.videoUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 px-2.5 py-1 bg-[#991B1B] text-[9px] font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1 animate-pulse">
                    <VideoIcon className="w-3 h-3" /> High-Res AI Video Loop
                  </div>
                  <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-[#1A1A1A] text-[9px] font-mono font-bold text-white uppercase tracking-wider">
                    {style} Stream Video
                  </div>
                </div>
              ) : aiPost.imageUrl ? (
                <div className="h-56 relative overflow-hidden border-b border-[#1A1A1A]">
                  <img
                    src={aiPost.imageUrl}
                    alt={aiPost.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 right-3 px-2.5 py-1 bg-[#1A1A1A] text-[9px] font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" /> High-Res AI Image
                  </div>
                  <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-[#1A1A1A] text-[9px] font-mono font-bold text-white uppercase tracking-wider">
                    {style} Stream Image
                  </div>
                </div>
              ) : null}

              {/* Post Details */}
              <div className="p-6 space-y-5">
                <div className="flex justify-between items-start flex-wrap gap-2">
                  <div>
                    <h4 className="text-[9px] font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest">Automated Post Headline</h4>
                    <h3 className="font-serif text-xl font-bold text-[#1A1A1A] leading-tight mt-1">{aiPost.title}</h3>
                  </div>
                  {aiPost.isLocalFallback && (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-[#1A1A1A] bg-[#F2EDE7] text-[#1A1A1A] text-[9px] font-mono uppercase font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                      SABS Local Engine Active
                    </span>
                  )}
                </div>

                <div className="bg-[#F9F7F4] p-4 border border-[#1A1A1A] space-y-3">
                  <p className="text-xs text-[#1A1A1A]/80 font-sans leading-relaxed whitespace-pre-wrap">{aiPost.textContent}</p>
                  <p className="text-xs text-[#1A1A1A] font-bold tracking-wider font-mono">{aiPost.hashtags}</p>
                </div>

                {/* Simulated Social Share Sheets */}
                <div className="border-t border-[#1A1A1A]/20 pt-4">
                  <span className="text-[9px] font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest block mb-3">Instant Social Media Share integration</span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => simulateShare("Facebook")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#1A1A1A] bg-[#F9F7F4] hover:bg-[#F2EDE7] text-[#1A1A1A] font-bold text-[9px] uppercase tracking-wider transition rounded-none"
                    >
                      <Facebook className="w-3 h-3" /> Facebook
                    </button>
                    <button
                      onClick={() => simulateShare("LinkedIn")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#1A1A1A] bg-[#F9F7F4] hover:bg-[#F2EDE7] text-[#1A1A1A] font-bold text-[9px] uppercase tracking-wider transition rounded-none"
                    >
                      <Linkedin className="w-3 h-3" /> LinkedIn
                    </button>
                    <button
                      onClick={() => simulateShare("Instagram")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#1A1A1A] bg-[#F9F7F4] hover:bg-[#F2EDE7] text-[#1A1A1A] font-bold text-[9px] uppercase tracking-wider transition rounded-none"
                    >
                      <Instagram className="w-3 h-3" /> Instagram
                    </button>
                    <a
                      href={`mailto:?subject=${encodeURIComponent(aiPost.title)}&body=${encodeURIComponent(aiPost.textContent + "\n\n" + aiPost.hashtags)}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#1A1A1A] bg-[#F9F7F4] hover:bg-[#F2EDE7] text-[#1A1A1A] font-bold text-[9px] uppercase tracking-wider transition rounded-none"
                    >
                      <Mail className="w-3 h-3" /> Share Email
                    </a>
                  </div>
                </div>

                {/* Feed publication */}
                <div className="border-t border-[#1A1A1A]/20 pt-4 flex gap-3 justify-end">
                  <button
                    onClick={() => setAiPost(null)}
                    className="px-4 py-2 border border-[#1A1A1A] hover:bg-[#F2EDE7] text-[#1A1A1A] font-bold text-[10px] uppercase tracking-wider rounded-none"
                  >
                    Re-Draft
                  </button>
                  <button
                    onClick={handlePublishToFeed}
                    className="px-5 py-2.5 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold text-[10px] uppercase tracking-widest transition duration-200 flex items-center gap-1.5 cursor-pointer rounded-none"
                  >
                    Publish to Community Feed <Send className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="border border-[#1A1A1A] rounded-none bg-[#F9F7F4] p-12 text-center text-[#1A1A1A]/60 flex flex-col items-center justify-center min-h-64">
              <Sparkles className="w-10 h-10 text-[#1A1A1A]/30 mb-2.5" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]">No Generated Content Yet</h4>
              <p className="text-xs text-[#1A1A1A]/60 italic mt-1 max-w-sm font-serif">
                "Enter your raw ideas on the left and tap 'Automate Post Content'. SABS AI will generate a beautiful layout ready for community approval."
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Sharing Simulator Overlay */}
      <AnimatePresence>
        {publishing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#1A1A1A]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          >
            <div className="bg-[#FDFCFB] border-2 border-[#1A1A1A] p-6 max-w-sm w-full text-center space-y-4 rounded-none">
              <Loader2 className="w-10 h-10 text-[#1A1A1A] animate-spin mx-auto" />
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-[#1A1A1A]">Exporting to {publishing}</h4>
                <p className="text-[11px] text-[#1A1A1A]/70 mt-1 font-serif italic">Configuring SABS Jamshoro API credentials, embedding HD visual frame, and packaging portfolio item metadata...</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {shareSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 right-6 bg-[#1A1A1A] text-white border border-[#1A1A1A] px-4 py-3 rounded-none shadow-lg flex items-center gap-2 z-50 text-[10px] font-mono uppercase tracking-wider"
          >
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>Post successfully shared & archived on academic credentials servers!</span>
          </motion.div>
        )}
      </AnimatePresence>

      <DynamicSectionsManager user={user} pageKey="automator" onUpdateUser={onUpdateUser} />
    </div>
  );
}
