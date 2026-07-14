import React, { useState, useEffect } from "react";
import { User, AppSettings } from "./types";
import Auth from "./components/Auth";
import PublicLanding from "./components/PublicLanding";
import KnowYourself from "./components/KnowYourself";
import DocumentVault from "./components/DocumentVault";
import ContentAutomator from "./components/ContentAutomator";
import CommunityFeed from "./components/CommunityFeed";
import ChatLounge from "./components/ChatLounge";
import AdminPanel from "./components/AdminPanel";
import UserProfileView from "./components/UserProfileView";
import ResumeBuilder from "./components/ResumeBuilder";
import FreelanceMarketplace from "./components/FreelanceMarketplace";
import CommerceStore from "./components/CommerceStore";
import ResearchHub from "./components/ResearchHub";
import MentorshipHub from "./components/MentorshipHub";
import { 
  Sparkles, LogOut, Compass, Briefcase, Sparkle, 
  Rss, MessageSquare, Shield, GraduationCap, User as UserIcon,
  FileText, ShoppingBag, BookOpen, Menu, X, LayoutGrid
} from "lucide-react";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isPreloading, setIsPreloading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPreloading(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  const [activeTab, setActiveTab] = useState<
    "know-yourself" | "profile" | "resume" | "freelance" | "commerce" | "research" | "vault" | "automator" | "feed" | "lounge" | "admin" | "hub"
  >("know-yourself");
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [downloadingZip, setDownloadingZip] = useState<string | null>(null);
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

  const handleZipDownload = async (filename: string) => {
    try {
      setDownloadingZip(filename);
      const response = await fetch(`/${filename}`);
      if (!response.ok) {
        throw new Error(`Failed to download ${filename}: ${response.statusText}`);
      }
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error(err);
      // If blob download fails, fallback to opening in new window/tab
      window.open(`/${filename}`, "_blank");
    } finally {
      setDownloadingZip(null);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
      }
    } catch (e) {
      console.error("Failed to fetch settings", e);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, [refreshTrigger]);

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    if (loggedInUser.role === "admin") {
      setActiveTab("admin");
    } else if (loggedInUser.role === "guest") {
      setActiveTab("public-directory");
    } else {
      setActiveTab("hub");
    }
  };

  const handleSignOut = () => {
    setUser(null);
  };

  const triggerRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const getThemeStyles = (settings: AppSettings) => {
    const vibe = settings.themeVibe || "classic";
    const p = settings.primaryColor || "#1A1A1A";
    
    let baseStyles = "";
    switch (vibe) {
      case "modern":
        baseStyles = `
          :root {
            --primary-color: ${p};
          }
          body, #app-container, header {
            background-color: #FFFFFF !important;
            color: #0F172A !important;
          }
          header, .border, [class*="border-[#1A1A1A]"] {
            border-color: #F1F5F9 !important;
          }
          .bg-\\[\\#FDFCFB\\], .bg-\\[\\#F9F7F4\\] {
            background-color: #F8FAFC !important;
          }
          .text-\\[\\#1A1A1A\\] { color: #0F172A !important; }
          .text-\\[\\#1A1A1A\\]\\/50 { color: #64748B !important; }
          .text-\\[\\#1A1A1A\\]\\/60 { color: #475569 !important; }
          button.bg-\\[\\#1A1A1A\\] { background-color: var(--primary-color) !important; color: white !important; }
        `;
        break;
      case "warm":
        baseStyles = `
          :root {
            --primary-color: ${p === "#1A1A1A" ? "#7C2D12" : p};
          }
          body, #app-container, header {
            background-color: #FAF6F0 !important;
            color: #2D221E !important;
          }
          header, .border, [class*="border-[#1A1A1A]"] {
            border-color: #E6DFD5 !important;
          }
          .bg-\\[\\#FDFCFB\\], .bg-\\[\\#F9F7F4\\] {
            background-color: #FFFDFB !important;
          }
          .text-\\[\\#1A1A1A\\] { color: #2D221E !important; }
          .text-\\[\\#1A1A1A\\]\\/50 { color: #8C7A6B !important; }
          .text-\\[\\#1A1A1A\\]\\/60 { color: #705E52 !important; }
          button.bg-\\[\\#1A1A1A\\] { background-color: var(--primary-color) !important; color: white !important; }
        `;
        break;
      case "dark":
        baseStyles = `
          :root {
            --primary-color: ${p === "#1A1A1A" ? "#3B82F6" : p};
          }
          body, #app-container {
            background-color: #0F172A !important;
            color: #F8FAFC !important;
          }
          header, .bg-\\[\\#FDFCFB\\], .bg-\\[\\#F9F7F4\\], .bg-white, .bg-\\[\\#FAF6F0\\] {
            background-color: #1E293B !important;
            color: #F8FAFC !important;
          }
          header, .border, [class*="border-[#1A1A1A]"] {
            border-color: #334155 !important;
          }
          .text-\\[\\#1A1A1A\\] { color: #F8FAFC !important; }
          .text-\\[\\#1A1A1A\\]\\/50 { color: #94A3B8 !important; }
          .text-\\[\\#1A1A1A\\]\\/60 { color: #64748B !important; }
          input, select, textarea {
            background-color: #0F172A !important;
            color: #F8FAFC !important;
            border-color: #334155 !important;
          }
          button.bg-\\[\\#1A1A1A\\] { background-color: var(--primary-color) !important; color: white !important; }
        `;
        break;
      case "brutalist":
        baseStyles = `
          :root {
            --primary-color: ${p};
          }
          body, #app-container {
            background-color: #FAF9F6 !important;
            color: #000000 !important;
          }
          .border, [class*="border-[#1A1A1A]"] {
            border-width: 2.5px !important;
            border-color: #000000 !important;
            border-style: solid !important;
            box-shadow: 4px 4px 0px 0px #000000 !important;
          }
          button {
            border-width: 2px !important;
            border-color: #000000 !important;
            box-shadow: 3px 3px 0px 0px #000000 !important;
            transition: transform 0.1s, box-shadow 0.1s;
          }
          button:active {
            transform: translate(2px, 2px);
            box-shadow: 0px 0px 0px 0px #000000 !important;
          }
          button.bg-\\[\\#1A1A1A\\] { background-color: var(--primary-color) !important; color: white !important; }
        `;
        break;
      case "classic":
      default:
        baseStyles = `
          :root {
            --primary-color: ${p};
          }
          button.bg-\\[\\#1A1A1A\\] { background-color: var(--primary-color) !important; }
        `;
        break;
    }

    // Dynamic Font Import & Apply
    const selectedFont = settings.fontSans || "Inter";
    let fontStyles = `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:ital,wght@0,400;0,500;0,700;1,400&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap');
      
      body, button, input, select, textarea, div, span, h1, h2, h3, h4, p, a, label {
        font-family: '${selectedFont}', sans-serif !important;
      }
    `;

    // Dynamic Border Radius
    let radiusStyles = "";
    const selectedRadius = settings.cornerRadius || "none";
    if (selectedRadius === "sm") {
      radiusStyles = `
        button, input, select, textarea, .border, [class*="border-[#1A1A1A]"], .rounded-none {
          border-radius: 4px !important;
        }
      `;
    } else if (selectedRadius === "lg") {
      radiusStyles = `
        button, input, select, textarea, .border, [class*="border-[#1A1A1A]"], .rounded-none {
          border-radius: 12px !important;
        }
      `;
    } else if (selectedRadius === "full") {
      radiusStyles = `
        button {
          border-radius: 9999px !important;
        }
        input, select, textarea, .border, [class*="border-[#1A1A1A]"], .rounded-none {
          border-radius: 12px !important;
        }
      `;
    } else if (selectedRadius === "none") {
      radiusStyles = `
        button, input, select, textarea, .border, [class*="border-[#1A1A1A]"], .rounded-none {
          border-radius: 0px !important;
        }
      `;
    }

    // Dynamic Background Texture
    let textureStyles = "";
    const selectedTexture = settings.bgTexture || "solid";
    const isDarkVibe = vibe === "dark";
    if (selectedTexture === "grain") {
      const dotColor = isDarkVibe ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.03)";
      textureStyles = `
        body, #app-container {
          background-image: radial-gradient(${dotColor} 1px, transparent 0) !important;
          background-size: 4px 4px !important;
        }
      `;
    } else if (selectedTexture === "grid") {
      const gridColor = isDarkVibe ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)";
      textureStyles = `
        body, #app-container {
          background-image: linear-gradient(${gridColor} 1px, transparent 1px), linear-gradient(90deg, ${gridColor} 1px, transparent 1px) !important;
          background-size: 20px 20px !important;
        }
      `;
    }

    // Dynamic Spacing Density
    let densityStyles = "";
    const selectedDensity = settings.layoutDensity || "spacious";
    if (selectedDensity === "compact") {
      densityStyles = `
        .py-6, .py-8, .p-6, .p-8 {
          padding-top: 0.75rem !important;
          padding-bottom: 0.75rem !important;
        }
        .p-5 {
          padding: 0.75rem !important;
        }
        .gap-8 {
          gap: 1.25rem !important;
        }
        .space-y-6 > :not([hidden]) ~ :not([hidden]) {
          margin-top: 0.75rem !important;
        }
        .space-y-4 > :not([hidden]) ~ :not([hidden]) {
          margin-top: 0.6rem !important;
        }
        .space-y-3 > :not([hidden]) ~ :not([hidden]) {
          margin-top: 0.45rem !important;
        }
      `;
    }

    // User-customized Theme Color Override
    let userThemeStyles = "";
    if (user?.themeColor && user.themeColor !== "classic") {
      let uPrimary = "#1A1A1A";
      let uBg = "#FDFCFB";
      let uText = "#1A1A1A";
      let uSecondaryBg = "#F9F7F4";
      let uBorder = "#1A1A1A";
      let uAccent = "#6B7280";

      if (user.themeColor === "emerald") {
        uPrimary = "#064E3B";
        uBg = "#F0FDF4";
        uSecondaryBg = "#DCFCE7";
        uText = "#064E3B";
        uBorder = "#059669";
        uAccent = "#10B981";
      } else if (user.themeColor === "terracotta") {
        uPrimary = "#7C2D12";
        uBg = "#FFF7ED";
        uSecondaryBg = "#FFEDD5";
        uText = "#431407";
        uBorder = "#EA580C";
        uAccent = "#F97316";
      } else if (user.themeColor === "indigo") {
        uPrimary = "#1E3A8A";
        uBg = "#EFF6FF";
        uSecondaryBg = "#DBEAFE";
        uText = "#1E3A8A";
        uBorder = "#2563EB";
        uAccent = "#3B82F6";
      } else if (user.themeColor === "cosmic") {
        uPrimary = "#4C1D95";
        uBg = "#FAF5FF";
        uSecondaryBg = "#F3E8FF";
        uText = "#4C1D95";
        uBorder = "#7C3AED";
        uAccent = "#A855F7";
      } else if (user.themeColor === "rosewood") {
        uPrimary = "#701A75";
        uBg = "#FDF4FF";
        uSecondaryBg = "#FAE8FF";
        uText = "#701A75";
        uBorder = "#D946EF";
        uAccent = "#F472B6";
      }

      userThemeStyles = `
        :root {
          --primary-color: ${uPrimary} !important;
        }
        body, #app-container {
          background-color: ${uBg} !important;
          color: ${uText} !important;
        }
        header, .bg-white, .bg-\\[\\#FDFCFB\\], .bg-\\[\\#F9F7F4\\], .bg-\\[\\#FAF6F0\\] {
          background-color: ${uBg} !important;
          color: ${uText} !important;
        }
        header, .border, [class*="border-[#1A1A1A]"] {
          border-color: ${uBorder} !important;
        }
        .text-\\[\\#1A1A1A\\] { color: ${uText} !important; }
        .text-\\[\\#1A1A1A\\]\\/50 { color: ${uAccent} !important; }
        .text-\\[\\#1A1A1A\\]\\/60 { color: ${uAccent} !important; }
        .border-\\[\\#1A1A1A\\] { border-color: ${uBorder} !important; }
        .border-\\[\\#1A1A1A\\]\\/10 { border-color: ${uBorder}1A !important; }
        .border-\\[\\#1A1A1A\\]\\/20 { border-color: ${uBorder}33 !important; }
        .border-\\[\\#1A1A1A\\]\\/30 { border-color: ${uBorder}4D !important; }
        .bg-\\[\\#1A1A1A\\] { background-color: ${uPrimary} !important; }
        .hover\\:bg-\\[\\#1A1A1A\\]\\/90:hover { background-color: ${uBorder} !important; }
        .hover\\:bg-\\[\\#1A1A1A\\]\\/10:hover { background-color: ${uSecondaryBg} !important; }
        button.bg-\\[\\#1A1A1A\\] { background-color: ${uPrimary} !important; color: #FFFFFF !important; }
        button.bg-\\[\\#1A1A1A\\]:hover { background-color: ${uBorder} !important; }
        .bg-\\[\\#13110F\\] { background-color: ${uPrimary} !important; }
        .text-\\[\\#FDFCFB\\] { color: ${uBg} !important; }
        .bg-\\[\\#F2EDE7\\] { background-color: ${uSecondaryBg} !important; }
        .text-\\[\\#F2EDE7\\] { color: ${uSecondaryBg} !important; }
      `;
    }

    return fontStyles + baseStyles + radiusStyles + textureStyles + densityStyles + userThemeStyles;
  };

  if (isPreloading) {
    const preText = settings?.preloadText || "Preparing SABS-Sphere Intelligent Academic Environment...";
    const preImg = settings?.preloadImageUrl || "";

    return (
      <div className="fixed inset-0 bg-[#FDFCFB] flex flex-col items-center justify-center z-50 p-6 text-center select-none font-sans">
        {preImg ? (
          <img
            src={preImg}
            className="max-h-36 max-w-full mb-6 object-contain rounded"
            alt="Loading SABS-Sphere..."
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="relative mb-6">
            <div className="w-16 h-16 border-2 border-dashed border-[#1A1A1A] rounded-full animate-spin"></div>
            <Sparkle className="w-6 h-6 text-red-800 absolute inset-0 m-auto animate-pulse" />
          </div>
        )}
        <h3 className="text-sm font-serif font-bold text-[#1A1A1A] tracking-wider uppercase mb-1">{settings?.appName || "SABS-Sphere"}</h3>
        <p className="text-xs text-[#1A1A1A]/70 italic font-mono animate-pulse">{preText}</p>
        <div className="w-48 h-[1px] bg-gray-200 mt-4 overflow-hidden relative">
          <div className="absolute top-0 left-0 h-full bg-[#1A1A1A] w-1/2 animate-[shimmer_1.5s_infinite_linear]"></div>
        </div>
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes shimmer {
            0% { left: -100%; }
            100% { left: 100%; }
          }
          .animate-\\[shimmer_1\\.5s_infinite_linear\\] {
            animation: shimmer 1.5s infinite linear;
          }
        `}} />
      </div>
    );
  }

  if (!user) {
    return <PublicLanding settings={settings} onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] flex flex-col font-sans selection:bg-[#1A1A1A] selection:text-white" id="app-container">
      {settings && (
        <style dangerouslySetInnerHTML={{ __html: getThemeStyles(settings) }} />
      )}

      {/* Announcement Banner */}
      {settings?.bannerActive === "true" && (
        <div className="bg-[#1A1A1A] text-white text-[11px] font-mono py-2 text-center uppercase tracking-widest border-b border-[#1A1A1A]/30 px-4 flex justify-center items-center gap-2 z-50">
          <Sparkle className="w-3.5 h-3.5 text-yellow-400 animate-spin" />
          <span>{settings.bannerMessage}</span>
          <Sparkle className="w-3.5 h-3.5 text-yellow-400 animate-spin" />
        </div>
      )}

      {/* SABS Header Area */}
      <header className="bg-[#FDFCFB] border-b border-[#1A1A1A] text-[#1A1A1A] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer select-none group"
            onClick={() => {
              if (user.role === "admin" || user.role === "superadmin") {
                setActiveTab("admin");
              } else if (user.role === "guest") {
                setActiveTab("public-directory");
              } else {
                setActiveTab("hub");
              }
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
              <span className="text-[9px] text-[#1A1A1A]/60 font-mono tracking-widest block uppercase mt-0.5">SABS Jamshoro Intelligence Hub</span>
            </div>
          </div>

          {/* Navigation Links (Desktop Menu Grouped for Elegance) */}
          <nav className="hidden xl:flex items-center gap-4 text-[10px] uppercase tracking-wider font-bold">
            {user.role !== "guest" && user.role !== "admin" && user.role !== "superadmin" && (
              <>
                <button
                  onClick={() => setActiveTab("hub")}
                  className={`py-2 transition duration-150 cursor-pointer flex items-center gap-1 ${
                    activeTab === "hub" ? "underline underline-offset-4 decoration-2 decoration-[#1A1A1A] text-[#1A1A1A]" : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                  }`}
                >
                  <LayoutGrid className="w-3 h-3" /> SABS Hub
                </button>

                <button
                  onClick={() => setActiveTab("know-yourself")}
                  className={`py-2 transition duration-150 cursor-pointer flex items-center gap-1 ${
                    activeTab === "know-yourself" ? "underline underline-offset-4 decoration-2 decoration-[#1A1A1A] text-[#1A1A1A]" : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                  }`}
                >
                  <Compass className="w-3 h-3" /> Self-Analysis
                </button>

                <button
                  onClick={() => setActiveTab("profile")}
                  className={`py-2 transition duration-150 cursor-pointer flex items-center gap-1 ${
                    activeTab === "profile" ? "underline underline-offset-4 decoration-2 decoration-[#1A1A1A] text-[#1A1A1A]" : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                  }`}
                >
                  <UserIcon className="w-3 h-3" /> Portfolio
                </button>

                <button
                  onClick={() => setActiveTab("resume")}
                  className={`py-2 transition duration-150 cursor-pointer flex items-center gap-1 ${
                    activeTab === "resume" ? "underline underline-offset-4 decoration-2 decoration-[#1A1A1A] text-[#1A1A1A]" : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                  }`}
                >
                  <FileText className="w-3 h-3" /> CV Studio
                </button>

                {settings?.enableGigs !== "false" && (
                  <button
                    onClick={() => setActiveTab("freelance")}
                    className={`py-2 transition duration-150 cursor-pointer flex items-center gap-1 ${
                      activeTab === "freelance" ? "underline underline-offset-4 decoration-2 decoration-[#1A1A1A] text-[#1A1A1A]" : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                    }`}
                  >
                    <Briefcase className="w-3 h-3" /> Gigs
                  </button>
                )}

                {settings?.enableStore !== "false" && (
                  <button
                    onClick={() => setActiveTab("commerce")}
                    className={`py-2 transition duration-150 cursor-pointer flex items-center gap-1 ${
                      activeTab === "commerce" ? "underline underline-offset-4 decoration-2 decoration-[#1A1A1A] text-[#1A1A1A]" : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                    }`}
                  >
                    <ShoppingBag className="w-3 h-3" /> Art Store
                  </button>
                )}

                {settings?.enableResearch !== "false" && (
                  <button
                    onClick={() => setActiveTab("research")}
                    className={`py-2 transition duration-150 cursor-pointer flex items-center gap-1 ${
                      activeTab === "research" ? "underline underline-offset-4 decoration-2 decoration-[#1A1A1A] text-[#1A1A1A]" : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                    }`}
                  >
                    <BookOpen className="w-3 h-3" /> Research
                  </button>
                )}

                <button
                  onClick={() => setActiveTab("vault")}
                  className={`py-2 transition duration-150 cursor-pointer flex items-center gap-1 ${
                    activeTab === "vault" ? "underline underline-offset-4 decoration-2 decoration-[#1A1A1A] text-[#1A1A1A]" : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                  }`}
                >
                  <Briefcase className="w-3 h-3" /> Vault
                </button>

                <button
                  onClick={() => setActiveTab("automator")}
                  className={`py-2 transition duration-150 cursor-pointer flex items-center gap-1 ${
                    activeTab === "automator" ? "underline underline-offset-4 decoration-2 decoration-[#1A1A1A] text-[#1A1A1A]" : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                  }`}
                >
                  <Sparkle className="w-3 h-3" /> Auto AI
                </button>
              </>
            )}

            {user.role === "guest" && (
              <>
                <button
                  onClick={() => setActiveTab("public-directory")}
                  className={`py-2 transition duration-150 cursor-pointer flex items-center gap-1 ${
                    activeTab === "public-directory" ? "underline underline-offset-4 decoration-2 decoration-[#1A1A1A] text-[#1A1A1A]" : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                  }`}
                >
                  <Compass className="w-3 h-3" /> Public Directory
                </button>
                {settings?.enableStore !== "false" && (
                  <button
                    onClick={() => setActiveTab("commerce")}
                    className={`py-2 transition duration-150 cursor-pointer flex items-center gap-1 ${
                      activeTab === "commerce" ? "underline underline-offset-4 decoration-2 decoration-[#1A1A1A] text-[#1A1A1A]" : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                    }`}
                  >
                    <ShoppingBag className="w-3 h-3" /> Art Store
                  </button>
                )}
              </>
            )}

            {settings?.enableFeed !== "false" && (
              <button
                onClick={() => setActiveTab("feed")}
                className={`py-2 transition duration-150 cursor-pointer flex items-center gap-1 ${
                  activeTab === "feed" ? "underline underline-offset-4 decoration-2 decoration-[#1A1A1A] text-[#1A1A1A]" : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                }`}
              >
                <Rss className="w-3 h-3" /> Feed
              </button>
            )}

            {settings?.enableLounge !== "false" && (
              <button
                onClick={() => setActiveTab("lounge")}
                className={`py-2 transition duration-150 cursor-pointer flex items-center gap-1 ${
                  activeTab === "lounge" ? "underline underline-offset-4 decoration-2 decoration-[#1A1A1A] text-[#1A1A1A]" : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                }`}
              >
                <MessageSquare className="w-3 h-3" /> Chat
              </button>
            )}

            {user.role === "admin" && (
              <button
                onClick={() => setActiveTab("admin")}
                className={`px-3 py-1.5 border border-red-600 font-bold tracking-tight text-red-600 uppercase text-[9px] transition duration-150 cursor-pointer ${
                  activeTab === "admin" ? "bg-red-600 text-white" : "hover:bg-red-50"
                }`}
              >
                <Shield className="w-3 h-3 mr-1 inline" /> Registry Admin
              </button>
            )}
          </nav>

          {/* Desktop Fallback for Medium screens (Lg and Md can also trigger menu drawer if needed) */}
          <div className="hidden md:flex xl:hidden text-[10px] tracking-widest font-bold">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-[#1A1A1A] text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition"
            >
              <Menu className="w-3.5 h-3.5" /> Modules Menu
            </button>
          </div>

          {/* User Section & Mobile Toggle */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end text-right">
              <span className="text-[9px] font-bold uppercase tracking-tight text-[#1A1A1A]/50">SABS Profile</span>
              <span className="text-xs font-serif italic text-[#1A1A1A] font-semibold">{user.name.replace(/\s+/g, "_")}_{user.department.substring(0, 3).toUpperCase()}</span>
            </div>
            
            <div className="w-8.5 h-8.5 rounded-full bg-[#1A1A1A] text-white flex items-center justify-center font-serif text-sm border border-[#1A1A1A] font-bold">
              {user.name.charAt(0)}
            </div>

            <button
              onClick={handleSignOut}
              className="p-1.5 border border-[#1A1A1A] text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition duration-150 cursor-pointer rounded-none"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>

            {/* Mobile/Tablet Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 border border-[#1A1A1A] text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition"
            >
              {mobileMenuOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu overlay */}
        {mobileMenuOpen && (
          <div className="absolute top-16 left-0 right-0 bg-[#FDFCFB] border-b border-[#1A1A1A] z-40 p-6 flex flex-col gap-3 md:grid md:grid-cols-2 md:p-8 animate-fade-in">
            <div className="border-b border-[#1A1A1A]/10 pb-2 mb-2 md:col-span-2">
              <span className="text-[9px] font-mono text-gray-400 uppercase tracking-widest block font-bold">University Catalog</span>
            </div>
            {user.role !== "guest" && user.role !== "admin" && user.role !== "superadmin" && (
              <>
                <button
                  onClick={() => { setActiveTab("hub"); setMobileMenuOpen(false); }}
                  className={`text-[11px] font-bold uppercase text-left py-2.5 border-b border-gray-100 flex items-center gap-2 ${activeTab === "hub" ? "text-black pl-2 border-l-2 border-black" : "text-gray-600"}`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" /> SABS Hub
                </button>
                <button
                  onClick={() => { setActiveTab("know-yourself"); setMobileMenuOpen(false); }}
                  className={`text-[11px] font-bold uppercase text-left py-2.5 border-b border-gray-100 flex items-center gap-2 ${activeTab === "know-yourself" ? "text-black pl-2 border-l-2 border-black" : "text-gray-600"}`}
                >
                  <Compass className="w-3.5 h-3.5" /> Know Yourself
                </button>
                <button
                  onClick={() => { setActiveTab("profile"); setMobileMenuOpen(false); }}
                  className={`text-[11px] font-bold uppercase text-left py-2.5 border-b border-gray-100 flex items-center gap-2 ${activeTab === "profile" ? "text-black pl-2 border-l-2 border-black" : "text-gray-600"}`}
                >
                  <UserIcon className="w-3.5 h-3.5" /> Portfolio Profile
                </button>
                <button
                  onClick={() => { setActiveTab("resume"); setMobileMenuOpen(false); }}
                  className={`text-[11px] font-bold uppercase text-left py-2.5 border-b border-gray-100 flex items-center gap-2 ${activeTab === "resume" ? "text-black pl-2 border-l-2 border-black" : "text-gray-600"}`}
                >
                  <FileText className="w-3.5 h-3.5" /> ATS CV Studio
                </button>
                {settings?.enableGigs !== "false" && (
                  <button
                    onClick={() => { setActiveTab("freelance"); setMobileMenuOpen(false); }}
                    className={`text-[11px] font-bold uppercase text-left py-2.5 border-b border-gray-100 flex items-center gap-2 ${activeTab === "freelance" ? "text-black pl-2 border-l-2 border-black" : "text-gray-600"}`}
                  >
                    <Briefcase className="w-3.5 h-3.5" /> Freelance Gigs
                  </button>
                )}
                {settings?.enableStore !== "false" && (
                  <button
                    onClick={() => { setActiveTab("commerce"); setMobileMenuOpen(false); }}
                    className={`text-[11px] font-bold uppercase text-left py-2.5 border-b border-gray-100 flex items-center gap-2 ${activeTab === "commerce" ? "text-black pl-2 border-l-2 border-black" : "text-gray-600"}`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> SABS Commerce
                  </button>
                )}
                {settings?.enableResearch !== "false" && (
                  <button
                    onClick={() => { setActiveTab("research"); setMobileMenuOpen(false); }}
                    className={`text-[11px] font-bold uppercase text-left py-2.5 border-b border-gray-100 flex items-center gap-2 ${activeTab === "research" ? "text-black pl-2 border-l-2 border-black" : "text-gray-600"}`}
                  >
                    <BookOpen className="w-3.5 h-3.5" /> Research Hub
                  </button>
                )}
                <button
                  onClick={() => { setActiveTab("vault"); setMobileMenuOpen(false); }}
                  className={`text-[11px] font-bold uppercase text-left py-2.5 border-b border-gray-100 flex items-center gap-2 ${activeTab === "vault" ? "text-black pl-2 border-l-2 border-black" : "text-gray-600"}`}
                >
                  <Briefcase className="w-3.5 h-3.5" /> Document Vault
                </button>
                <button
                  onClick={() => { setActiveTab("automator"); setMobileMenuOpen(false); }}
                  className={`text-[11px] font-bold uppercase text-left py-2.5 border-b border-gray-100 flex items-center gap-2 ${activeTab === "automator" ? "text-black pl-2 border-l-2 border-black" : "text-gray-600"}`}
                >
                  <Sparkle className="w-3.5 h-3.5" /> AI Automator
                </button>
              </>
            )}
            {user.role === "guest" && (
              <>
                <button
                  onClick={() => { setActiveTab("public-directory"); setMobileMenuOpen(false); }}
                  className={`text-[11px] font-bold uppercase text-left py-2.5 border-b border-gray-100 flex items-center gap-2 ${activeTab === "public-directory" ? "text-black pl-2 border-l-2 border-black" : "text-gray-600"}`}
                >
                  <Compass className="w-3.5 h-3.5" /> Public Directory
                </button>
                {settings?.enableStore !== "false" && (
                  <button
                    onClick={() => { setActiveTab("commerce"); setMobileMenuOpen(false); }}
                    className={`text-[11px] font-bold uppercase text-left py-2.5 border-b border-gray-100 flex items-center gap-2 ${activeTab === "commerce" ? "text-black pl-2 border-l-2 border-black" : "text-gray-600"}`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> SABS Art Store
                  </button>
                )}
              </>
            )}

            {settings?.enableFeed !== "false" && (
              <button
                onClick={() => { setActiveTab("feed"); setMobileMenuOpen(false); }}
                className={`text-[11px] font-bold uppercase text-left py-2.5 border-b border-gray-100 flex items-center gap-2 ${activeTab === "feed" ? "text-black pl-2 border-l-2 border-black" : "text-gray-600"}`}
              >
                <Rss className="w-3.5 h-3.5" /> SABS Feed
              </button>
            )}
            {settings?.enableLounge !== "false" && (
              <button
                onClick={() => { setActiveTab("lounge"); setMobileMenuOpen(false); }}
                className={`text-[11px] font-bold uppercase text-left py-2.5 border-b border-gray-100 flex items-center gap-2 ${activeTab === "lounge" ? "text-black pl-2 border-l-2 border-black" : "text-gray-600"}`}
              >
                <MessageSquare className="w-3.5 h-3.5" /> Lounge Chat
              </button>
            )}
            {user.role === "admin" && (
              <button
                onClick={() => { setActiveTab("admin"); setMobileMenuOpen(false); }}
                className="text-[11px] font-bold uppercase text-left py-2.5 text-red-600 flex items-center gap-2 md:col-span-2"
              >
                <Shield className="w-3.5 h-3.5" /> Registry Administration
              </button>
            )}
          </div>
        )}
      </header>

      {/* Main Container Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === "hub" && user.role !== "guest" && (
          <MentorshipHub currentUser={user} />
        )}

        {activeTab === "know-yourself" && user.role !== "guest" && (
          <KnowYourself user={user} onNavigateToVault={() => setActiveTab("vault")} onNavigateToLounge={() => setActiveTab("lounge")} onUpdateUser={setUser} />
        )}

        {activeTab === "profile" && user.role !== "guest" && (
          <UserProfileView user={user} onProfileUpdated={setUser} />
        )}

        {activeTab === "resume" && user.role !== "guest" && (
          <ResumeBuilder user={user} onUpdateUser={setUser} />
        )}

        {activeTab === "freelance" && user.role !== "guest" && (
          <FreelanceMarketplace user={user} onUpdateUser={setUser} />
        )}

        {activeTab === "public-directory" && (
          <UserProfileView user={user} onProfileUpdated={setUser} />
        )}

        {activeTab === "commerce" && (
          <CommerceStore user={user} onUpdateUser={setUser} />
        )}

        {activeTab === "research" && user.role !== "guest" && (
          <ResearchHub user={user} onUpdateUser={setUser} />
        )}

        {activeTab === "vault" && user.role !== "guest" && (
          <DocumentVault user={user} onUpdateUser={setUser} />
        )}

        {activeTab === "automator" && user.role !== "guest" && (
          <ContentAutomator user={user} onPostCreated={triggerRefresh} onUpdateUser={setUser} />
        )}

        {activeTab === "feed" && (
          <CommunityFeed user={user} refreshTrigger={refreshTrigger} onUpdateUser={setUser} />
        )}

        {activeTab === "lounge" && (
          <ChatLounge user={user} onUpdateUser={setUser} />
        )}

        {activeTab === "admin" && user.role === "admin" && (
          <AdminPanel user={user} onActionCompleted={triggerRefresh} />
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="mt-auto border-t border-[#1A1A1A] bg-[#1A1A1A] text-[#FDFCFB] flex flex-col md:flex-row items-center justify-between px-8 py-6 gap-4 text-[10px] uppercase tracking-widest font-mono">
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 text-center sm:text-left">
          <div className="space-y-1">
            <span className="block text-[#FDFCFB]/40 text-[8px]">Academic Cycle</span>
            <span>Session: 2026/2027</span>
          </div>
          <div className="space-y-1">
            <span className="block text-[#FDFCFB]/40 text-[8px]">Status</span>
            <span className="flex items-center justify-center sm:justify-start gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              SQL Engine: Connected
            </span>
          </div>
          <div className="space-y-1">
            <span className="block text-[#FDFCFB]/40 text-[8px]">{settings?.appName || "SABS-Sphere"} AI Portal</span>
            <span>Jamshoro, Sindh</span>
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
                  className="px-2 py-1.5 bg-[#2D2D2D] hover:bg-[#3D3D3D] transition text-[9px] font-bold text-[#FDFCFB] border border-[#444] cursor-pointer"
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
                  className="px-2 py-1.5 bg-[#2D2D2D] hover:bg-[#3D3D3D] transition text-[9px] font-bold text-[#FDFCFB] border border-[#444] cursor-pointer"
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
      </footer>
    </div>
  );
}
