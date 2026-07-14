import React, { useState, useEffect, useRef } from "react";
import { 
  Award, 
  BookOpen, 
  Calendar, 
  Check, 
  CheckCircle, 
  Clock, 
  MessageSquare, 
  Star, 
  User, 
  Users, 
  Loader2, 
  Sparkles, 
  SlidersHorizontal,
  ChevronRight,
  ThumbsUp,
  AlertCircle,
  Send,
  Phone,
  Video,
  PhoneOff,
  Mic,
  MicOff,
  VideoOff,
  Monitor,
  Plus,
  Trash2,
  Edit3,
  Upload,
  X,
  ChevronLeft,
  Sparkle,
  Layers,
  ListTodo,
  Activity,
  FileText,
  CheckSquare,
  Square,
  Volume2,
  VolumeX,
  Info,
  CalendarDays,
  Target
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ServiceRating {
  serviceName: string;
  averageRating: number;
  totalVotes: number;
  points: number;
}

interface Mentor {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  bio: string;
  profilePic: string;
  coverImage: string;
  skills: string;
  experience: string;
  education: string;
  portfolioWorks: string;
  averageRating: number;
  totalRatings: number;
  communityPoints: number;
  serviceRatings: ServiceRating[];
}

interface MentorshipSession {
  id: string;
  mentorId: string;
  mentorName: string;
  studentId: string;
  studentName: string;
  serviceName: string;
  notes: string;
  status: 'pending' | 'approved' | 'completed' | 'cancelled';
  createdAt: string;
}

interface MentorshipHubProps {
  currentUser: {
    id: string;
    name: string;
    role: string;
    department: string;
    email?: string;
  };
}

const SERVICES = [
  "Portfolio Masterclass Review",
  "Career & Industry Launchpad",
  "Thesis Concept Criticism",
  "Fine Art Technique Coaching",
  "General Academic Counseling"
];

const EM_CUSTOM_EMOJIS = ["🎨", "🖌️", "📐", "🏛️", "✨", "🚀", "💡", "👏", "🔥", "🙌", "❤️", "👍", "🎓"];

export default function MentorshipHub({ currentUser }: MentorshipHubProps) {
  // Navigation tabs: directory, lounge, workspace, events
  const [activeHubTab, setActiveHubTab] = useState<"directory" | "lounge" | "workspace" | "events">("directory");

  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [allProfiles, setAllProfiles] = useState<any[]>([]);
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [sessions, setSessions] = useState<MentorshipSession[]>([]);
  const [loadingMentors, setLoadingMentors] = useState(true);
  const [loadingSessions, setLoadingSessions] = useState(false);
  
  // Filtering & Search for directory
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all"); // 'all', 'faculty', 'alumni', 'professional'
  const [deptFilter, setDeptFilter] = useState("all");

  // Booking states
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [bookingService, setBookingService] = useState(SERVICES[0]);
  const [bookingNotes, setBookingNotes] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Rating/Review states
  const [ratingMentorId, setRatingMentorId] = useState("");
  const [ratingService, setRatingService] = useState(SERVICES[0]);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingReview, setRatingReview] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [selectedMentorReviews, setSelectedMentorReviews] = useState<any[]>([]);
  const [viewingReviewsMentor, setViewingReviewsMentor] = useState<Mentor | null>(null);

  // SABS-SPHERE Lounge States
  const [loungeRooms] = useState([
    { id: "lounge-general", name: "SABS Mentorship Roundtable", type: "group", desc: "General chat connecting SABS student designers with certified experts." },
    { id: "fine-arts-lounge", name: "Traditional Miniatures & Hala Blue Pottery", type: "group", desc: "Coaching and critique on classical forms, geometry, and heritage crafts." },
    { id: "design-ux-lounge", name: "Communication Design & Modern UX", type: "group", desc: "SABS industry feedback, vector patterns, portfolio curation, and resume review." }
  ]);
  const [selectedChatRoom, setSelectedChatRoom] = useState<any>(loungeRooms[0]);
  const [activeDirectUser, setActiveDirectUser] = useState<Mentor | null>(null);
  const [loungeMessages, setLoungeMessages] = useState<any[]>([]);
  const [chatInputText, setChatInputText] = useState("");
  const [chatAttachedImg, setChatAttachedImg] = useState("");
  const [isLoungeUploading, setIsLoungeUploading] = useState(false);
  const [showLoungeEmojis, setShowLoungeEmojis] = useState(false);

  // Call simulation states
  const [activeCallSession, setActiveCallSession] = useState<{
    isOpen: boolean;
    type: "voice" | "video";
    status: "connecting" | "active" | "ended";
    isMuted: boolean;
    isCameraOff: boolean;
    isScreenSharing: boolean;
    callTime: number;
    layout: "meet" | "zoom" | "teams";
    showSlides: boolean;
  } | null>(null);
  const [currentCallSlide, setCurrentCallSlide] = useState(0);

  // Productivity states
  const [notesList, setNotesList] = useState<any[]>([]);
  const [activeNote, setActiveNote] = useState<any | null>(null);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const [tasksList, setTasksList] = useState<any[]>([]);
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("general");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");

  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>("2026-07-14");

  const filteredChatUsers = React.useMemo(() => {
    // Return all profiles except the current user themselves
    const list = allProfiles.filter(p => p.id !== currentUser.id && p.status === "approved");
    
    if (chatSearchQuery.trim()) {
      const q = chatSearchQuery.toLowerCase();
      return list.filter(p => 
        p.name?.toLowerCase().includes(q) || 
        p.department?.toLowerCase().includes(q) || 
        p.skills?.toLowerCase().includes(q) ||
        p.role?.toLowerCase().includes(q)
      );
    }
    
    // Default: Sort by opposite roles so students see mentors first, and mentors see students first!
    const mentorsFirst = currentUser.role === "student";
    return [...list].sort((a, b) => {
      const aIsOpposite = mentorsFirst ? (a.role === "faculty" || a.role === "alumni" || a.role === "professional") : (a.role === "student");
      const bIsOpposite = mentorsFirst ? (b.role === "faculty" || b.role === "alumni" || b.role === "professional") : (b.role === "student");
      if (aIsOpposite && !bIsOpposite) return -1;
      if (!aIsOpposite && bIsOpposite) return 1;
      return 0;
    });
  }, [allProfiles, chatSearchQuery, currentUser]);

  // Event Engine states
  const [eventsList, setEventsList] = useState<any[]>([]);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDesc, setEventDesc] = useState("");
  const [eventCategory, setEventCategory] = useState("Exhibition");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventImage, setEventImage] = useState("");
  const [creatingEvent, setCreatingEvent] = useState(false);
  const [eventSuccess, setEventSuccess] = useState(false);

  const departments = [
    "Fine Art",
    "Design",
    "Architecture",
    "Communication Design",
    "Textile Design",
    "Ceramic & Hala Miniature"
  ];

  const presentationSlides = [
    {
      title: "SABS Final Curation Criterias",
      slideNumber: 1,
      content: "🎨 THE BALANCED SABS PORTFOLIO\n\n• Regional Authenticity: Merging Sindh Hala blue pottery geometry with clean UI vectors.\n• Curation Layout: High contrast off-whites with thin solid borders.\n• Scale: Balanced negative spacing with small technical monospaced tags."
    },
    {
      title: "Indus Clay & Miniatures Research Study",
      slideNumber: 2,
      content: "🏺 ORGANIC TERRACOTTA METHODOLOGIES\n\n• Location: Hala & Bhit Shah artisan studios.\n• Palette: Real organic indigo combined with cobalt oxide glazes.\n• Scale: Authentic Mughal detailing on handmade organic clay plaques."
    },
    {
      title: "Venture pitch: Jamshoro Craft Archive",
      slideNumber: 3,
      content: "📈 PRESERVING HERITAGE DIGITALLY\n\n• Goal: Create the SABS-Sphere high-fidelity 3D museum asset tracker.\n• Channels: Local digital auctions, university thesis catalogues, and global design licensing."
    }
  ];

  useEffect(() => {
    fetchMentors();
    fetchAllProfiles();
    fetchSessions();
    fetchNotes();
    fetchTasks();
    fetchEvents();
  }, []);

  // Poll chat messages
  useEffect(() => {
    fetchLoungeMessages();
    const interval = setInterval(fetchLoungeMessages, 4000);
    return () => clearInterval(interval);
  }, [selectedChatRoom, activeDirectUser]);

  // Audio synths for call alerts
  const playCallSynth = (tone: "ring" | "connect" | "disconnect") => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      if (tone === "ring") {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc1.frequency.value = 440;
        osc2.frequency.value = 480;
        gainNode.gain.setValueAtTime(0.12, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);
        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc1.start();
        osc2.start();
        osc1.stop(ctx.currentTime + 1.2);
        osc2.stop(ctx.currentTime + 1.2);
      } else if (tone === "connect") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(523, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(784, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (tone === "disconnect") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(330, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.35);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      }
    } catch (e) {
      console.warn("Call AudioContext blocked/not supported", e);
    }
  };

  const fetchMentors = async () => {
    setLoadingMentors(true);
    try {
      const res = await fetch("/api/mentors");
      if (res.ok) {
        const data = await res.json();
        setMentors(data);
      }
    } catch (err) {
      console.error("Error fetching mentors:", err);
    } finally {
      setLoadingMentors(false);
    }
  };

  const fetchAllProfiles = async () => {
    try {
      const res = await fetch("/api/users/profiles");
      if (res.ok) {
        const data = await res.json();
        setAllProfiles(data);
      }
    } catch (e) {
      console.error("Failed to fetch all profiles", e);
    }
  };

  const fetchSessions = async () => {
    if (!currentUser?.id) return;
    setLoadingSessions(true);
    try {
      const res = await fetch(`/api/mentorship/sessions/${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
      }
    } catch (err) {
      console.error("Error fetching sessions:", err);
    } finally {
      setLoadingSessions(false);
    }
  };

  const fetchNotes = async () => {
    try {
      const res = await fetch(`/api/mentorship/notes/${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setNotesList(data);
      }
    } catch (e) {
      console.error("Error loading notes:", e);
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await fetch(`/api/mentorship/tasks/${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setTasksList(data);
      }
    } catch (e) {
      console.error("Error loading tasks:", e);
    }
  };

  const fetchEvents = async () => {
    try {
      const res = await fetch("/api/mentorship/events");
      if (res.ok) {
        const data = await res.json();
        setEventsList(data);
      }
    } catch (e) {
      console.error("Error loading events:", e);
    }
  };

  const handleBookSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentor) return;
    setBookingLoading(true);
    try {
      const res = await fetch("/api/mentorship/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mentorId: selectedMentor.id,
          mentorName: selectedMentor.name,
          studentId: currentUser.id,
          studentName: currentUser.name,
          serviceName: bookingService,
          notes: bookingNotes
        })
      });
      if (res.ok) {
        setBookingSuccess(true);
        setBookingNotes("");
        fetchSessions();
        setTimeout(() => {
          setBookingSuccess(false);
          setSelectedMentor(null);
        }, 3000);
      }
    } catch (err) {
      console.error("Error booking session:", err);
    } finally {
      setBookingLoading(false);
    }
  };

  const handleUpdateSessionStatus = async (sessionId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/mentorship/sessions/${sessionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchSessions();
      }
    } catch (err) {
      console.error("Error updating session status:", err);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingMentorId) return;
    setReviewLoading(true);
    try {
      const res = await fetch("/api/mentorship/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mentorId: ratingMentorId,
          studentId: currentUser.id,
          studentName: currentUser.name,
          serviceName: ratingService,
          rating: ratingValue,
          review: ratingReview
        })
      });
      if (res.ok) {
        setReviewSuccess(true);
        setRatingReview("");
        fetchMentors(); // Refresh points!
        setTimeout(() => setReviewSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Error submitting review:", err);
    } finally {
      setReviewLoading(false);
    }
  };

  const fetchMentorReviews = async (mentor: Mentor) => {
    setViewingReviewsMentor(mentor);
    try {
      const res = await fetch(`/api/mentorship/ratings/${mentor.id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedMentorReviews(data);
      }
    } catch (err) {
      console.error("Error fetching mentor reviews:", err);
    }
  };

  // Lounge messaging implementation
  const fetchLoungeMessages = async () => {
    let roomId = "";
    if (activeDirectUser) {
      roomId = `dm-${activeDirectUser.id}`;
    } else if (selectedChatRoom) {
      roomId = selectedChatRoom.id;
    } else {
      return;
    }
    
    try {
      const res = await fetch(`/api/chat/messages/${roomId}?userId=${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setLoungeMessages(data);
      }
    } catch (e) {
      console.warn("Silent chat poll error:", e);
    }
  };

  const handleSendLoungeMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInputText.trim() && !chatAttachedImg) return;
    
    let roomId = "";
    let recipientId = undefined;
    
    if (activeDirectUser) {
      roomId = `dm-${activeDirectUser.id}`;
      recipientId = activeDirectUser.id;
    } else if (selectedChatRoom) {
      roomId = selectedChatRoom.id;
    } else {
      return;
    }

    try {
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId,
          senderId: currentUser.id,
          senderName: currentUser.name,
          senderRole: currentUser.role,
          recipientId,
          content: chatInputText,
          imageUrl: chatAttachedImg || undefined
        })
      });

      if (res.ok) {
        setChatInputText("");
        setChatAttachedImg("");
        fetchLoungeMessages();
      }
    } catch (err) {
      console.error("Error posting lounge message:", err);
    }
  };

  // Helper local upload simulation for Lounge portfolio files (Reads as base64)
  const handleLoungeUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsLoungeUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setChatAttachedImg(reader.result);
      }
      setIsLoungeUploading(false);
    };
    reader.onerror = () => {
      setIsLoungeUploading(false);
    };
    reader.readAsDataURL(file);
  };

  // Virtual Review Call handling
  const startLoungeReviewCall = (type: "voice" | "video") => {
    playCallSynth("ring");
    setActiveCallSession({
      isOpen: true,
      type,
      status: "connecting",
      isMuted: false,
      isCameraOff: false,
      isScreenSharing: false,
      callTime: 0,
      layout: "zoom",
      showSlides: true
    });

    // Simulate active connect
    setTimeout(() => {
      playCallSynth("connect");
      setActiveCallSession(prev => prev ? { ...prev, status: "active" } : null);
    }, 2500);
  };

  const endLoungeReviewCall = () => {
    playCallSynth("disconnect");
    setActiveCallSession(null);
  };

  // Note Scratchpad operations
  const selectOrCreateNote = (note: any) => {
    if (note) {
      setActiveNote(note);
      setNoteTitle(note.title);
      setNoteContent(note.content);
    } else {
      setActiveNote(null);
      setNoteTitle("New Curation Session Note");
      setNoteContent("- Date: " + new Date().toLocaleDateString() + "\n- Advisor:\n\n- Key Portfolio Review Feedback:\n");
    }
  };

  const handleSaveNote = async () => {
    if (!noteTitle.trim()) return;
    setSavingNote(true);
    try {
      const res = await fetch("/api/mentorship/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeNote?.id || undefined,
          userId: currentUser.id,
          title: noteTitle,
          content: noteContent
        })
      });
      if (res.ok) {
        const saved = await res.json();
        setActiveNote(saved);
        fetchNotes();
      }
    } catch (e) {
      console.error("Failed to save note:", e);
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!confirm("Delete this portfolio review note permanently?")) return;
    try {
      const res = await fetch(`/api/mentorship/notes/${noteId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        if (activeNote?.id === noteId) {
          setActiveNote(null);
          setNoteTitle("");
          setNoteContent("");
        }
        fetchNotes();
      }
    } catch (e) {
      console.error("Failed to delete note:", e);
    }
  };

  // Kanban task manager operations
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    try {
      const res = await fetch("/api/mentorship/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          text: newTaskText,
          category: newTaskCategory,
          dueDate: newTaskDueDate || new Date().toISOString().split("T")[0],
          status: "todo"
        })
      });
      if (res.ok) {
        setNewTaskText("");
        setNewTaskCategory("general");
        setNewTaskDueDate("");
        fetchTasks();
      }
    } catch (e) {
      console.error("Failed to add action item:", e);
    }
  };

  const toggleTaskStatus = async (taskId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "todo" ? "completed" : "todo";
    try {
      const res = await fetch(`/api/mentorship/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        fetchTasks();
      }
    } catch (e) {
      console.error("Failed to toggle action item status:", e);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      const res = await fetch(`/api/mentorship/tasks/${taskId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchTasks();
      }
    } catch (e) {
      console.error("Failed to delete action item:", e);
    }
  };

  // Event planning module operations (Creates & Schedules Event + Syncs to Calendar)
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() || !eventDate) return;
    
    setCreatingEvent(true);
    try {
      const res = await fetch("/api/mentorship/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: eventTitle,
          description: eventDesc,
          category: eventCategory,
          date: eventDate,
          time: eventTime || "12:00",
          location: eventLocation || "SABS Campus, Jamshoro",
          imageUrl: eventImage || undefined,
          createdBy: currentUser.id,
          userName: currentUser.name
        })
      });
      if (res.ok) {
        setEventSuccess(true);
        setEventTitle("");
        setEventDesc("");
        setEventDate("");
        setEventTime("");
        setEventLocation("");
        setEventImage("");
        
        // Refresh event lists and calendar sync
        fetchEvents();
        setTimeout(() => setEventSuccess(false), 3000);
      }
    } catch (e) {
      console.error("Failed to save exhibition event:", e);
    } finally {
      setCreatingEvent(false);
    }
  };

  // Read flyer local uploader simulation (Base64 conversion)
  const handleFlyerUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setEventImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm("Cancel this mentorship event?")) return;
    try {
      const res = await fetch(`/api/mentorship/events/${id}`, { method: "DELETE" });
      if (res.ok) fetchEvents();
    } catch (e) {
      console.error("Failed to delete event:", e);
    }
  };

  // Filter mentors logic
  const filteredMentors = mentors.filter((m) => {
    if (roleFilter !== "all" && m.role !== roleFilter) return false;
    if (deptFilter !== "all" && m.department !== deptFilter) return false;
    if (searchQuery.trim()) {
      const term = searchQuery.toLowerCase();
      const matchName = m.name.toLowerCase().includes(term);
      const matchBio = (m.bio || "").toLowerCase().includes(term);
      const matchSkills = (m.skills || "").toLowerCase().includes(term);
      const matchDept = m.department.toLowerCase().includes(term);
      if (!matchName && !matchBio && !matchSkills && !matchDept) return false;
    }
    return true;
  });

  // Top service badge calculation
  const getTopServiceBadge = (mentor: Mentor) => {
    if (!mentor.serviceRatings || mentor.serviceRatings.length === 0) {
      return { service: "Elite Counseling", points: mentor.communityPoints };
    }
    const top = [...mentor.serviceRatings].sort((a, b) => b.points - a.points)[0];
    return { service: top.serviceName, points: top.points };
  };

  // Calendar rendering helper for July 2026
  const getDaysInJuly2026 = () => {
    // July 2026 begins on a Wednesday (3 leading placeholders)
    const days: any[] = [];
    for (let i = 0; i < 3; i++) {
      days.push({ placeholder: true });
    }
    for (let d = 1; d <= 31; d++) {
      const dayStr = `2026-07-${d < 10 ? "0" + d : d}`;
      days.push({ day: d, dateStr: dayStr });
    }
    return days;
  };

  // Retrieve calendar content dynamically for day selection
  const getSelectedDayItems = () => {
    const daySessions = sessions.filter(s => s.status === "approved" && s.notes.includes(selectedCalendarDate));
    // Check if any event falls on this date
    const dayEvents = eventsList.filter(e => e.date === selectedCalendarDate);
    return { daySessions, dayEvents };
  };

  const selectedDayData = getSelectedDayItems();

  return (
    <div className="space-y-8 animate-fadeIn" id="sabs-sphere-mentorship-hub">
      {/* SABS PORTAL BRANDED HEADER */}
      <div className="bg-[#1A1A1A] text-[#F2EDE7] p-8 border border-[#1A1A1A] relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2 max-w-2xl text-left">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold">SABS-SPHERE MENTORSHIP HUB PORTAL</span>
          </div>
          <h2 className="font-serif text-3xl font-bold tracking-tight uppercase leading-tight">
            SABS-SPHERE MENTORSHIP & COUNSELING
          </h2>
          <p className="text-xs text-[#F2EDE7]/80 font-serif leading-relaxed">
            A specialized, unified portal designed exclusively for Shaheed Allah Buksh Soomro (SABS) University of Art, Design and Heritages, Jamshoro. Seamlessly browse certified faculty and alumni, participate in private portfolio reviews inside the SABS Lounge, maintain collaborative scratchpads, and schedule academic exhibitions.
          </p>
        </div>
        <div className="bg-white/10 border border-white/10 p-4 text-center shrink-0 min-w-[170px]">
          <span className="text-[9px] font-mono uppercase text-amber-300 block">Logged In Scholar</span>
          <span className="text-sm font-bold uppercase tracking-wider font-sans block mt-1">{currentUser.name}</span>
          <span className="text-[8px] font-mono text-[#F2EDE7]/60 block uppercase mt-0.5">{currentUser.role} | {currentUser.department}</span>
        </div>
      </div>

      {/* PORTAL NAVIGATION TABS */}
      <div className="flex border-b border-[#1A1A1A]/20 overflow-x-auto gap-1">
        <button
          onClick={() => setActiveHubTab("directory")}
          className={`px-5 py-3.5 font-mono text-xs uppercase tracking-wider font-bold transition flex items-center gap-2 border-b-2 rounded-none cursor-pointer shrink-0 ${
            activeHubTab === "directory" 
              ? "border-amber-500 text-amber-600 bg-[#FBF9F6]" 
              : "border-transparent text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50"
          }`}
        >
          <Users className="w-4 h-4" />
          Advisors Directory
        </button>
        <button
          onClick={() => {
            setActiveHubTab("lounge");
            fetchLoungeMessages();
          }}
          className={`px-5 py-3.5 font-mono text-xs uppercase tracking-wider font-bold transition flex items-center gap-2 border-b-2 rounded-none cursor-pointer shrink-0 ${
            activeHubTab === "lounge" 
              ? "border-amber-500 text-amber-600 bg-[#FBF9F6]" 
              : "border-transparent text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          SABS-SPHERE Lounge
          <span className="bg-red-500 text-white text-[9px] px-1.5 py-0.2 rounded-full font-bold">LIVE</span>
        </button>
        <button
          onClick={() => {
            setActiveHubTab("workspace");
            fetchNotes();
            fetchTasks();
          }}
          className={`px-5 py-3.5 font-mono text-xs uppercase tracking-wider font-bold transition flex items-center gap-2 border-b-2 rounded-none cursor-pointer shrink-0 ${
            activeHubTab === "workspace" 
              ? "border-amber-500 text-amber-600 bg-[#FBF9F6]" 
              : "border-transparent text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50"
          }`}
        >
          <ListTodo className="w-4 h-4" />
          Shared Workspace
        </button>
        <button
          onClick={() => {
            setActiveHubTab("events");
            fetchEvents();
          }}
          className={`px-5 py-3.5 font-mono text-xs uppercase tracking-wider font-bold transition flex items-center gap-2 border-b-2 rounded-none cursor-pointer shrink-0 ${
            activeHubTab === "events" 
              ? "border-amber-500 text-amber-600 bg-[#FBF9F6]" 
              : "border-transparent text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50"
          }`}
        >
          <Layers className="w-4 h-4" />
          Exhibition & Event Engine
        </button>
      </div>

      {/* PORTAL VIEWS */}
      <div>
        {/* TAB 1: ADVISORS DIRECTORY */}
        {activeHubTab === "directory" && (
          <div className="grid lg:grid-cols-3 gap-8 text-left">
            {/* Left Browse */}
            <div className="lg:col-span-2 space-y-6">
              {/* Filter controls */}
              <div className="bg-[#FBF9F6] p-5 border border-[#1A1A1A]">
                <div className="flex items-center gap-2 pb-2 border-b border-[#1A1A1A]/10">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#1A1A1A]/60" />
                  <h3 className="text-[10px] font-bold uppercase tracking-wider font-mono">Filter SABS Advisors</h3>
                </div>
                
                <div className="grid sm:grid-cols-3 gap-4 pt-3">
                  <div className="space-y-1">
                    <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Advisor Category</label>
                    <select
                      value={roleFilter}
                      onChange={(e) => setRoleFilter(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#1A1A1A] text-xs font-mono rounded-none focus:outline-none text-[#1A1A1A]"
                    >
                      <option value="all">All SABS Mentors</option>
                      <option value="faculty">Faculty Members</option>
                      <option value="alumni">Alumni Leaders</option>
                      <option value="professional">External Experts</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">SABS Department</label>
                    <select
                      value={deptFilter}
                      onChange={(e) => setDeptFilter(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#1A1A1A] text-xs font-mono rounded-none focus:outline-none text-[#1A1A1A]"
                    >
                      <option value="all">All Departments</option>
                      {departments.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Keywords search</label>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="e.g. Hala, Miniatures, Karachi"
                      className="w-full px-3 py-2 bg-white border border-[#1A1A1A] text-xs rounded-none focus:outline-none text-[#1A1A1A]"
                    />
                  </div>
                </div>
              </div>

              {/* Mentor Profiles List */}
              {loadingMentors ? (
                <div className="text-center py-16 text-xs italic font-serif text-[#1A1A1A]/60 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#1A1A1A]" /> Syncing SABS directory list...
                </div>
              ) : filteredMentors.length === 0 ? (
                <div className="text-center py-16 bg-[#FBF9F6] border border-dashed border-[#1A1A1A] text-xs italic text-[#1A1A1A]/60 font-serif">
                  "No certified mentors found matching criteria. Adjust filters to search larger cohort."
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredMentors.map((mentor) => {
                    const topService = getTopServiceBadge(mentor);
                    return (
                      <div 
                        key={mentor.id} 
                        className="bg-white border border-[#1A1A1A]/15 hover:border-[#1A1A1A] transition duration-200 p-5 flex flex-col md:flex-row gap-5 justify-between items-start text-left relative"
                      >
                        <div className="flex gap-4 items-start">
                          <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border border-[#1A1A1A]/20 bg-neutral-100">
                            {mentor.profilePic ? (
                              <img src={mentor.profilePic} alt={mentor.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-lg font-serif font-bold text-neutral-400">
                                {mentor.name.charAt(0)}
                              </div>
                            )}
                          </div>
                          
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-serif font-black text-base text-neutral-900 uppercase">
                                {mentor.name}
                              </h4>
                              <span className={`text-[8px] font-mono uppercase tracking-wider px-2 py-0.5 font-bold ${
                                mentor.role === "faculty" ? "bg-purple-100 text-purple-800" :
                                mentor.role === "alumni" ? "bg-amber-100 text-amber-800" : "bg-teal-100 text-teal-800"
                              }`}>
                                {mentor.role}
                              </span>
                            </div>
                            
                            <p className="text-xs font-mono text-[#1A1A1A]/60">
                              {mentor.department} Specialty
                            </p>
                            
                            <p className="text-xs text-neutral-700 font-serif line-clamp-3 pt-1">
                              {mentor.bio || "No biography provided. Available for general design criticism, regional research review, and career counselling."}
                            </p>
                            
                            <div className="flex flex-wrap gap-1.5 pt-2">
                              {(mentor.skills || "").split(",").slice(0, 4).map((s, i) => (
                                <span key={i} className="bg-neutral-50 border border-neutral-200 text-[8px] font-mono text-neutral-500 uppercase px-1.5 py-0.5">
                                  {s.trim()}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Ratings & CTA */}
                        <div className="w-full md:w-auto md:min-w-[190px] bg-[#FBF9F6] border border-[#1A1A1A]/10 p-4 space-y-3 flex flex-col justify-between self-stretch shrink-0">
                          <div>
                            <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-2">
                              <span className="text-[8px] font-mono uppercase text-neutral-400 font-bold">Community Rating</span>
                              <span className="text-xs font-mono font-bold text-amber-600 flex items-center gap-0.5">
                                <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {mentor.averageRating || 5.0}
                              </span>
                            </div>
                            
                            <div className="pt-2 text-left">
                              <span className="text-[8.5px] font-mono uppercase text-[#1A1A1A]/60 block tracking-tight">Community Points</span>
                              <span className="text-base font-mono font-bold text-[#1A1A1A] block">{mentor.communityPoints || 50} Points</span>
                              
                              <span className="inline-flex items-center gap-1 mt-1.5 text-[8px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5">
                                <Award className="w-2.5 h-2.5" /> Service: {topService.service.substring(0, 16)}...
                              </span>
                            </div>
                          </div>

                          <div className="space-y-1.5 pt-2">
                            <button
                              onClick={() => setSelectedMentor(mentor)}
                              className="w-full py-1.5 bg-[#1A1A1A] hover:bg-neutral-800 text-white font-mono text-[9px] uppercase tracking-wider transition rounded-none cursor-pointer flex items-center justify-center gap-1"
                            >
                              <Calendar className="w-3 h-3" /> Book Counseling
                            </button>
                            <button
                              onClick={() => {
                                // Jump directly to DM with this advisor inside the Lounge!
                                setActiveDirectUser(mentor);
                                setSelectedChatRoom(null);
                                setActiveHubTab("lounge");
                              }}
                              className="w-full py-1.5 bg-amber-500 hover:bg-amber-600 text-black font-mono text-[9px] uppercase tracking-wider font-bold transition rounded-none cursor-pointer flex items-center justify-center gap-1"
                            >
                              <MessageSquare className="w-3 h-3" /> Connect & DM Chat
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sidebar actions */}
            <div className="space-y-6">
              {/* Booking modal card */}
              {selectedMentor && (
                <div className="bg-[#FFFDFB] border border-[#1A1A1A] p-5 shadow-md space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-[#1A1A1A]/10">
                    <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-amber-600 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Book Session
                    </span>
                    <button onClick={() => setSelectedMentor(null)} className="text-[10px] font-mono text-[#1A1A1A]/60 hover:text-[#1A1A1A] font-bold">[Cancel]</button>
                  </div>

                  <div className="text-left">
                    <p className="text-[10px] font-mono text-[#1A1A1A]/50 uppercase">Advisor Selected</p>
                    <h4 className="font-serif font-bold text-sm text-neutral-900 uppercase">{selectedMentor.name}</h4>
                    <p className="text-[9px] font-mono text-[#1A1A1A]/70 uppercase">{selectedMentor.department}</p>
                  </div>

                  {bookingSuccess ? (
                    <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-mono space-y-1">
                      <p className="font-bold flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-emerald-600" /> Booking Submitted!</p>
                      <p className="text-[10px]">Your session request is pending approval. Track it in your list below.</p>
                    </div>
                  ) : (
                    <form onSubmit={handleBookSession} className="space-y-3">
                      <div className="space-y-1">
                        <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Select Mentoring Service *</label>
                        <select
                          value={bookingService}
                          onChange={(e) => setBookingService(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-[#1A1A1A] text-xs focus:outline-none rounded-none text-[#1A1A1A]"
                        >
                          {SERVICES.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Notes / Date Proposed (e.g. 2026-07-20) *</label>
                        <textarea
                          required
                          value={bookingNotes}
                          onChange={(e) => setBookingNotes(e.target.value)}
                          placeholder="Introduce your project and propose a date (e.g., Let's connect on 2026-07-20 for miniature review)."
                          rows={4}
                          className="w-full px-3 py-2 bg-white border border-[#1A1A1A] text-xs focus:outline-none rounded-none text-[#1A1A1A] font-serif"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={bookingLoading}
                        className="w-full py-2 bg-[#1A1A1A] hover:bg-neutral-800 text-white font-mono text-[10px] uppercase font-bold tracking-widest transition rounded-none cursor-pointer"
                      >
                        {bookingLoading ? "Submitting..." : "Book counseling"}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* Session Tracker */}
              <div className="bg-white border border-[#1A1A1A] p-5 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#1A1A1A]/10">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> SABS Session Tracker ({sessions.length})
                  </h3>
                  <button onClick={fetchSessions} className="text-[8px] font-mono hover:underline uppercase text-neutral-500">Refresh</button>
                </div>

                {sessions.length === 0 ? (
                  <p className="text-[10px] font-mono text-neutral-400 italic">No bookings registered yet.</p>
                ) : (
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {sessions.map((sess) => {
                      const isUserMentor = sess.mentorId === currentUser.id;
                      return (
                        <div key={sess.id} className="bg-neutral-50 border border-neutral-200 p-3 space-y-2 text-left text-xs">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[8px] font-mono uppercase text-neutral-400 block">
                                {isUserMentor ? "Student Request" : "Counselor"}
                              </span>
                              <span className="font-serif font-black uppercase text-neutral-800">
                                {isUserMentor ? sess.studentName : sess.mentorName}
                              </span>
                            </div>
                            <span className={`text-[8px] font-mono uppercase font-bold px-1.5 py-0.5 border ${
                              sess.status === "approved" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                              sess.status === "completed" ? "bg-blue-50 text-blue-700 border-blue-200" :
                              sess.status === "cancelled" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}>
                              {sess.status}
                            </span>
                          </div>
                          <p className="font-mono text-[9px] font-bold text-[#1A1A1A]">{sess.serviceName}</p>
                          <p className="text-[10px] text-neutral-600 font-serif italic">"{sess.notes}"</p>

                          {/* Approval controls */}
                          {isUserMentor && sess.status === "pending" && (
                            <div className="flex gap-1.5 pt-1.5 border-t border-neutral-200">
                              <button
                                onClick={() => handleUpdateSessionStatus(sess.id, "approved")}
                                className="flex-1 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-[8px] uppercase font-bold cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleUpdateSessionStatus(sess.id, "cancelled")}
                                className="flex-1 py-1 bg-rose-600 hover:bg-rose-700 text-white font-mono text-[8px] uppercase font-bold cursor-pointer"
                              >
                                Decline
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Submit rating review */}
              <div className="bg-[#FDFCFB] border border-[#1A1A1A] p-5 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-[#1A1A1A]/10">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <h3 className="text-[10px] font-bold uppercase tracking-wider font-mono">Rate counseling sessions</h3>
                </div>

                {reviewSuccess ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-mono space-y-1">
                    <p className="font-bold flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5" /> Submitted successfully!</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitReview} className="space-y-3">
                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Choose Advisor</label>
                      <select
                        required
                        value={ratingMentorId}
                        onChange={(e) => setRatingMentorId(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-[#1A1A1A] text-xs focus:outline-none rounded-none text-[#1A1A1A]"
                      >
                        <option value="">-- Choose Advisor --</option>
                        {mentors.map(m => (
                          <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Service Code</label>
                      <select
                        value={ratingService}
                        onChange={(e) => setRatingService(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-[#1A1A1A] text-xs focus:outline-none rounded-none text-[#1A1A1A]"
                      >
                        {SERVICES.map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Points Score (1-5)</label>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(v => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setRatingValue(v)}
                            className="p-1 focus:outline-none cursor-pointer"
                          >
                            <Star className={`w-5 h-5 ${v <= ratingValue ? "fill-amber-400 text-amber-400" : "text-neutral-300"}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Feedback comments</label>
                      <input
                        type="text"
                        value={ratingReview}
                        onChange={(e) => setRatingReview(e.target.value)}
                        placeholder="Excellent critique on regional terracotta pottery..."
                        className="w-full px-3 py-2 bg-white border border-[#1A1A1A] text-xs focus:outline-none rounded-none text-[#1A1A1A] font-serif"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={reviewLoading || !ratingMentorId}
                      className="w-full py-2 bg-[#1A1A1A] hover:bg-neutral-800 text-white font-mono text-[9px] uppercase font-bold tracking-widest transition rounded-none cursor-pointer"
                    >
                      Log feedback points
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SABS-SPHERE LOUNGE (COMMUNICATION SUITE) */}
        {activeHubTab === "lounge" && (
          <div className="grid lg:grid-cols-4 border border-[#1A1A1A]/20 bg-white">
            
            {/* Left Column: Room & Mentors list */}
            <div className="lg:col-span-1 border-r border-[#1A1A1A]/20 p-4 space-y-6 bg-neutral-50 text-left">
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-neutral-400 block">SABS Focus Rooms</span>
                <div className="space-y-1">
                  {loungeRooms.map(room => (
                    <button
                      key={room.id}
                      onClick={() => {
                        setSelectedChatRoom(room);
                        setActiveDirectUser(null);
                        fetchLoungeMessages();
                      }}
                      className={`w-full p-2.5 text-left text-xs transition duration-150 flex items-center gap-2 cursor-pointer ${
                        selectedChatRoom?.id === room.id && !activeDirectUser
                          ? "bg-[#1A1A1A] text-white font-bold"
                          : "hover:bg-neutral-200 text-neutral-700"
                      }`}
                    >
                      <Users className="w-3.5 h-3.5 shrink-0" />
                      <div className="truncate">
                        <span className="block font-sans">{room.name}</span>
                        <span className="block text-[9px] text-neutral-400 truncate">{room.desc}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-[#1A1A1A]/10">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-neutral-400 block">SABS Direct Messages (DMs)</span>
                  <input
                    type="text"
                    placeholder="Search people, roles, depts..."
                    value={chatSearchQuery}
                    onChange={(e) => setChatSearchQuery(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono placeholder:text-neutral-400 focus:outline-none focus:border-[#1A1A1A] transition rounded-none"
                  />
                </div>
                
                <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
                  {filteredChatUsers.length === 0 ? (
                    <p className="text-[10px] font-mono italic text-neutral-400 p-2">No matching members found.</p>
                  ) : (
                    filteredChatUsers.map(m => (
                      <button
                        key={m.id}
                        onClick={() => {
                          setActiveDirectUser(m);
                          setSelectedChatRoom(null);
                          fetchLoungeMessages();
                        }}
                        className={`w-full p-2 text-left text-xs transition duration-150 flex items-center gap-2 cursor-pointer ${
                          activeDirectUser?.id === m.id
                            ? "bg-amber-500 text-black font-bold"
                            : "hover:bg-neutral-200 text-neutral-700"
                        }`}
                      >
                        <div className="w-6 h-6 rounded-full overflow-hidden shrink-0 bg-neutral-300 border border-neutral-400 relative">
                          {m.profilePic ? (
                            <img src={m.profilePic} alt={m.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-bold text-[10px] bg-neutral-100 text-[#1A1A1A]">{m.name?.[0] || "?"}</div>
                          )}
                          <div className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-emerald-500 rounded-full border border-white"></div>
                        </div>
                        <div className="truncate flex-1">
                          <div className="flex justify-between items-center gap-1">
                            <span className="block font-sans leading-none truncate font-bold text-neutral-900">{m.name}</span>
                            <span className="text-[7px] font-mono uppercase bg-neutral-100 px-1 border border-neutral-200 py-0.5 text-neutral-500 shrink-0">
                              {m.role}
                            </span>
                          </div>
                          <span className="block text-[8px] text-neutral-400 truncate mt-0.5">{m.department || "General"}</span>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Middle & Right columns: Active chat area */}
            <div className="lg:col-span-3 flex flex-col justify-between min-h-[500px]">
              
              {/* Branded Lounge Header with Virtual review call trigger */}
              <div className="p-4 border-b border-[#1A1A1A]/20 bg-[#FBF9F6] flex justify-between items-center text-left">
                <div>
                  <h4 className="font-serif font-black text-sm uppercase text-[#1A1A1A]">
                    {activeDirectUser ? `Direct review with ${activeDirectUser.name}` : selectedChatRoom?.name}
                  </h4>
                  <p className="text-[10px] font-mono text-neutral-500 leading-none mt-0.5">
                    {activeDirectUser ? `Certified SABS ${activeDirectUser.role} in ${activeDirectUser.department}` : selectedChatRoom?.desc}
                  </p>
                </div>

                {/* Virtual review room triggers */}
                <div className="flex gap-2">
                  <button
                    onClick={() => startLoungeReviewCall("voice")}
                    className="p-2 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 text-neutral-700 transition cursor-pointer flex items-center gap-1.5 font-mono text-[9px] uppercase font-bold"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-600" /> Voice Call
                  </button>
                  <button
                    onClick={() => startLoungeReviewCall("video")}
                    className="p-2 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 text-neutral-700 transition cursor-pointer flex items-center gap-1.5 font-mono text-[9px] uppercase font-bold"
                  >
                    <Video className="w-3.5 h-3.5 text-indigo-600" /> Share Screen & Video
                  </button>
                </div>
              </div>

              {/* ACTIVE CALL CONFERENCING OVERLAY */}
              {activeCallSession && (
                <div className="p-4 bg-neutral-950 border-b border-[#1A1A1A] text-white flex flex-col gap-4 animate-slideIn">
                  <div className="flex justify-between items-center pb-2 border-b border-white/10">
                    <span className="text-[10px] font-mono uppercase font-bold tracking-widest text-red-500 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                      SABS Virtual Critique Room ({activeCallSession.status})
                    </span>
                    <button
                      onClick={endLoungeReviewCall}
                      className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-xs font-mono font-bold uppercase transition flex items-center gap-1.5 rounded-none cursor-pointer"
                    >
                      <PhoneOff className="w-3.5 h-3.5" /> End Meeting
                    </button>
                  </div>

                  {/* Streaming Video conference area */}
                  <div className="grid md:grid-cols-3 gap-4">
                    {/* User Feed */}
                    <div className="bg-neutral-900 border border-white/10 aspect-video flex flex-col justify-between p-3 relative">
                      <span className="text-[9px] font-mono uppercase bg-black/70 px-2 py-0.5 rounded-none absolute top-3 left-3">
                        {currentUser.name} (Presenter)
                      </span>
                      <div className="flex-1 flex items-center justify-center">
                        {activeCallSession.isCameraOff ? (
                          <VideoOff className="w-8 h-8 text-neutral-600" />
                        ) : (
                          <div className="text-center space-y-1">
                            <Activity className="w-6 h-6 text-emerald-500 mx-auto animate-pulse" />
                            <span className="text-[8px] font-mono text-neutral-400">Your camera is streaming...</span>
                          </div>
                        )}
                      </div>
                      <span className="text-[8px] font-mono text-neutral-400 text-right">Muted: {activeCallSession.isMuted ? "Yes" : "No"}</span>
                    </div>

                    {/* Advisor Feed */}
                    <div className="bg-neutral-900 border border-white/10 aspect-video flex flex-col justify-between p-3 relative">
                      <span className="text-[9px] font-mono uppercase bg-black/70 px-2 py-0.5 rounded-none absolute top-3 left-3">
                        {activeDirectUser ? activeDirectUser.name : "SABS Counseling Advisor"}
                      </span>
                      <div className="flex-1 flex items-center justify-center">
                        <div className="text-center space-y-1">
                          <div className="w-12 h-12 rounded-full bg-neutral-700 mx-auto flex items-center justify-center text-sm font-bold uppercase font-serif border border-amber-500 animate-pulse">
                            {activeDirectUser ? activeDirectUser.name[0] : "S"}
                          </div>
                          <span className="text-[8px] font-mono text-neutral-400">Critique Advisor Feed Live</span>
                        </div>
                      </div>
                      <span className="text-[8px] font-mono text-neutral-400 text-right">Voice levels: Active</span>
                    </div>

                    {/* Presentation and Slides (Screen Share Panel) */}
                    <div className="bg-neutral-900 border border-white/10 aspect-video flex flex-col justify-between p-3 relative">
                      <span className="text-[9px] font-mono uppercase bg-black/70 px-2 py-0.5 rounded-none absolute top-3 left-3 flex items-center gap-1 text-amber-400">
                        <Monitor className="w-3 h-3" /> Shared Curation Slides
                      </span>
                      <div className="flex-1 flex flex-col justify-center text-left pt-6 pb-2 px-1">
                        <p className="text-[10px] font-mono text-amber-500 uppercase font-bold border-b border-white/10 pb-0.5">
                          {presentationSlides[currentCallSlide].title}
                        </p>
                        <p className="text-[9px] text-neutral-300 font-serif leading-relaxed mt-1.5 whitespace-pre-wrap">
                          {presentationSlides[currentCallSlide].content}
                        </p>
                      </div>
                      <div className="flex justify-between items-center border-t border-white/10 pt-1">
                        <span className="text-[8px] font-mono text-neutral-400">Slide {currentCallSlide + 1} of 3</span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => setCurrentCallSlide(prev => prev > 0 ? prev - 1 : 2)}
                            className="p-1 bg-neutral-800 hover:bg-neutral-700 text-xs font-mono"
                          >
                            Prev
                          </button>
                          <button
                            onClick={() => setCurrentCallSlide(prev => prev < 2 ? prev + 1 : 0)}
                            className="p-1 bg-neutral-800 hover:bg-neutral-700 text-xs font-mono"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Conference Controls */}
                  <div className="bg-neutral-900 p-2 border border-white/10 flex justify-between items-center text-xs font-mono">
                    <div className="flex gap-3">
                      <button
                        onClick={() => setActiveCallSession(prev => prev ? { ...prev, isMuted: !prev.isMuted } : null)}
                        className={`p-2 border transition ${activeCallSession.isMuted ? "bg-red-900 border-red-700" : "bg-neutral-800 border-neutral-700 hover:bg-neutral-700"}`}
                      >
                        {activeCallSession.isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => setActiveCallSession(prev => prev ? { ...prev, isCameraOff: !prev.isCameraOff } : null)}
                        className={`p-2 border transition ${activeCallSession.isCameraOff ? "bg-red-900 border-red-700" : "bg-neutral-800 border-neutral-700 hover:bg-neutral-700"}`}
                      >
                        {activeCallSession.isCameraOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                      </button>
                    </div>

                    <div className="flex gap-2 items-center">
                      <span className="text-[9px] uppercase tracking-widest text-neutral-400">Meeting Layout:</span>
                      {["zoom", "meet", "teams"].map((l: any) => (
                        <button
                          key={l}
                          onClick={() => setActiveCallSession(prev => prev ? { ...prev, layout: l } : null)}
                          className={`px-2 py-0.5 border text-[9px] uppercase font-bold transition ${activeCallSession.layout === l ? "bg-amber-500 text-black border-amber-400" : "bg-neutral-800 border-neutral-700"}`}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Chat Messages Log */}
              <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[400px] bg-neutral-50/50">
                {loungeMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-neutral-400 py-16">
                    <MessageSquare className="w-8 h-8 opacity-40 mb-2 animate-bounce" />
                    <p className="text-xs font-mono italic">No messages recorded in this SABS Focus Lounge yet.</p>
                    <p className="text-[10px] text-neutral-400 font-sans mt-1">Start the critique review by sending a portfolio link or message below.</p>
                  </div>
                ) : (
                  <div className="space-y-4 text-left">
                    {loungeMessages.map((msg) => {
                      const isMe = msg.senderId === currentUser.id;
                      return (
                        <div key={msg.id} className={`flex gap-3 max-w-xl ${isMe ? "ml-auto flex-row-reverse text-right" : ""}`}>
                          {/* Avatar */}
                          <div className="w-8 h-8 rounded-full overflow-hidden bg-neutral-300 border border-neutral-400 shrink-0 self-end">
                            <div className="w-full h-full flex items-center justify-center font-serif text-xs font-bold text-neutral-600">
                              {msg.senderName[0]}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-mono text-neutral-500">
                              <span className="font-bold text-neutral-800">{msg.senderName}</span>
                              <span className="text-[8px] uppercase px-1.5 bg-neutral-200 text-neutral-600 font-bold">{msg.senderRole}</span>
                              <span className="text-[8px] text-neutral-400">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>

                            <div className={`p-3 text-xs leading-relaxed font-serif shadow-xs inline-block ${
                              isMe ? "bg-[#1A1A1A] text-white" : "bg-white border border-neutral-200 text-neutral-800"
                            }`}>
                              {msg.content}

                              {/* Render any attached file / image */}
                              {msg.imageUrl && (
                                <div className="mt-2 border border-neutral-200 max-w-sm overflow-hidden bg-neutral-100">
                                  <img src={msg.imageUrl} alt="Curation piece attachment" className="w-full h-auto max-h-48 object-cover" />
                                  <div className="bg-black/80 p-1.5 text-left text-[8px] font-mono text-neutral-400 flex justify-between">
                                    <span>Attachment piece</span>
                                    <span>Accessible flyer</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Chat Input & File Sharing Controls */}
              <div className="p-4 border-t border-[#1A1A1A]/20 bg-white">
                <form onSubmit={handleSendLoungeMessage} className="space-y-3">
                  {/* File Attachment preview */}
                  {chatAttachedImg && (
                    <div className="p-2.5 bg-amber-50 border border-amber-300 flex justify-between items-center text-xs font-mono text-left">
                      <div className="flex items-center gap-2">
                        <Upload className="w-4 h-4 text-amber-600" />
                        <span className="text-[10px] truncate max-w-md">Portfolio file loaded (Base64 ready)...</span>
                      </div>
                      <button type="button" onClick={() => setChatAttachedImg("")} className="text-red-500 hover:underline cursor-pointer">[Remove]</button>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {/* File Upload Selector */}
                    <label className="p-2.5 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 text-neutral-700 transition cursor-pointer flex items-center justify-center shrink-0">
                      <Upload className="w-4 h-4" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleLoungeUploadChange}
                        disabled={isLoungeUploading}
                      />
                    </label>

                    {/* Emoji trigger */}
                    <button
                      type="button"
                      onClick={() => setShowLoungeEmojis(!showLoungeEmojis)}
                      className="p-2.5 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 text-neutral-700 transition cursor-pointer flex items-center justify-center shrink-0 font-bold"
                    >
                      ✨
                    </button>

                    <input
                      type="text"
                      value={chatInputText}
                      onChange={(e) => setChatInputText(e.target.value)}
                      placeholder="Write your portfolio feedback review message or insert design coordinates..."
                      className="flex-1 px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs focus:outline-none rounded-none text-[#1A1A1A] font-serif"
                    />

                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#1A1A1A] hover:bg-neutral-800 text-white font-mono text-xs uppercase font-bold tracking-widest transition rounded-none cursor-pointer flex items-center gap-1.5 shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" /> Send
                    </button>
                  </div>

                  {/* Emoji Quick Picker tray */}
                  {showLoungeEmojis && (
                    <div className="p-2 border border-neutral-200 bg-neutral-50 flex flex-wrap gap-2 text-left justify-start">
                      {EM_CUSTOM_EMOJIS.map(emo => (
                        <button
                          key={emo}
                          type="button"
                          onClick={() => {
                            setChatInputText(prev => prev + " " + emo);
                            setShowLoungeEmojis(false);
                          }}
                          className="p-1 bg-white hover:bg-neutral-200 border border-neutral-200 rounded-none cursor-pointer text-sm"
                        >
                          {emo}
                        </button>
                      ))}
                    </div>
                  )}
                </form>
              </div>

            </div>

          </div>
        )}

        {/* TAB 3: SHARED PRODUCTIVITY DASHBOARD */}
        {activeHubTab === "workspace" && (
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* COLUMN 1: PERSONAL SCRATCHPAD / NOTES */}
            <div className="lg:col-span-1 bg-[#FFFDFB] border border-[#1A1A1A] p-5 space-y-4 text-left">
              <div className="flex justify-between items-center pb-2 border-b border-[#1A1A1A]/10">
                <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-neutral-500 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-amber-500" />
                  Curation Scratchpad
                </span>
                <button
                  onClick={() => selectOrCreateNote(null)}
                  className="px-2 py-0.5 bg-white border border-[#1A1A1A] text-[9px] font-mono uppercase hover:bg-neutral-100 transition cursor-pointer"
                >
                  + Create
                </button>
              </div>

              <div className="space-y-3">
                {/* Active note editing form */}
                <div className="space-y-3 bg-neutral-50 p-4 border border-neutral-200">
                  <div className="space-y-1">
                    <label className="block text-[8px] font-mono uppercase text-neutral-400 font-bold">Scratchpad Title</label>
                    <input
                      type="text"
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      placeholder="e.g. Curation Review Notes"
                      className="w-full px-2 py-1.5 bg-white border border-[#1A1A1A] text-xs font-mono focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[8px] font-mono uppercase text-neutral-400 font-bold">Scratchpad content (markdown-style)</label>
                    <textarea
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      placeholder="List feedback tips and session points..."
                      rows={6}
                      className="w-full px-2 py-1.5 bg-white border border-[#1A1A1A] text-xs font-serif focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={handleSaveNote}
                    disabled={savingNote}
                    className="w-full py-1.5 bg-[#1A1A1A] hover:bg-neutral-800 text-white font-mono text-[9px] uppercase font-bold transition cursor-pointer"
                  >
                    {savingNote ? "Saving scratchpad..." : "Save Note Session"}
                  </button>
                </div>

                {/* Saved notes list */}
                <span className="text-[9px] font-mono uppercase text-neutral-400 font-bold block pt-2">Saved feedback scratchpads ({notesList.length})</span>
                {notesList.length === 0 ? (
                  <p className="text-[10px] font-mono text-neutral-400 italic">No custom curation notes saved yet.</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {notesList.map((nt) => (
                      <div key={nt.id} className="bg-white border border-neutral-200 p-2.5 flex justify-between items-start">
                        <button
                          onClick={() => selectOrCreateNote(nt)}
                          className="text-left font-serif text-xs font-bold text-neutral-800 uppercase hover:underline cursor-pointer truncate flex-1 mr-2"
                        >
                          {nt.title}
                          <span className="block text-[8px] font-mono text-neutral-400 font-normal normal-case pt-0.5">Updated: {new Date(nt.updatedAt).toLocaleDateString()}</span>
                        </button>
                        <button
                          onClick={() => handleDeleteNote(nt.id)}
                          className="text-neutral-400 hover:text-red-500 cursor-pointer p-0.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* COLUMN 2: SHARED INTERACTIVE CALENDAR */}
            <div className="lg:col-span-1 bg-white border border-[#1A1A1A] p-5 space-y-4 text-left">
              <div className="flex items-center gap-1.5 pb-2 border-b border-[#1A1A1A]/10">
                <CalendarDays className="w-4 h-4 text-indigo-500" />
                <h3 className="text-[10px] font-bold uppercase tracking-wider font-mono">Shared Calendar (July 2026)</h3>
              </div>

              {/* July Calendar grid */}
              <div className="grid grid-cols-7 gap-1 text-center font-mono text-[10px] border-b border-neutral-100 pb-2">
                <span className="text-neutral-400">Wed</span>
                <span className="text-neutral-400">Thu</span>
                <span className="text-neutral-400">Fri</span>
                <span className="text-neutral-400">Sat</span>
                <span className="text-neutral-400">Sun</span>
                <span className="text-neutral-400">Mon</span>
                <span className="text-neutral-400">Tue</span>
              </div>

              <div className="grid grid-cols-7 gap-1">
                {getDaysInJuly2026().map((cell, idx) => {
                  if (cell.placeholder) {
                    return <div key={`ph-${idx}`} className="aspect-square bg-neutral-50/50" />;
                  }

                  const isSelected = selectedCalendarDate === cell.dateStr;
                  
                  // Check if day cell contains sessions or events
                  const daySess = sessions.filter(s => s.status === "approved" && s.notes.includes(cell.dateStr));
                  const dayEvts = eventsList.filter(e => e.date === cell.dateStr);

                  return (
                    <button
                      key={`day-${cell.day}`}
                      onClick={() => setSelectedCalendarDate(cell.dateStr)}
                      className={`aspect-square border text-[10px] font-mono flex flex-col justify-between p-1 cursor-pointer transition ${
                        isSelected 
                          ? "bg-amber-500 text-black border-amber-400 font-bold" 
                          : "bg-[#FDFCFB] hover:bg-neutral-100 border-neutral-200 text-neutral-800"
                      }`}
                    >
                      <span>{cell.day}</span>
                      <div className="flex gap-0.5 justify-center w-full">
                        {daySess.length > 0 && <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />}
                        {dayEvts.length > 0 && <span className="w-1.5 h-1.5 bg-amber-600 rounded-full animate-pulse" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Day selection events lists */}
              <div className="bg-neutral-50 p-4 border border-neutral-200 space-y-3">
                <p className="text-[9px] font-mono uppercase tracking-wider font-bold text-[#1A1A1A]">
                  Scheduled for {selectedCalendarDate}
                </p>
                
                {selectedDayData.daySessions.length === 0 && selectedDayData.dayEvents.length === 0 ? (
                  <p className="text-[10px] font-mono text-neutral-400 italic">No portfolio reviews, guest exhibition dates, or dinner sessions mapped for this day.</p>
                ) : (
                  <div className="space-y-2">
                    {/* Approved Sessions */}
                    {selectedDayData.daySessions.map(s => (
                      <div key={s.id} className="bg-white p-2 border-l-2 border-indigo-500 text-xs">
                        <span className="block text-[8px] font-mono text-neutral-400 uppercase">Approved Counseling</span>
                        <span className="font-serif font-bold uppercase block">{s.studentName} × {s.mentorName}</span>
                        <span className="text-[10px] text-neutral-500 font-sans block">{s.serviceName}</span>
                      </div>
                    ))}

                    {/* Integrated Events Flyer synced dynamically */}
                    {selectedDayData.dayEvents.map(e => (
                      <div key={e.id} className="bg-white p-2 border-l-2 border-amber-500 text-xs text-left">
                        <span className="block text-[8px] font-mono text-amber-600 uppercase font-bold tracking-tight">{e.category} Sync</span>
                        <span className="font-serif font-black uppercase text-neutral-900 block">{e.title}</span>
                        <span className="text-[9px] font-mono text-[#1A1A1A]/80 block">{e.time} @ {e.location}</span>
                        <p className="text-[10px] text-neutral-600 font-serif leading-tight mt-1 line-clamp-2">{e.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* COLUMN 3: ACTION ITEMS TO-DO LIST */}
            <div className="lg:col-span-1 bg-[#FFFDFB] border border-[#1A1A1A] p-5 space-y-4 text-left">
              <div className="flex items-center gap-1.5 pb-2 border-b border-[#1A1A1A]/10">
                <CheckSquare className="w-4 h-4 text-emerald-500" />
                <h3 className="text-[10px] font-bold uppercase tracking-wider font-mono">My Action Items Checklist</h3>
              </div>

              {/* Add item form */}
              <form onSubmit={handleAddTask} className="space-y-3 bg-neutral-50 p-4 border border-neutral-200">
                <div className="space-y-1">
                  <label className="block text-[8px] font-mono uppercase text-neutral-400 font-bold">New Action text *</label>
                  <input
                    type="text"
                    required
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    placeholder="e.g. Complete Hala pot geometry layout..."
                    className="w-full px-2 py-1 bg-white border border-[#1A1A1A] text-xs focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[8px] font-mono uppercase text-neutral-400 font-bold">Category</label>
                    <select
                      value={newTaskCategory}
                      onChange={(e) => setNewTaskCategory(e.target.value)}
                      className="w-full px-2 py-1 bg-white border border-[#1A1A1A] text-xs font-mono focus:outline-none"
                    >
                      <option value="general">General</option>
                      <option value="thesis">Thesis</option>
                      <option value="portfolio">Portfolio</option>
                      <option value="presentation">Presentation</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[8px] font-mono uppercase text-neutral-400 font-bold">Due Date</label>
                    <input
                      type="date"
                      value={newTaskDueDate}
                      onChange={(e) => setNewTaskDueDate(e.target.value)}
                      className="w-full px-2 py-1 bg-white border border-[#1A1A1A] text-xs font-mono focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-1.5 bg-[#1A1A1A] hover:bg-neutral-800 text-white font-mono text-[9px] uppercase font-bold transition cursor-pointer"
                >
                  + Add Action Item
                </button>
              </form>

              {/* Items checklist */}
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {tasksList.length === 0 ? (
                  <p className="text-[10px] font-mono text-neutral-400 italic">No action items created yet.</p>
                ) : (
                  tasksList.map((tk) => {
                    const isDone = tk.status === "completed";
                    return (
                      <div key={tk.id} className="bg-white border border-neutral-200 p-2.5 flex justify-between items-center text-xs">
                        <div className="flex gap-2.5 items-center flex-1 mr-2 text-left">
                          <button
                            type="button"
                            onClick={() => toggleTaskStatus(tk.id, tk.status)}
                            className="text-neutral-500 hover:text-neutral-800 cursor-pointer bg-transparent"
                          >
                            {isDone ? (
                              <CheckCircle className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Square className="w-4 h-4 text-neutral-400" />
                            )}
                          </button>
                          
                          <div className="truncate">
                            <span className={`font-serif text-neutral-800 uppercase block truncate ${isDone ? "line-through text-neutral-400 font-normal" : "font-bold"}`}>
                              {tk.text}
                            </span>
                            <div className="flex gap-1.5 items-center mt-0.5 text-[8px] font-mono uppercase text-neutral-400">
                              <span className="font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-1">{tk.category}</span>
                              <span>Due: {tk.dueDate}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteTask(tk.id)}
                          className="text-neutral-400 hover:text-red-500 cursor-pointer p-0.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: INTEGRATED EVENT & EXHIBITION ENGINE */}
        {activeHubTab === "events" && (
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* COLUMN 1 & 2: SCHEDULED EVENTS DIRECTORY */}
            <div className="lg:col-span-2 space-y-6 text-left">
              <div className="bg-[#FBF9F6] p-5 border border-[#1A1A1A]">
                <h3 className="text-sm font-serif font-black uppercase text-[#1A1A1A] tracking-tight">Active SABS-Sphere Events Curation</h3>
                <p className="text-[10px] font-mono text-neutral-500 mt-1">
                  View scheduled Alumni Dinners, physical exhibitions, guest presentations, and portfolio reviews across SABS Jamshoro. Syncing dates instantly populates the shared calendar.
                </p>
              </div>

              {/* Events lists cards */}
              {eventsList.length === 0 ? (
                <div className="text-center py-16 bg-[#FBF9F6] border border-dashed border-[#1A1A1A] text-xs italic text-[#1A1A1A]/60 font-serif">
                  "No exhibitions or events scheduled yet. Submit the planning form to publish coordinates."
                </div>
              ) : (
                <div className="space-y-6">
                  {eventsList.map((evt) => (
                    <div key={evt.id} className="bg-white border border-[#1A1A1A]/15 p-5 flex flex-col md:flex-row gap-5 items-stretch shadow-xs">
                      {/* Event Image Flyer */}
                      <div className="w-full md:w-36 bg-neutral-100 border border-neutral-300 overflow-hidden flex items-center justify-center shrink-0">
                        {evt.imageUrl ? (
                          <img src={evt.imageUrl} alt={evt.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full p-4 flex items-center justify-center text-center text-[10px] font-mono text-neutral-400">
                            No Visual Flyer Loaded
                          </div>
                        )}
                      </div>

                      {/* Event Coordinates Info */}
                      <div className="flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center flex-wrap gap-1.5">
                            <span className="text-[9px] font-mono uppercase tracking-widest text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 font-bold">
                              {evt.category}
                            </span>
                            
                            {evt.createdBy === currentUser.id && (
                              <button
                                onClick={() => handleDeleteEvent(evt.id)}
                                className="text-[9px] font-mono text-red-500 hover:underline cursor-pointer bg-transparent border-none"
                              >
                                [Cancel Event]
                              </button>
                            )}
                          </div>

                          <h4 className="font-serif font-black text-base text-neutral-900 uppercase">
                            {evt.title}
                          </h4>

                          <p className="text-xs text-neutral-700 font-serif leading-relaxed">
                            {evt.description || "No extensive briefing published. Review calendar dates for access directions."}
                          </p>
                        </div>

                        {/* Event Location Footer */}
                        <div className="bg-[#FBF9F6] p-3 border border-[#1A1A1A]/10 grid grid-cols-2 gap-4 text-xs font-mono">
                          <div>
                            <span className="text-[8px] uppercase text-neutral-400 block font-bold">Access Date & Time</span>
                            <span className="font-bold text-neutral-800 block mt-0.5">{evt.date} @ {evt.time}</span>
                          </div>
                          <div>
                            <span className="text-[8px] uppercase text-neutral-400 block font-bold">SABS Hall Coordinates</span>
                            <span className="font-bold text-neutral-800 block mt-0.5 truncate">{evt.location}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* COLUMN 3: EVENT CREATOR & PLANNER */}
            <div className="lg:col-span-1">
              <div className="bg-[#FFFDFB] border border-[#1A1A1A] p-5 shadow-md space-y-4 text-left">
                <div className="flex items-center gap-1.5 pb-2 border-b border-[#1A1A1A]/10">
                  <Sparkle className="w-4 h-4 text-amber-500 animate-spin" />
                  <h3 className="text-[10px] font-bold uppercase tracking-wider font-mono">Create Parallel Branded Event</h3>
                </div>

                {eventSuccess ? (
                  <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-mono space-y-1">
                    <p className="font-bold flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-emerald-600" /> Event Scheduled!</p>
                    <p className="text-[10px]">Your event coordinates are successfully logged and synced with the Shared Calendar.</p>
                  </div>
                ) : (
                  <form onSubmit={handleCreateEvent} className="space-y-3.5 text-xs text-left">
                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Event Title *</label>
                      <input
                        type="text"
                        required
                        value={eventTitle}
                        onChange={(e) => setEventTitle(e.target.value)}
                        placeholder="e.g. SABS-Sphere Miniature Gala"
                        className="w-full px-3 py-2 bg-white border border-[#1A1A1A] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Event Category *</label>
                      <select
                        value={eventCategory}
                        onChange={(e) => setEventCategory(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-[#1A1A1A] focus:outline-none font-mono"
                      >
                        <option value="Exhibition">Exhibition</option>
                        <option value="Alumni Dinner">Alumni Dinner</option>
                        <option value="Portfolio Review">Portfolio Review</option>
                        <option value="Guest Invitation">Guest Invitation</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Date (July 2026) *</label>
                        <input
                          type="date"
                          required
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-[#1A1A1A] focus:outline-none font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Time Coordinates</label>
                        <input
                          type="text"
                          value={eventTime}
                          onChange={(e) => setEventTime(e.target.value)}
                          placeholder="e.g. 19:30"
                          className="w-full px-3 py-2 bg-white border border-[#1A1A1A] focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">SABS Location Coordinates *</label>
                      <input
                        type="text"
                        required
                        value={eventLocation}
                        onChange={(e) => setEventLocation(e.target.value)}
                        placeholder="e.g. Buksh Gallery, SABS University"
                        className="w-full px-3 py-2 bg-white border border-[#1A1A1A] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Brief Event Description *</label>
                      <textarea
                        required
                        value={eventDesc}
                        onChange={(e) => setEventDesc(e.target.value)}
                        placeholder="Write dynamic invitations, guidelines, or access URLs..."
                        rows={3}
                        className="w-full px-3 py-2 bg-white border border-[#1A1A1A] focus:outline-none font-serif"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/60">Visual Flyer Poster (Image Upload)</label>
                      <div className="flex gap-2">
                        <label className="px-3 py-2 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 text-neutral-700 font-mono text-[10px] cursor-pointer flex-1 text-center">
                          Select Flyer File
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleFlyerUploadChange}
                          />
                        </label>
                        {eventImage && (
                          <div className="w-8 h-8 rounded-none border border-[#1A1A1A] overflow-hidden shrink-0">
                            <img src={eventImage} alt="Flyer thumbnail" className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={creatingEvent}
                      className="w-full py-2.5 bg-[#1A1A1A] hover:bg-neutral-800 text-white font-mono text-[10px] uppercase font-bold tracking-widest transition rounded-none cursor-pointer"
                    >
                      {creatingEvent ? "Publishing event..." : "Publish Branded Event"}
                    </button>
                  </form>
                )}
              </div>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
