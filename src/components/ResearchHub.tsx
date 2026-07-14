import React, { useState, useEffect } from "react";
import { User, ResearchArticle } from "../types";
import { 
  BookOpen, Sparkles, Plus, Calendar, FileText, Search, Link as LinkIcon, 
  Copy, Check, Loader2, Quote, Compass, Landmark
} from "lucide-react";
import DynamicSectionsManager from "./DynamicSectionsManager";

interface ResearchHubProps {
  user: User;
  onUpdateUser?: (updatedUser: User) => void;
}

export default function ResearchHub({ user, onUpdateUser }: ResearchHubProps) {
  const [articles, setArticles] = useState<ResearchArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Tabs / Views
  const [activeTab, setActiveTab] = useState<"browse" | "publish">("browse");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [citationStyles, setCitationStyles] = useState<{ [id: string]: "apa" | "chicago" | "harvard" | "mla" }>({});

  // Publish Form fields
  const [title, setTitle] = useState("");
  const [abstract, setAbstract] = useState("");
  const [authors, setAuthors] = useState(user.name);
  const [doi, setDoi] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [department, setDepartment] = useState("Fine Arts");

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
    fetchArticles();
  }, [searchQuery, activeTab]);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      let url = "/api/research";
      if (searchQuery) {
        url += `?search=${encodeURIComponent(searchQuery)}`;
      }
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setArticles(data);
        
        // Initialize citation states
        const initialStyles: { [id: string]: "apa" | "chicago" | "harvard" | "mla" } = {};
        data.forEach((art: ResearchArticle) => {
          initialStyles[art.id] = "apa";
        });
        setCitationStyles(initialStyles);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePublishArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishing(true);
    setMessage(null);

    const payload = {
      userId: user.id,
      title,
      abstractText: abstract,
      citation: authors,
      doi: doi || `10.sabs-university/${Math.floor(Math.random() * 90000) + 10000}`,
      fileUrl: linkUrl,
      department
    };

    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Could not publish publication");

      setTitle("");
      setAbstract("");
      setDoi("");
      setLinkUrl("");
      setMessage("Research paper added to SABS Heritage Hub repository!");
      setActiveTab("browse");
      fetchArticles();
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setPublishing(false);
    }
  };

  const generateCitation = (art: ResearchArticle, style: "apa" | "chicago" | "harvard" | "mla") => {
    const year = new Date(art.createdAt).getFullYear();
    const primaryAuthor = (art.citation || art.userName || "SABS Researcher").split(",")[0].trim();
    const firstInitial = primaryAuthor.split(" ").pop()?.charAt(0) || "A";
    const lastName = primaryAuthor.split(" ").slice(0, -1).join(" ") || primaryAuthor;

    if (style === "apa") {
      return `${lastName}, ${firstInitial}. (${year}). ${art.title}. Shaheed Allah Buksh Soomro University Academic Archive. DOI: ${art.doi}`;
    }
    if (style === "chicago") {
      return `${lastName}, ${firstInitial}. ${year}. "${art.title}." SABS Journal of Art and Cultural Heritage ${year} (1): 12-45. DOI: ${art.doi}.`;
    }
    if (style === "harvard") {
      return `${lastName}, ${firstInitial}. (${year}) '${art.title}', SABS University Research Hub, Available at: ${art.fileUrl || "SABS Intranet"}.`;
    }
    // MLA
    return `${lastName}, ${firstInitial}. "${art.title}." SABS Heritage Review, vol. 12, no. 1, ${year}, pp. 12-45. DOI: ${art.doi}.`;
  };

  const handleCopyCitation = (artId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(artId);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  const toggleCitationStyle = (artId: string, style: "apa" | "chicago" | "harvard" | "mla") => {
    setCitationStyles(prev => ({
      ...prev,
      [artId]: style
    }));
  };

  return (
    <div className="py-2 max-w-6xl mx-auto text-[#1A1A1A] font-sans" id="research-hub-wrapper">
      {/* Tab Selection */}
      <div className="flex border-b border-[#1A1A1A] mb-8 gap-1 flex-wrap">
        <button
          onClick={() => setActiveTab("browse")}
          className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer ${
            activeTab === "browse" ? "border-[#1A1A1A] text-[#1A1A1A]" : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
          }`}
        >
          Research Archive
        </button>
        <button
          onClick={() => setActiveTab("publish")}
          className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer ${
            activeTab === "publish" ? "border-[#1A1A1A] text-[#1A1A1A]" : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
          }`}
        >
          Publish Dissertation Paper
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold mb-6 rounded-none">
          {message}
        </div>
      )}

      {/* VIEW 1: BROWSE RESEARCH PAPERS */}
      {activeTab === "browse" && (
        <div className="space-y-6">
          {/* Research Search Area */}
          <div className="p-5 bg-[#F9F7F4] border border-[#1A1A1A] flex flex-col md:flex-row gap-4 justify-between items-end">
            <div className="space-y-1 w-full md:w-auto flex-1">
              <label className="block text-[9px] font-mono font-bold uppercase tracking-widest text-[#1A1A1A]/60">Search Dissertations & Indigeneity Indices</label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. Hala pottery, Ajrak, Sindhi woodcraft, Colonial Architecture"
                className="w-full px-3 py-2 bg-white border border-[#1A1A1A] text-xs rounded-none"
              />
            </div>

            <button
              onClick={fetchArticles}
              className="w-full md:w-auto px-5 py-2.5 bg-[#1A1A1A] text-white font-bold uppercase text-[10px] tracking-wider rounded-none cursor-pointer border border-[#1A1A1A]"
            >
              Search
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12 text-xs italic font-serif text-[#1A1A1A]/60 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#1A1A1A]" /> Reading archival manuscripts...
            </div>
          ) : articles.length === 0 ? (
            <div className="text-center py-12 bg-[#F9F7F4] border border-dashed border-[#1A1A1A] text-xs text-[#1A1A1A]/50 italic">
              No matching publications or cultural research indices found in SABS repository.
            </div>
          ) : (
            <div className="space-y-8">
              {articles.map((art) => {
                const chosenStyle = citationStyles[art.id] || "apa";
                const generatedText = generateCitation(art, chosenStyle);
                
                return (
                  <div key={art.id} className="p-6 bg-[#FDFCFB] border border-[#1A1A1A] rounded-none space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center pb-2 border-b border-[#1A1A1A]/10">
                        <span className="font-mono text-[9px] bg-[#F2EDE7] text-[#1A1A1A] px-2.5 py-0.5 border border-[#1A1A1A] uppercase">
                          {art.department}
                        </span>
                        <span className="font-mono text-[9px] text-[#1A1A1A]/50">
                          DOI: {art.doi}
                        </span>
                      </div>

                      <h4 className="font-serif font-bold text-lg text-[#1A1A1A] leading-snug">{art.title}</h4>
                      <p className="text-[11px] font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-wider">
                        Authors: {art.citation || art.userName}
                      </p>
                    </div>

                    <div className="p-4 bg-[#F9F7F4] border border-[#1A1A1A]/10 text-xs text-[#1A1A1A]/80 font-serif leading-relaxed italic whitespace-pre-wrap">
                      <span className="font-mono text-[9px] font-bold text-gray-400 block uppercase mb-1.5">Abstract Definition</span>
                      "{art.abstractText}"
                    </div>

                    {/* Citation Engine */}
                    <div className="p-4 bg-[#F2EDE7]/40 border border-[#1A1A1A]/20 rounded-none space-y-3">
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <span className="font-mono text-[9px] font-bold text-[#1A1A1A]/60 uppercase flex items-center gap-1">
                          <Quote className="w-3 h-3" /> Citation Style Previewer
                        </span>

                        <div className="flex gap-1">
                          {(["apa", "chicago", "harvard", "mla"] as const).map((style) => (
                            <button
                              key={style}
                              onClick={() => toggleCitationStyle(art.id, style)}
                              className={`px-2 py-0.5 border text-[8px] font-mono uppercase cursor-pointer rounded-none transition ${
                                chosenStyle === style ? "bg-[#1A1A1A] text-white border-black" : "bg-[#FDFCFB] text-[#1A1A1A] border-gray-300 hover:border-black"
                              }`}
                            >
                              {style}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex justify-between items-center gap-4 bg-white p-3 border border-black/10 text-[11px] font-serif leading-relaxed select-all">
                        <p className="italic text-gray-700">{generatedText}</p>
                        <button
                          onClick={() => handleCopyCitation(art.id, generatedText)}
                          className="p-1.5 bg-white border border-[#1A1A1A] hover:bg-[#F2EDE7] text-[#1A1A1A] cursor-pointer rounded-none shrink-0"
                          title="Copy reference citation"
                        >
                          {copiedId === art.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#1A1A1A]/10 flex justify-between items-center text-[10px] font-mono">
                      <span className="text-gray-500">Archived: {new Date(art.createdAt).toLocaleDateString()}</span>
                      {art.fileUrl && (
                        <a
                          href={art.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#1A1A1A] hover:underline flex items-center gap-1 font-bold"
                        >
                          <LinkIcon className="w-3 h-3" /> View Source PDF
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: PUBLISH DISSERTATION PAPER */}
      {activeTab === "publish" && (
        <form onSubmit={handlePublishArticle} className="p-6 bg-[#FDFCFB] border border-[#1A1A1A] space-y-6">
          <div className="border-b border-[#1A1A1A]/10 pb-4">
            <h3 className="font-serif text-lg font-bold">Log Peer-Reviewed Study Manuscript</h3>
            <p className="text-xs text-[#1A1A1A]/60 italic font-serif mt-0.5">Introduce your heritage cataloging, visual asset reviews, or design studies for citation indexing.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-1 md:col-span-2">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Research Article Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Indigeneity and Spatial Semantics in Sindh Heritage Ceramics"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Department focus</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none text-[#1A1A1A]"
              >
                {departments.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-1 md:col-span-2">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Co-Authors & Contributors (Comma-separated)</label>
              <input
                type="text"
                required
                value={authors}
                onChange={(e) => setAuthors(e.target.value)}
                placeholder="e.g. Sana Baloch, Dr. Abdul Soomro"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Digital Object Identifier (DOI) [Optional]</label>
              <input
                type="text"
                value={doi}
                onChange={(e) => setDoi(e.target.value)}
                placeholder="e.g. 10.1016/j.sabs.2026.04"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none font-mono"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">External reference URL (Link to full PDF)</label>
            <input
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="e.g. https://academia.edu/publications/sabs-paper"
              className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Abstract Summary</label>
            <textarea
              required
              value={abstract}
              onChange={(e) => setAbstract(e.target.value)}
              placeholder="Provide a standard 150-250 word dissertation abstract detailing the thesis statement, archaeological or empirical methodology, and final cultural deductions..."
              className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none h-40 font-serif resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={publishing}
            className="px-6 py-3 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-wider rounded-none cursor-pointer flex items-center justify-center gap-2"
          >
            {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Publish to Heritage Hub
          </button>
        </form>
      )}

      <DynamicSectionsManager user={user} pageKey="research" onUpdateUser={onUpdateUser} />
    </div>
  );
}
