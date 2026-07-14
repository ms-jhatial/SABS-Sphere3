import React, { useState, useEffect } from "react";
import { User } from "../types";
import { 
  User as UserIcon, Shield, Camera, Link as LinkIcon, Save, 
  Sparkles, Star, Trophy, BookOpen, GraduationCap, Briefcase, 
  Check, CheckCircle2, Loader2, Search, SlidersHorizontal, MapPin, Mail, Globe, Sparkle,
  Plus, Trash2, X, ChevronLeft, ChevronRight, Image as ImageIcon, Play, Video,
  Heart, Share2, ExternalLink, MessageSquare, Facebook, Instagram, Linkedin
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import DynamicSectionsManager from "./DynamicSectionsManager";
import MentorshipHub from "./MentorshipHub";

const isVideoUrl = (url?: string): boolean => {
  if (!url) return false;
  if (url.startsWith("data:video/")) return true;
  return url.match(/\.(mp4|webm|ogg|mov|avi|mkv)($|\?)/i) !== null;
};

interface UserProfileViewProps {
  user: User;
  onProfileUpdated?: (updatedUser: User) => void;
}

export default function UserProfileView({ user, onProfileUpdated }: UserProfileViewProps) {
  const [profile, setProfile] = useState<User>(user);
  const [activeTab, setActiveTab] = useState<"view" | "edit" | "discover" | "mentorship">(user.role === "guest" ? "discover" : "view");
  const [loading, setLoading] = useState(false);

  // Interactive Recruitment & Hiring states
  const [selectedHiringUser, setSelectedHiringUser] = useState<User | null>(null);
  const [hiringMode, setHiringMode] = useState<"chat" | "interview" | "hire" | null>(null);
  const [hiringProjectTitle, setHiringProjectTitle] = useState("");
  const [hiringProjectBudget, setHiringProjectBudget] = useState("");
  const [hiringProposalSent, setHiringProposalSent] = useState(false);
  const [hiringMessageText, setHiringMessageText] = useState("");
  const [auditing, setAuditing] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Discover talent state
  const [profiles, setProfiles] = useState<User[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(false);
  const [deptFilter, setDeptFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // SABS Art inspired states
  const [activeSubTab, setActiveSubTab] = useState<"artworks" | "artists">("artworks");
  const [selectedArtistProfile, setSelectedArtistProfile] = useState<User | null>(null);
  const [likedArtworks, setLikedArtworks] = useState<Record<string, boolean>>({});
  const [followedArtists, setFollowedArtists] = useState<Record<string, boolean>>({});
  const [followersCount, setFollowersCount] = useState<Record<string, number>>({});
  const [isCopiedId, setIsCopiedId] = useState<string | null>(null);

  // Edit fields
  const [bio, setBio] = useState(user.bio || "");
  const [profilePic, setProfilePic] = useState(user.profilePic || "");
  const [coverImage, setCoverImage] = useState(user.coverImage || "");
  const [themeColor, setThemeColor] = useState(user.themeColor || "classic");
  const [skills, setSkills] = useState(user.skills || "");
  const [languages, setLanguages] = useState(user.languages || "");
  const [experience, setExperience] = useState(user.experience || "");
  const [education, setEducation] = useState(user.education || "");
  const [awards, setAwards] = useState(user.awards || "");
  const [publications, setPublications] = useState(user.publications || "");
  const [socialLinks, setSocialLinks] = useState(user.socialLinks || "");
  const [availability, setAvailability] = useState(user.availability || "full-time");
  const [freelanceStatus, setFreelanceStatus] = useState(user.freelanceStatus || "open");

  // Specific Social Media & Scholar connection links
  const [facebookLink, setFacebookLink] = useState("");
  const [instagramLink, setInstagramLink] = useState("");
  const [linkedinLink, setLinkedinLink] = useState("");
  const [scholarLink, setScholarLink] = useState("");
  const [orcidLink, setOrcidLink] = useState("");

  // Portfolio works list state
  const [portfolioWorksList, setPortfolioWorksList] = useState<{ id: string; title: string; description: string; imageUrl: string; mediaType?: 'image' | 'video'; createdAt: string; }[]>(() => {
    try {
      return user.portfolioWorks ? JSON.parse(user.portfolioWorks) : [];
    } catch {
      return [];
    }
  });

  // New portfolio work fields
  const [newWorkTitle, setNewWorkTitle] = useState("");
  const [newWorkDesc, setNewWorkDesc] = useState("");
  const [newWorkImageUrl, setNewWorkImageUrl] = useState("");
  const [newWorkMediaType, setNewWorkMediaType] = useState<"image" | "video">("image");
  const [isUploading, setIsUploading] = useState(false);
  const [newWorkStatus, setNewWorkStatus] = useState<"new" | "old" | "archive" | "draft">("new");

  // Showcase filters & Carousel State
  const [workStatusFilter, setWorkStatusFilter] = useState<string>("all");
  const [creatorTenureFilter, setCreatorTenureFilter] = useState<string>("all");
  const [carouselIndex, setCarouselIndex] = useState<number>(0);

  // Gallery Popup Modal active index state
  const [activeGalleryIndex, setActiveGalleryIndex] = useState<number | null>(null);
  const [externalGalleryList, setExternalGalleryList] = useState<{ id: string; title: string; description: string; imageUrl: string; mediaType?: 'image' | 'video'; createdAt: string; }[] | null>(null);

  const departments = [
    "Fine Arts",
    "Communication Design",
    "Textile Design",
    "Product Design",
    "Ceramics",
    "Architecture",
    "Fashion Design"
  ];

  useEffect(() => {
    // Refresh local profile state if user prop changes
    setProfile(user);
    setBio(user.bio || "");
    setProfilePic(user.profilePic || "");
    setCoverImage(user.coverImage || "");
    setThemeColor(user.themeColor || "classic");
    setSkills(user.skills || "");
    setLanguages(user.languages || "");
    setExperience(user.experience || "");
    setEducation(user.education || "");
    setAwards(user.awards || "");
    setPublications(user.publications || "");
    setSocialLinks(user.socialLinks || "");
    setAvailability(user.availability || "full-time");
    setFreelanceStatus(user.freelanceStatus || "open");

    // Parse social links JSON safely
    try {
      const parsed = JSON.parse(user.socialLinks || "{}");
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        setFacebookLink(parsed.facebook || "");
        setInstagramLink(parsed.instagram || "");
        setLinkedinLink(parsed.linkedin || "");
        setScholarLink(parsed.scholar || "");
        setOrcidLink(parsed.orcid || "");
      } else {
        setLinkedinLink(user.socialLinks || "");
        setFacebookLink("");
        setInstagramLink("");
        setScholarLink("");
        setOrcidLink("");
      }
    } catch {
      setLinkedinLink(user.socialLinks || "");
      setFacebookLink("");
      setInstagramLink("");
      setScholarLink("");
      setOrcidLink("");
    }

    try {
      setPortfolioWorksList(user.portfolioWorks ? JSON.parse(user.portfolioWorks) : []);
    } catch {
      setPortfolioWorksList([]);
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === "discover") {
      fetchProfiles();
    }
  }, [activeTab, deptFilter]);

  const fetchProfiles = async () => {
    setLoadingProfiles(true);
    try {
      let url = "/api/users/profiles";
      const params = [];
      if (deptFilter) params.push(`department=${encodeURIComponent(deptFilter)}`);
      if (searchQuery) params.push(`search=${encodeURIComponent(searchQuery)}`);
      if (params.length > 0) url += `?${params.join("&")}`;

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setProfiles(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingProfiles(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const serializedSocial = JSON.stringify({
      facebook: facebookLink,
      instagram: instagramLink,
      linkedin: linkedinLink,
      scholar: scholarLink,
      orcid: orcidLink
    });

    try {
      const res = await fetch("/api/users/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: user.id,
          bio,
          profilePic,
          coverImage,
          skills,
          languages,
          experience,
          education,
          awards,
          publications,
          socialLinks: serializedSocial,
          availability,
          freelanceStatus,
          portfolioWorks: JSON.stringify(portfolioWorksList),
          themeColor,
          customSections: user.customSections || "[]"
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update profile");

      setProfile(data);
      if (onProfileUpdated) {
        onProfileUpdated(data);
      }
      setMessage({ type: "success", text: "SABS Profile details saved successfully!" });
      setActiveTab("view");
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerAIAudit = async () => {
    setAuditing(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/users/ai-evaluate/${user.id}`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Audit failed");

      setProfile(data);
      if (onProfileUpdated) {
        onProfileUpdated(data);
      }
      setMessage({ type: "success", text: "SABS Portfolio Auditor successfully verified. New scores calculated!" });
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setAuditing(false);
    }
  };

  const renderSocialBadges = () => {
    let links: Record<string, string> = {};
    try {
      links = JSON.parse(profile.socialLinks || "{}");
    } catch {
      // Ignore parsing errors
    }

    const hasJSONLinks = links && typeof links === "object" && !Array.isArray(links) && Object.values(links).some(v => v);

    if (!hasJSONLinks) {
      if (!profile.socialLinks) {
        return <p className="text-xs italic text-[#1A1A1A]/40">No external profiles linked.</p>;
      }
      return (
        <a
          href={profile.socialLinks.startsWith("http") ? profile.socialLinks : `https://${profile.socialLinks}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-xs font-mono text-indigo-600 hover:underline"
        >
          <Globe className="w-3.5 h-3.5" />
          <span className="truncate max-w-[180px]">{profile.socialLinks}</span>
        </a>
      );
    }

    return (
      <div className="space-y-2 pt-1.5 border-t border-[#1A1A1A]/10 mt-2">
        {links.facebook && (
          <a
            href={links.facebook.startsWith("http") ? links.facebook : `https://${links.facebook}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-[#1A1A1A] hover:text-[#1877F2] transition-colors"
          >
            <Facebook className="w-3.5 h-3.5 text-[#1877F2]" />
            <span className="font-mono">Facebook Profile</span>
          </a>
        )}
        {links.instagram && (
          <a
            href={links.instagram.startsWith("http") ? links.instagram : `https://${links.instagram}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-[#1A1A1A] hover:text-[#E4405F] transition-colors"
          >
            <Instagram className="w-3.5 h-3.5 text-[#E4405F]" />
            <span className="font-mono">Instagram Gallery</span>
          </a>
        )}
        {links.linkedin && (
          <a
            href={links.linkedin.startsWith("http") ? links.linkedin : `https://${links.linkedin}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-[#1A1A1A] hover:text-[#0A66C2] transition-colors"
          >
            <Linkedin className="w-3.5 h-3.5 text-[#0A66C2]" />
            <span className="font-mono">LinkedIn CV</span>
          </a>
        )}
        {links.scholar && (
          <a
            href={links.scholar.startsWith("http") ? links.scholar : `https://${links.scholar}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-[#1A1A1A] hover:text-cyan-700 transition-colors"
          >
            <GraduationCap className="w-3.5 h-3.5 text-cyan-700" />
            <span className="font-mono">Google Scholar Citations</span>
          </a>
        )}
        {links.orcid && (
          <a
            href={links.orcid.startsWith("http") ? links.orcid : `https://${links.orcid}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-[#1A1A1A] hover:text-emerald-700 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
            <span className="font-mono">ORCID Record</span>
          </a>
        )}
      </div>
    );
  };

  return (
    <div className="py-2 max-w-6xl mx-auto text-[#1A1A1A] font-sans" id="profile-view-wrapper">
      {/* Tab Selectors */}
      <div className="flex border-b border-[#1A1A1A] mb-8 gap-1 flex-wrap">
        {user.role !== "guest" && (
          <>
            <button
              onClick={() => setActiveTab("view")}
              className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer ${
                activeTab === "view" ? "border-[#1A1A1A] text-[#1A1A1A]" : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
              }`}
            >
              My SABS Profile Card
            </button>
            <button
              onClick={() => setActiveTab("edit")}
              className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer ${
                activeTab === "edit" ? "border-[#1A1A1A] text-[#1A1A1A]" : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
              }`}
            >
              Modify Profile Details
            </button>
          </>
        )}
        <button
          onClick={() => setActiveTab("discover")}
          className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer ${
            activeTab === "discover" ? "border-[#1A1A1A] text-[#1A1A1A]" : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
          }`}
        >
          {user.role === "guest" ? "Public SABS Directory" : "Discover SABS Talent"}
        </button>
        <button
          onClick={() => setActiveTab("mentorship")}
          className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer bg-transparent ${
            activeTab === "mentorship" ? "border-[#1A1A1A] text-[#1A1A1A]" : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
          }`}
        >
          Mentorship & Counseling
        </button>
      </div>

      {message && (
        <div className={`p-4 mb-6 border font-medium text-xs flex items-start gap-2.5 rounded-none ${
          message.type === "success" ? "bg-emerald-50 border-emerald-300 text-emerald-800" : "bg-red-50 border-red-300 text-red-800"
        }`}>
          {message.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <Shield className="w-4 h-4 shrink-0 mt-0.5" />}
          <div>{message.text}</div>
        </div>
      )}

      {/* VIEW OWN PROFILE TAB */}
      {activeTab === "view" && (
        <div className="space-y-8">
          {/* Header Banner Area */}
          <div className="relative border border-[#1A1A1A] bg-[#1A1A1A] text-[#FDFCFB] overflow-hidden">
            {profile.coverImage && isVideoUrl(profile.coverImage) ? (
              <video
                src={profile.coverImage}
                autoPlay
                loop
                muted
                playsInline
                className="h-44 w-full object-cover bg-[#2C2925]"
              />
            ) : (
              <div className="h-44 w-full bg-cover bg-center bg-[#2C2925]" style={{ backgroundImage: profile.coverImage ? `url(${profile.coverImage})` : "none" }}>
                {!profile.coverImage && (
                  <div className="w-full h-full opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                )}
              </div>
            )}

            {/* Profile Detail overlay */}
            <div className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-end gap-6 relative z-10 -mt-16 bg-[#1A1A1A]/95 backdrop-blur-sm border-t border-[#1A1A1A]/20">
              <div className="w-24 h-24 bg-[#F2EDE7] border-2 border-[#1A1A1A] shrink-0 overflow-hidden shadow-md">
                {profile.profilePic ? (
                  <img src={profile.profilePic} alt={profile.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-serif text-3xl font-black text-[#1A1A1A]">
                    {profile.name.charAt(0)}
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="font-serif text-3xl font-bold tracking-tight">{profile.name}</h1>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-white/20 bg-white/5 text-white text-[9px] font-mono uppercase font-bold tracking-wider">
                    {profile.role}
                  </span>
                  {profile.freelanceStatus === "open" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[9px] font-mono uppercase font-bold tracking-wider">
                      ● Hiring Active
                    </span>
                  )}
                </div>

                <div className="text-xs text-white/70 space-y-1 font-mono uppercase tracking-wide">
                  <p>🏛️ SABS Department: <strong className="text-white">{profile.department}</strong></p>
                  <p>📍 Jamshoro, Sindh • Status: {profile.availability}</p>
                </div>
              </div>

              {/* Auditor Action */}
              <button
                onClick={handleTriggerAIAudit}
                disabled={auditing}
                className="w-full md:w-auto px-5 py-3 bg-[#FDFCFB] hover:bg-[#F2EDE7] text-[#1A1A1A] font-bold text-[10px] uppercase tracking-wider rounded-none border border-[#1A1A1A] flex items-center justify-center gap-2 transition cursor-pointer shrink-0"
              >
                {auditing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> auditing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" /> AI Portfolio Audit
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Bio & Details Column */}
            <div className="md:col-span-2 space-y-8">
              {/* About */}
              <div className="p-6 bg-[#FDFCFB] border border-[#1A1A1A] space-y-3">
                <h3 className="text-xs font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest">Creative Biography</h3>
                <p className="text-sm font-serif italic text-[#1A1A1A] leading-relaxed bg-[#F9F7F4] p-4 border border-[#1A1A1A]/30">
                  {profile.bio ? `"${profile.bio}"` : "No creative biography submitted. SABS profiles with complete bios obtain higher AI employability scores."}
                </p>
              </div>

              {/* Skills and languages */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="p-5 bg-[#FDFCFB] border border-[#1A1A1A] space-y-3">
                  <h3 className="text-xs font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-amber-500" /> SABS Core Skills
                  </h3>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {profile.skills ? (
                      profile.skills.split(",").map((s, i) => (
                        <span key={i} className="px-2.5 py-1 bg-[#F2EDE7] border border-[#1A1A1A] text-[#1A1A1A] text-[10px] font-mono uppercase font-bold">
                          {s.trim()}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-[#1A1A1A]/50 italic">None declared</span>
                    )}
                  </div>
                </div>

                <div className="p-5 bg-[#FDFCFB] border border-[#1A1A1A] space-y-3">
                  <h3 className="text-xs font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest">Spoken Languages</h3>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {profile.languages ? (
                      profile.languages.split(",").map((l, i) => (
                        <span key={i} className="px-2.5 py-1 bg-[#FDFCFB] border border-[#1A1A1A]/30 text-[#1A1A1A] text-[10px] font-mono">
                          {l.trim()}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-[#1A1A1A]/50 italic">None declared</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Creative Works Gallery */}
              <div className="p-6 bg-[#FDFCFB] border border-[#1A1A1A] space-y-4">
                <div className="flex justify-between items-center border-b border-[#1A1A1A]/10 pb-2">
                  <h3 className="text-xs font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-indigo-600" /> SABS Creative Exhibition Gallery
                  </h3>
                  <span className="text-[10px] font-mono bg-[#1A1A1A] text-white px-2 py-0.5 uppercase font-bold">
                    {portfolioWorksList.length} Pieces
                  </span>
                </div>

                {portfolioWorksList.length === 0 ? (
                  <div className="text-center py-10 bg-[#F9F7F4] border border-dashed border-[#1A1A1A]/40 text-xs italic text-[#1A1A1A]/60 space-y-1.5">
                    <p>No creative work pieces exhibited yet.</p>
                    <p className="text-[10px] font-mono not-italic uppercase text-[#1A1A1A]/40">Modify profile details to upload artwork files.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {portfolioWorksList.map((work, idx) => (
                      <div 
                        key={work.id || idx} 
                        onClick={() => {
                          setActiveGalleryIndex(idx);
                          setExternalGalleryList(portfolioWorksList);
                        }}
                        className="group relative border border-[#1A1A1A] overflow-hidden cursor-pointer bg-neutral-900 aspect-video transition-all duration-300 hover:border-black shadow-sm"
                      >
                        {work.mediaType === "video" ? (
                          <div className="w-full h-full relative bg-neutral-950 flex items-center justify-center">
                            <video 
                              src={work.imageUrl} 
                              className="w-full h-full object-cover opacity-80 group-hover:opacity-90 transition duration-500 group-hover:scale-105" 
                              preload="metadata" 
                              muted
                              playsInline
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="p-2.5 bg-black/65 rounded-full border border-white/20 text-white transition-all group-hover:scale-110">
                                <Play className="w-5 h-5 fill-white ml-0.5" />
                              </div>
                            </div>
                          </div>
                        ) : (
                          <img 
                            src={work.imageUrl} 
                            alt={work.title} 
                            className="w-full h-full object-cover transition duration-500 group-hover:scale-105 group-hover:opacity-85"
                            referrerPolicy="no-referrer"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 text-white">
                          <h4 className="font-serif text-sm font-bold tracking-tight">{work.title}</h4>
                          {work.description && (
                            <p className="text-[10px] text-white/80 line-clamp-2 mt-1 italic font-serif">{work.description}</p>
                          )}
                          <span className="text-[9px] font-mono text-white/50 uppercase tracking-widest mt-1.5 block">
                            Exhibited {new Date(work.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {/* Always visible small title tab for clean UI */}
                        <div className="absolute top-2 left-2 bg-white/95 border border-[#1A1A1A] text-black px-2 py-1 text-[9px] font-mono font-bold uppercase shadow-sm group-hover:opacity-0 transition-opacity duration-150 flex items-center gap-1">
                          {work.mediaType === "video" && <Video className="w-3.5 h-3.5 text-indigo-600 inline shrink-0" />}
                          {work.title}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Academic & Professional Timelines */}
              <div className="p-6 bg-[#FDFCFB] border border-[#1A1A1A] space-y-5">
                <h3 className="text-xs font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest">Education & Academic Background</h3>
                <div className="whitespace-pre-wrap font-serif text-xs text-[#1A1A1A]/80 leading-relaxed bg-[#F9F7F4] p-4 border border-[#1A1A1A]/10">
                  {profile.education || "No education detail recorded yet."}
                </div>
              </div>

              <div className="p-6 bg-[#FDFCFB] border border-[#1A1A1A] space-y-5">
                <h3 className="text-xs font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest">Creative Experience & Projects</h3>
                <div className="whitespace-pre-wrap font-serif text-xs text-[#1A1A1A]/80 leading-relaxed bg-[#F9F7F4] p-4 border border-[#1A1A1A]/10">
                  {profile.experience || "No work timeline recorded yet."}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div className="p-5 bg-[#FDFCFB] border border-[#1A1A1A] space-y-3">
                  <h3 className="text-xs font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 text-amber-500" /> Awards & Recognitions
                  </h3>
                  <p className="text-xs font-serif text-[#1A1A1A]/80 leading-relaxed bg-[#F9F7F4] p-3 border border-[#1A1A1A]/10 whitespace-pre-wrap">
                    {profile.awards || "None logged"}
                  </p>
                </div>

                <div className="p-5 bg-[#FDFCFB] border border-[#1A1A1A] space-y-3">
                  <h3 className="text-xs font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-emerald-600" /> Publications
                  </h3>
                  <p className="text-xs font-serif text-[#1A1A1A]/80 leading-relaxed bg-[#F9F7F4] p-3 border border-[#1A1A1A]/10 whitespace-pre-wrap">
                    {profile.publications || "None logged"}
                  </p>
                </div>
              </div>
            </div>

            {/* SABS AI Evaluation Ratings Column */}
            <div className="space-y-6">
              <div className="p-6 bg-[#F9F7F4] border-2 border-[#1A1A1A] space-y-6">
                <div className="flex items-center gap-2 border-b border-[#1A1A1A]/20 pb-3">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-[#1A1A1A]">SABS AI Performance Index</h3>
                </div>

                <p className="text-[10px] text-[#1A1A1A]/60 font-mono uppercase tracking-tight">
                  Calculated dynamically from portfolio, publications, and credentials. Run the Audit above to update.
                </p>

                {/* Score bars */}
                <div className="space-y-4">
                  {[
                    { label: "Creative Capability", val: profile.creativeScore || 78, color: "bg-[#1A1A1A]" },
                    { label: "Employability Index", val: profile.employabilityScore || 80, color: "bg-emerald-600" },
                    { label: "Portfolio Strength", val: profile.portfolioStrength || 72, color: "bg-blue-600" },
                    { label: "Design Thinking Maturity", val: profile.designMaturity || 68, color: "bg-amber-600" },
                    { label: "Research & Heritage Potential", val: profile.researchPotential || 62, color: "bg-cyan-700" },
                    { label: "Innovation & Tech Score", val: profile.innovationScore || 70, color: "bg-indigo-600" }
                  ].map((s, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-bold uppercase">
                        <span>{s.label}</span>
                        <span className="font-mono">{s.val}%</span>
                      </div>
                      <div className="w-full bg-[#1A1A1A]/10 h-2.5 border border-[#1A1A1A]">
                        <div className={`h-full ${s.color}`} style={{ width: `${s.val}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Performance level */}
                <div className="p-4 border border-[#1A1A1A] bg-[#1A1A1A] text-white space-y-1.5">
                  <span className="text-[9px] font-mono font-bold tracking-widest text-white/50 block uppercase">Calculated SABS Tier</span>
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-lg font-bold italic text-[#F2EDE7]">
                      {(profile.employabilityScore || 80) >= 90 ? "Expert Advisor" :
                       (profile.employabilityScore || 80) >= 80 ? "Advanced Specialist" :
                       (profile.employabilityScore || 80) >= 65 ? "Intermediate Practitioner" : "Core Academic"}
                    </span>
                    <Sparkle className="w-4 h-4 text-amber-400" />
                  </div>
                </div>
              </div>

              {/* Social URLs Card */}
              <div className="p-6 bg-[#FDFCFB] border border-[#1A1A1A] space-y-3">
                <h3 className="text-xs font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest">Connect & Social Media</h3>
                <div className="text-xs font-mono space-y-2">
                  <p className="flex items-center gap-2 mb-2"><Mail className="w-3.5 h-3.5 text-[#1A1A1A]/50" /> {profile.email}</p>
                  {renderSocialBadges()}
                </div>
              </div>
            </div>
          </div>

          <DynamicSectionsManager user={user} pageKey="profile" onUpdateUser={onProfileUpdated} />
        </div>
      )}

      {/* MODIFY DETAILS FORM TAB */}
      {activeTab === "edit" && (
        <form onSubmit={handleSaveProfile} className="p-6 bg-[#FDFCFB] border border-[#1A1A1A] space-y-6">
          <div className="border-b border-[#1A1A1A]/10 pb-4">
            <h2 className="font-serif text-xl font-bold">Update Creative Credentials</h2>
            <p className="text-xs text-[#1A1A1A]/60 font-serif italic mt-1">Keep your profile detailed. SABS recruiters and the portfolio audit AI inspect these fields carefully to index candidates.</p>
          </div>

          {/* PROFILE PIC AND COVER IMAGE RICH FILE UPLOADER */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Profile Avatar Picture</label>
              <div className="grid grid-cols-[auto_1fr] gap-3 items-center">
                <div className="w-14 h-14 bg-[#F2EDE7] border border-[#1A1A1A] shrink-0 overflow-hidden flex items-center justify-center">
                  {profilePic ? (
                    <img src={profilePic} alt="Avatar Preview" className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-mono text-lg font-bold text-[#1A1A1A]/30">?</span>
                  )}
                </div>
                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <label className="cursor-pointer bg-[#1A1A1A] text-white hover:bg-[#1A1A1A]/80 text-[10px] uppercase font-mono font-bold tracking-wider px-3 py-2 flex items-center gap-1.5 rounded-none">
                      <ImageIcon className="w-3.5 h-3.5" />
                      Upload Pic
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              if (typeof reader.result === "string") {
                                setProfilePic(reader.result);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                    {profilePic && (
                      <button
                        type="button"
                        onClick={() => setProfilePic("")}
                        className="border border-red-500 text-red-500 hover:bg-red-50 text-[10px] uppercase font-mono font-bold tracking-wider px-3 py-2 rounded-none"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={profilePic}
                    onChange={(e) => setProfilePic(e.target.value)}
                    placeholder="Or paste direct image URL"
                    className="w-full px-3 py-1.5 bg-[#FDFCFB] border border-[#1A1A1A] text-[11px] focus:outline-none text-[#1A1A1A] font-mono rounded-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Profile Cover Banner (Still Image or Video)</label>
              <div className="grid grid-cols-[auto_1fr] gap-3 items-center">
                <div className="w-14 h-14 bg-[#F2EDE7] border border-[#1A1A1A] shrink-0 overflow-hidden flex items-center justify-center relative">
                  {coverImage ? (
                    isVideoUrl(coverImage) ? (
                      <video src={coverImage} className="w-full h-full object-cover" preload="metadata" />
                    ) : (
                      <img src={coverImage} alt="Cover Preview" className="w-full h-full object-cover" />
                    )
                  ) : (
                    <span className="font-mono text-lg font-bold text-[#1A1A1A]/30">?</span>
                  )}
                  {coverImage && isVideoUrl(coverImage) && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <Play className="w-4 h-4 text-white fill-white opacity-80" />
                    </div>
                  )}
                </div>
                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <label className="cursor-pointer bg-[#1A1A1A] text-white hover:bg-[#1A1A1A]/80 text-[10px] uppercase font-mono font-bold tracking-wider px-3 py-2 flex items-center gap-1.5 rounded-none">
                      <Video className="w-3.5 h-3.5" />
                      Upload Image / Video
                      <input
                        type="file"
                        accept="image/*,video/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              if (typeof reader.result === "string") {
                                setCoverImage(reader.result);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                    {coverImage && (
                      <button
                        type="button"
                        onClick={() => setCoverImage("")}
                        className="border border-red-500 text-red-500 hover:bg-red-50 text-[10px] uppercase font-mono font-bold tracking-wider px-3 py-2 rounded-none"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    placeholder="Or paste image/video URL"
                    className="w-full px-3 py-1.5 bg-[#FDFCFB] border border-[#1A1A1A] text-[11px] focus:outline-none text-[#1A1A1A] font-mono rounded-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* PERSONAL COLOR THEME SELECTION */}
          <div className="p-4 border border-[#1A1A1A]/20 bg-[#F9F7F4]/50 space-y-3">
            <div>
              <label className="block text-[11px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]">Personal Color Theme</label>
              <p className="text-[10px] text-[#1A1A1A]/60 font-mono">Tailor the SABS experience and your public layout with a personalized cultural palette.</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {[
                { id: "classic", name: "SABS Classic", color: "bg-[#1A1A1A]", desc: "Charcoal & Cream" },
                { id: "emerald", name: "Indus Emerald", color: "bg-[#064E3B]", desc: "Sufi Green & Mint" },
                { id: "terracotta", name: "Hala Terracotta", color: "bg-[#7C2D12]", desc: "Clay Red & Sand" },
                { id: "indigo", name: "Indus Indigo", color: "bg-[#1E3A8A]", desc: "Indigo & Sky Blue" },
                { id: "cosmic", name: "Cosmic Purple", color: "bg-[#4C1D95]", desc: "Mystic & Lavender" },
                { id: "rosewood", name: "Rosewood Antique", color: "bg-[#701A75]", desc: "Crimson & Rose" }
              ].map((themeOpt) => (
                <button
                  key={themeOpt.id}
                  type="button"
                  onClick={() => setThemeColor(themeOpt.id)}
                  className={`p-2 border text-left transition rounded-none ${
                    themeColor === themeOpt.id 
                      ? "border-[#1A1A1A] bg-[#FDFCFB] ring-1 ring-[#1A1A1A]" 
                      : "border-[#1A1A1A]/10 hover:border-[#1A1A1A]/40 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`w-3 h-3 ${themeOpt.color} border border-black/10 inline-block shrink-0 rounded-full`} />
                    <span className="text-[10px] font-bold font-mono uppercase tracking-wider block leading-none truncate">{themeOpt.name}</span>
                  </div>
                  <span className="text-[9px] text-[#1A1A1A]/50 font-mono block leading-none">{themeOpt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Biography Summary</label>
            <textarea
              required
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell SABS employers about your core focus (e.g., Ceramicist exploring Indus clay structures, Fashion Designer molding ethnic motifs, etc.)"
              className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none h-24 resize-none font-serif"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Skills (Comma-separated)</label>
              <input
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. Figma, Adobe Photoshop, Handloom Weaving, Miniature Painting"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Spoken Languages</label>
              <input
                type="text"
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                placeholder="e.g. Sindhi, English, Urdu"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Availability status</label>
              <select
                value={availability}
                onChange={(e: any) => setAvailability(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none text-[#1A1A1A] rounded-none"
              >
                <option value="full-time">Full-Time Placement</option>
                <option value="part-time">Part-Time Placement</option>
                <option value="freelance">Freelance Gigs</option>
                <option value="not-available">Academic Study Only</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Freelance Hiring Gate</label>
              <select
                value={freelanceStatus}
                onChange={(e: any) => setFreelanceStatus(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none text-[#1A1A1A] rounded-none"
              >
                <option value="open">Open (Show hire buttons on profile)</option>
                <option value="closed">Closed (No active project acceptances)</option>
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Academic Background / Education</label>
              <textarea
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="e.g. BFA Painting, SABS Jamshoro (2022-2026)&#10;Intermediate, Govt College Hyderabad (2020)"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none h-32 font-serif"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Creative Experience & Project Timelines</label>
              <textarea
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="e.g. Freelance Brand Designer, SABS Creative Hub (2025)&#10;Exhibited Art Piece, Sindh Heritage Museum (2024)"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none h-32 font-serif"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Awards & Nominations</label>
              <textarea
                value={awards}
                onChange={(e) => setAwards(e.target.value)}
                placeholder="e.g. 1st Prize, Sindh Miniature Competition (2025)"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none h-20 font-serif"
              />
            </div>

            <div className="space-y-4 bg-[#FAF8F5] p-5 border border-[#1A1A1A]">
              <h4 className="text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70 border-b border-[#1A1A1A]/10 pb-1.5">Social Media & Scholar Integrations</h4>
              
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[9px] font-bold font-mono uppercase tracking-wider text-[#1A1A1A]/60">Facebook Profile URL</label>
                  <input
                    type="text"
                    value={facebookLink}
                    onChange={(e) => setFacebookLink(e.target.value)}
                    placeholder="e.g. https://facebook.com/sabs.student"
                    className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-bold font-mono uppercase tracking-wider text-[#1A1A1A]/60">Instagram Profile URL</label>
                  <input
                    type="text"
                    value={instagramLink}
                    onChange={(e) => setInstagramLink(e.target.value)}
                    placeholder="e.g. https://instagram.com/sabs_artist"
                    className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-bold font-mono uppercase tracking-wider text-[#1A1A1A]/60">LinkedIn Profile URL</label>
                  <input
                    type="text"
                    value={linkedinLink}
                    onChange={(e) => setLinkedinLink(e.target.value)}
                    placeholder="e.g. https://linkedin.com/in/sabs-creator"
                    className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-bold font-mono uppercase tracking-wider text-[#1A1A1A]/60">Google Scholar URL</label>
                  <input
                    type="text"
                    value={scholarLink}
                    onChange={(e) => setScholarLink(e.target.value)}
                    placeholder="e.g. https://scholar.google.com/citations?user=..."
                    className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-[9px] font-bold font-mono uppercase tracking-wider text-[#1A1A1A]/60">ORCID ID or URL</label>
                  <input
                    type="text"
                    value={orcidLink}
                    onChange={(e) => setOrcidLink(e.target.value)}
                    placeholder="e.g. https://orcid.org/0000-0002-1825-0097"
                    className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Creative Works Gallery Manager */}
          <div className="p-6 bg-[#F9F7F4] border border-[#1A1A1A] space-y-6">
            <div className="border-b border-[#1A1A1A]/10 pb-3 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-indigo-600" />
              <div>
                <h3 className="font-serif text-sm font-bold">Manage My Creative Works Gallery</h3>
                <p className="text-[10px] text-[#1A1A1A]/60 font-mono uppercase tracking-tight">Exhibit your paintings, sketches, mockups, or digital patterns</p>
              </div>
            </div>

            {/* List of current works */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Exhibited Pieces ({portfolioWorksList.length})</label>
              {portfolioWorksList.length === 0 ? (
                <p className="text-xs italic text-[#1A1A1A]/50 bg-white p-4 border border-[#1A1A1A]/10 text-center">No works exhibited yet. Add your first piece below!</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {portfolioWorksList.map((work, idx) => (
                    <div key={work.id || idx} className="bg-white border border-[#1A1A1A] p-3 flex gap-3 items-center justify-between shadow-sm">
                      <div className="flex items-center gap-2 truncate">
                        {work.mediaType === "video" ? (
                          <div className="w-10 h-10 bg-black border border-gray-200 shrink-0 relative flex items-center justify-center overflow-hidden">
                            <video src={work.imageUrl} className="w-full h-full object-cover" preload="metadata" />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                              <Play className="w-3 h-3 text-white fill-white" />
                            </div>
                          </div>
                        ) : (
                          <img src={work.imageUrl} alt={work.title} className="w-10 h-10 object-cover border border-gray-200 shrink-0" referrerPolicy="no-referrer" />
                        )}
                        <div className="truncate">
                          <h4 className="text-xs font-bold truncate">{work.title}</h4>
                          <p className="text-[9px] text-[#1A1A1A]/50 font-mono uppercase truncate">
                            {work.mediaType === "video" ? "Video" : "Image"} • {new Date(work.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPortfolioWorksList((prev) => prev.filter((item) => item.id !== work.id))}
                        className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-none transition cursor-pointer"
                        title="Remove Piece"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Form to add a new piece */}
            <div className="bg-white border border-[#1A1A1A] p-4 space-y-4">
              <h4 className="text-[10px] font-bold font-mono uppercase tracking-wider text-[#1A1A1A]/60">Upload & Add New Creative Work Piece</h4>
              
              <div className="grid md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="block text-[9px] font-bold font-mono uppercase text-[#1A1A1A]/60">Artwork / Piece Title *</label>
                  <input
                    type="text"
                    value={newWorkTitle}
                    onChange={(e) => setNewWorkTitle(e.target.value)}
                    placeholder="e.g. Traditional Miniature of Hala Pottery"
                    className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none rounded-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[9px] font-bold font-mono uppercase text-[#1A1A1A]/60">Piece Description (Optional)</label>
                  <input
                    type="text"
                    value={newWorkDesc}
                    onChange={(e) => setNewWorkDesc(e.target.value)}
                    placeholder="e.g. Crafted using local clay from Indus and natural dyes"
                    className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none rounded-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[9px] font-bold font-mono uppercase text-[#1A1A1A]/60">Media Type Selection</label>
                  <select
                    value={newWorkMediaType}
                    onChange={(e) => setNewWorkMediaType(e.target.value as "image" | "video")}
                    className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none rounded-none text-[#1A1A1A]"
                  >
                    <option value="image">Still Image / Design Work</option>
                    <option value="video">Art Video / Animation Reel</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[9px] font-bold font-mono uppercase text-[#1A1A1A]/60">Gallery Status / Folder</label>
                  <select
                    value={newWorkStatus}
                    onChange={(e) => setNewWorkStatus(e.target.value as "new" | "old" | "archive" | "draft")}
                    className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none rounded-none text-[#1A1A1A]"
                  >
                    <option value="new">New Work (Recent Creation)</option>
                    <option value="old">Old Work (Past projects)</option>
                    <option value="archive">Archive (Reference records)</option>
                    <option value="draft">Draft (Work in Progress)</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold font-mono uppercase text-[#1A1A1A]/60">Option A: Upload Local File (Image or Video)</label>
                  <div className="flex items-center gap-2">
                    <label className="flex-1 flex items-center justify-center px-4 py-2 bg-[#F2EDE7] hover:bg-[#1A1A1A]/10 border border-[#1A1A1A]/40 text-[#1A1A1A] text-[10px] font-mono uppercase font-bold tracking-wider cursor-pointer transition">
                      <Camera className="w-3.5 h-3.5 mr-2 shrink-0" />
                      {isUploading ? "Reading..." : "Select Image/Video File"}
                      <input
                        type="file"
                        accept="image/*,video/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setIsUploading(true);
                          
                          // Auto set media type
                          if (file.type.startsWith("video/")) {
                            setNewWorkMediaType("video");
                          } else if (file.type.startsWith("image/")) {
                            setNewWorkMediaType("image");
                          }

                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setNewWorkImageUrl(reader.result as string);
                            setIsUploading(false);
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold font-mono uppercase text-[#1A1A1A]/60">Option B: Paste Media URL (Direct Link)</label>
                  <input
                    type="text"
                    value={newWorkImageUrl}
                    onChange={(e) => setNewWorkImageUrl(e.target.value)}
                    placeholder="Paste direct URL (e.g. mp4 link or image link)"
                    className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none rounded-none font-mono"
                  />
                </div>
              </div>

              {/* Preview Box */}
              {newWorkImageUrl && (
                <div className="border border-[#1A1A1A] bg-[#F9F7F4] p-3 flex flex-col items-center space-y-2">
                  <span className="text-[9px] font-mono font-bold text-[#1A1A1A]/50 uppercase tracking-widest block">Selected Artwork Preview ({newWorkMediaType})</span>
                  {newWorkMediaType === "video" ? (
                    <video 
                      src={newWorkImageUrl} 
                      controls 
                      className="max-h-40 max-w-full object-contain border border-[#1A1A1A]" 
                    />
                  ) : (
                    <img 
                      src={newWorkImageUrl} 
                      alt="Preview" 
                      className="max-h-40 object-contain border border-[#1A1A1A]" 
                      referrerPolicy="no-referrer" 
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setNewWorkImageUrl("")}
                    className="text-[9px] font-mono text-red-600 hover:underline uppercase font-bold animate-pulse"
                  >
                    Clear Media
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  if (!newWorkTitle.trim() || !newWorkImageUrl.trim()) {
                    alert("Please provide both a title and an image/video file (upload or paste link) for your artwork piece.");
                    return;
                  }
                  const newItem = {
                    id: "work-" + Math.random().toString(36).substr(2, 9),
                    title: newWorkTitle.trim(),
                    description: newWorkDesc.trim(),
                    imageUrl: newWorkImageUrl,
                    mediaType: newWorkMediaType,
                    createdAt: new Date().toISOString(),
                    status: newWorkStatus
                  };
                  setPortfolioWorksList((prev) => [...prev, newItem]);
                  setNewWorkTitle("");
                  setNewWorkDesc("");
                  setNewWorkImageUrl("");
                  setNewWorkStatus("new");
                }}
                className="w-full py-2 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold text-[10px] uppercase tracking-wider rounded-none border border-[#1A1A1A] flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Exhibit Work Piece in Gallery
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold text-[11px] uppercase tracking-wider rounded-none border border-[#1A1A1A] flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save My Credentials
          </button>
        </form>
      )}

      {/* DISCOVER SABS TALENT TAB */}
      {activeTab === "discover" && (
        <div className="space-y-6">
          {/* SABS Art Custom Price Generator */}
          {(() => {
            const getArtPrice = (title: string, id: string) => {
              const charSum = (title + id).split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
              const price = 25000 + (charSum % 15) * 5000;
              return `PKR ${price.toLocaleString()}`;
            };

            const allArtworks = profiles.flatMap((p) => {
              let works: any[] = [];
              try {
                if (p.portfolioWorks) {
                  works = typeof p.portfolioWorks === "string" ? JSON.parse(p.portfolioWorks) : p.portfolioWorks;
                }
              } catch (err) {
                console.error("Error parsing works for " + p.name, err);
                works = [];
              }
              if (!Array.isArray(works)) return [];
              return works.map((w: any) => ({
                ...w,
                artist: p,
              }));
            });

            const filteredArtworks = allArtworks.filter((work) => {
              // 1. Filter by workStatusFilter (new, old, archive, draft)
              const status = (work.status || "new").toLowerCase();
              if (workStatusFilter !== "all" && status !== workStatusFilter) {
                return false;
              }

              // 2. Filter by creatorTenureFilter
              const isStudent = work.artist.role === "student";
              if (creatorTenureFilter === "new_users" && !isStudent) return false;
              if (creatorTenureFilter === "old_users" && isStudent) return false;

              // 3. Department Filter
              if (deptFilter && work.artist.department !== deptFilter) {
                return false;
              }

              return true;
            });

            if (selectedArtistProfile) {
              return (
                <div className="space-y-8 animate-fadeIn" id="sabs-artist-profile">
                  {/* Return Button */}
                  <div className="flex justify-between items-center pb-2 border-b border-[#1A1A1A]/10">
                    <button
                      onClick={() => setSelectedArtistProfile(null)}
                      className="flex items-center gap-1.5 px-3 py-1.5 border border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition duration-200 text-xs font-mono uppercase cursor-pointer bg-transparent"
                    >
                      <ChevronLeft className="w-4 h-4" /> Back to Gallery Directory
                    </button>
                    <span className="text-[10px] font-mono text-[#1A1A1A]/60 uppercase tracking-widest">
                      SABS Artist Showcase
                    </span>
                  </div>

                  {/* Big Hero Banner & Profile Info Card */}
                  <div className="relative">
                    {/* Banner */}
                    <div className="h-48 md:h-64 w-full bg-gradient-to-r from-neutral-800 to-neutral-950 overflow-hidden border border-[#1A1A1A] relative flex items-center justify-center">
                      {selectedArtistProfile.coverImage ? (
                        isVideoUrl(selectedArtistProfile.coverImage) ? (
                          <video
                            src={selectedArtistProfile.coverImage}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover opacity-50"
                          />
                        ) : (
                          <img 
                            src={selectedArtistProfile.coverImage} 
                            alt="Cover" 
                            className="w-full h-full object-cover opacity-50" 
                            referrerPolicy="no-referrer"
                          />
                        )
                      ) : (
                        <div className="absolute inset-0 opacity-10 flex flex-wrap gap-1 p-2 overflow-hidden select-none">
                          {Array.from({ length: 40 }).map((_, idx) => (
                            <span key={idx} className="text-[12px] font-mono tracking-widest uppercase rotate-12">SABS ACADEMY OF ART • </span>
                          ))}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10" />
                    </div>

                    {/* Profile Overlap Info Box */}
                    <div className="max-w-4xl mx-auto px-4 md:px-8 -mt-16 md:-mt-24 relative z-10">
                      <div className="bg-[#FDFCFB] border border-[#1A1A1A] p-6 md:p-8 shadow-xl flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
                        {/* Circular avatar */}
                        <div className="w-28 h-28 md:w-36 md:h-36 rounded-full bg-neutral-100 border border-[#1A1A1A] overflow-hidden shrink-0 shadow-lg relative group">
                          {selectedArtistProfile.profilePic ? (
                            <img 
                              src={selectedArtistProfile.profilePic} 
                              alt={selectedArtistProfile.name} 
                              className="w-full h-full object-cover animate-pulse" 
                              referrerPolicy="no-referrer"
                              onLoad={(e) => (e.currentTarget as HTMLImageElement).classList.remove("animate-pulse")}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-serif text-4xl font-black bg-[#F2EDE7] text-[#1A1A1A]">
                              {selectedArtistProfile.name.charAt(0)}
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-[10px] font-mono uppercase">
                            Verified
                          </div>
                        </div>

                        {/* Info Details */}
                        <div className="flex-1 text-center md:text-left space-y-3.5">
                          <div className="space-y-1.5">
                            <div className="flex flex-col md:flex-row md:items-center gap-2">
                              <h2 className="font-serif font-black text-2xl md:text-4xl text-[#1A1A1A] uppercase leading-tight tracking-tight">
                                {selectedArtistProfile.name}
                              </h2>
                              <span className="inline-block self-center px-2 py-0.5 border border-indigo-600 bg-indigo-50 text-indigo-700 text-[8px] font-mono font-bold uppercase tracking-widest">
                                Verified Scholar
                              </span>
                            </div>
                            <p className="text-[10px] font-mono tracking-widest text-[#1A1A1A]/50 uppercase flex items-center justify-center md:justify-start gap-1">
                              <MapPin className="w-3.5 h-3.5 text-indigo-600" /> Jamshoro, Pakistan • SABS University
                            </p>
                          </div>

                          {/* Specialties & Tags */}
                          <div className="flex flex-wrap gap-1.5 justify-center md:justify-start">
                            <span className="px-2 py-0.5 bg-neutral-100 text-[#1A1A1A] text-[9px] font-mono uppercase tracking-wider font-bold border border-neutral-200">
                              {selectedArtistProfile.department}
                            </span>
                            {selectedArtistProfile.skills ? (
                              selectedArtistProfile.skills.split(",").slice(0, 4).map((tag, idx) => (
                                <span key={idx} className="px-2 py-0.5 border border-[#1A1A1A]/10 bg-white text-neutral-600 text-[9px] font-mono">
                                  #{tag.trim()}
                                </span>
                              ))
                            ) : (
                              <span className="text-[9px] text-neutral-400 italic">No skills cataloged</span>
                            )}
                          </div>

                          {/* Stats list */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-neutral-50 border border-neutral-200/60 text-center font-mono">
                            <div>
                              <span className="text-[#1A1A1A]/40 text-[8px] uppercase tracking-wider block">Artworks Listed</span>
                              <span className="font-bold text-neutral-900">
                                {(() => {
                                  try {
                                    const w = selectedArtistProfile.portfolioWorks ? JSON.parse(selectedArtistProfile.portfolioWorks) : [];
                                    return Array.isArray(w) ? w.length : 0;
                                  } catch {
                                    return 0;
                                  }
                                })()}
                              </span>
                            </div>
                            <div>
                              <span className="text-[#1A1A1A]/40 text-[8px] uppercase tracking-wider block">Followers</span>
                              <span className="font-bold text-neutral-900">
                                {followersCount[selectedArtistProfile.id] || (120 + (selectedArtistProfile.name.length * 7))}
                              </span>
                            </div>
                            <div>
                              <span className="text-[#1A1A1A]/40 text-[8px] uppercase tracking-wider block">Creative Index</span>
                              <span className="font-bold text-[#1A1A1A]">{selectedArtistProfile.creativeScore || 85}%</span>
                            </div>
                            <div>
                              <span className="text-[#1A1A1A]/40 text-[8px] uppercase tracking-wider block">Availability</span>
                              <span className="font-bold text-emerald-700 capitalize">{selectedArtistProfile.availability || "Open"}</span>
                            </div>
                          </div>

                          {/* Interaction Buttons */}
                          <div className="flex flex-wrap gap-2.5 justify-center md:justify-start pt-1.5">
                            <button
                              onClick={() => {
                                const isFollowed = !!followedArtists[selectedArtistProfile.id];
                                setFollowedArtists(prev => ({ ...prev, [selectedArtistProfile.id]: !isFollowed }));
                                
                                const defaultVal = 120 + (selectedArtistProfile.name.length * 7);
                                const currentVal = followersCount[selectedArtistProfile.id] || defaultVal;
                                setFollowersCount(prev => ({
                                  ...prev,
                                  [selectedArtistProfile.id]: isFollowed ? currentVal - 1 : currentVal + 1
                                }));
                              }}
                              className={`px-4 py-2 border transition duration-150 text-[10px] uppercase font-mono tracking-wider cursor-pointer font-bold ${
                                followedArtists[selectedArtistProfile.id] 
                                  ? "bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600" 
                                  : "bg-[#FDFCFB] border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white"
                              }`}
                            >
                              {followedArtists[selectedArtistProfile.id] ? "✓ Following Artist" : "Follow Artist"}
                            </button>

                            <button
                              onClick={() => {
                                setSelectedHiringUser(selectedArtistProfile);
                                setHiringMode(null);
                                setHiringProposalSent(false);
                                setHiringMessageText("");
                              }}
                              className="px-4 py-2 bg-[#1A1A1A] hover:bg-neutral-800 text-white border border-[#1A1A1A] transition duration-150 text-[10px] uppercase font-mono tracking-wider font-bold cursor-pointer"
                            >
                              Inquire & Hire Artist
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Artist Bio & Statement */}
                  {selectedArtistProfile.bio && (
                    <div className="bg-neutral-50/50 p-6 md:p-8 border border-neutral-200/60 max-w-4xl mx-auto space-y-3.5">
                      <h3 className="font-serif font-bold text-lg text-neutral-800 uppercase tracking-wider border-b border-neutral-200 pb-2">
                        Artist Biography & Statement
                      </h3>
                      <p className="text-sm font-serif italic text-neutral-700 leading-relaxed font-light">
                        "{selectedArtistProfile.bio}"
                      </p>
                    </div>
                  )}

                  {/* Artist Artworks Collection */}
                  <div className="max-w-6xl mx-auto space-y-6">
                    <div className="border-b border-[#1A1A1A]/10 pb-2">
                      <h3 className="font-serif font-black text-xl text-[#1A1A1A] uppercase tracking-wider">
                        Exhibited Works by {selectedArtistProfile.name}
                      </h3>
                    </div>

                    {(() => {
                      let pWorks = [];
                      try {
                        if (selectedArtistProfile.portfolioWorks) {
                          pWorks = typeof selectedArtistProfile.portfolioWorks === "string" 
                            ? JSON.parse(selectedArtistProfile.portfolioWorks) 
                            : selectedArtistProfile.portfolioWorks;
                        }
                      } catch {
                        pWorks = [];
                      }

                      if (!Array.isArray(pWorks) || pWorks.length === 0) {
                        return (
                          <div className="text-center py-16 bg-neutral-50 border border-dashed border-neutral-200 text-xs italic text-neutral-500 font-serif">
                            "This artist has not exhibited any curation items in their active gallery yet."
                          </div>
                        );
                      }

                      return (
                        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
                          {pWorks.map((work: any) => {
                            const isLiked = !!likedArtworks[work.id];
                            const priceStr = getArtPrice(work.title, work.id);
                            return (
                              <div key={work.id} className="group bg-white border border-[#1A1A1A]/10 hover:border-[#1A1A1A] transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md relative">
                                {/* Image Viewport */}
                                <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                                  <img
                                    src={work.imageUrl}
                                    alt={work.title}
                                    onClick={() => {
                                      setActiveGalleryIndex(pWorks.findIndex((item: any) => item.id === work.id));
                                      setExternalGalleryList(pWorks);
                                    }}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                                    referrerPolicy="no-referrer"
                                  />
                                  {/* Like / Share badge overlay */}
                                  <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setLikedArtworks(prev => ({ ...prev, [work.id]: !prev[work.id] }));
                                      }}
                                      className={`p-1.5 rounded-full border border-neutral-300 shadow bg-white transition hover:scale-110 cursor-pointer ${isLiked ? "text-red-500" : "text-neutral-500 hover:text-red-500"}`}
                                    >
                                      <Heart className="w-3.5 h-3.5" fill={isLiked ? "currentColor" : "none"} />
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        navigator.clipboard.writeText(work.imageUrl || "");
                                        setIsCopiedId(work.id);
                                        setTimeout(() => setIsCopiedId(null), 2000);
                                      }}
                                      className="p-1.5 rounded-full border border-neutral-300 shadow bg-white text-neutral-500 hover:text-black transition hover:scale-110 cursor-pointer"
                                    >
                                      {isCopiedId === work.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                                    </button>
                                  </div>
                                </div>

                                {/* Details Card */}
                                <div className="p-4 space-y-1.5 flex flex-col justify-between flex-1">
                                  <div>
                                    <h4 
                                      onClick={() => {
                                        setActiveGalleryIndex(pWorks.findIndex((item: any) => item.id === work.id));
                                        setExternalGalleryList(pWorks);
                                      }}
                                      className="font-serif font-black text-sm tracking-tight text-neutral-900 uppercase cursor-pointer hover:underline"
                                    >
                                      {work.title}
                                    </h4>
                                    <p className="text-[10px] text-neutral-400 font-mono uppercase tracking-wider">
                                      {work.description || "Original work of art"}
                                    </p>
                                  </div>

                                  <div className="pt-3 border-t border-neutral-100 flex items-center justify-between mt-auto">
                                    <div>
                                      <span className="text-[8px] font-mono uppercase tracking-widest text-neutral-400 block">Est. Market Value</span>
                                      <span className="text-xs font-mono font-bold text-neutral-900">{priceStr}</span>
                                    </div>
                                    <button
                                      onClick={() => {
                                        setSelectedHiringUser(selectedArtistProfile);
                                        setHiringMode("hire");
                                        setHiringProjectTitle(`Commission Proposal for artwork: "${work.title}"`);
                                        setHiringProjectBudget(priceStr);
                                        setHiringProposalSent(false);
                                      }}
                                      className="px-3 py-1 bg-[#1A1A1A] hover:bg-neutral-800 text-white font-mono text-[9px] uppercase tracking-wider transition rounded-none"
                                    >
                                      Acquire Original
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}


                  </div>
                </div>
              );
            }

            return (
              <div className="space-y-6">
                {/* SABS Art Premium Header & Controls */}
                <div className="bg-[#FAF8F5] border border-[#1A1A1A] p-8 md:p-12 relative overflow-hidden text-center space-y-4">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neutral-300 via-neutral-900 to-neutral-300" />
                  <span className="text-[10px] font-mono font-bold tracking-widest text-[#1A1A1A]/40 uppercase block">
                    Shaheed Allah Buksh Soomro • Fine Arts & Curations
                  </span>
                  <h2 className="font-serif font-black text-3xl md:text-5xl text-[#1A1A1A] uppercase tracking-tight max-w-2xl mx-auto leading-tight">
                    SABS ART PORTAL
                  </h2>
                  <p className="text-xs md:text-sm font-serif italic text-neutral-600 max-w-2xl mx-auto leading-relaxed">
                    "Exhibiting curated physical masterpieces, miniature paintings, textiles, and contemporary sculpture catalogs created by student scholars and active graduates."
                  </p>
                  <div className="pt-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1A1A1A] text-white text-[9px] font-mono uppercase tracking-widest">
                      <Sparkles className="w-3 h-3 text-amber-300" /> Curated Collection Live
                    </span>
                  </div>
                </div>

                {/* Sub-tab selection */}
                <div className="flex border-b border-[#1A1A1A]/20 gap-4 mt-4">
                  <button
                    onClick={() => setActiveSubTab("artworks")}
                    className={`pb-3 text-xs uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer bg-transparent ${
                      activeSubTab === "artworks" ? "border-[#1A1A1A] text-[#1A1A1A]" : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A]"
                    }`}
                  >
                    Browse Curated Artworks ({filteredArtworks.length})
                  </button>
                  <button
                    onClick={() => setActiveSubTab("artists")}
                    className={`pb-3 text-xs uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer bg-transparent ${
                      activeSubTab === "artists" ? "border-[#1A1A1A] text-[#1A1A1A]" : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A]"
                    }`}
                  >
                    Meet SABS Artists ({profiles.length})
                  </button>
                </div>

                {/* Showcase Banner Carousel */}
                {activeSubTab === "artworks" && allArtworks.length > 0 && (() => {
                  const featuredSlides = [];
                  
                  // Sort by mock views
                  const sortedByViews = [...allArtworks].map((w, i) => ({
                    ...w,
                    views: 450 + (i * 213) % 500,
                    orders: 5 + (i * 3) % 15,
                    engagement: 80 + (i * 4) % 20,
                    featureReason: "High Views Champion",
                    featureTag: "★ MOST VISITED EXHIBIT",
                    featureMetric: `${450 + (i * 213) % 500} Views`
                  })).sort((a, b) => b.views - a.views);

                  if (sortedByViews[0]) featuredSlides.push(sortedByViews[0]);

                  // Sort by mock orders
                  const sortedByOrders = [...allArtworks].map((w, i) => ({
                    ...w,
                    views: 320 + (i * 123) % 400,
                    orders: 12 + (i * 4) % 20,
                    engagement: 75 + (i * 5) % 25,
                    featureReason: "Commercial Order Champion",
                    featureTag: "🔥 HIGHEST DEMAND COMMISSION",
                    featureMetric: `${12 + (i * 4) % 20} Completed Orders`
                  })).sort((a, b) => b.orders - a.orders);

                  let secondSlide = sortedByOrders.find(item => item.id !== featuredSlides[0]?.id) || sortedByOrders[0];
                  if (secondSlide) featuredSlides.push(secondSlide);

                  // Sort by mock community engagement
                  const sortedByEngagement = [...allArtworks].map((w, i) => ({
                    ...w,
                    views: 280 + (i * 97) % 300,
                    orders: 2 + (i * 2) % 8,
                    engagement: 94 + (i * 2) % 6,
                    featureReason: "Community Engagement Leader",
                    featureTag: "💬 COMMUNITY ACCLAIMED DESIGN",
                    featureMetric: `${94 + (i * 2) % 6}% Engagement`
                  })).sort((a, b) => b.engagement - a.engagement);

                  let thirdSlide = sortedByEngagement.find(item => !featuredSlides.some(s => s.id === item.id)) || sortedByEngagement[0];
                  if (thirdSlide) featuredSlides.push(thirdSlide);

                  const activeSlide = featuredSlides[carouselIndex % featuredSlides.length];

                  if (!activeSlide) return null;

                  return (
                    <div className="relative overflow-hidden border border-[#1A1A1A] bg-[#1A1A1A] text-[#F2EDE7] p-6 md:p-8 flex flex-col md:flex-row gap-6 items-center shadow-lg my-4 animate-fadeIn">
                      {/* Left/Right Navigation Arrows */}
                      <button 
                        onClick={() => setCarouselIndex(prev => (prev - 1 + featuredSlides.length) % featuredSlides.length)}
                        className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-black/40 hover:bg-black/80 border border-white/10 text-white rounded-none cursor-pointer z-10 transition duration-150"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setCarouselIndex(prev => (prev + 1) % featuredSlides.length)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-black/40 hover:bg-black/80 border border-white/10 text-white rounded-none cursor-pointer z-10 transition duration-150"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>

                      {/* Image Frame */}
                      <div className="w-full md:w-2/5 aspect-video md:aspect-[4/3] overflow-hidden bg-neutral-900 border border-white/10 shrink-0 relative">
                        <img 
                          src={activeSlide.imageUrl} 
                          alt={activeSlide.title} 
                          className="w-full h-full object-cover opacity-90 hover:scale-105 transition duration-500" 
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute top-2 left-2 bg-amber-500 text-black text-[7.5px] font-mono uppercase font-bold px-2 py-0.5 tracking-wider">
                          {activeSlide.featureReason}
                        </span>
                      </div>

                      {/* Info Details Panel */}
                      <div className="flex-1 space-y-3 relative text-left">
                        <span className="inline-block text-[8px] font-mono font-bold uppercase tracking-widest text-amber-400">
                          {activeSlide.featureTag}
                        </span>
                        <div>
                          <h3 className="font-serif text-xl md:text-2xl font-bold tracking-tight text-white leading-tight uppercase">
                            {activeSlide.title}
                          </h3>
                          <p className="text-xs text-white/75 mt-1">
                            By <span className="font-serif italic font-semibold hover:underline cursor-pointer" onClick={() => setSelectedArtistProfile(activeSlide.artist)}>{activeSlide.artist.name}</span> ({activeSlide.artist.department})
                          </p>
                        </div>
                        <p className="text-xs text-white/80 font-serif leading-relaxed line-clamp-2 md:line-clamp-3">
                          {activeSlide.description || "An exemplary thesis-exhibited masterwork displaying meticulous craftsmanship and original regional design motifs."}
                        </p>
                        
                        {/* Analytics Metric Badges */}
                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          <span className="text-[9px] font-mono uppercase tracking-wider px-2 py-1 bg-white/10 border border-white/10 text-white">
                            Status Rank: <strong className="text-amber-300 font-bold uppercase">{activeSlide.status || "new"}</strong>
                          </span>
                          <span className="text-[9px] font-mono uppercase tracking-wider px-2 py-1 bg-white/10 border border-white/10 text-white">
                            Community Score: <strong className="text-amber-300 font-bold">{activeSlide.featureMetric}</strong>
                          </span>
                        </div>

                        {/* Slide Dots Indicator */}
                        <div className="flex justify-start gap-1.5 pt-4">
                          {featuredSlides.map((_, dotIdx) => (
                            <button
                              key={dotIdx}
                              onClick={() => setCarouselIndex(dotIdx)}
                              className={`w-1.5 h-1.5 transition-all duration-300 ${carouselIndex % featuredSlides.length === dotIdx ? "bg-amber-400 w-4" : "bg-white/30 hover:bg-white/60"}`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Filtering Block */}
                <div className="bg-[#FBF9F6] p-5 border border-[#1A1A1A] space-y-4 shadow-sm">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#1A1A1A]/10">
                    <SlidersHorizontal className="w-4 h-4 text-[#1A1A1A]/60" />
                    <h3 className="text-[10px] font-bold uppercase tracking-wider font-mono">Filter Collection</h3>
                  </div>

                  <div className="grid sm:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Department Specialty</label>
                      <select
                        value={deptFilter}
                        onChange={(e) => setDeptFilter(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none font-mono focus:outline-none"
                      >
                        <option value="">All Departments</option>
                        {departments.map((dept) => (
                          <option key={dept} value={dept}>{dept}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Showcase Folder</label>
                      <select
                        value={workStatusFilter}
                        onChange={(e) => setWorkStatusFilter(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none font-mono focus:outline-none text-[#1A1A1A]"
                      >
                        <option value="all">All Showcase foldered work</option>
                        <option value="new">New Creations (Recent uploads)</option>
                        <option value="old">Old Creations (Past projects)</option>
                        <option value="archive">Archive Records (Research assets)</option>
                        <option value="draft">Drafts (In-progress concepts)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Creator Tenure</label>
                      <select
                        value={creatorTenureFilter}
                        onChange={(e) => setCreatorTenureFilter(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none font-mono focus:outline-none text-[#1A1A1A]"
                      >
                        <option value="all">All SABS Scholars & Masters</option>
                        <option value="new_users">New Student Scholars</option>
                        <option value="old_users">Established Masters (Alumni/Faculty)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Search query / Artist</label>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="e.g. Calligraphy, Abstract, Hala"
                          className="flex-1 px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none focus:outline-none"
                        />
                        <button
                          onClick={fetchProfiles}
                          className="px-3 py-2 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white text-[10px] font-bold uppercase tracking-wider rounded-none cursor-pointer border border-[#1A1A1A] transition"
                        >
                          <Search className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Main Content Loading/Grid */}
                {loadingProfiles ? (
                  <div className="text-center py-16 text-xs italic font-serif text-[#1A1A1A]/60 flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#1A1A1A]" /> Curation engine scanning SABS vaults...
                  </div>
                ) : profiles.length === 0 ? (
                  <div className="text-center py-16 bg-[#F9F7F4] border border-dashed border-[#1A1A1A] text-xs italic text-[#1A1A1A]/60 font-serif">
                    "No matching verified SABS artwork or talent found. Try broadening filters."
                  </div>
                ) : activeSubTab === "artworks" ? (
                  /* CURATED ARTWORKS GRID (SABS STYLE) */
                  filteredArtworks.length === 0 ? (
                    <div className="text-center py-16 bg-neutral-50 border border-dashed border-neutral-200 text-xs italic text-neutral-500 font-serif">
                      "No artwork pieces exhibited by matching filter criteria. Try broadening filters."
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
                      {filteredArtworks.map((work) => {
                        const isLiked = !!likedArtworks[work.id];
                        const priceStr = getArtPrice(work.title, work.id);
                        return (
                          <div key={work.id} className="group bg-white border border-[#1A1A1A]/10 hover:border-[#1A1A1A] transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md relative">
                            {/* Artwork Image */}
                            <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                              {/* Showcase & Creator Tenure Badges */}
                              <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
                                <span className="bg-[#1A1A1A] border border-white/10 text-white text-[7.5px] font-mono tracking-widest uppercase px-2 py-0.5 rounded-none shadow-sm font-bold">
                                  Folder: {work.status || "new"}
                                </span>
                                <span className={`${work.artist.role === "student" ? "bg-amber-500 text-black" : "bg-teal-600 text-white"} text-[7px] font-mono tracking-widest uppercase px-2 py-0.5 rounded-none font-bold shadow-sm self-start`}>
                                  {work.artist.role === "student" ? "Scholar" : "Master"}
                                </span>
                              </div>

                              <img
                                src={work.imageUrl}
                                alt={work.title}
                                onClick={() => {
                                  let pWorks = [];
                                  try {
                                    if (work.artist.portfolioWorks) {
                                      pWorks = typeof work.artist.portfolioWorks === "string" ? JSON.parse(work.artist.portfolioWorks) : work.artist.portfolioWorks;
                                    }
                                  } catch {
                                    pWorks = [work];
                                  }
                                  const foundIdx = pWorks.findIndex((item: any) => item.id === work.id);
                                  setActiveGalleryIndex(foundIdx >= 0 ? foundIdx : 0);
                                  setExternalGalleryList(pWorks);
                                }}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                                referrerPolicy="no-referrer"
                              />
                              {/* Absolute overlays */}
                              <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setLikedArtworks(prev => ({ ...prev, [work.id]: !prev[work.id] }));
                                  }}
                                  className={`p-1.5 rounded-full border border-neutral-300 shadow bg-white transition hover:scale-110 cursor-pointer ${isLiked ? "text-red-500" : "text-neutral-500 hover:text-red-500"}`}
                                >
                                  <Heart className="w-3.5 h-3.5" fill={isLiked ? "currentColor" : "none"} />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigator.clipboard.writeText(work.imageUrl || "");
                                    setIsCopiedId(work.id);
                                    setTimeout(() => setIsCopiedId(null), 2000);
                                  }}
                                  className="p-1.5 rounded-full border border-neutral-300 shadow bg-white text-neutral-500 hover:text-black transition hover:scale-110 cursor-pointer"
                                  title="Copy image link"
                                >
                                  {isCopiedId === work.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                              {/* Department Badge */}
                              <span className="absolute bottom-3 left-3 bg-[#1A1A1A] text-white text-[8px] font-mono tracking-widest uppercase px-2 py-0.5 rounded-none">
                                {work.artist.department}
                              </span>
                            </div>

                            {/* Details Row */}
                            <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                              <div>
                                <h4 
                                  onClick={() => {
                                    let pWorks = [];
                                    try {
                                      if (work.artist.portfolioWorks) {
                                        pWorks = typeof work.artist.portfolioWorks === "string" ? JSON.parse(work.artist.portfolioWorks) : work.artist.portfolioWorks;
                                      }
                                    } catch {
                                      pWorks = [work];
                                    }
                                    const foundIdx = pWorks.findIndex((item: any) => item.id === work.id);
                                    setActiveGalleryIndex(foundIdx >= 0 ? foundIdx : 0);
                                    setExternalGalleryList(pWorks);
                                  }}
                                  className="font-serif font-black text-sm tracking-tight text-neutral-900 uppercase cursor-pointer hover:underline"
                                >
                                  {work.title}
                                </h4>
                                
                                {/* Artist link with tiny circular photo */}
                                <div 
                                  onClick={() => setSelectedArtistProfile(work.artist)}
                                  className="flex items-center gap-1.5 mt-1 group/artist cursor-pointer"
                                >
                                  <div className="w-4 h-4 rounded-full overflow-hidden bg-neutral-200 border border-neutral-300">
                                    {work.artist.profilePic ? (
                                      <img src={work.artist.profilePic} alt={work.artist.name} className="w-full h-full object-cover" />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center font-serif text-[8px] font-bold">
                                        {work.artist.name.charAt(0)}
                                      </div>
                                    )}
                                  </div>
                                  <span className="text-xs font-sans text-neutral-600 group-hover/artist:text-black group-hover/artist:underline">
                                    {work.artist.name}
                                  </span>
                                </div>

                                <p className="text-[10px] text-neutral-400 font-mono uppercase tracking-wider mt-1">
                                  {work.description ? work.description.substring(0, 60) : "Original Painting"}
                                </p>
                              </div>

                              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between mt-auto">
                                <div>
                                  <span className="text-[8px] font-mono uppercase tracking-widest text-neutral-400 block">Est. Market Value</span>
                                  <span className="text-xs font-mono font-bold text-neutral-900">{priceStr}</span>
                                </div>
                                <button
                                  onClick={() => {
                                    setSelectedHiringUser(work.artist);
                                    setHiringMode("hire");
                                    setHiringProjectTitle(`Commission Proposal for artwork: "${work.title}"`);
                                    setHiringProjectBudget(priceStr);
                                    setHiringProposalSent(false);
                                  }}
                                  className="px-3 py-1 bg-[#1A1A1A] hover:bg-neutral-800 text-white font-mono text-[9px] uppercase tracking-wider transition rounded-none cursor-pointer"
                                >
                                  Acquire Original
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )
                ) : (
                  /* FEATURED ARTISTS DIRECTORY (FINE LIST) */
                  <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {profiles.map((p) => (
                      <div 
                        key={p.id} 
                        onClick={() => setSelectedArtistProfile(p)}
                        className="p-5 bg-[#FDFCFB] border border-[#1A1A1A]/10 hover:border-[#1A1A1A] rounded-none flex flex-col justify-between space-y-4 hover:shadow-lg transition-all duration-300 cursor-pointer relative group"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start gap-3">
                            <div className="w-12 h-12 rounded-full bg-[#F2EDE7] border border-[#1A1A1A]/15 overflow-hidden shrink-0 shadow-inner">
                              {p.profilePic ? (
                                <img src={p.profilePic} alt={p.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center font-serif font-black text-[#1A1A1A]">
                                  {p.name.charAt(0)}
                                </div>
                              )}
                            </div>
                            <div>
                              <h4 className="font-serif font-bold text-sm text-[#1A1A1A] leading-tight group-hover:underline">{p.name}</h4>
                              <span className="text-[9px] font-mono uppercase text-[#1A1A1A]/60 block mt-0.5">{p.department}</span>
                            </div>
                          </div>

                          <p className="text-xs font-serif text-[#1A1A1A]/70 line-clamp-2 italic">
                            {p.bio || "No biography details published."}
                          </p>

                          {/* Score badge indicators */}
                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#1A1A1A]/10 text-[10px] font-mono">
                            <div>
                              <span className="text-[#1A1A1A]/50 block uppercase text-[8px]">Creative Score</span>
                              <span className="font-bold">{p.creativeScore || 75}%</span>
                            </div>
                            <div>
                              <span className="text-[#1A1A1A]/50 block uppercase text-[8px]">Employability</span>
                              <span className="font-bold text-emerald-700">{p.employabilityScore || 70}%</span>
                            </div>
                          </div>

                          {/* Skill tags */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {p.skills ? (
                              p.skills.split(",").slice(0, 3).map((tag, idx) => (
                                <span key={idx} className="px-2 py-0.5 border border-[#1A1A1A]/10 bg-[#FDFCFB] text-neutral-600 text-[9px] font-mono">
                                  #{tag.trim()}
                                </span>
                              ))
                            ) : (
                              <span className="text-[9px] text-[#1A1A1A]/50 italic">No skills listed</span>
                            )}
                          </div>

                          {/* Miniature Creative Works Thumbnails */}
                          {(() => {
                            let pWorks = [];
                            try {
                              if (p.portfolioWorks) pWorks = typeof p.portfolioWorks === "string" ? JSON.parse(p.portfolioWorks) : p.portfolioWorks;
                            } catch {
                              pWorks = [];
                            }
                            if (!Array.isArray(pWorks) || pWorks.length === 0) return null;
                            return (
                              <div className="pt-2.5 border-t border-[#1A1A1A]/10 space-y-1">
                                <span className="text-[8px] font-mono text-[#1A1A1A]/50 uppercase tracking-widest block">Featured Artworks ({pWorks.length})</span>
                                <div className="flex flex-wrap gap-1.5">
                                  {pWorks.slice(0, 3).map((work: any, wIdx: number) => (
                                    <div 
                                      key={work.id || wIdx} 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveGalleryIndex(wIdx);
                                        setExternalGalleryList(pWorks);
                                      }}
                                      className="w-10 h-10 border border-[#1A1A1A]/20 overflow-hidden cursor-pointer hover:border-[#1A1A1A] hover:scale-105 transition-all duration-200 aspect-square shrink-0"
                                      title={`${work.title}${work.description ? ': ' + work.description : ''}`}
                                    >
                                      <img src={work.imageUrl} alt={work.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                    </div>
                                  ))}
                                  {pWorks.length > 3 && (
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveGalleryIndex(0);
                                        setExternalGalleryList(pWorks);
                                      }}
                                      className="w-10 h-10 border border-dashed border-[#1A1A1A]/30 flex items-center justify-center text-[9px] font-mono font-bold text-[#1A1A1A] hover:bg-[#F2EDE7] transition"
                                    >
                                      +{pWorks.length - 3}
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        <div className="pt-2 border-t border-[#1A1A1A]/10 flex justify-between items-center text-[10px] uppercase font-bold tracking-tight">
                          <span className="text-emerald-600 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            {p.availability}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedArtistProfile(p);
                            }}
                            className="px-2.5 py-1.5 bg-[#1A1A1A] hover:bg-[#1A1A1A]/80 text-white text-[9px] font-mono rounded-none uppercase cursor-pointer border border-[#1A1A1A] transition shadow"
                          >
                            View Portfolio
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* SABS MENTORSHIP & COUNSELING TAB */}
      {activeTab === "mentorship" && (
        <MentorshipHub currentUser={user} />
      )}

      {/* GALLERY POPUP MODAL */}
      <AnimatePresence>
        {activeGalleryIndex !== null && externalGalleryList && externalGalleryList[activeGalleryIndex] && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 md:p-8 backdrop-blur-md"
            onClick={() => {
              setActiveGalleryIndex(null);
              setExternalGalleryList(null);
            }}
          >
            {/* Close button */}
            <button
              onClick={() => {
                setActiveGalleryIndex(null);
                setExternalGalleryList(null);
              }}
              className="absolute top-4 right-4 z-50 p-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Container */}
            <div 
              className="relative max-w-5xl w-full h-full max-h-[85vh] bg-[#1A1A1A] border border-white/10 text-white flex flex-col md:flex-row overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Image viewport */}
              <div className="flex-grow flex items-center justify-center bg-black p-4 relative min-h-0">
                {externalGalleryList[activeGalleryIndex].mediaType === "video" ? (
                  <video 
                    src={externalGalleryList[activeGalleryIndex].imageUrl} 
                    controls
                    autoPlay
                    loop
                    className="max-w-full max-h-full object-contain select-none"
                  />
                ) : (
                  <img 
                    src={externalGalleryList[activeGalleryIndex].imageUrl} 
                    alt={externalGalleryList[activeGalleryIndex].title} 
                    className="max-w-full max-h-full object-contain select-none"
                    referrerPolicy="no-referrer"
                  />
                )}

                {/* Left/Right navigation buttons */}
                {externalGalleryList.length > 1 && (
                  <>
                    <button
                      onClick={() => {
                        setActiveGalleryIndex((prev) => 
                          prev !== null ? (prev - 1 + externalGalleryList.length) % externalGalleryList.length : null
                        );
                      }}
                      className="absolute left-4 p-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white transition cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        setActiveGalleryIndex((prev) => 
                          prev !== null ? (prev + 1) % externalGalleryList.length : null
                        );
                      }}
                      className="absolute right-4 p-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white transition cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Sidebar Info Section */}
              <div className="w-full md:w-80 bg-[#1A1A1A] p-6 border-t md:border-t-0 md:border-l border-white/10 flex flex-col justify-between shrink-0 font-sans">
                <div className="space-y-4">
                  <div>
                    <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest block">Exhibited Work Piece</span>
                    <h3 className="font-serif text-xl font-bold tracking-tight text-[#F2EDE7] mt-0.5">{externalGalleryList[activeGalleryIndex].title}</h3>
                  </div>

                  {externalGalleryList[activeGalleryIndex].description ? (
                    <div className="space-y-1.5">
                      <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest block">Description & Materials</span>
                      <p className="text-xs font-serif text-white/80 leading-relaxed italic">
                        "{externalGalleryList[activeGalleryIndex].description}"
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-white/40 italic font-serif">No custom curation details published for this piece.</p>
                  )}
                </div>

                <div className="pt-6 border-t border-white/5 space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-mono text-white/40">
                    <span>Exhibition Date:</span>
                    <span>{new Date(externalGalleryList[activeGalleryIndex].createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-mono text-white/40">
                    <span>Curation Index:</span>
                    <span className="font-bold text-[#F2EDE7]">{activeGalleryIndex + 1} of {externalGalleryList.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SABS Recruitment & Public Connection Modal */}
      <AnimatePresence>
        {selectedHiringUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm text-[#1A1A1A]"
            onClick={() => setSelectedHiringUser(null)}
          >
            <div 
              className="bg-[#FDFCFB] border border-[#1A1A1A] p-6 max-w-lg w-full rounded-none space-y-6 relative shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedHiringUser(null)}
                className="absolute top-4 right-4 p-1 bg-neutral-100 hover:bg-neutral-200 text-[#1A1A1A] border border-[#1A1A1A]/20 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-1.5">
                <span className="text-[9px] font-mono font-bold tracking-widest text-[#1A1A1A]/40 uppercase block">
                  Public Portal • Engage Creative Talent
                </span>
                <h3 className="font-serif text-2xl font-black text-[#1A1A1A] uppercase tracking-tight">
                  Engage {selectedHiringUser.name}
                </h3>
                <p className="text-[10px] font-mono text-indigo-600 uppercase tracking-widest">
                  Verified Scholar of {selectedHiringUser.department}
                </p>
              </div>

              {/* Dynamic Action selector or Form completion panel */}
              {hiringProposalSent ? (
                <div className="p-5 bg-emerald-50 border border-emerald-300 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto animate-bounce" />
                  <h4 className="font-serif font-bold text-sm text-emerald-800 uppercase tracking-wider">
                    Connection Request Posted Successfully!
                  </h4>
                  <p className="text-xs text-emerald-700 font-serif leading-relaxed italic max-w-sm mx-auto">
                    "Your invitation has been dispatched to {selectedHiringUser.name}. SABS university registrar has routed copies of this query to their inbox."
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedHiringUser(null)}
                    className="mt-2 px-4 py-1.5 bg-[#1A1A1A] text-white font-mono text-[9px] uppercase tracking-widest rounded-none hover:opacity-90 transition cursor-pointer"
                  >
                    Close Panel
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {!hiringMode ? (
                    <div className="grid grid-cols-1 gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setHiringMode("chat");
                          setHiringMessageText(`Hello ${selectedHiringUser.name}, I discovered your incredible work in the SABS portfolio directory and would love to collaborate.`);
                        }}
                        className="p-3 bg-[#F9F7F4] hover:bg-[#F2EDE7] border border-[#1A1A1A] text-left rounded-none transition flex items-center justify-between cursor-pointer group"
                      >
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wide">1. Instant Lounge Message</p>
                          <p className="text-[10px] text-gray-500 font-serif italic">Contact student directly regarding art curation.</p>
                        </div>
                        <Mail className="w-4 h-4 text-indigo-600 group-hover:translate-x-1 transition" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setHiringMode("interview");
                        }}
                        className="p-3 bg-[#F9F7F4] hover:bg-[#F2EDE7] border border-[#1A1A1A] text-left rounded-none transition flex items-center justify-between cursor-pointer group"
                      >
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wide">2. Schedule Portfolio Review</p>
                          <p className="text-[10px] text-gray-500 font-serif italic">Invite student for structured thesis defense review.</p>
                        </div>
                        <Video className="w-4 h-4 text-indigo-600 group-hover:translate-x-1 transition" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setHiringMode("hire");
                          setHiringProjectTitle("");
                          setHiringProjectBudget("");
                        }}
                        className="p-3 bg-[#F9F7F4] hover:bg-[#F2EDE7] border border-[#1A1A1A] text-left rounded-none transition flex items-center justify-between cursor-pointer group animate-pulse"
                      >
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">3. Commission Artwork Piece</p>
                          <p className="text-[10px] text-gray-500 font-serif italic">Submit a commercial project gig or purchase painting.</p>
                        </div>
                        <Sparkle className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition" />
                      </button>
                    </div>
                  ) : hiringMode === "chat" ? (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="block text-[9px] font-bold uppercase tracking-widest text-[#1A1A1A]/70">Your message to {selectedHiringUser.name}</label>
                        <textarea
                          value={hiringMessageText}
                          onChange={(e) => setHiringMessageText(e.target.value)}
                          className="w-full p-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none rounded-none h-24 resize-none font-serif"
                        />
                      </div>
                      <div className="flex gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => setHiringMode(null)}
                          className="px-3 py-1.5 border border-[#1A1A1A] text-[9px] font-mono uppercase tracking-widest cursor-pointer"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={() => setHiringProposalSent(true)}
                          className="px-4 py-1.5 bg-[#1A1A1A] text-white text-[9px] font-mono uppercase tracking-widest cursor-pointer hover:opacity-90 transition"
                        >
                          Send Message
                        </button>
                      </div>
                    </div>
                  ) : hiringMode === "interview" ? (
                    <div className="space-y-3">
                      <p className="text-xs font-serif leading-relaxed text-gray-600 italic">
                        Select a convenient virtual layout node for scheduling a thesis discussion or jury portfolio review.
                      </p>
                      <div className="p-3 bg-[#F2EDE7] border border-[#1A1A1A]/30 text-[10px] font-mono flex items-center justify-between">
                        <span>Lounge Layout Node:</span>
                        <span className="font-bold uppercase text-indigo-700">Zoom Secure Auditorium</span>
                      </div>
                      <div className="flex gap-2 justify-end pt-2">
                        <button
                          type="button"
                          onClick={() => setHiringMode(null)}
                          className="px-3 py-1.5 border border-[#1A1A1A] text-[9px] font-mono uppercase tracking-widest cursor-pointer"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={() => setHiringProposalSent(true)}
                          className="px-4 py-1.5 bg-[#1A1A1A] text-white text-[9px] font-mono uppercase tracking-widest cursor-pointer hover:opacity-90 transition"
                        >
                          Generate Meet Invitation
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="block text-[9px] font-bold uppercase tracking-widest text-[#1A1A1A]/70">Project / Painting Commission Name</label>
                        <input
                          type="text"
                          value={hiringProjectTitle}
                          onChange={(e) => setHiringProjectTitle(e.target.value)}
                          placeholder="e.g. Calligraphy Landscape Canvas Painting"
                          className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none rounded-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[9px] font-bold uppercase tracking-widest text-[#1A1A1A]/70">Proposed Budget (PKR / USD)</label>
                        <input
                          type="text"
                          value={hiringProjectBudget}
                          onChange={(e) => setHiringProjectBudget(e.target.value)}
                          placeholder="e.g. RS. 25,000"
                          className="w-full px-3 py-2 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none rounded-none"
                        />
                      </div>

                      <div className="flex gap-2 justify-end pt-2">
                        <button
                          type="button"
                          onClick={() => setHiringMode(null)}
                          className="px-3 py-1.5 border border-[#1A1A1A] text-[9px] font-mono uppercase tracking-widest cursor-pointer"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          disabled={!hiringProjectTitle.trim()}
                          onClick={() => setHiringProposalSent(true)}
                          className="px-4 py-1.5 bg-[#1A1A1A] disabled:opacity-50 text-white text-[9px] font-mono uppercase tracking-widest cursor-pointer hover:opacity-90 transition"
                        >
                          Submit Offer Proposal
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
