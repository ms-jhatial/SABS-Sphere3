import React, { useState, useEffect } from "react";
import { User, Job, JobApplication, Resume } from "../types";
import { 
  Briefcase, Plus, Filter, Search, DollarSign, Calendar, Mail, 
  User as UserIcon, Send, CheckCircle2, ChevronRight, Loader2, X, FileText, Check, ShieldAlert
} from "lucide-react";
import DynamicSectionsManager from "./DynamicSectionsManager";

interface FreelanceMarketplaceProps {
  user: User;
  onUpdateUser?: (updatedUser: User) => void;
}

export default function FreelanceMarketplace({ user, onUpdateUser }: FreelanceMarketplaceProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Nav state
  const [currentView, setCurrentView] = useState<"browse" | "post" | "my-posts" | "applications">("browse");

  // Filter state
  const [deptFilter, setDeptFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Post job form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skillsRequired, setSkillsRequired] = useState("");
  const [budget, setBudget] = useState("");
  const [department, setDepartment] = useState("Fine Arts");

  // Apply state
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [selectedResumeId, setSelectedResumeId] = useState("");

  // Applications view
  const [viewingJobApps, setViewingJobApps] = useState<Job | null>(null);
  const [incomingApplications, setIncomingApplications] = useState<JobApplication[]>([]);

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
    fetchJobs();
    fetchUserResumes();
  }, [user]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      let url = "/api/jobs";
      const params = [];
      if (deptFilter) params.push(`department=${encodeURIComponent(deptFilter)}`);
      if (searchQuery) params.push(`search=${encodeURIComponent(searchQuery)}`);
      if (params.length > 0) url += `?${params.join("&")}`;

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setJobs(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserResumes = async () => {
    try {
      const res = await fetch(`/api/resumes/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setResumes(data);
        if (data.length > 0) {
          setSelectedResumeId(data[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setMessage(null);

    const payload = {
      employerId: user.id,
      title,
      description,
      skillsRequired,
      salaryRange: budget,
      department
    };

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Could not post job opportunity");
      
      setTitle("");
      setDescription("");
      setSkillsRequired("");
      setBudget("");
      setMessage("Job opportunity posted successfully!");
      setCurrentView("browse");
      fetchJobs();
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleApplyToJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    setActionLoading(true);
    setMessage(null);

    const payload = {
      jobId: selectedJob.id,
      studentId: user.id,
      coverLetter,
      resumeId: selectedResumeId || null
    };

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Application submission failed");

      setMessage(`Proposal submitted successfully to ${selectedJob.title}!`);
      setSelectedJob(null);
      setCoverLetter("");
      setCurrentView("browse");
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleViewApplications = async (job: Job) => {
    setViewingJobApps(job);
    setActionLoading(true);
    try {
      const res = await fetch(`/api/applications/job/${job.id}`);
      if (res.ok) {
        const data = await res.json();
        setIncomingApplications(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateAppStatus = async (appId: string, status: "shortlisted" | "hired" | "declined") => {
    try {
      const res = await fetch(`/api/applications/${appId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });

      if (res.ok && viewingJobApps) {
        handleViewApplications(viewingJobApps);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="py-2 max-w-6xl mx-auto text-[#1A1A1A] font-sans" id="freelance-marketplace-container">
      {/* SABS Navigation Area */}
      <div className="flex border-b border-[#1A1A1A] mb-8 gap-1 flex-wrap">
        <button
          onClick={() => { setCurrentView("browse"); setSelectedJob(null); setViewingJobApps(null); }}
          className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer ${
            currentView === "browse" ? "border-[#1A1A1A] text-[#1A1A1A]" : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
          }`}
        >
          Browse Gigs & Gaps
        </button>
        <button
          onClick={() => { setCurrentView("post"); setSelectedJob(null); setViewingJobApps(null); }}
          className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer ${
            currentView === "post" ? "border-[#1A1A1A] text-[#1A1A1A]" : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
          }`}
        >
          Post Freelance Work
        </button>
        <button
          onClick={() => { setCurrentView("my-posts"); setSelectedJob(null); setViewingJobApps(null); }}
          className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer ${
            currentView === "my-posts" ? "border-[#1A1A1A] text-[#1A1A1A]" : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
          }`}
        >
          My Posted Jobs & Proposals
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold mb-6 rounded-none">
          {message}
        </div>
      )}

      {/* VIEW 1: BROWSE JOBS */}
      {currentView === "browse" && !selectedJob && (
        <div className="space-y-6">
          {/* Filters Bar */}
          <div className="p-5 bg-[#F9F7F4] border border-[#1A1A1A] flex flex-col md:flex-row gap-4 justify-between items-end">
            <div className="grid grid-cols-2 gap-4 w-full md:w-auto flex-1">
              <div className="space-y-1">
                <label className="block text-[9px] font-mono font-bold uppercase tracking-widest text-[#1A1A1A]/60">Department</label>
                <select
                  value={deptFilter}
                  onChange={(e) => { setDeptFilter(e.target.value); }}
                  className="w-full px-3 py-2 bg-white border border-[#1A1A1A] text-xs rounded-none text-[#1A1A1A]"
                >
                  <option value="">All Departments</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[9px] font-mono font-bold uppercase tracking-widest text-[#1A1A1A]/60">Search Gigs</label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g. Logo Design, Curator"
                  className="w-full px-3 py-2 bg-white border border-[#1A1A1A] text-xs rounded-none"
                />
              </div>
            </div>

            <button
              onClick={fetchJobs}
              className="w-full md:w-auto px-5 py-2.5 bg-[#1A1A1A] text-white font-bold uppercase text-[10px] tracking-wider rounded-none cursor-pointer border border-[#1A1A1A]"
            >
              Filter Gigs
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12 text-xs italic font-serif text-[#1A1A1A]/60 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#1A1A1A]" /> Syncing job listings...
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12 bg-[#F9F7F4] border border-dashed border-[#1A1A1A] text-xs text-[#1A1A1A]/50 italic">
              No matching freelance projects listed at the moment.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {jobs.map((job) => (
                <div key={job.id} className="p-6 bg-[#FDFCFB] border border-[#1A1A1A] rounded-none flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-mono text-[9px] bg-[#F2EDE7] text-[#1A1A1A] px-2 py-0.5 border border-[#1A1A1A] uppercase">
                        {job.department}
                      </span>
                      <span className="font-mono text-xs font-black text-emerald-800">
                        PKR {job.budget}
                      </span>
                    </div>

                    <h4 className="font-serif font-bold text-base text-[#1A1A1A] leading-tight">{job.title}</h4>
                    
                    <p className="text-xs font-serif text-[#1A1A1A]/80 leading-relaxed line-clamp-3">
                      {job.description}
                    </p>

                    <div className="pt-2 border-t border-[#1A1A1A]/10">
                      <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#1A1A1A]/40">Skills Required:</span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {job.skillsRequired.split(",").map((s, idx) => (
                          <span key={idx} className="text-[9px] font-mono border border-[#1A1A1A]/20 px-2 py-0.5 bg-[#FDFCFB]">
                            {s.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#1A1A1A]/10 flex justify-between items-center text-[10px] font-mono">
                    <span className="text-gray-500">Posted by: SABS User #{job.userId}</span>
                    {job.userId === user.id ? (
                      <span className="text-[#1A1A1A] bg-[#F2EDE7] px-2.5 py-1 text-[9px] font-bold uppercase">My Post</span>
                    ) : (
                      <button
                        onClick={() => setSelectedJob(job)}
                        className="px-3 py-1.5 bg-[#1A1A1A] text-white font-bold uppercase text-[9px] tracking-wider rounded-none cursor-pointer transition hover:bg-black"
                      >
                        Apply with SABS CV
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW: JOB APPLICATION FORM */}
      {selectedJob && (
        <form onSubmit={handleApplyToJob} className="p-6 bg-[#FDFCFB] border border-[#1A1A1A] space-y-6">
          <div className="border-b border-[#1A1A1A]/10 pb-4 flex justify-between items-start">
            <div>
              <span className="text-[9px] font-mono text-gray-400 uppercase">Apply to Gig</span>
              <h3 className="font-serif text-lg font-bold">{selectedJob.title}</h3>
              <p className="text-xs text-emerald-800 font-mono mt-0.5">Budget: PKR {selectedJob.budget}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedJob(null)}
              className="p-1.5 border border-[#1A1A1A]/30 bg-[#F2EDE7] text-[9px] uppercase font-mono cursor-pointer"
            >
              Back
            </button>
          </div>

          <div className="p-4 bg-[#F9F7F4] border border-[#1A1A1A]/20 space-y-2">
            <h4 className="text-[10px] font-mono font-bold uppercase text-[#1A1A1A]/60">Gig Guidelines</h4>
            <p className="text-xs text-[#1A1A1A]/80 leading-relaxed font-serif italic">"{selectedJob.description}"</p>
          </div>

          {resumes.length === 0 ? (
            <div className="p-4 bg-red-50 border border-red-300 text-red-800 text-xs font-semibold">
              ⚠️ You must build a resume inside our CV Studio before submitting freelance applications! Please open the 'Resume/CV Studio' tab.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Select Active CV Resume</label>
                <select
                  required
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none text-[#1A1A1A]"
                >
                  {resumes.map((cv) => (
                    <option key={cv.id} value={cv.id}>{cv.title} (ATS Score: {cv.atsScore}%)</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Freelance Pitch / Cover Letter</label>
                <textarea
                  required
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Explain why you are the ideal SABS creative for this gig. Outline relevant thesis works or past marketplace deliveries..."
                  className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none h-40 font-serif resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="px-6 py-3 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-wider rounded-none cursor-pointer flex items-center justify-center gap-2"
              >
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                Submit Proposal
              </button>
            </div>
          )}
        </form>
      )}

      {/* VIEW 2: POST JOB */}
      {currentView === "post" && (
        <form onSubmit={handlePostJob} className="p-6 bg-[#FDFCFB] border border-[#1A1A1A] space-y-6">
          <div className="border-b border-[#1A1A1A]/10 pb-4">
            <h3 className="font-serif text-lg font-bold">Commission New SABS Freelance Opportunity</h3>
            <p className="text-xs text-[#1A1A1A]/60 italic font-serif mt-0.5">Define academic or commercial terms below to match with verified SABS specialists.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-1 md:col-span-2">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Gig Title / Project Name</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Call for Miniature Painting on Heritage Wood Blocks"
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

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">PKR Budget (Numerical value)</label>
              <input
                type="number"
                required
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g. 25000"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Skills required (Comma-separated)</label>
              <input
                type="text"
                required
                value={skillsRequired}
                onChange={(e) => setSkillsRequired(e.target.value)}
                placeholder="e.g. Woodcarving, Sindhi Art, Adobe Illustrator"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Gig Scope & Guidelines</label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a detailed brief. What are the key milestones? What is the expected delivery timeframe? Will raw files be required?"
              className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none h-32 font-serif resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={actionLoading}
            className="px-6 py-3 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-wider rounded-none cursor-pointer flex items-center justify-center gap-2"
          >
            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Publish Gig
          </button>
        </form>
      )}

      {/* VIEW 3: MY POSTED GIGS & THE INCOMING APPLICATIONS */}
      {currentView === "my-posts" && !viewingJobApps && (
        <div className="space-y-6">
          <h3 className="text-[10px] font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest">My Active Job Postings</h3>
          {jobs.filter(j => j.userId === user.id).length === 0 ? (
            <div className="p-12 text-center border border-dashed border-[#1A1A1A] bg-[#F9F7F4] text-xs text-[#1A1A1A]/50 italic">
              You haven't commissioned any freelance work yet. Use the 'Post Freelance Work' tab.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {jobs.filter(j => j.userId === user.id).map((job) => (
                <div key={job.id} className="p-5 bg-[#FDFCFB] border border-[#1A1A1A] rounded-none flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex justify-between items-center pb-2 border-b border-[#1A1A1A]/10 mb-2">
                      <span className="font-mono text-[9px] font-bold text-gray-500">ID: #{job.id}</span>
                      <span className="font-mono text-xs font-black text-emerald-800">PKR {job.budget}</span>
                    </div>
                    <h4 className="font-serif font-bold text-sm text-[#1A1A1A] leading-tight">{job.title}</h4>
                    <p className="text-xs text-[#1A1A1A]/70 font-serif italic mt-1 line-clamp-2">"{job.description}"</p>
                  </div>

                  <button
                    onClick={() => handleViewApplications(job)}
                    className="w-full py-2 bg-[#F2EDE7] hover:bg-[#1A1A1A]/10 text-[#1A1A1A] border border-[#1A1A1A]/30 font-bold text-[10px] uppercase tracking-wider rounded-none cursor-pointer transition"
                  >
                    View Submitted Proposals ({incomingApplications.filter(a => a.jobId === job.id).length || "Inspect"})
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW: INCOMING APPLICATIONS LIST FOR A CHOSEN JOB */}
      {viewingJobApps && (
        <div className="space-y-6">
          <div className="border-b border-[#1A1A1A]/10 pb-4 flex justify-between items-center">
            <div>
              <span className="text-[9px] font-mono text-gray-400 uppercase">Incoming Proposals for</span>
              <h3 className="font-serif text-lg font-bold">{viewingJobApps.title}</h3>
            </div>
            <button
              onClick={() => setViewingJobApps(null)}
              className="p-1.5 border border-[#1A1A1A]/30 bg-[#F2EDE7] text-[9px] uppercase font-mono cursor-pointer"
            >
              Back to List
            </button>
          </div>

          {actionLoading ? (
            <div className="text-center py-12 text-xs italic font-serif text-[#1A1A1A]/60 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#1A1A1A]" /> Syncing applicant portfolio files...
            </div>
          ) : incomingApplications.length === 0 ? (
            <div className="p-8 text-center bg-[#F9F7F4] border border-dashed border-[#1A1A1A] text-xs text-[#1A1A1A]/50 italic">
              No SABS students have submitted proposals for this gig yet.
            </div>
          ) : (
            <div className="space-y-6">
              {incomingApplications.map((app) => (
                <div key={app.id} className="p-6 bg-[#FDFCFB] border border-[#1A1A1A] rounded-none flex flex-col md:flex-row justify-between gap-6">
                  <div className="space-y-4 flex-1">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-[#F2EDE7] border border-[#1A1A1A] text-[#1A1A1A]">
                        <UserIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-serif text-sm font-bold text-[#1A1A1A]">SABS Applicant ID: #{app.userId}</h4>
                        <span className="text-[9px] font-mono uppercase text-[#1A1A1A]/60">Status: <strong className="text-indigo-700">{app.status}</strong></span>
                      </div>
                    </div>

                    <div className="p-4 bg-[#F9F7F4] border border-[#1A1A1A]/10 rounded-none text-xs text-[#1A1A1A]/80 font-serif leading-relaxed whitespace-pre-wrap">
                      {app.coverLetter}
                    </div>

                    {app.resumeId && (
                      <div className="inline-flex items-center gap-1.5 p-2 bg-[#F2EDE7]/50 border border-[#1A1A1A]/20 text-[10px] font-mono text-[#1A1A1A]">
                        <FileText className="w-3.5 h-3.5" /> Attached CV Record ID: #{app.resumeId}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 justify-center shrink-0">
                    <button
                      onClick={() => handleUpdateAppStatus(app.id, "shortlisted")}
                      className="px-3 py-1.5 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold text-[9px] uppercase tracking-wider rounded-none border border-[#1A1A1A] flex items-center justify-center gap-1 cursor-pointer transition"
                    >
                      <Check className="w-3 h-3" /> Shortlist
                    </button>
                    <button
                      onClick={() => handleUpdateAppStatus(app.id, "hired")}
                      className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[9px] uppercase tracking-wider rounded-none flex items-center justify-center gap-1 cursor-pointer transition"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Hire Creative
                    </button>
                    <button
                      onClick={() => handleUpdateAppStatus(app.id, "declined")}
                      className="px-3 py-1.5 bg-[#F2EDE7] hover:bg-red-50 text-red-700 border border-[#1A1A1A]/20 font-bold text-[9px] uppercase tracking-wider rounded-none flex items-center justify-center gap-1 cursor-pointer transition"
                    >
                      <X className="w-3 h-3" /> Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <DynamicSectionsManager user={user} pageKey="freelance" onUpdateUser={onUpdateUser} />
    </div>
  );
}
