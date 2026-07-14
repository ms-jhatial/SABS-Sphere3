import React, { useState, useEffect, useRef } from "react";
import { User, ChatMessage } from "../types";
import { 
  Send, MessageSquare, BrainCircuit, Users, Hash, 
  HelpCircle, ShieldAlert, Sparkles, Loader2,
  Phone, Video, PhoneOff, Mic, MicOff, VideoOff, Monitor, Volume2, VolumeX, Activity,
  Smile, Image as ImageIcon, Sparkle, Camera, Play, X, ChevronLeft, ChevronRight, Layout, Tv, Presentation
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import DynamicSectionsManager from "./DynamicSectionsManager";

interface ChatLoungeProps {
  user: User;
  onUpdateUser?: (updatedUser: User) => void;
}

export default function ChatLounge({ user, onUpdateUser }: ChatLoungeProps) {
  const [rooms] = useState([
    { id: "lounge", name: "SABS Global Lounge", type: "group", desc: "Campus-wide announcements & general academic chatting." },
    { id: "fine-arts", name: "Fine Arts Studio", type: "group", desc: "Chatting about painting, miniatures, and Sindh heritage crafts." },
    { id: "communication-design", name: "Design Studio", type: "group", desc: "UI/UX, digital patterns, and branding discussions." },
    { id: "dm-official-ai", name: "SABS AI Advisor", type: "dm", desc: "Private direct-messaging with the official academic AI assistant." }
  ]);

  const [activeRoom, setActiveRoom] = useState(rooms[0]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiTyping, setAiTyping] = useState(false);

  // Active call session state
  const [activeCall, setActiveCall] = useState<{
    isOpen: boolean;
    type: "voice" | "video";
    status: "connecting" | "active" | "ended";
    isMuted: boolean;
    isCameraOff: boolean;
    isScreenSharing: boolean;
    callTime: number;
  } | null>(null);

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);

  // Rich Chat Media, Emojis, Memes, Lightbox, Call Layout states
  const [attachedImageUrl, setAttachedImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMemePicker, setShowMemePicker] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const [activeCallLayout, setActiveCallLayout] = useState<"zoom" | "teams" | "meet">("zoom");
  const [showPresentation, setShowPresentation] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  const customEmojis = ["🎨", "🖌️", "📐", "🏛️", "🏺", "🧵", "✨", "🚀", "💡", "😂", "😍", "👏", "🔥", "🙌", "❤️", "👍", "🎓"];

  const sabsMemes = [
    { name: "30-Hour Miniature Grind", url: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=350&fit=crop", caption: "Me detailing a 1x1 inch miniature art piece at 3:00 AM." },
    { name: "Jamshoro Sunset Muse", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=350&fit=crop", caption: "When the Jamshoro sunset hits and pure creative inspiration flows." },
    { name: "Thesis Jury Survival", url: "https://images.unsplash.com/photo-1541462608141-2758a6e4852f?q=80&w=350&fit=crop", caption: "The jury said 'Interesting concept' ... am I approved or done for?" },
    { name: "Voucher Approval Relief", url: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?q=80&w=350&fit=crop", caption: "The instant rush of dopamine when the SABS Registrar approves your tuition challan!" },
    { name: "Sindh Pottery Master", url: "https://images.unsplash.com/photo-1565192647048-f997ded87958?q=80&w=350&fit=crop", caption: "Me trying to explain Hala blue pottery geometry rules to standard UI/UX modernists." }
  ];

  const presentationSlides = [
    {
      title: "SABS Fine Arts Master Thesis",
      slideNumber: 1,
      content: "🎨 MINIATURE PAINTING OF SINDH HERITAGES\n\n• Abstract: Preserving Hala blue pottery motifs onto digital vector mediums.\n• Supervisor: Professor Allah Buksh Soomro Jr.\n• Presenter: Sachal Jamali (Fine Arts Student)",
      bg: "bg-neutral-900"
    },
    {
      title: "SABS Fine Arts Master Thesis",
      slideNumber: 2,
      content: "🏺 ARCHETYPES & SAMPLES COLLECTED\n\n• Explored Indus Valley brickwork styles at Mohenjo-Daro.\n• Synthesized organic terracotta clays with indigo vegetable extracts.\n• Successfully transferred traditional detailing onto 30-hour miniature detailing plates.",
      bg: "bg-neutral-900"
    },
    {
      title: "SABS Fine Arts Master Thesis",
      slideNumber: 3,
      content: "📈 RESULTS & FUTURE ARCHIVES\n\n• Produced 12 authentic physical miniature plates.\n• Cataloged all pieces into SABS Digital Vault.\n• Released high-resolution 3D models for local heritage museums.",
      bg: "bg-neutral-900"
    }
  ];

  // Play synthetic tone sounds using the native AudioContext API
  const playSound = (type: "ring" | "connect" | "disconnect") => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      if (type === "ring") {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc1.frequency.value = 440;
        osc2.frequency.value = 480;
        gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);
        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc1.start();
        osc2.start();
        osc1.stop(ctx.currentTime + 1.2);
        osc2.stop(ctx.currentTime + 1.2);
      } else if (type === "connect") {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.15);
        osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.3);
        gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === "disconnect") {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.frequency.setValueAtTime(329.63, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(220.00, ctx.currentTime + 0.35);
        gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch (e) {
      console.warn("AudioContext blocked or not supported", e);
    }
  };

  const startCall = (type: "voice" | "video") => {
    playSound("ring");
    setActiveCall({
      isOpen: true,
      type,
      status: "connecting",
      isMuted: false,
      isCameraOff: false,
      isScreenSharing: false,
      callTime: 0
    });

    // Simulate active pick-up after 2.5s
    setTimeout(() => {
      playSound("connect");
      setActiveCall((prev) => prev ? { ...prev, status: "active" } : null);
    }, 2500);
  };

  const endCall = () => {
    playSound("disconnect");
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
      setLocalStream(null);
    }
    setActiveCall((prev) => prev ? { ...prev, status: "ended" } : null);
    setTimeout(() => {
      setActiveCall(null);
    }, 1200);
  };

  const toggleMute = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
    }
    setActiveCall((prev) => prev ? { ...prev, isMuted: !prev.isMuted } : null);
  };

  const toggleCamera = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
    }
    setActiveCall((prev) => prev ? { ...prev, isCameraOff: !prev.isCameraOff } : null);
  };

  // Call timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (activeCall && activeCall.status === "active") {
      timer = setInterval(() => {
        setActiveCall((prev) => prev ? { ...prev, callTime: prev.callTime + 1 } : null);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [activeCall?.status]);

  // Handle hardware camera & microphone connection
  useEffect(() => {
    if (activeCall && activeCall.type === "video" && activeCall.status !== "ended") {
      if (!activeCall.isCameraOff) {
        navigator.mediaDevices?.getUserMedia({ video: true, audio: true })
          .then((stream) => {
            setLocalStream(stream);
            if (localVideoRef.current) {
              localVideoRef.current.srcObject = stream;
            }
          })
          .catch((err) => {
            console.warn("Webcam access declined or not found:", err);
          });
      } else {
        if (localStream) {
          localStream.getVideoTracks().forEach((track) => track.stop());
        }
      }
    } else {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
        setLocalStream(null);
      }
    }

    return () => {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [activeCall?.isOpen, activeCall?.isCameraOff, activeCall?.type, activeCall?.status]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastRoomIdRef = useRef(activeRoom.id);

  const scrollToBottom = (force = false) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (force) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 50);
      return;
    }

    // Check if user is already near the bottom (within 160px)
    const isAtBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 160;
    if (isAtBottom) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    }
  };

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/chat/messages/${activeRoom.id}?userId=${user.id}`);
      const data = await res.json();
      if (!res.ok) throw new Error("Failed to load messages");
      setMessages(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    
    // Set up a simple polling interval for new group chat messages every 4 seconds
    const interval = setInterval(() => {
      if (activeRoom.type === "group") {
        fetch(`/api/chat/messages/${activeRoom.id}?userId=${user.id}`)
          .then((res) => res.json())
          .then((data) => {
            if (Array.isArray(data)) setMessages(data);
          })
          .catch((err) => console.error(err));
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [activeRoom, user]);

  useEffect(() => {
    if (lastRoomIdRef.current !== activeRoom.id) {
      lastRoomIdRef.current = activeRoom.id;
      scrollToBottom(true);
    } else {
      scrollToBottom(false);
    }
  }, [messages, aiTyping, activeRoom.id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !attachedImageUrl) return;

    const body: any = {
      roomId: activeRoom.id,
      senderId: user.id,
      senderName: user.name,
      senderRole: user.role,
      content: content.trim() || "(Sent an artwork attachment)",
      imageUrl: attachedImageUrl || null
    };

    if (activeRoom.id === "dm-official-ai") {
      body.recipientId = "official-ai";
    }

    setContent("");
    setAttachedImageUrl("");
    
    if (activeRoom.id === "dm-official-ai") {
      setAiTyping(true);
    }

    try {
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error("Failed to send message");

      // Append immediately
      setMessages((prev) => [...prev, data]);
      scrollToBottom(true);

      // If DM, fetch the AI answer after a short simulated lag
      if (activeRoom.id === "dm-official-ai") {
        setTimeout(async () => {
          try {
            const aiRes = await fetch(`/api/chat/messages/dm-official-ai?userId=${user.id}`);
            const aiData = await aiRes.json();
            if (aiRes.ok) {
              setMessages(aiData);
            }
          } catch (err) {
            console.error(err);
          } finally {
            setAiTyping(false);
          }
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      setAiTyping(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 font-sans text-[#1A1A1A]" id="chat-lounge-section">
      <div className="bg-[#FDFCFB] border border-[#1A1A1A] overflow-hidden grid md:grid-cols-4 h-[580px]">
        {/* Left Side: Rooms Navigation */}
        <div className="border-r border-[#1A1A1A] bg-[#F2EDE7] flex flex-col justify-between h-full">
          <div>
            <div className="p-4 border-b border-[#1A1A1A]">
              <h3 className="text-[10px] font-bold text-[#1A1A1A] uppercase tracking-widest">Lounge Channels</h3>
            </div>
            
            <div className="p-2 space-y-1 overflow-y-auto max-h-[480px]">
              {rooms.map((room) => {
                const isActive = activeRoom.id === room.id;
                return (
                  <button
                    key={room.id}
                    onClick={() => setActiveRoom(room)}
                    className={`w-full p-3 flex items-start gap-3 text-left transition duration-150 cursor-pointer rounded-none ${
                      isActive 
                        ? "bg-[#FDFCFB] border border-[#1A1A1A] text-black" 
                        : "hover:bg-[#1A1A1A]/5 text-[#1A1A1A]/70"
                    }`}
                  >
                    <div className={`p-1.5 rounded-none mt-0.5 ${isActive ? "bg-[#1A1A1A] text-white" : "bg-[#1A1A1A]/10"}`}>
                      {room.type === "dm" ? (
                        <BrainCircuit className="w-3.5 h-3.5 text-current animate-pulse" />
                      ) : (
                        <Hash className="w-3.5 h-3.5 text-current" />
                      )}
                    </div>
                    <div className="truncate">
                      <h4 className="text-xs font-bold truncate uppercase tracking-tight">{room.name}</h4>
                      <p className="text-[10px] text-[#1A1A1A]/60 font-serif italic truncate mt-0.5">{room.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 bg-[#F9F7F4] border-t border-[#1A1A1A] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#1A1A1A]" />
            <span className="text-[10px] font-mono font-bold uppercase text-[#1A1A1A] truncate">
              {user.name} ({user.role === "admin" ? "Adviser" : "Student"})
            </span>
          </div>
        </div>

        {/* Right Side: Conversation Area */}
        <div className="md:col-span-3 flex flex-col justify-between h-full bg-[#FDFCFB] relative">
          {/* Header */}
          <div className="p-4 border-b border-[#1A1A1A] flex items-center justify-between bg-[#FDFCFB] z-10">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 bg-[#F2EDE7] border border-[#1A1A1A] shrink-0">
                {activeRoom.type === "dm" ? (
                  <BrainCircuit className="w-4 h-4 text-[#1A1A1A]" />
                ) : (
                  <MessageSquare className="w-4 h-4 text-[#1A1A1A]" />
                )}
              </div>
              <div className="truncate">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#1A1A1A] truncate">{activeRoom.name}</h3>
                <p className="text-[10px] text-[#1A1A1A]/60 font-serif italic truncate">{activeRoom.desc}</p>
              </div>
            </div>

            {/* SABS Voice/Video Secure Communications Launcher */}
            {activeRoom.id !== "dm-official-ai" && (
              <div className="flex items-center gap-1.5 shrink-0 ml-4">
                <button
                  onClick={() => startCall("voice")}
                  disabled={activeCall !== null}
                  className="p-2 bg-[#FDFCFB] hover:bg-[#F2EDE7] text-[#1A1A1A] border border-[#1A1A1A] hover:border-black rounded-none shadow-sm cursor-pointer transition disabled:opacity-50"
                  title="Initiate Voice Call"
                >
                  <Phone className="w-4 h-4 text-emerald-600" />
                </button>
                <button
                  onClick={() => startCall("video")}
                  disabled={activeCall !== null}
                  className="p-2 bg-[#FDFCFB] hover:bg-[#F2EDE7] text-[#1A1A1A] border border-[#1A1A1A] hover:border-black rounded-none shadow-sm cursor-pointer transition disabled:opacity-50"
                  title="Initiate Video Call"
                >
                  <Video className="w-4 h-4 text-indigo-600" />
                </button>
              </div>
            )}
          </div>

          {/* Conversation Core: Show Live Call session OR Standard Message Stream */}
          {activeCall ? (
            <div className="flex-grow bg-neutral-950 text-white p-5 flex flex-col justify-between relative overflow-hidden h-[520px]">
              {/* Top Row: Info & Timer */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 z-10">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${activeCall.status === "active" ? "bg-red-500 animate-pulse" : "bg-yellow-500 animate-pulse"}`}></span>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-white/70">
                    {activeCall.status === "connecting" ? "ESTABLISHING SECURE SABS CALL TUNNEL..." : `LIVE SABS CALL (${activeCallLayout.toUpperCase()} MODE)`}
                  </span>
                </div>
                {activeCall.status === "active" && (
                  <div className="flex items-center gap-2">
                    <div className="bg-red-600 text-white text-[10px] font-mono px-2 py-0.5 uppercase font-bold tracking-wider rounded-none">
                      {Math.floor(activeCall.callTime / 60).toString().padStart(2, "0")}:{(activeCall.callTime % 60).toString().padStart(2, "0")}
                    </div>
                  </div>
                )}
              </div>

              {/* Layout Mode (Zoom / Teams / Google Meet) Control Bar */}
              {activeCall.status === "active" && (
                <div className="bg-white/5 border border-white/10 p-2 rounded-none flex flex-wrap items-center justify-between gap-2 z-10 mt-1">
                  <div className="flex items-center gap-1.5">
                    <Layout className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="text-[9px] font-mono text-white/50 uppercase tracking-widest">Layout:</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => { setActiveCallLayout("zoom"); setShowPresentation(false); }}
                      className={`px-2 py-0.5 text-[8px] font-mono uppercase border transition rounded-none cursor-pointer ${
                        activeCallLayout === "zoom" && !showPresentation ? "bg-indigo-600 border-indigo-600 text-white" : "bg-transparent border-white/20 text-white/70 hover:bg-white/10"
                      }`}
                    >
                      Zoom Grid
                    </button>
                    <button
                      type="button"
                      onClick={() => { setActiveCallLayout("teams"); setShowPresentation(false); }}
                      className={`px-2 py-0.5 text-[8px] font-mono uppercase border transition rounded-none cursor-pointer ${
                        activeCallLayout === "teams" && !showPresentation ? "bg-indigo-600 border-indigo-600 text-white" : "bg-transparent border-white/20 text-white/70 hover:bg-white/10"
                      }`}
                    >
                      Teams together
                    </button>
                    <button
                      type="button"
                      onClick={() => { setActiveCallLayout("meet"); setShowPresentation(true); }}
                      className={`px-2 py-0.5 text-[8px] font-mono uppercase border transition rounded-none cursor-pointer ${
                        activeCallLayout === "meet" || showPresentation ? "bg-indigo-600 border-indigo-600 text-white" : "bg-transparent border-white/20 text-white/70 hover:bg-white/10"
                      }`}
                    >
                      Meet Presentation
                    </button>
                  </div>
                </div>
              )}

              {/* Main Call View: Remote, Local, or Presentation Slide Screens */}
              <div className="flex-grow my-3 flex items-center justify-center relative min-h-0">
                {activeCall.status === "connecting" ? (
                  <div className="text-center space-y-3">
                    <div className="w-16 h-16 bg-neutral-900 border border-white/20 rounded-none flex items-center justify-center mx-auto animate-pulse">
                      <Phone className="w-6 h-6 text-emerald-500 animate-bounce" />
                    </div>
                    <div>
                      <h4 className="font-serif text-sm font-bold tracking-tight text-white/90 text-center">Calling SABS Department Peer...</h4>
                      <p className="text-[9px] font-mono text-white/50 uppercase tracking-wider mt-1">Establishing high-fidelity audio/video socket</p>
                    </div>
                  </div>
                ) : activeCall.status === "ended" ? (
                  <div className="text-center space-y-2 text-red-400">
                    <PhoneOff className="w-8 h-8 mx-auto animate-bounce" />
                    <h4 className="font-serif text-sm font-bold uppercase tracking-wide">Call Disconnected</h4>
                    <p className="text-[9px] font-mono text-white/40 uppercase">Channel closed successfully</p>
                  </div>
                ) : (
                  /* Live Call Presentation or Layout presidencies */
                  <div className="w-full h-full relative overflow-hidden flex items-center justify-center">
                    {showPresentation ? (
                      /* Interactive Slide Presentation Mode (Meet Preset) */
                      <div className="w-full h-full grid md:grid-cols-4 gap-3">
                        {/* Slide Deck Stage */}
                        <div className="md:col-span-3 bg-neutral-900 border border-white/15 p-4 flex flex-col justify-between rounded-none relative">
                          <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2">
                            <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest flex items-center gap-1">
                              <Tv className="w-3 h-3 animate-pulse" /> Active Presentation Screen
                            </span>
                            <span className="text-[9px] font-mono text-white/50">
                              Slide {presentationSlides[currentSlideIndex].slideNumber} of {presentationSlides.length}
                            </span>
                          </div>

                          <div className="flex-grow flex flex-col justify-center py-4 px-3 bg-black/40 border border-white/5">
                            <h4 className="text-xs font-bold font-mono text-emerald-400 uppercase tracking-wide mb-3">
                              {presentationSlides[currentSlideIndex].title}
                            </h4>
                            <p className="text-[11px] font-mono leading-relaxed whitespace-pre-wrap text-white/90">
                              {presentationSlides[currentSlideIndex].content}
                            </p>
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-white/10 mt-2">
                            {/* Slide Controls */}
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => setCurrentSlideIndex((prev) => Math.max(0, prev - 1))}
                                disabled={currentSlideIndex === 0}
                                className="p-1 bg-white/10 hover:bg-white/25 disabled:opacity-30 border border-white/15 text-white cursor-pointer"
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setCurrentSlideIndex((prev) => Math.min(presentationSlides.length - 1, prev + 1))}
                                disabled={currentSlideIndex === presentationSlides.length - 1}
                                className="p-1 bg-white/10 hover:bg-white/25 disabled:opacity-30 border border-white/15 text-white cursor-pointer"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>

                            {/* Presentation Voice wave */}
                            <div className="flex items-end gap-0.5 h-4">
                              {[0.4, 0.9, 0.3, 0.7, 0.5, 0.2, 0.8, 0.1, 0.6, 0.9, 0.4].map((h, i) => (
                                <motion.div 
                                  key={i}
                                  className="w-0.5 bg-emerald-500"
                                  animate={{ height: [ `${h * 100}%`, `${(1 - h) * 100}%`, `${h * 100}%` ] }}
                                  transition={{ repeat: Infinity, duration: 0.6 + (i * 0.04), ease: "easeInOut" }}
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Speaker Side column with Local Feed & Peer info */}
                        <div className="flex flex-col gap-3 justify-center">
                          <div className="bg-neutral-900 border border-white/10 p-2.5 rounded-none text-center relative group">
                            <div className="w-10 h-10 rounded-none bg-indigo-600 border border-white/20 flex items-center justify-center mx-auto text-xs font-bold text-white uppercase mb-1">
                              {activeRoom.name.charAt(0)}
                            </div>
                            <p className="text-[9px] font-mono text-white/80 uppercase truncate">{activeRoom.name}</p>
                            <span className="text-[7px] font-mono text-emerald-400 uppercase tracking-widest block mt-0.5">Listening...</span>
                          </div>

                          <div className="bg-neutral-900 border border-white/10 p-2.5 rounded-none text-center relative">
                            {activeCall.type === "video" && !activeCall.isCameraOff ? (
                              <video 
                                ref={localVideoRef}
                                autoPlay 
                                playsInline 
                                muted 
                                className="w-full aspect-video object-cover transform -scale-x-100 border border-white/20"
                              />
                            ) : (
                              <div className="w-full aspect-video bg-neutral-800 flex items-center justify-center text-[10px] font-bold text-white uppercase border border-white/20">
                                {user.name.charAt(0)} (Self)
                              </div>
                            )}
                            <p className="text-[9px] font-mono text-white/80 uppercase truncate mt-1">Self Speaker</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Camera grids / Layout modes (Zoom or Teams presets) */
                      <div className="w-full h-full relative">
                        {activeCallLayout === "teams" ? (
                          /* Teams Together Mode (Simulating a beautiful classical SABS auditorium stage) */
                          <div className="w-full h-full border border-white/10 bg-neutral-900 relative flex flex-col justify-end p-4 overflow-hidden rounded-none shadow-inner">
                            {/* Hand-sketched Sindh heritage SABS backdrop */}
                            <div className="absolute inset-0 opacity-20 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=800')" }}></div>
                            <div className="absolute top-4 left-4 bg-black/60 border border-indigo-500/30 p-2 text-center text-indigo-400 z-10 rounded-none">
                              <p className="text-[8px] font-mono uppercase tracking-widest">SABS Lecture auditorium stage</p>
                            </div>

                            {/* Sitting avatars grouped together side-by-side */}
                            <div className="relative z-10 flex items-end justify-center gap-12 sm:gap-24 h-48 pb-6">
                              {/* Remote participant */}
                              <div className="flex flex-col items-center">
                                <div className="w-20 h-20 bg-indigo-900 border-2 border-indigo-500 flex items-center justify-center rounded-full shadow-lg relative transform hover:scale-105 transition">
                                  <span className="font-serif text-xl font-bold text-white uppercase">{activeRoom.name.charAt(0)}</span>
                                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border border-neutral-900 rounded-full"></span>
                                </div>
                                <span className="bg-black/80 px-2 py-0.5 text-[8px] font-mono uppercase text-white/90 border border-white/10 mt-2 truncate w-24 text-center">
                                  {activeRoom.name}
                                </span>
                              </div>

                              {/* Self participant */}
                              <div className="flex flex-col items-center">
                                {activeCall.type === "video" && !activeCall.isCameraOff ? (
                                  <div className="w-20 h-20 border-2 border-emerald-500 overflow-hidden rounded-full shadow-lg relative transform hover:scale-105 transition bg-neutral-800">
                                    <video 
                                      ref={localVideoRef}
                                      autoPlay 
                                      playsInline 
                                      muted 
                                      className="w-full h-full object-cover transform -scale-x-100"
                                    />
                                  </div>
                                ) : (
                                  <div className="w-20 h-20 bg-neutral-800 border-2 border-emerald-500 flex items-center justify-center rounded-full shadow-lg relative transform hover:scale-105 transition">
                                    <span className="font-serif text-xl font-bold text-white uppercase">{user.name.charAt(0)}</span>
                                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border border-neutral-900 rounded-full"></span>
                                  </div>
                                )}
                                <span className="bg-black/80 px-2 py-0.5 text-[8px] font-mono uppercase text-white/90 border border-white/10 mt-2 truncate w-24 text-center">
                                  {user.name} (Self)
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          /* Zoom Standard Grid View (Dual video panels with high-contrast speaking speaker indicators) */
                          <div className="w-full h-full grid sm:grid-cols-2 gap-4">
                            {/* Panel 1: Peer Box */}
                            <div className="bg-neutral-900 border-2 border-indigo-500/80 p-4 flex flex-col items-center justify-center relative overflow-hidden group">
                              <div className="absolute inset-0 opacity-10 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=400')" }}></div>
                              
                              <div className="relative z-10 text-center space-y-3">
                                <div className="w-16 h-16 bg-neutral-800 border-2 border-indigo-500 flex items-center justify-center mx-auto rounded-none relative">
                                  <span className="font-serif font-black text-xl text-white">
                                    {activeRoom.name.charAt(0)}
                                  </span>
                                  <span className="absolute inset-0 border-2 border-indigo-400/30 animate-ping"></span>
                                </div>
                                <div>
                                  <h4 className="font-serif text-xs font-bold text-white uppercase tracking-wider">
                                    {activeRoom.name} Peer
                                  </h4>
                                  <p className="text-[8px] font-mono text-indigo-400 uppercase tracking-widest">Active speaker feed</p>
                                </div>

                                {/* Peer dynamic visualizer */}
                                <div className="flex justify-center items-end gap-0.5 h-4 pt-1">
                                  {[0.5, 0.8, 0.3, 0.6, 0.9, 0.2, 0.7].map((h, i) => (
                                    <motion.div 
                                      key={i}
                                      className="w-0.5 bg-indigo-500"
                                      animate={{ height: [ `${h * 100}%`, `${(1 - h) * 100}%`, `${h * 100}%` ] }}
                                      transition={{ repeat: Infinity, duration: 0.7 + (i * 0.04), ease: "easeInOut" }}
                                    />
                                  ))}
                                </div>
                              </div>
                              <span className="absolute bottom-2 left-2 bg-black/75 border border-white/10 px-2 py-0.5 text-[8px] font-mono uppercase text-white/90">
                                {activeRoom.name}
                              </span>
                            </div>

                            {/* Panel 2: Self Box */}
                            <div className="bg-neutral-900 border border-white/15 flex flex-col items-center justify-center relative overflow-hidden">
                              {activeCall.type === "video" && !activeCall.isCameraOff ? (
                                <video 
                                  ref={localVideoRef}
                                  autoPlay 
                                  playsInline 
                                  muted 
                                  className="absolute inset-0 w-full h-full object-cover transform -scale-x-100"
                                />
                              ) : (
                                <div className="text-center space-y-2 relative z-10">
                                  <div className="w-14 h-14 bg-neutral-800 border border-white/20 flex items-center justify-center mx-auto rounded-none">
                                    <span className="font-serif text-lg font-bold text-white uppercase">{user.name.charAt(0)}</span>
                                  </div>
                                  <p className="text-[10px] font-mono text-white/70 uppercase">Camera Off</p>
                                </div>
                              )}
                              <span className="absolute bottom-2 left-2 bg-black/75 border border-white/10 px-2 py-0.5 text-[8px] font-mono uppercase text-white/90">
                                {user.name} (Self)
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Call Controls Toolbar */}
              <div className="flex justify-center items-center gap-3 z-10 border-t border-white/10 pt-3">
                {/* Mic mute/unmute */}
                <button
                  type="button"
                  onClick={toggleMute}
                  className={`p-2.5 rounded-full border transition cursor-pointer ${
                    activeCall.isMuted 
                      ? "bg-red-600 border-red-600 text-white hover:bg-red-700" 
                      : "bg-white/10 border-white/20 text-white hover:bg-white/20"
                  }`}
                  title={activeCall.isMuted ? "Unmute Microphone" : "Mute Microphone"}
                >
                  {activeCall.isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                </button>

                {/* Camera on/off (Only for video call) */}
                {activeCall.type === "video" && (
                  <button
                    type="button"
                    onClick={toggleCamera}
                    className={`p-2.5 rounded-full border transition cursor-pointer ${
                      activeCall.isCameraOff 
                        ? "bg-red-600 border-red-600 text-white hover:bg-red-700" 
                        : "bg-white/10 border-white/20 text-white hover:bg-white/20"
                    }`}
                    title={activeCall.isCameraOff ? "Turn Video On" : "Turn Video Off"}
                  >
                    {activeCall.isCameraOff ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
                  </button>
                )}

                {/* Presentation Share Control */}
                <button
                  type="button"
                  onClick={() => setShowPresentation(!showPresentation)}
                  className={`p-2.5 rounded-full border transition cursor-pointer ${
                    showPresentation 
                      ? "bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700" 
                      : "bg-white/10 border-white/20 text-white hover:bg-white/20"
                  }`}
                  title={showPresentation ? "Stop Presentation" : "Share Presentation Slides"}
                >
                  <Presentation className="w-3.5 h-3.5" />
                </button>

                {/* End Call Button */}
                <button
                  type="button"
                  onClick={endCall}
                  className="p-2.5 bg-red-600 hover:bg-red-700 border border-red-600 rounded-full text-white transition cursor-pointer shadow-lg transform active:scale-95"
                  title="End SABS Call Session"
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Message Stream */}
              <div ref={scrollContainerRef} className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#FDFCFB]">
                {loading && messages.length === 0 ? (
                  <div className="flex justify-center items-center h-full text-[#1A1A1A]/60 text-xs italic">
                    <Loader2 className="w-4 h-4 animate-spin mr-2" /> Entering chat room...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-[#1A1A1A]/60 text-xs space-y-2 p-6 text-center">
                    <HelpCircle className="w-8 h-8 text-[#1A1A1A]/30" />
                    <h5 className="font-bold uppercase tracking-wider text-[#1A1A1A]">No messages in room</h5>
                    <p className="max-w-xs text-[11px] italic font-serif">"Send the first message to prompt SABS community discussions or request official AI support!"</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.senderId === user.id;
                    const isAI = msg.senderId === "official-ai";
                    
                    return (
                      <div key={msg.id} className={`flex gap-3 max-w-xl ${isMe ? "ml-auto flex-row-reverse" : "mr-auto"}`}>
                        <div className={`w-8 h-8 rounded-none border shrink-0 flex items-center justify-center font-mono text-xs font-bold ${
                          isAI 
                            ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                            : isMe 
                            ? "bg-[#1A1A1A]/80 text-white border-[#1A1A1A]" 
                            : "bg-[#F2EDE7] text-[#1A1A1A] border-[#1A1A1A]"
                        }`}>
                          {isAI ? "AI" : msg.senderName.charAt(0)}
                        </div>
      
                        <div className="space-y-1">
                          <div className={`flex items-center gap-1.5 text-[9px] font-mono text-[#1A1A1A]/60 uppercase tracking-wider ${isMe ? "justify-end" : ""}`}>
                            <span className="font-bold text-[#1A1A1A]">{msg.senderName}</span>
                            {msg.senderRole === "admin" && (
                              <span className="px-1 bg-[#1A1A1A] text-white border border-[#1A1A1A] text-[8px] font-bold">
                                Official
                              </span>
                            )}
                            <span>•</span>
                            <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
      
                          <div className={`p-4 rounded-none text-xs font-sans leading-relaxed whitespace-pre-wrap border ${
                            isMe 
                              ? "bg-[#1A1A1A] text-white border-[#1A1A1A]" 
                              : isAI 
                              ? "bg-[#F2EDE7] border-[#1A1A1A] text-[#1A1A1A] italic font-serif"
                              : "bg-[#F9F7F4] border-[#1A1A1A]/40 text-[#1A1A1A]"
                          }`}>
                            {msg.content}
                            {msg.imageUrl && (
                              <div 
                                onClick={() => setLightboxUrl(msg.imageUrl)} 
                                className="mt-2.5 overflow-hidden border border-[#1A1A1A]/20 max-w-sm cursor-zoom-in hover:opacity-90 transition relative group bg-white/5"
                              >
                                <img 
                                  src={msg.imageUrl} 
                                  alt="Attached Artwork" 
                                  className="w-full h-auto max-h-48 object-cover border border-[#1A1A1A]/10"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-[10px] uppercase font-mono tracking-wider font-bold text-white">
                                  Click to Expand Painting
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {/* AI Typing Simulator */}
                {aiTyping && (
                  <div className="flex gap-3 mr-auto max-w-xs items-end">
                    <div className="w-8 h-8 rounded-none bg-[#1A1A1A] text-white flex items-center justify-center font-mono text-xs font-bold border border-[#1A1A1A]">
                      AI
                    </div>
                    <div className="bg-[#F2EDE7] border border-[#1A1A1A] px-4 py-2.5 rounded-none text-xs text-slate-500 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A] animate-bounce"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A] animate-bounce delay-100"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A] animate-bounce delay-200"></span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Optional Attachment Preview Row */}
              {attachedImageUrl && (
                <div className="px-4 py-2 bg-[#F2EDE7] border-t border-[#1A1A1A] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img 
                      src={attachedImageUrl} 
                      alt="Attachment Preview" 
                      className="w-10 h-10 object-cover border border-[#1A1A1A]"
                      referrerPolicy="no-referrer"
                    />
                    <div className="text-[10px]">
                      <p className="font-bold text-[#1A1A1A] uppercase tracking-wider">Painting Attachment Ready</p>
                      <p className="text-[#1A1A1A]/60">This artwork will be posted with your message.</p>
                    </div>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => setAttachedImageUrl("")}
                    className="p-1 hover:bg-[#1A1A1A]/10 text-red-600 cursor-pointer transition border border-[#1A1A1A]/20"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Media Toolbars & Popovers bar */}
              <div className="px-4 py-2 border-t border-[#1A1A1A] bg-[#F2EDE7] flex items-center justify-between gap-2 relative">
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Local Painting Uploader */}
                  <label className="p-1.5 bg-[#FDFCFB] hover:bg-[#F9F7F4] border border-[#1A1A1A] cursor-pointer text-[#1A1A1A] flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider shadow-sm">
                    <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Upload Painting</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setIsUploading(true);
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setAttachedImageUrl(reader.result as string);
                            setIsUploading(false);
                          };
                          reader.readAsDataURL(file);
                        }
                      }} 
                      className="hidden" 
                    />
                  </label>

                  {/* Emoji Picker Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowEmojiPicker(!showEmojiPicker);
                      setShowMemePicker(false);
                    }}
                    className={`p-1.5 border flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider cursor-pointer shadow-sm transition ${
                      showEmojiPicker ? "bg-[#1A1A1A] text-white border-[#1A1A1A]" : "bg-[#FDFCFB] border-[#1A1A1A] text-[#1A1A1A] hover:bg-[#F9F7F4]"
                    }`}
                  >
                    <Smile className="w-3.5 h-3.5 text-amber-500" />
                    <span>Emoji</span>
                  </button>

                  {/* SABS Meme/GIF Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowMemePicker(!showMemePicker);
                      setShowEmojiPicker(false);
                    }}
                    className={`p-1.5 border flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider cursor-pointer shadow-sm transition ${
                      showMemePicker ? "bg-[#1A1A1A] text-white border-[#1A1A1A]" : "bg-[#FDFCFB] border-[#1A1A1A] text-[#1A1A1A] hover:bg-[#F9F7F4]"
                    }`}
                  >
                    <Sparkle className="w-3.5 h-3.5 text-purple-600 animate-spin" />
                    <span>SABS Memes</span>
                  </button>
                </div>

                <span className="text-[9px] font-mono text-[#1A1A1A]/40 uppercase tracking-widest hidden md:inline">
                  Unlimited SABS Text Hub • Unrestricted Length
                </span>

                {/* Popovers */}
                <AnimatePresence>
                  {showEmojiPicker && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute bottom-12 left-4 bg-[#FDFCFB] border border-[#1A1A1A] p-3 shadow-xl z-30 max-w-[240px] grid grid-cols-6 gap-2"
                    >
                      {customEmojis.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => {
                            setContent((prev) => prev + emoji);
                            setShowEmojiPicker(false);
                          }}
                          className="w-8 h-8 flex items-center justify-center text-lg hover:bg-[#F2EDE7] border border-transparent hover:border-[#1A1A1A] transition rounded-none cursor-pointer"
                        >
                          {emoji}
                        </button>
                      ))}
                    </motion.div>
                  )}

                  {showMemePicker && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute bottom-12 left-4 bg-[#FDFCFB] border border-[#1A1A1A] p-4 shadow-xl z-30 w-80 max-h-72 overflow-y-auto space-y-3"
                    >
                      <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] border-b border-[#1A1A1A] pb-1 flex items-center justify-between">
                        <span>Select SABS Student Meme Card</span>
                        <X className="w-3 h-3 cursor-pointer" onClick={() => setShowMemePicker(false)} />
                      </h4>
                      <div className="grid grid-cols-2 gap-2">
                        {sabsMemes.map((m) => (
                          <button
                            key={m.name}
                            type="button"
                            onClick={() => {
                              setAttachedImageUrl(m.url);
                              setContent(m.caption);
                              setShowMemePicker(false);
                            }}
                            className="text-left border border-[#1A1A1A]/20 hover:border-[#1A1A1A] bg-[#F9F7F4] p-1.5 transition rounded-none flex flex-col gap-1 cursor-pointer group"
                          >
                            <img 
                              src={m.url} 
                              alt={m.name} 
                              className="w-full h-16 object-cover border border-[#1A1A1A]/10 grayscale group-hover:grayscale-0 transition"
                              referrerPolicy="no-referrer"
                            />
                            <p className="text-[8px] font-bold uppercase truncate tracking-tight text-[#1A1A1A]">{m.name}</p>
                            <p className="text-[7px] text-[#1A1A1A]/60 leading-tight line-clamp-2 italic font-serif">"{m.caption}"</p>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Form message sender */}
              <form onSubmit={handleSend} className="p-4 border-t border-[#1A1A1A] bg-[#F9F7F4] flex items-center gap-2.5">
                <input
                  type="text"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={activeRoom.id === "dm-official-ai" ? "Ask SABS AI Adviser for career advice, fee voucher issues..." : "Message channel..."}
                  className="flex-1 px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none"
                />
                <button
                  type="submit"
                  disabled={(!content.trim() && !attachedImageUrl) || aiTyping}
                  className="p-3 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 disabled:opacity-50 text-white rounded-none border border-[#1A1A1A] shadow transition duration-200 shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Lightbox Modal for Artworks / Paintings */}
      {lightboxUrl && (
        <div 
          className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxUrl(null)}
        >
          <button 
            onClick={() => setLightboxUrl(null)}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-none border border-white/20 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="max-w-4xl w-full h-full max-h-[85vh] flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img 
              src={lightboxUrl} 
              alt="Expanded SABS Art" 
              className="max-w-full max-h-full object-contain border border-white/20 shadow-2xl"
              referrerPolicy="no-referrer"
            />
          </div>
          <p className="text-white/60 text-xs font-serif italic mt-4 text-center">"SABS Portfolio Showcase - High Resolution Master View"</p>
        </div>
      )}

      <DynamicSectionsManager user={user} pageKey="lounge" onUpdateUser={onUpdateUser} />
    </div>
  );
}
