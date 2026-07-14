import React, { useState, useEffect } from "react";
import { User, Post } from "../types";
import { 
  Heart, Share2, Search, Filter, MessageSquare, Compass, 
  ExternalLink, Calendar, CheckCircle, HelpCircle, Loader2 
} from "lucide-react";
import { motion } from "motion/react";
import DynamicSectionsManager from "./DynamicSectionsManager";

interface CommunityFeedProps {
  user: User;
  refreshTrigger: number;
  onUpdateUser?: (updatedUser: User) => void;
}

export default function CommunityFeed({ user, refreshTrigger, onUpdateUser }: CommunityFeedProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDept, setSelectedDept] = useState("All");
  const [search, setSearch] = useState("");
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/posts?userId=${user.id}&role=${user.role}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch posts");
      setPosts(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [user, refreshTrigger]);

  const toggleLike = (postId: string) => {
    setLikedPosts((prev) => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  const departments = [
    "All",
    "Fine Arts",
    "Communication Design",
    "Textile Design",
    "Architecture",
    "Fashion Design",
    "Product Design",
    "Ceramics"
  ];

  const filteredPosts = posts.filter((post) => {
    const matchesDept = selectedDept === "All" || post.hashtags.toLowerCase().includes(selectedDept.toLowerCase().replace(" ", ""));
    const matchesSearch = 
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.textContent.toLowerCase().includes(search.toLowerCase()) ||
      post.userName.toLowerCase().includes(search.toLowerCase());
    return matchesDept && matchesSearch;
  });

  return (
    <div className="py-6 max-w-5xl mx-auto px-4 font-sans text-[#1A1A1A]" id="community-feed-section">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8 border-b border-[#1A1A1A] pb-6">
        <div>
          <h2 className="font-display text-3xl md:text-4xl font-black text-[#1A1A1A] tracking-tighter uppercase font-serif">Community Craft Feed</h2>
          <p className="text-[#1A1A1A]/70 text-sm mt-1 max-w-2xl font-serif italic">
            "Explore approved portfolios, academic writings, and creative milestones from SABS Jamshoro students."
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1A1A1A]/50" />
          <input
            type="text"
            placeholder="Search posts, drafts, creators..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#F9F7F4] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none"
          />
        </div>
      </div>

      {/* Department Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-4 mb-6 border-b border-[#1A1A1A]/20 no-scrollbar">
        {departments.map((dept) => (
          <button
            key={dept}
            onClick={() => setSelectedDept(dept)}
            className={`px-4 py-2 text-[10px] uppercase tracking-wider font-bold transition duration-200 cursor-pointer rounded-none border ${
              selectedDept === dept
                ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                : "bg-[#F9F7F4] hover:bg-[#F2EDE7] border-[#1A1A1A]/30 text-[#1A1A1A]"
            }`}
          >
            {dept}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-medium mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-[#1A1A1A]/60">
          <Loader2 className="w-8 h-8 animate-spin text-[#1A1A1A] mb-2" />
          <span className="text-xs font-serif italic">Gathering SABS student publications...</span>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-[#1A1A1A] rounded-none bg-[#F9F7F4] p-6">
          <Compass className="w-10 h-10 text-[#1A1A1A]/30 mx-auto mb-2" />
          <h4 className="text-sm font-bold uppercase tracking-wider">No matching craft publications found</h4>
          <p className="text-xs text-[#1A1A1A]/60 italic mt-1">Be the first to automate a milestone on SABS!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-8">
          {filteredPosts.map((post) => (
            <div key={post.id} className="bg-[#FDFCFB] border border-[#1A1A1A] rounded-none overflow-hidden flex flex-col justify-between">
              <div>
                {/* Header info */}
                <div className="p-4 border-b border-[#1A1A1A]/20 bg-[#F9F7F4] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-none bg-[#1A1A1A] border border-[#1A1A1A] flex items-center justify-center font-mono text-xs font-bold text-white">
                      {post.userName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#1A1A1A] leading-none">{post.userName}</h4>
                      <span className="text-[10px] text-[#1A1A1A]/60 font-mono mt-0.5 block uppercase tracking-tight">{new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center">
                    {post.status === "approved" ? (
                      <span className="text-[9px] font-mono font-bold tracking-tight px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-300">
                        Approved
                      </span>
                    ) : (
                      <span className="text-[9px] font-mono font-bold tracking-tight px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-300 animate-pulse">
                        Pending
                      </span>
                    )}
                  </div>
                </div>

                {/* Banner image or video */}
                {post.videoUrl ? (
                  <div className="h-44 overflow-hidden relative border-b border-[#1A1A1A] bg-black">
                    <video
                      src={post.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : post.imageUrl ? (
                  <div className="h-44 overflow-hidden relative border-b border-[#1A1A1A]">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ) : null}

                {/* Text Content */}
                <div className="p-5 space-y-3">
                  <h3 className="font-serif text-lg font-bold text-[#1A1A1A] leading-tight">{post.title}</h3>
                  <p className="text-xs text-[#1A1A1A]/80 font-sans leading-relaxed line-clamp-3 whitespace-pre-wrap">{post.textContent}</p>
                  <p className="text-[11px] text-[#1A1A1A] font-bold font-mono tracking-wider">{post.hashtags}</p>
                </div>
              </div>

              {/* Action details */}
              <div className="px-5 py-4 bg-[#F2EDE7] border-t border-[#1A1A1A] flex justify-between items-center text-xs text-[#1A1A1A]">
                <button
                  onClick={() => toggleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 hover:text-red-600 transition cursor-pointer font-bold uppercase tracking-wider text-[10px] ${
                    likedPosts[post.id] ? "text-red-600" : ""
                  }`}
                >
                  <Heart className={`w-4 h-4 ${likedPosts[post.id] ? "fill-current text-red-600" : ""}`} />
                  {likedPosts[post.id] ? "Liked" : "Like"}
                </button>

                <button
                  onClick={() => {
                    alert(`Simulated social share of SABS craft: "${post.title}"! Copied link to clipboard.`);
                  }}
                  className="inline-flex items-center gap-1.5 hover:text-[#1A1A1A]/70 transition cursor-pointer font-bold uppercase tracking-wider text-[10px]"
                >
                  <Share2 className="w-4 h-4" /> Share
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <DynamicSectionsManager user={user} pageKey="feed" onUpdateUser={onUpdateUser} />
    </div>
  );
}
