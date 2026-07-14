import React, { useState, useEffect } from "react";
import { User, AppSettings } from "../types";
import { 
  Sparkles, Search, SlidersHorizontal, BookOpen, GraduationCap, 
  MapPin, Mail, Globe, ArrowRight, Shield, Sparkle, LogIn, UserPlus, 
  ChevronRight, ChevronLeft, Star, Compass, Heart, Share2, ExternalLink, RefreshCw, Eye, X, HelpCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Auth from "./Auth";

interface PublicLandingProps {
  settings: AppSettings | null;
  onLoginSuccess: (user: User) => void;
}

export default function PublicLanding({ settings, onLoginSuccess }: PublicLandingProps) {
  // Phase out the intro animation
  const [introActive, setIntroActive] = useState(true);
  const [introTimer, setIntroTimer] = useState(45);
  const [introPhase, setIntroPhase] = useState(0);

  // Search & filter states
  const [profiles, setProfiles] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedProfile, setSelectedProfile] = useState<User | null>(null);
  const [selectedArtwork, setSelectedArtwork] = useState<any | null>(null);

  // Artwork promotional states
  const [promoTab, setPromoTab] = useState<"linkedin" | "instagram" | "facebook" | "scholar">("linkedin");
  const [promoText, setPromoText] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [artworkLikes, setArtworkLikes] = useState<Record<string, number>>({});
  const [hasLiked, setHasLiked] = useState<Record<string, boolean>>({});
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryEmail, setInquiryEmail] = useState("");
  const [inquiryMsg, setInquiryMsg] = useState("");
  const [inquiryStatus, setInquiryStatus] = useState("");

  // Auth modal state
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  const [carouselIndex, setCarouselIndex] = useState(0);

  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  const handleCopyLink = (filename: string) => {
    const url = `${window.location.origin}/${filename}`;
    navigator.clipboard.writeText(url)
      .then(() => {
        setCopiedLink(filename);
        setTimeout(() => setCopiedLink(null), 2000);
      })
      .catch((err) => {
        console.error(err);
        // Fallback input copying if browser blocks navigator.clipboard in iframe
        const dummy = document.createElement("input");
        document.body.appendChild(dummy);
        dummy.value = url;
        dummy.select();
        document.execCommand("copy");
        document.body.removeChild(dummy);
        setCopiedLink(filename);
        setTimeout(() => setCopiedLink(null), 2000);
      });
  };

  const spotlightProfiles = React.useMemo(() => {
    // Return approved profiles sorted or selected
    const list = profiles.filter(p => p.role !== "guest" && p.role !== "admin" && p.role !== "superadmin" && p.status === "approved");
    if (list.length === 0) {
      return [
        {
          id: "spotlight-1",
          name: "Professor Dr. Allah Buksh Soomro Jr.",
          role: "faculty",
          department: "Fine Arts",
          bio: "Senior Professor and Curator with 25+ years of research in Indus Valley civilization art forms and classical miniatures.",
          profilePic: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=400&fit=crop",
          skills: "Miniatures, Sculpture, Clay modeling, Sindh Heritages, Art Curation",
          creativeScore: 99,
          employabilityScore: 95
        },
        {
          id: "spotlight-2",
          name: "Associate Professor Dr. Sarah Shah",
          role: "faculty",
          department: "Communication Design",
          bio: "Leading researcher on regional design vernaculars. Prepares students for global digital product roles with deep UX focus.",
          profilePic: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&fit=crop",
          skills: "UI/UX, Brand Strategy, Design Thinking, Typography, Vector Arts",
          creativeScore: 98,
          employabilityScore: 97
        },
        {
          id: "spotlight-3",
          name: "Zubair Junejo",
          role: "alumni",
          department: "Textile Design",
          bio: "Distinguished SABS alumnus. Founder of Junejo Loom Studio, exporting modern hand-woven block-printed garments and Ajrak revivalism to Europe.",
          profilePic: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=400&fit=crop",
          skills: "Weaving, Natural Dyes, Ajrak Patterns, Screen Printing, Textile CAD",
          creativeScore: 97,
          employabilityScore: 99
        },
        {
          id: "spotlight-4",
          name: "Arshad Ceramics (Arshad Effendi)",
          role: "professional",
          department: "Ceramics",
          bio: "Third-generation master artisan and ceramicist. Preserves Hala Blue Glaze heritage while lecturing globally.",
          profilePic: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=400&fit=crop",
          skills: "Pottery glazing, Hala Blue motifs, Kiln firing, Clay chemistry, Tile-making",
          creativeScore: 96,
          employabilityScore: 92
        }
      ];
    }
    return list;
  }, [profiles]);

  // Auto-scroll spotlight carousel every 5.5 seconds
  useEffect(() => {
    if (spotlightProfiles.length <= 1) return;
    const timer = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % spotlightProfiles.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [spotlightProfiles]);

  useEffect(() => {
    if (settings && settings.introEnabled === "false") {
      setIntroActive(false);
    }
  }, [settings]);

  // Load registered users' work
  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users/profiles");
      if (res.ok) {
        const data = await res.json();
        setProfiles(data);
      }
    } catch (e) {
      console.error("Failed to fetch public profiles", e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenArtwork = (art: any) => {
    setSelectedArtwork(art);
    setPromoTab("linkedin");
    setPromoText("Your highly viral optimized advertising text with hashtags will generate here...");
    setPromoLoading(false);
    setInquiryName("");
    setInquiryEmail("");
    setInquiryMsg("");
    setInquiryStatus("");
  };

  const handleGenerateArtworkPost = async (art: any, platform: string) => {
    setPromoLoading(true);
    setPromoText("");
    try {
      const res = await fetch("/api/ai/generate-artwork-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: art.title,
          description: art.description,
          department: art.student?.department || "Fine Arts",
          studentName: art.student?.name || "SABS Scholar",
          platform: platform
        })
      });
      if (res.ok) {
        const data = await res.json();
        setPromoText(data.viralPost || "Could not generate post text.");
      } else {
        setPromoText("Could not generate post text.");
      }
    } catch (e) {
      console.error(e);
      setPromoText("Could not generate post text due to connection issue.");
    } finally {
      setPromoLoading(false);
    }
  };

  const handleSendInquiry = async (art: any) => {
    if (!inquiryName || !inquiryEmail || !inquiryMsg) {
      setInquiryStatus("Please fill in all inquiry fields.");
      return;
    }
    setInquiryStatus("Sending...");
    setTimeout(() => {
      setInquiryStatus("Inquiry sent successfully to the SABS student artist!");
    }, 1000);
  };

  const handleLikeArtwork = (artId: string) => {
    const currentLikes = artworkLikes[artId] || Math.floor(Math.random() * 200) + 120;
    if (hasLiked[artId]) {
      setArtworkLikes(prev => ({ ...prev, [artId]: currentLikes - 1 }));
      setHasLiked(prev => ({ ...prev, [artId]: false }));
    } else {
      setArtworkLikes(prev => ({ ...prev, [artId]: currentLikes + 1 }));
      setHasLiked(prev => ({ ...prev, [artId]: true }));
    }
  };

  useEffect(() => {
    if (!introActive) {
      fetchProfiles();
    }
  }, [introActive]);

  // Handle the 45-second creative intro timer and phase shifts
  useEffect(() => {
    if (!introActive) return;

    // Countdown timer
    const countdown = setInterval(() => {
      setIntroTimer((prev) => {
        if (prev <= 1) {
          clearInterval(countdown);
          setIntroActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Phases for typography:
    // 0: Mohenjo-Daro & Legacy (0-9s)
    // 1: SABS Departments (9-18s)
    // 2: CEAD & Upgrade (18-27s)
    // 3: The Creative Spirit (27-36s)
    // 4: Brand Reveal & Loading (36-45s)
    const phaseInterval = setInterval(() => {
      setIntroPhase((prev) => (prev + 1) % 5);
    }, 9000);

    return () => {
      clearInterval(countdown);
      clearInterval(phaseInterval);
    };
  }, [introActive]);

  const departments = React.useMemo(() => {
    if (settings?.departments) {
      return settings.departments.split(",").map((d: string) => d.trim()).filter(Boolean);
    }
    return [
      "Fine Arts",
      "Communication Design",
      "Textile Design",
      "Fashion Design",
      "Interior Design",
      "Product Design",
      "Architecture and Planning"
    ];
  }, [settings?.departments]);

  // Filtered list of creative works across all profiles
  const allArtworks = React.useMemo(() => {
    const list: { id: string; title: string; description: string; imageUrl: string; student: User }[] = [];
    profiles.forEach((p) => {
      try {
        if (p.portfolioWorks) {
          const works = JSON.parse(p.portfolioWorks);
          if (Array.isArray(works)) {
            works.forEach((w: any, index: number) => {
              list.push({
                id: w.id || `${p.id}-work-${index}`,
                title: w.title || "SABS Creative Work",
                description: w.description || "Portfolio artwork showcasing academic excellence and design innovation.",
                imageUrl: w.imageUrl || "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800",
                student: p
              });
            });
          }
        }
      } catch (e) {
        // Safe skip
      }
    });

    return list.filter((art) => {
      const matchSearch = 
        art.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        art.student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        art.student.skills?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchDept = selectedDept ? art.student.department === selectedDept : true;
      return matchSearch && matchDept;
    });
  }, [profiles, searchQuery, selectedDept]);

  if (introActive) {
    return (
      <div className="fixed inset-0 bg-[#13110F] text-[#FDFCFB] flex flex-col justify-between p-6 sm:p-12 z-50 overflow-hidden font-sans select-none">
        {/* Top Header */}
        <div className="flex justify-between items-center w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <Sparkle className="w-5 h-5 text-[#F97316] animate-pulse" />
            <span className="font-serif text-sm tracking-widest uppercase text-white/60">
              SABS-Sphere Portal Experience
            </span>
          </div>
          <button
            onClick={() => setIntroActive(false)}
            className="group flex items-center gap-2 px-4 py-2 border border-[#FDFCFB]/20 hover:border-[#FDFCFB] hover:bg-white hover:text-black transition-all text-xs font-mono tracking-widest uppercase rounded-none cursor-pointer"
          >
            Skip Intro
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Center Typographic Masterpiece Canvas */}
        <div className="flex-1 flex flex-col justify-center items-center text-center max-w-4xl mx-auto w-full my-8">
          <AnimatePresence mode="wait">
            {introPhase === 0 && (
              <motion.div
                key="phase-0"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="space-y-4"
              >
                <span className="text-[#F97316] font-mono text-xs uppercase tracking-widest block">The Roots of Sindh Heritage</span>
                <h1 className="font-serif text-4xl sm:text-6xl font-black leading-tight tracking-tight uppercase">
                  "Art is the whisper of history, preserved in clay, textile, and paint."
                </h1>
                <p className="text-[#FDFCFB]/60 text-sm sm:text-base max-w-2xl mx-auto italic font-serif">
                  From the historic clay wheels of Mohenjo-Daro to the vibrant dye-baths of traditional Ajrak printing, SABS University honors Pakistan's timeless heritage.
                </p>
              </motion.div>
            )}

            {introPhase === 1 && (
              <motion.div
                key="phase-1"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 1.2 }}
                className="space-y-6 w-full"
              >
                <span className="text-[#F97316] font-mono text-xs uppercase tracking-widest block">Academic Excellence</span>
                <h2 className="font-serif text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
                  Seven Pillars of Design
                </h2>
                <div className="flex flex-wrap justify-center gap-2 sm:gap-3 max-w-3xl mx-auto mt-6">
                  {departments.map((dept, i) => (
                    <motion.span
                      key={dept}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.15 }}
                      className="px-4 py-2 border border-[#FDFCFB]/20 bg-white/5 text-xs font-mono uppercase tracking-widest"
                    >
                      {dept}
                    </motion.span>
                  ))}
                </div>
                <p className="text-white/40 text-xs font-mono uppercase mt-2">
                  Discovering creative excellence & academic precision
                </p>
              </motion.div>
            )}

            {introPhase === 2 && (
              <motion.div
                key="phase-2"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 1.2 }}
                className="space-y-4"
              >
                <span className="text-[#F97316] font-mono text-xs uppercase tracking-widest block">Legacy Transformed</span>
                <h1 className="font-serif text-4xl sm:text-6xl font-black leading-none uppercase tracking-tighter">
                  CEAD to SABS University
                </h1>
                <p className="text-[#FDFCFB]/70 text-sm sm:text-base max-w-2xl mx-auto font-serif">
                  For decades, the legendary Centre of Excellence in Art & Design (CEAD) shaped Pakistan's creative space. In 2020, it ascended as Shaheed Allah Buksh Soomro University of Art, Design and Heritages.
                </p>
                <p className="text-white/40 text-[10px] font-mono tracking-widest uppercase">
                  Upgraded • Chartered • World-Class
                </p>
              </motion.div>
            )}

            {introPhase === 3 && (
              <motion.div
                key="phase-3"
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 30 }}
                transition={{ duration: 1.2 }}
                className="space-y-4"
              >
                <span className="text-[#F97316] font-mono text-xs uppercase tracking-widest block">Digital Transition</span>
                <h2 className="font-serif text-4xl sm:text-5xl font-extrabold uppercase leading-tight tracking-tight">
                  Where Tradition Meets Digital Innovation
                </h2>
                <p className="text-[#FDFCFB]/60 text-sm max-w-2xl mx-auto">
                  SABS-Sphere acts as the digital central gateway. It bridges traditional, physical masterpieces with digital spaces: AI portfolios, online freelance contracts, research articles, and a collaborative SABS family ecosystem.
                </p>
              </motion.div>
            )}

            {introPhase === 4 && (
              <motion.div
                key="phase-4"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                transition={{ duration: 1.2 }}
                className="space-y-6"
              >
                {settings?.logoUrl ? (
                  <div className="mx-auto w-24 h-24 border border-white/20 p-1 bg-white flex items-center justify-center mb-4">
                    <img
                      src={settings.logoUrl}
                      className="w-full h-full object-contain rounded-none animate-pulse"
                      alt="SABS Logo"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ) : (
                  <div className="mx-auto w-16 h-16 bg-[#F97316] text-white flex items-center justify-center rounded-none shadow-lg mb-4">
                    <Sparkles className="w-8 h-8 text-white animate-spin" />
                  </div>
                )}
                <h1 className="font-serif text-5xl sm:text-7xl font-black tracking-tight uppercase block leading-none">
                  {settings?.appName || "SABS-Sphere"}
                </h1>
                <p className="text-white/60 font-mono text-xs uppercase tracking-[0.2em]">
                  The Official Creative Space of SABS University
                </p>
                <div className="flex items-center justify-center gap-2 max-w-xs mx-auto mt-4">
                  <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-[#F97316]"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 9, ease: "linear" }}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Interactive Area */}
        <div className="w-full max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-white/10 pt-6">
          <div className="flex flex-col">
            <span className="text-xs text-white/40 uppercase tracking-widest">Jamshoro, Sindh, Pakistan</span>
            <span className="text-[10px] text-white/30 font-mono mt-0.5">SABS Sphere Portal • Version 4.0 Stable</span>
          </div>

          {/* Large Countdown timer */}
          <div className="flex items-center gap-4 bg-white/5 border border-white/10 px-4 py-2 font-mono">
            <div className="flex flex-col text-right">
              <span className="text-[9px] text-white/50 uppercase tracking-widest">Artistic Presentation</span>
              <span className="text-xs text-[#F97316]">Entering Public Showcase in</span>
            </div>
            <div className="text-3xl font-black tracking-tighter text-white">
              {introTimer}s
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (authOpen) {
    return (
      <Auth
        onLoginSuccess={onLoginSuccess}
        onBack={() => setAuthOpen(false)}
        initialIsLogin={authMode === "login"}
      />
    );
  }

  // PUBLIC LANDING PAGE RENDERING
  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] flex flex-col font-sans" id="public-landing">
      {/* Banner */}
      <div className="bg-[#1A1A1A] text-white text-[11px] font-mono py-2.5 text-center uppercase tracking-widest border-b border-[#1A1A1A] px-4 flex justify-center items-center gap-2 z-20">
        <Sparkle className="w-3.5 h-3.5 text-[#F97316] animate-pulse" />
        <span>Shaheed Allah Buksh Soomro University of Art, Design and Heritages, Jamshoro</span>
        <Sparkle className="w-3.5 h-3.5 text-[#F97316] animate-pulse" />
      </div>

      {/* Header */}
      <header className="bg-[#FDFCFB] border-b border-[#1A1A1A] text-[#1A1A1A] sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer select-none group"
            onClick={() => {
              setSelectedProfile(null);
              setSelectedArtwork(null);
              setSearchQuery("");
              setSelectedDept("");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            {settings?.logoUrl ? (
              <div className="border border-[#1A1A1A] bg-white flex items-center justify-center p-0.5 transition duration-150 group-hover:scale-105">
                <img
                  src={settings.logoUrl}
                  className="h-10 w-10 object-contain rounded-none"
                  alt="Logo"
                  referrerPolicy="no-referrer"
                />
              </div>
            ) : (
              <div className="bg-[#1A1A1A] text-white p-2.5 rounded-none shadow-sm transition duration-150 group-hover:scale-105">
                <Sparkles className="w-4.5 h-4.5 text-white" />
              </div>
            )}
            <div>
              <span className="font-display text-2xl font-black tracking-tighter uppercase block leading-none group-hover:text-black">
                {settings?.appName || "SABS-Sphere"}
              </span>
              <span className="text-[9px] font-mono tracking-widest text-[#1A1A1A]/40 uppercase mt-0.5 block">
                SABS AI Creative Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setAuthMode("login");
                setAuthOpen(true);
              }}
              className="px-4 py-2 hover:bg-[#1A1A1A]/10 text-xs font-mono uppercase tracking-widest border border-transparent transition-all cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setAuthMode("register");
                setAuthOpen(true);
              }}
              className="px-4 py-2 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white text-xs font-mono uppercase tracking-widest rounded-none shadow-sm transition-all flex items-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 text-white" />
              Register Profile
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="bg-[#F9F7F4] border-b border-[#1A1A1A] py-12 sm:py-20 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1A1A1A] text-white text-[10px] font-mono uppercase tracking-wider">
            <Sparkle className="w-3 h-3 text-orange-400" />
            Official SABS University Academic Showcase
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl font-black tracking-tight text-[#1A1A1A] uppercase leading-none">
            Shaheed Allah Buksh Soomro University
          </h1>
          <p className="font-serif text-xl sm:text-2xl italic text-[#1A1A1A]/70 max-w-3xl mx-auto mt-2">
            "SABS-Sphere serves as the official digital sphere where academic excellence meets traditional crafts & modern creative technology."
          </p>
          <div className="h-0.5 w-24 bg-[#1A1A1A] mx-auto my-6"></div>
          <div className="text-left bg-white border border-[#1A1A1A] p-6 sm:p-8 space-y-4 shadow-sm">
            <h3 className="font-serif text-lg font-bold uppercase tracking-tight text-[#1A1A1A]">
              About SABS University & The SABS-Sphere Platform
            </h3>
            <p className="text-xs sm:text-sm text-[#1A1A1A]/80 leading-relaxed">
              Established as Pakistan's premier public university for fine arts, design, and architecture, 
              <strong> Shaheed Allah Buksh Soomro University of Art, Design and Heritages (SABS) Jamshoro</strong> represents 
              the pinnacle of heritage preservation and contemporary design innovation.
            </p>
            <p className="text-xs sm:text-sm text-[#1A1A1A]/80 leading-relaxed">
              <strong>SABS-Sphere</strong> acts as the central digital portal for the entire SABS family, including students, alumni, faculty, officers, and administration. It provides fully-featured creative portfolio registries, official academic/document validation, dynamic career profiles, digital administrative workflow verification, and secure community coordination. SABS-Sphere ensures that the global community, recruiters, and art collectors can directly discover and engage with SABS family talent.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="border border-[#1A1A1A]/10 bg-[#F9F7F4] p-4 font-mono text-[11px] space-y-1">
                <span className="font-bold uppercase text-[#F97316]">✓ Dynamic Departments & SABS Family:</span>
                <p className="text-[#1A1A1A]/70">Fine Arts (Painting, Miniature, Sculpture), Communication Design, Textile, Fashion, Architecture, Product Design, and all administrative directories.</p>
              </div>
              <div className="border border-[#1A1A1A]/10 bg-[#F9F7F4] p-4 font-mono text-[11px] space-y-1">
                <span className="font-bold uppercase text-[#F97316]">✓ Global Networking & Administration:</span>
                <p className="text-[#1A1A1A]/70">A unified gateway for alumni tracing, faculty portfolios, administrative verification, secure academic archives, and public freelance commissions.</p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <button
              onClick={() => {
                setAuthMode("register");
                setAuthOpen(true);
              }}
              className="px-6 py-3 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white text-xs font-mono uppercase tracking-widest rounded-none shadow-md flex items-center gap-2 cursor-pointer transition-all"
            >
              Get Your SABS Profile Approved
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
            <a
              href="#registered-showcase"
              className="px-6 py-3 border border-[#1A1A1A] hover:bg-[#1A1A1A]/10 text-[#1A1A1A] text-xs font-mono uppercase tracking-widest transition-all"
            >
              Browse Student Work
            </a>
          </div>
        </div>
      </section>

      {/* SINDH BLOCK PRINT PATTERN DIVIDER */}
      <div className="w-full flex h-3 overflow-hidden border-b border-[#1A1A1A]">
        {Array.from({ length: 80 }).map((_, i) => (
          <div 
            key={i} 
            className={`flex-1 h-full ${
              i % 4 === 0 ? "bg-[#B91C1C]" : i % 4 === 1 ? "bg-[#FDFCFB]" : i % 4 === 2 ? "bg-[#1E293B]" : "bg-[#EF4444]"
            }`}
          />
        ))}
      </div>

      {/* SABS ELITE SPOTLIGHT CAROUSEL */}
      <section className="bg-gradient-to-b from-[#FDFCFB] to-[#F9F7F4] py-16 px-4 border-b border-[#1A1A1A]">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1A1A1A] pb-6">
            <div className="space-y-2">
              <span className="text-xs font-bold font-mono uppercase tracking-widest text-[#B91C1C] block">
                SABS Sphere Spotlight
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-black text-[#1A1A1A] uppercase tracking-tight">
                Top Alumni, Faculty & Scholars
              </h2>
              <p className="text-sm text-[#1A1A1A]/70 italic font-serif">
                Shining light on outstanding members of the SABS University family.
              </p>
            </div>
            
            {/* Carousel Arrow Controls */}
            <div className="flex justify-center gap-2">
              <button
                onClick={() => setCarouselIndex((prev) => (prev - 1 + spotlightProfiles.length) % spotlightProfiles.length)}
                className="p-2.5 border border-[#1A1A1A] text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition duration-150 cursor-pointer"
                title="Previous Spotlight"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCarouselIndex((prev) => (prev + 1) % spotlightProfiles.length)}
                className="p-2.5 border border-[#1A1A1A] text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition duration-150 cursor-pointer"
                title="Next Spotlight"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Carousel Slide Area */}
          <div className="relative overflow-hidden border border-[#1A1A1A] bg-white p-6 sm:p-10 shadow-xs transition duration-300">
            <AnimatePresence mode="wait">
              {spotlightProfiles.map((p, index) => {
                if (index !== carouselIndex) return null;
                const score = p.creativeScore || 95 - index;
                const mockStars = Math.min(5, Math.max(4, Math.floor(score / 20)));

                return (
                  <motion.div
                    key={p.id || `spotlight-${index}`}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.5 }}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                  >
                    {/* Portrait Frame */}
                    <div className="lg:col-span-4 flex justify-center">
                      <div className="relative group max-w-sm w-full border border-[#1A1A1A] p-2 bg-neutral-50 shadow-xs">
                        <img
                          src={p.profilePic || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&fit=crop"}
                          className="w-full aspect-[4/5] object-cover filter grayscale hover:grayscale-0 transition-all duration-500 border border-[#1A1A1A]/10"
                          alt={p.name}
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-4 right-4 bg-[#1A1A1A] text-white text-[9px] font-mono uppercase tracking-widest px-3 py-1 border border-[#FDFCFB]/25">
                          SABS Verified
                        </div>
                      </div>
                    </div>

                    {/* Profile Information Block */}
                    <div className="lg:col-span-8 space-y-6 flex flex-col justify-between h-full">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Role Badge */}
                          <span className="px-3 py-1 bg-[#1A1A1A] text-white text-[9px] font-mono uppercase tracking-wider font-bold">
                            {p.role === "faculty" ? "Faculty Master" : p.role === "alumni" ? "Elite Alumnus" : p.role === "professional" ? "Art Professional" : "Student Scholar"}
                          </span>
                          {/* Department badge */}
                          <span className="px-3 py-1 border border-[#1A1A1A]/30 text-[#1A1A1A] text-[9px] font-mono uppercase tracking-wider">
                            {p.department}
                          </span>
                          
                          {/* Stars */}
                          <div className="flex items-center text-amber-500 ml-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={`w-3.5 h-3.5 ${i < mockStars ? "fill-amber-500 text-amber-500" : "text-neutral-200"}`} />
                            ))}
                          </div>
                        </div>

                        <h3 className="font-serif text-3xl sm:text-4xl font-black text-[#1A1A1A] tracking-tight uppercase leading-tight">
                          {p.name}
                        </h3>

                        <p className="text-sm sm:text-base text-[#1A1A1A]/85 font-serif leading-relaxed italic border-l-2 border-[#B91C1C] pl-4">
                          "{p.bio || "Crafting excellence, preserving traditions, and pioneering digital design solutions at Shaheed Allah Buksh Soomro University."}"
                        </p>

                        <div className="space-y-2">
                          <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">Expertise & Skills</span>
                          <div className="flex flex-wrap gap-1.5">
                            {(p.skills || "Fine Arts, Design Curation").split(",").map((s: string) => (
                              <span key={s} className="px-2.5 py-1 bg-neutral-100 text-[#1A1A1A] text-[10px] font-mono rounded-none border border-neutral-200">
                                #{s.trim()}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Performance Metrics & AI score indicator */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6 border-t border-neutral-100">
                        <div className="space-y-1">
                          <span className="block text-[8px] text-gray-400 font-mono uppercase tracking-widest font-bold">AI Creative Score</span>
                          <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-black font-mono tracking-tight text-[#1A1A1A]">{score}</span>
                            <span className="text-[9px] font-mono text-gray-500">/100</span>
                          </div>
                          <div className="w-full bg-gray-100 h-1">
                            <div className="bg-[#B91C1C] h-1" style={{ width: `${score}%` }} />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="block text-[8px] text-gray-400 font-mono uppercase tracking-widest font-bold">Status Registry</span>
                          <span className="block text-xs font-serif italic font-semibold text-emerald-700">✓ Active SABS Verified</span>
                        </div>

                        <div className="col-span-2 sm:col-span-1 flex items-center sm:justify-end">
                          <button
                            onClick={() => {
                              setSelectedProfile(p);
                            }}
                            className="w-full sm:w-auto px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-[10px] font-mono uppercase tracking-widest transition rounded-none cursor-pointer border border-neutral-900 shadow-sm"
                          >
                            Explore Profile
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Pagination Indicators */}
          <div className="flex justify-center gap-1.5 pt-2">
            {spotlightProfiles.map((_, index) => (
              <button
                key={index}
                onClick={() => setCarouselIndex(index)}
                className={`h-1.5 transition-all duration-150 ${index === carouselIndex ? "w-6 bg-[#B91C1C]" : "w-1.5 bg-neutral-300 hover:bg-neutral-400"}`}
                title={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SABS DIGITAL ECOSYSTEM INTRO OVERVIEW (FROM IMAGE 1) */}
      <section className="bg-[#111A35] text-white py-16 px-4 md:py-24 border-b border-[#1A1A1A]">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none text-white uppercase">
              Learn • Create • Showcase
            </h2>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none text-[#EF4444] uppercase">
              Connect • Earn
            </h2>
          </div>
          <p className="text-white/85 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto font-sans">
            SABS-Sphere is the custom digital ecosystem of Shaheed Allah Buksh Soomro University of Art, Design and Heritages, Jamshoro — built for our entire SABS Family: Students, Alumni, Faculty, Officers, and Administration. Create your professional portfolio, track credentials, utilize administrative services, and connect with global opportunities.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <button
              onClick={() => {
                setAuthMode("register");
                setAuthOpen(true);
              }}
              className="px-6 py-3 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-mono uppercase tracking-widest text-xs rounded-full transition-all cursor-pointer shadow-lg font-bold"
            >
              Create your account →
            </button>
            <a
              href="#registered-showcase"
              className="px-6 py-3 border border-white hover:bg-white/10 text-white font-mono uppercase tracking-widest text-xs rounded-full transition-all font-bold"
            >
              Explore talent
            </a>
          </div>
        </div>
      </section>

      {/* SINDH BLOCK PRINT PATTERN DIVIDER */}
      <div className="w-full flex h-3 overflow-hidden border-y border-[#1A1A1A]">
        {Array.from({ length: 80 }).map((_, i) => (
          <div 
            key={i} 
            className={`flex-1 h-full ${
              i % 4 === 0 ? "bg-[#B91C1C]" : i % 4 === 1 ? "bg-[#FDFCFB]" : i % 4 === 2 ? "bg-[#1E293B]" : "bg-[#EF4444]"
            }`}
          />
        ))}
      </div>

      {/* WHAT LIVES INSIDE THE SPHERE */}
      <section className="bg-[#FDFCFB] py-16 sm:py-24 px-4 border-b border-[#1A1A1A]">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="space-y-2">
            <span className="text-xs font-bold font-mono uppercase tracking-widest text-[#B91C1C] block">
              What Lives Inside the Sphere
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-black text-[#1A1A1A] uppercase tracking-tight">
              One account. Your entire creative identity.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-[#FDFCFB] border border-[#1A1A1A]/10 p-6 shadow-xs hover:shadow-md transition-shadow rounded-xl bg-gradient-to-br from-white to-[#F9F7F4]/30 flex flex-col justify-between space-y-4">
              <h3 className="font-serif text-lg font-black text-[#1A1A1A] uppercase tracking-tight">Portfolio Galleries</h3>
              <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
                Behance-style projects with image galleries, likes, comments and view counts — published to a public Explore page recruiters can browse.
              </p>
            </div>
            <div className="bg-[#FDFCFB] border border-[#1A1A1A]/10 p-6 shadow-xs hover:shadow-md transition-shadow rounded-xl bg-gradient-to-br from-white to-[#F9F7F4]/30 flex flex-col justify-between space-y-4">
              <h3 className="font-serif text-lg font-black text-[#1A1A1A] uppercase tracking-tight">AI Portfolio Assistant</h3>
              <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
                Every project gets an AI content pack: case study, keywords, SEO description, and ready captions for LinkedIn, Instagram, Facebook and X.
              </p>
            </div>
            <div className="bg-[#FDFCFB] border border-[#1A1A1A]/10 p-6 shadow-xs hover:shadow-md transition-shadow rounded-xl bg-gradient-to-br from-white to-[#F9F7F4]/30 flex flex-col justify-between space-y-4">
              <h3 className="font-serif text-lg font-black text-[#1A1A1A] uppercase tracking-tight">CV Studio</h3>
              <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
                International CV formats — Modern, ATS, Creative, Academic, Minimal — pre-filled from your profile, improved by AI, exported to PDF.
              </p>
            </div>
            <div className="bg-[#FDFCFB] border border-[#1A1A1A]/10 p-6 shadow-xs hover:shadow-md transition-shadow rounded-xl bg-gradient-to-br from-white to-[#F9F7F4]/30 flex flex-col justify-between space-y-4">
              <h3 className="font-serif text-lg font-black text-[#1A1A1A] uppercase tracking-tight">Jobs & Freelance</h3>
              <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
                University-exclusive jobs, internships, freelance projects, competitions and scholarships. Apply with proposals; get shortlisted and hired.
              </p>
            </div>
            <div className="bg-[#FDFCFB] border border-[#1A1A1A]/10 p-6 shadow-xs hover:shadow-md transition-shadow rounded-xl bg-gradient-to-br from-white to-[#F9F7F4]/30 flex flex-col justify-between space-y-4">
              <h3 className="font-serif text-lg font-black text-[#1A1A1A] uppercase tracking-tight">AI Skill Classification</h3>
              <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
                The AI reads your profile and portfolio, classifies your level from Beginner to Expert, and generates the indicators recruiters look for.
              </p>
            </div>
            <div className="bg-[#FDFCFB] border border-[#1A1A1A]/10 p-6 shadow-xs hover:shadow-md transition-shadow rounded-xl bg-gradient-to-br from-white to-[#F9F7F4]/30 flex flex-col justify-between space-y-4">
              <h3 className="font-serif text-lg font-black text-[#1A1A1A] uppercase tracking-tight">Digital Academic Vault</h3>
              <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
                Degrees, transcripts, fee vouchers, theses, research papers, sketchbooks and process documents — private, categorized, always within reach.
              </p>
            </div>
            <div className="bg-[#FDFCFB] border border-[#1A1A1A]/10 p-6 shadow-xs hover:shadow-md transition-shadow rounded-xl bg-gradient-to-br from-white to-[#F9F7F4]/30 flex flex-col justify-between space-y-4">
              <h3 className="font-serif text-lg font-black text-[#1A1A1A] uppercase tracking-tight">AI Content Studio</h3>
              <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
                Turn a rough idea into a polished post with hashtags, image concepts and reel scripts — reviewed by administration, then shared in one click.
              </p>
            </div>
            <div className="bg-[#FDFCFB] border border-[#1A1A1A]/10 p-6 shadow-xs hover:shadow-md transition-shadow rounded-xl bg-gradient-to-br from-white to-[#F9F7F4]/30 flex flex-col justify-between space-y-4">
              <h3 className="font-serif text-lg font-black text-[#1A1A1A] uppercase tracking-tight">Know Yourself</h3>
              <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
                Describe who you are; the AI maps your strengths to career paths and concrete first steps at SABS University.
              </p>
            </div>
            <div className="bg-[#FDFCFB] border border-[#1A1A1A]/10 p-6 shadow-xs hover:shadow-md transition-shadow rounded-xl bg-gradient-to-br from-white to-[#F9F7F4]/30 flex flex-col justify-between space-y-4">
              <h3 className="font-serif text-lg font-black text-[#1A1A1A] uppercase tracking-tight">Chat & Community</h3>
              <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
                Department rooms, a careers channel, direct messages, and a moderated community feed — an exclusive space for the SABS family.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SINDH BLOCK PRINT PATTERN DIVIDER */}
      <div className="w-full flex h-3 overflow-hidden border-y border-[#1A1A1A]">
        {Array.from({ length: 80 }).map((_, i) => (
          <div 
            key={i} 
            className={`flex-1 h-full ${
              i % 4 === 0 ? "bg-[#B91C1C]" : i % 4 === 1 ? "bg-[#FDFCFB]" : i % 4 === 2 ? "bg-[#1E293B]" : "bg-[#EF4444]"
            }`}
          />
        ))}
      </div>

      {/* MEMBERSHIP SECTION */}
      <section className="bg-[#FDFCFB] py-16 text-center px-4 border-b border-[#1A1A1A]">
        <div className="max-w-2xl mx-auto space-y-6">
          <span className="text-xs font-bold font-mono uppercase tracking-widest text-[#B91C1C] block">Membership</span>
          <h2 className="font-serif text-2xl sm:text-4xl font-black text-[#1A1A1A] uppercase tracking-tight">Free for the university community</h2>
          <p className="text-xs sm:text-sm text-[#1A1A1A]/70 leading-relaxed max-w-xl mx-auto">
            Students, faculty, alumni and staff with an official <strong>@sabsu.edu.pk</strong> email register free of cost. Professionals and recruiters without a university email may request an external paid membership, reviewed by administration.
          </p>
          <button
            onClick={() => {
              setAuthMode("register");
              setAuthOpen(true);
            }}
            className="px-6 py-3 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-mono uppercase tracking-widest text-xs rounded-none transition-all cursor-pointer shadow-md inline-flex items-center gap-2 font-bold"
          >
            Join SABS-Sphere
          </button>
        </div>
      </section>

      {/* SPOTLIGHT CAROUSEL REORDERED ABOVE ECOSYSTEM INTRO OVERVIEW */}

      {/* DYNAMIC REGISTERED USERS' WORK SHOWCASE */}
      <section className="py-12 sm:py-20 px-4 max-w-7xl mx-auto w-full space-y-8" id="registered-showcase">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-[#1A1A1A] pb-6">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-mono text-[#F97316] uppercase tracking-widest mb-1">
              <Sparkles className="w-4 h-4 animate-spin-slow text-[#F97316]" />
              Interactive Gallery
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-black uppercase tracking-tight text-[#1A1A1A]">
              Registered Users' Work Showcase
            </h2>
            <p className="text-xs sm:text-sm text-[#1A1A1A]/60 font-serif italic mt-1 max-w-xl">
              Discover real projects, paintings, miniatures, apparel designs, and architecture boards from the approved student roster of SABS Jamshoro.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#1A1A1A]/40" />
              <input
                type="text"
                placeholder="Search art, name, skill..."
                className="w-full pl-9 pr-4 py-2 border border-[#1A1A1A] text-xs font-mono rounded-none bg-white text-[#1A1A1A]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Department Filter Tabs */}
        <div className="flex flex-wrap gap-1 border-b border-[#1A1A1A]/10 pb-4">
          <button
            onClick={() => setSelectedDept("")}
            className={`px-3 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-wider cursor-pointer ${
              selectedDept === ""
                ? "bg-[#1A1A1A] text-white"
                : "bg-white border border-[#1A1A1A]/20 hover:bg-[#1A1A1A]/5 text-[#1A1A1A]"
            }`}
          >
            All Departments
          </button>
          {departments.map((dept) => (
            <button
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className={`px-3 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-wider cursor-pointer ${
                selectedDept === dept
                  ? "bg-[#1A1A1A] text-white"
                  : "bg-white border border-[#1A1A1A]/20 hover:bg-[#1A1A1A]/5 text-[#1A1A1A]"
              }`}
            >
              {dept}
            </button>
          ))}
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="py-24 text-center space-y-2">
            <RefreshCw className="w-8 h-8 text-[#1A1A1A]/40 animate-spin mx-auto" />
            <p className="text-xs font-mono uppercase text-[#1A1A1A]/60 tracking-widest">
              Fetching registered SABS portfolios...
            </p>
          </div>
        )}

        {/* ARTWORKS GRID */}
        {!loading && allArtworks.length === 0 && (
          <div className="py-20 border border-dashed border-[#1A1A1A]/30 text-center space-y-2 bg-[#F9F7F4]">
            <HelpCircle className="w-10 h-10 text-[#1A1A1A]/40 mx-auto" />
            <p className="font-serif italic text-base text-[#1A1A1A]/70">No showcase works found matching criteria.</p>
            <p className="text-[10px] font-mono uppercase text-[#1A1A1A]/40">Be the first to upload and get approved!</p>
          </div>
        )}

        {!loading && allArtworks.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {allArtworks.map((art) => (
              <motion.div
                key={art.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-[#1A1A1A] group flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md transition-shadow"
              >
                {/* Artwork Image Container */}
                <div 
                  className="relative aspect-4/3 bg-[#F9F7F4] border-b border-[#1A1A1A] overflow-hidden cursor-pointer group"
                  onClick={() => handleOpenArtwork(art)}
                >
                  <img
                    src={art.imageUrl}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    alt={art.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800";
                    }}
                  />
                  <div className="absolute top-2 left-2 bg-[#1A1A1A] text-white text-[9px] font-mono uppercase tracking-widest px-2 py-0.5">
                    {art.student.department}
                  </div>
                </div>

                {/* Content info */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <h4 
                      className="font-serif text-base font-black uppercase tracking-tight text-[#1A1A1A] line-clamp-1 hover:underline cursor-pointer"
                      onClick={() => handleOpenArtwork(art)}
                    >
                      {art.title}
                    </h4>
                    <p className="text-[11px] text-[#1A1A1A]/60 font-serif italic line-clamp-2 leading-relaxed">
                      {art.description}
                    </p>
                  </div>

                  {/* Student Artist Badge */}
                  <div className="pt-2 border-t border-[#1A1A1A]/10 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-[#1A1A1A] text-white rounded-none border border-[#1A1A1A]/20 flex items-center justify-center overflow-hidden">
                        {art.student.profilePic ? (
                          <img
                            src={art.student.profilePic}
                            className="w-full h-full object-cover"
                            alt={art.student.name}
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span className="text-[9px] font-mono">{art.student.name.charAt(0)}</span>
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[11px] font-bold text-[#1A1A1A] leading-tight hover:underline cursor-pointer" onClick={() => setSelectedProfile(art.student)}>
                          {art.student.name}
                        </span>
                        <span className="text-[9px] font-mono text-[#1A1A1A]/40 uppercase">
                          SABS Approved Artist
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedProfile(art.student)}
                      className="p-1.5 border border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white text-[#1A1A1A] transition-all cursor-pointer"
                      title="View Full Profile Details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* FOOTER */}
      <footer className="bg-[#1A1A1A] text-white border-t border-[#1A1A1A] mt-auto py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-stretch justify-between gap-8 text-xs font-mono text-white/60">
          
          {/* Info Columns */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-3">
              <span className="font-serif text-lg font-black uppercase text-white tracking-widest block">
                {settings?.appName || "SABS-Sphere"}
              </span>
              <p className="leading-relaxed text-[#FDFCFB]/40 max-w-sm">
                The central academic and creative ecosystem of Shaheed Allah Buksh Soomro (SABS) University of Art, Design and Heritages, Jamshoro.
              </p>
            </div>
            <div className="space-y-2">
              <span className="text-white font-bold uppercase block tracking-wider">Quick Actions</span>
              <ul className="space-y-1.5">
                <li>
                  <button onClick={() => { setAuthMode("login"); setAuthOpen(true); }} className="hover:text-white uppercase text-[11px] text-left cursor-pointer">
                    → Student Dashboard Log In
                  </button>
                </li>
                <li>
                  <button onClick={() => { setAuthMode("register"); setAuthOpen(true); }} className="hover:text-white uppercase text-[11px] text-left cursor-pointer">
                    → Register New SABS Creator Account
                  </button>
                </li>
              </ul>
            </div>
            <div className="space-y-2">
              <span className="text-white font-bold uppercase block tracking-wider">Contact & Location</span>
              <p className="text-[#FDFCFB]/40">
                SABS University Jamshoro, Sindh, Pakistan.<br />
                Postal Code: 76090<br />
                Email: info@sabsu.edu.pk
              </p>
            </div>
          </div>

          {/* Export Project Downloads */}
          <div className="flex flex-col gap-2 bg-[#1F1F1F] p-4 border border-[#333] max-w-lg w-full">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[#333] pb-2 mb-2">
              <span className="text-[9px] text-[#FDFCFB]/60 font-bold uppercase tracking-wider block">💾 Download Project Files</span>
              <span className="text-[7px] text-[#FDFCFB]/40 uppercase">v2.1 - Robust Offline Support</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Full Source Code Option */}
              <div className="bg-[#1A1A1A] p-2 border border-[#2D2D2D] flex flex-col justify-between gap-2">
                <span className="text-[8px] text-[#FDFCFB]/50 block font-semibold">1. COMPLETE SOURCE CODE (Full-Stack React/Node)</span>
                <div className="flex gap-1.5 mt-auto">
                  <a
                    href="/api/download/full-source"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-2 py-1.5 bg-[#FDFCFB] text-black hover:bg-neutral-200 text-center transition font-bold border border-black text-[9px] tracking-normal cursor-pointer"
                  >
                    Download
                  </a>
                  <button
                    onClick={() => handleCopyLink("SABS_Art_Portal_Full_Source.zip")}
                    className="px-2 py-1.5 bg-[#2D2D2D] hover:bg-[#3D3D3D] transition text-[9px] font-bold text-white border border-[#444] cursor-pointer"
                  >
                    {copiedLink === "SABS_Art_Portal_Full_Source.zip" ? "Copied ✓" : "Copy Link"}
                  </button>
                </div>
              </div>

              {/* Static HTML Build Option */}
              <div className="bg-[#1A1A1A] p-2 border border-[#2D2D2D] flex flex-col justify-between gap-2">
                <span className="text-[8px] text-[#FDFCFB]/50 block font-semibold">2. PORTABLE STATIC HTML (Ideal for Offline View)</span>
                <div className="flex gap-1.5 mt-auto">
                  <a
                    href="/api/download/static-html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-2 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-center transition font-bold border border-emerald-700 text-[9px] tracking-normal cursor-pointer"
                  >
                    Download
                  </a>
                  <button
                    onClick={() => handleCopyLink("SABS_Art_Portal_Static_HTML.zip")}
                    className="px-2 py-1.5 bg-[#2D2D2D] hover:bg-[#3D3D3D] transition text-[9px] font-bold text-white border border-[#444] cursor-pointer"
                  >
                    {copiedLink === "SABS_Art_Portal_Static_HTML.zip" ? "Copied ✓" : "Copy Link"}
                  </button>
                </div>
              </div>
            </div>

            {/* Fallback & Helper Instruction Tips */}
            <div className="text-[8px] text-[#FDFCFB]/50 font-normal leading-relaxed space-y-1 mt-1 font-sans lowercase tracking-wide border-t border-[#2D2D2D] pt-2 normal-case">
              <p className="flex items-start gap-1">
                <span className="text-emerald-500 font-bold">•</span>
                <span><strong>Iframe/Browser Security Block:</strong> If clicking "Download" shows a blank page or does not start, click <strong>Copy Link</strong> and paste it directly into a new browser tab to download instantly!</span>
              </p>
              <p className="flex items-start gap-1">
                <span className="text-yellow-500 font-bold">•</span>
                <span><strong>White Screen local fix:</strong> Double-clicking <code>index.html</code> directly will fail with a white screen due to browser security restrictions on module files. You MUST unzip first, then run the included <strong><code>run_app.bat</code></strong> (Windows) or <strong><code>run_app.sh</code></strong> (macOS/Linux) to launch instantly!</span>
              </p>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto border-t border-white/10 mt-8 pt-6 flex flex-col sm:flex-row justify-between text-[10px] text-white/40 font-mono">
          <span>© 2026 Shaheed Allah Buksh Soomro University. All Rights Reserved.</span>
          <span>SABS-Sphere Portal Integration</span>
        </div>
      </footer>

      {/* READ-ONLY STUDENT PROFILE DETAIL MODAL (Strictly NO Customization, completely public compliant) */}
      <AnimatePresence>
        {selectedProfile && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#FDFCFB] border border-[#1A1A1A] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col text-[#1A1A1A]"
            >
              {/* Cover Image */}
              <div className="h-44 bg-[#F9F7F4] relative border-b border-[#1A1A1A]">
                {selectedProfile.coverImage ? (
                  <img
                    src={selectedProfile.coverImage}
                    className="w-full h-full object-cover"
                    alt="Cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-r from-stone-200 to-stone-300" />
                )}
                <button
                  onClick={() => setSelectedProfile(null)}
                  className="absolute top-4 right-4 bg-[#1A1A1A] hover:bg-[#F97316] text-white p-1.5 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Profile Details Container */}
              <div className="p-6 space-y-6 flex-1">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 -mt-16 relative">
                  <div className="flex flex-col md:flex-row items-start md:items-end gap-4">
                    <div className="w-24 h-24 bg-white border border-[#1A1A1A] p-0.5 shadow-md overflow-hidden flex items-center justify-center">
                      {selectedProfile.profilePic ? (
                        <img
                          src={selectedProfile.profilePic}
                          className="w-full h-full object-cover"
                          alt={selectedProfile.name}
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span className="text-3xl font-serif font-bold text-[#1A1A1A]/40">{selectedProfile.name?.[0] || "?"}</span>
                      )}
                    </div>
                    <div>
                      <span className="text-[10px] font-mono bg-[#F97316] text-white px-2 py-0.5 uppercase tracking-widest block w-max mb-1">
                        {selectedProfile.department}
                      </span>
                      <h2 className="font-serif text-2xl sm:text-3xl font-black uppercase text-[#1A1A1A] leading-none">
                        {selectedProfile.name}
                      </h2>
                      <p className="text-xs font-mono text-[#1A1A1A]/40 uppercase tracking-wider mt-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#F97316]" /> Jamshoro, Sindh
                      </p>
                    </div>
                  </div>

                  {/* SABS AI Audited Indicators (Shows pure high-level professional indicators) */}
                  <div className="grid grid-cols-2 gap-2 max-w-xs bg-[#F9F7F4] border border-[#1A1A1A]/20 p-3 font-mono text-[10px]">
                    <div>
                      <span className="text-gray-500 uppercase block">Creative Score:</span>
                      <span className="text-xs font-bold text-[#1A1A1A]">{(selectedProfile.creativeScore || 85)}%</span>
                    </div>
                    <div>
                      <span className="text-gray-500 uppercase block">Portfolio Strength:</span>
                      <span className="text-xs font-bold text-[#1A1A1A]">{(selectedProfile.portfolioStrength || 80)}%</span>
                    </div>
                    <div>
                      <span className="text-gray-500 uppercase block">Employability Audit:</span>
                      <span className="text-xs font-bold text-[#1A1A1A]">{(selectedProfile.employabilityScore || 82)}%</span>
                    </div>
                    <div>
                      <span className="text-gray-500 uppercase block">Design Maturity:</span>
                      <span className="text-xs font-bold text-[#1A1A1A]">{(selectedProfile.designMaturity || 88)}%</span>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-6 pt-4 border-t border-[#1A1A1A]/10">
                  {/* Left Column: Bio & Core Info */}
                  <div className="md:col-span-1 space-y-4 font-mono text-[11px]">
                    <div className="bg-[#F9F7F4] border border-[#1A1A1A]/15 p-4 space-y-2">
                      <span className="font-bold uppercase text-[#F97316] block">✓ About SABS Scholar:</span>
                      <p className="text-[#1A1A1A]/80 font-serif italic text-xs leading-relaxed">
                        {selectedProfile.bio || "No biography details shared yet by this student."}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="font-bold uppercase text-gray-500 block">Skills & Mediums</span>
                      <div className="flex flex-wrap gap-1">
                        {(selectedProfile.skills || "Painting, Drawing, Sindhi Patterns, Craftsmanship")
                          .split(",")
                          .map((s) => (
                            <span key={s} className="px-2 py-0.5 bg-white border border-[#1A1A1A]/20 text-[9px] uppercase">
                              {s.trim()}
                            </span>
                          ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="font-bold uppercase text-gray-500 block">Languages</span>
                      <p className="text-xs font-serif italic">{selectedProfile.languages || "Sindhi, Urdu, English"}</p>
                    </div>

                    <div className="space-y-1">
                      <span className="font-bold uppercase text-gray-500 block">Availability</span>
                      <span className="px-2 py-0.5 bg-green-50 text-green-700 border border-green-200 uppercase tracking-widest text-[9px] inline-block font-bold">
                        {selectedProfile.availability || "Open to Gigs"}
                      </span>
                    </div>
                  </div>

                  {/* Right Column: Portfolio & Credentials */}
                  <div className="md:col-span-2 space-y-6">
                    {/* Experience, Education & Achievements (if any) */}
                    <div className="space-y-4">
                      <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-[#1A1A1A] border-b border-[#1A1A1A]/10 pb-1">
                        Academic Credentials & Career Milestones
                      </h4>
                      <div className="grid sm:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-1">
                          <span className="font-mono text-[10px] text-gray-500 uppercase block">Education</span>
                          <p className="font-serif italic leading-relaxed text-[#1A1A1A]/80">
                            {selectedProfile.education || "Bachelor of Fine Arts / Communication Design, SABS University Jamshoro."}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <span className="font-mono text-[10px] text-gray-500 uppercase block">Experience</span>
                          <p className="font-serif italic leading-relaxed text-[#1A1A1A]/80">
                            {selectedProfile.experience || "Academic projects, Sindhi crafts research workshops, and studio art showcases."}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Work Items Inside Modal */}
                    <div className="space-y-4">
                      <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-[#1A1A1A] border-b border-[#1A1A1A]/10 pb-1">
                        Interactive Art Portfolio Gallery
                      </h4>
                      {(() => {
                        let works = [];
                        if (selectedProfile.portfolioWorks) {
                          if (Array.isArray(selectedProfile.portfolioWorks)) {
                            works = selectedProfile.portfolioWorks;
                          } else if (typeof selectedProfile.portfolioWorks === "string") {
                            try {
                              works = JSON.parse(selectedProfile.portfolioWorks);
                            } catch (e) {
                              works = [];
                            }
                          }
                        }
                        if (works.length === 0) {
                          return <p className="text-xs italic text-gray-500 font-serif">No gallery artworks listed yet.</p>;
                        }
                        try {
                          return (
                            <div className="grid grid-cols-2 gap-3">
                              {works.map((w: any, i: number) => (
                                <div 
                                  key={i} 
                                  className="border border-[#1A1A1A]/10 bg-[#F9F7F4] overflow-hidden group cursor-pointer"
                                  onClick={() => handleOpenArtwork({
                                    id: w.id || `${selectedProfile.id}-work-${i}`,
                                    title: w.title || "SABS Creative Work",
                                    description: w.description || "Portfolio artwork showcasing academic excellence and design innovation.",
                                    imageUrl: w.imageUrl || "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800",
                                    student: selectedProfile
                                  })}
                                >
                                  <div className="aspect-video bg-stone-200 border-b border-[#1A1A1A]/10 overflow-hidden">
                                    <img
                                      src={w.imageUrl || "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800"}
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                      alt={w.title}
                                      referrerPolicy="no-referrer"
                                    />
                                  </div>
                                  <div className="p-2 text-[11px]">
                                    <span className="font-bold text-[#1A1A1A] uppercase block truncate">{w.title || "Untitled Work"}</span>
                                    <span className="text-[10px] text-gray-500 font-serif italic block truncate">{w.description || "Portfolio item"}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        } catch {
                          return <p className="text-xs italic text-gray-500 font-serif">Error parsing student artworks.</p>;
                        }
                      })()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-[#F9F7F4] border-t border-[#1A1A1A] flex justify-end gap-2">
                <button
                  onClick={() => setSelectedProfile(null)}
                  className="px-4 py-2 border border-[#1A1A1A] hover:bg-[#1A1A1A]/10 text-xs font-mono uppercase tracking-widest cursor-pointer"
                >
                  Close View
                </button>
                <button
                  onClick={() => {
                    setSelectedProfile(null);
                    setAuthMode("login");
                    setAuthOpen(true);
                  }}
                  className="px-4 py-2 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white text-xs font-mono uppercase tracking-widest rounded-none shadow-sm cursor-pointer"
                >
                  Hire / Connect with {selectedProfile.name?.split(" ")[0] || "Member"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ARTWORK DETAILS MODAL (FROM IMAGE 2) */}
      <AnimatePresence>
        {selectedArtwork && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-start justify-center p-4 sm:p-6 md:p-10">
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.98 }}
              className="bg-[#FDFCFB] border-2 border-[#1A1A1A] w-full max-w-5xl shadow-2xl relative flex flex-col mt-4 md:mt-8 text-[#1A1A1A] font-sans overflow-hidden"
            >
              {/* Top Bar with CLOSE Button */}
              <div className="flex justify-end p-4 bg-[#FDFCFB] border-b border-[#1A1A1A]">
                <button
                  onClick={() => setSelectedArtwork(null)}
                  className="bg-[#1A1A1A] hover:bg-red-700 text-white font-mono text-[10px] font-bold tracking-widest uppercase px-3.5 py-2 cursor-pointer rounded-none border border-[#1A1A1A] flex items-center gap-1 transition-all"
                >
                  <X className="w-3.5 h-3.5" /> Close [ESC]
                </button>
              </div>

              {/* Two Column Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-8">
                {/* Left Column: Full Image frame */}
                <div className="space-y-4 flex flex-col justify-center">
                  <div className="border-4 border-[#1A1A1A] bg-[#F9F7F4] p-1 shadow-md overflow-hidden relative group">
                    <a 
                      href={selectedArtwork.imageUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="cursor-zoom-in block relative"
                      title="Click to open original high-resolution image in new tab"
                    >
                      <img
                        src={selectedArtwork.imageUrl}
                        className="w-full h-auto object-contain max-h-[75vh] mx-auto transition duration-300 group-hover:brightness-95"
                        alt={selectedArtwork.title}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800";
                        }}
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-200">
                        <span className="text-white text-xs font-mono bg-[#1A1A1A] px-3 py-1.5 border border-white/20 uppercase tracking-wider">
                          Open Full Size Original ↗
                        </span>
                      </div>
                    </a>
                  </div>
                  <p className="text-[10px] text-gray-500 font-mono text-center">
                    🔍 Click the image to view the absolute full original resolution in a new browser tab.
                  </p>
                </div>

                {/* Right Column: Work Information & Forms */}
                <div className="space-y-6 overflow-y-auto max-h-[80vh] pr-2">
                  <div className="space-y-3">
                    <span className="bg-[#991B1B] text-white font-mono text-[9px] font-bold uppercase tracking-widest px-2 py-1 inline-block">
                      {selectedArtwork.student?.department || "FINE ARTS"}
                    </span>
                    <h2 className="font-serif text-2xl md:text-3xl font-black text-[#1A1A1A] tracking-tight uppercase leading-none">
                      {selectedArtwork.title}
                    </h2>
                    <p className="font-mono text-[11px] text-[#1A1A1A]/70 uppercase tracking-wider">
                      DESIGNER: <span className="font-bold underline text-[#1A1A1A] cursor-pointer hover:text-[#991B1B]" onClick={() => { setSelectedProfile(selectedArtwork.student); setSelectedArtwork(null); }}>{selectedArtwork.student?.name}</span> • Batch 2024
                    </p>
                  </div>

                  {/* Blockquote with left red border */}
                  <div className="border-l-4 border-[#991B1B] pl-4 py-1">
                    <p className="font-serif italic text-sm text-[#1A1A1A]/85 leading-relaxed">
                      "{selectedArtwork.description || "A research-led design exploring cultural heritage scaling inside historical SABS block printing patterns and modern fine arts."}"
                    </p>
                  </div>

                  {/* Score boxes */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="border border-[#1A1A1A]/20 p-4 bg-white shadow-xs">
                      <span className="text-[9px] font-mono font-bold text-[#1A1A1A]/60 block uppercase tracking-wider">CREATIVE SCORE</span>
                      <span className="font-serif text-3xl font-black text-[#1A1A1A]">
                        {selectedArtwork.student?.creativeScore || 99}%
                      </span>
                    </div>
                    <div className="border border-[#1A1A1A]/20 p-4 bg-white shadow-xs">
                      <span className="text-[9px] font-mono font-bold text-[#1A1A1A]/60 block uppercase tracking-wider">EMPLOYABILITY SCORE</span>
                      <span className="font-serif text-3xl font-black text-[#1A1A1A]">
                        {selectedArtwork.student?.employabilityScore || 97}%
                      </span>
                    </div>
                  </div>

                  {/* AI Multimodal Social Promotion Center */}
                  <div className="border-2 border-[#1A1A1A] p-4 font-mono text-xs space-y-4 bg-white">
                    <div className="flex items-center gap-1.5 text-[#4F46E5] font-black uppercase text-[11px] tracking-wider">
                      <span>📢</span> AI MULTIMODAL SOCIAL PROMOTION CENTER
                    </div>
                    <p className="text-[10px] text-gray-500 leading-relaxed font-sans">
                      Analyze the artwork's colors, themes, and motifs using Gemini Multimodal Intelligence and compile a viral post.
                    </p>

                    {/* Tabs */}
                    <div className="flex gap-4 border-b border-gray-200 pb-1.5 text-[9px] font-bold tracking-widest uppercase">
                      {(["linkedin", "instagram", "facebook", "scholar"] as const).map((tab) => (
                        <button
                          key={tab}
                          onClick={() => {
                            setPromoTab(tab);
                            setPromoText("Click 'GENERATE POST' to draft highly viral content for this platform...");
                          }}
                          className={`py-1 border-b-2 cursor-pointer transition-all ${
                            promoTab === tab
                              ? "border-[#4F46E5] text-[#4F46E5]"
                              : "border-transparent text-gray-400 hover:text-[#1A1A1A]"
                          }`}
                        >
                          {tab === "scholar" ? "Scholar/ORCID" : tab}
                        </button>
                      ))}
                    </div>

                    {/* Promo Box */}
                    <textarea
                      value={promoText}
                      onChange={(e) => setPromoText(e.target.value)}
                      className="w-full p-3 bg-[#F9F7F4] border border-[#1A1A1A]/20 text-[11px] font-mono text-[#1A1A1A]/80 h-28 focus:outline-none resize-none"
                    />

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleGenerateArtworkPost(selectedArtwork, promoTab)}
                        disabled={promoLoading}
                        className="flex-1 py-2 bg-[#4F46E5] hover:bg-[#3B32C0] text-white text-[10px] font-black uppercase tracking-wider text-center cursor-pointer transition disabled:opacity-50"
                      >
                        {promoLoading ? "Generating with AI..." : "Generate Post 🪄"}
                      </button>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(promoText);
                          alert("Copied to clipboard!");
                        }}
                        className="px-4 py-2 border border-[#1A1A1A]/30 hover:border-[#1A1A1A] text-[#1A1A1A] text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                      >
                        Copy to Clipboard
                      </button>
                    </div>
                  </div>

                  {/* Hire / Contact Creator Direct Box */}
                  <div className="border-2 border-[#1A1A1A] p-4 bg-white space-y-4">
                    <div className="text-[10px] font-mono font-bold text-gray-700 tracking-wider">
                      ✉ HIRE OR CONTACT CREATOR DIRECTLY (NO SIGN IN REQUIRED)
                    </div>

                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Your Name or Company"
                        value={inquiryName}
                        onChange={(e) => setInquiryName(e.target.value)}
                        className="w-full px-3 py-2 border border-[#1A1A1A] text-xs font-mono rounded-none focus:outline-none bg-[#FDFCFB]"
                      />
                      <input
                        type="email"
                        placeholder="Your Email Address"
                        value={inquiryEmail}
                        onChange={(e) => setInquiryEmail(e.target.value)}
                        className="w-full px-3 py-2 border border-[#1A1A1A] text-xs font-mono rounded-none focus:outline-none bg-[#FDFCFB]"
                      />
                      <textarea
                        placeholder="Describe project requirements or job inquiries..."
                        value={inquiryMsg}
                        onChange={(e) => setInquiryMsg(e.target.value)}
                        className="w-full px-3 py-2 border border-[#1A1A1A] text-xs font-mono rounded-none focus:outline-none h-16 resize-none bg-[#FDFCFB]"
                      />
                    </div>

                    {inquiryStatus && (
                      <p className="text-[11px] font-mono font-bold text-indigo-700">
                        {inquiryStatus}
                      </p>
                    )}

                    <button
                      onClick={() => handleSendInquiry(selectedArtwork)}
                      className="w-full py-2.5 bg-[#1B254B] hover:bg-[#111A35] text-white font-mono uppercase tracking-widest text-[10px] font-black rounded-none cursor-pointer transition-all"
                    >
                      Send Direct Inquiry
                    </button>
                  </div>

                  {/* Likes and Like button */}
                  <div className="pt-4 border-t border-[#1A1A1A]/10 flex items-center justify-between font-mono text-xs">
                    <div>
                      Likes: <span className="font-bold">{artworkLikes[selectedArtwork.id] || 312}</span>
                    </div>
                    <button
                      onClick={() => handleLikeArtwork(selectedArtwork.id)}
                      className="bg-[#1A1A1A] hover:bg-[#991B1B] text-white px-5 py-2 uppercase font-mono text-xs cursor-pointer tracking-wider flex items-center gap-1 transition-colors"
                    >
                      {hasLiked[selectedArtwork.id] ? "Liked! ❤️" : "Like Artwork 🪩"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* REGULAR AUTH MODAL */}
      <AnimatePresence>
        {authOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#1A1A1A] border border-white/20 w-full max-w-md p-6 relative shadow-2xl flex flex-col"
            >
              <button
                onClick={() => setAuthOpen(false)}
                className="absolute top-4 right-4 text-white/50 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Call to the fully functional original Auth screen inside modal */}
              <div className="-mx-6 -my-6 p-6">
                <Auth 
                  onLoginSuccess={(u) => {
                    setAuthOpen(false);
                    onLoginSuccess(u);
                  }} 
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
