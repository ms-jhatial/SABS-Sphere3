import React, { useState, useEffect } from "react";
import { User, DocumentItem, DocumentType } from "../types";
import { 
  FileText, Briefcase, FileSignature, Landmark, Library, Award, Plus, Trash2, 
  Search, Eye, HelpCircle, CheckCircle, Clock, Upload, X, ShieldAlert 
} from "lucide-react";
import { motion } from "motion/react";
import DynamicSectionsManager from "./DynamicSectionsManager";

interface DocumentVaultProps {
  user: User;
  onUpdateUser?: (updatedUser: User) => void;
}

export default function DocumentVault({ user, onUpdateUser }: DocumentVaultProps) {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState<DocumentType>("portfolio");
  const [content, setContent] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string } | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/documents?userId=${user.id}&role=${user.role}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch documents");
      setDocuments(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [user]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setUploadedFile({
        name: file.name,
        size: (file.size / 1024).toFixed(1) + " KB",
      });
      setFileUrl(`https://sabsu-vault.edu.pk/files/${file.name}`);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedFile({
        name: file.name,
        size: (file.size / 1024).toFixed(1) + " KB",
      });
      setFileUrl(`https://sabsu-vault.edu.pk/files/${file.name}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title || !content) {
      setError("Please fill out title and content description.");
      return;
    }

    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          type: docType,
          title,
          content,
          fileUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save document");

      setDocuments([data, ...documents]);
      setIsAdding(false);
      setTitle("");
      setContent("");
      setFileUrl("");
      setUploadedFile(null);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to remove this academic document?")) return;
    try {
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Deletion failed");
      setDocuments(documents.filter((doc) => doc.id !== id));
      if (selectedDoc?.id === id) setSelectedDoc(null);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const getDocIcon = (type: DocumentType) => {
    switch (type) {
      case "portfolio": return <Briefcase className="w-5 h-5 text-indigo-500" />;
      case "cv": return <FileText className="w-5 h-5 text-blue-500" />;
      case "cover_letter": return <FileSignature className="w-5 h-5 text-purple-500" />;
      case "fee_voucher": return <Landmark className="w-5 h-5 text-amber-500" />;
      case "journal": return <Library className="w-5 h-5 text-emerald-500" />;
      case "article": return <FileText className="w-5 h-5 text-cyan-500" />;
      case "certificate": return <Award className="w-5 h-5 text-rose-500" />;
      default: return <HelpCircle className="w-5 h-5 text-slate-500" />;
    }
  };

  const getDocLabel = (type: DocumentType) => {
    switch (type) {
      case "portfolio": return "Portfolio Material";
      case "cv": return "Curriculum Vitae (CV)";
      case "cover_letter": return "Cover Letter";
      case "fee_voucher": return "Official Fee Voucher";
      case "journal": return "Academic Journal Entry";
      case "article": return "SABS Student Article";
      case "certificate": return "Achievement Certificate";
    }
  };

  return (
    <div className="py-6 max-w-6xl mx-auto px-4 font-sans text-[#1A1A1A]" id="document-vault-section">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-[#1A1A1A] pb-6 mb-8">
        <div>
          <h2 className="font-display text-3xl md:text-4xl font-black text-[#1A1A1A] tracking-tighter uppercase font-serif">Academic Archive</h2>
          <p className="text-[#1A1A1A]/70 text-sm mt-1 max-w-2xl font-serif italic">
            "Maintain and organize your Portfolios, CVs, Certificates, Cover Letters, Vouchers, and academic writings."
          </p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="px-5 py-3 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold text-[10px] uppercase tracking-widest transition duration-200 shrink-0 cursor-pointer rounded-none"
        >
          {isAdding ? "Close Form" : "Upload Academic Document"}
        </button>
      </div>

      {error && (
        <div className="p-4 mb-6 bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Add Document Form / Section */}
      {isAdding && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="bg-[#FDFCFB] border border-[#1A1A1A] p-6 mb-8 overflow-hidden"
        >
          <h3 className="font-serif text-2xl font-bold text-[#1A1A1A] mb-4">Upload New Material to Vault</h3>
          <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">Document Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. SABS Fine Arts Heritage Miniature Thesis"
                  className="w-full px-4 py-2 bg-[#F9F7F4] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">Material Category</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as DocumentType)}
                  className="w-full px-4 py-2 bg-[#F9F7F4] border border-[#1A1A1A] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] rounded-none"
                >
                  <option value="portfolio">Portfolio Material</option>
                  <option value="cv">Curriculum Vitae (CV)</option>
                  <option value="cover_letter">Cover Letter</option>
                  <option value="fee_voucher">Official Fee Voucher (Proof/Record)</option>
                  <option value="journal">Academic Journal</option>
                  <option value="article">Article / SABS Writing</option>
                  <option value="certificate">Academic/Skill Certificate</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">Description / Content Summary</label>
                <textarea
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Enter details, research abstract, or voucher reference details..."
                  className="w-full h-36 px-4 py-2 border border-[#1A1A1A] bg-[#F9F7F4] text-xs focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] text-[#1A1A1A] resize-none font-sans rounded-none"
                />
              </div>
            </div>

            {/* Drag and Drop File Upload Area */}
            <div className="flex flex-col justify-between">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">Upload Official PDF / Image (Proof)</label>
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-none p-8 flex flex-col items-center justify-center transition duration-200 ${
                    dragActive ? "border-[#1A1A1A] bg-[#F2EDE7]" : "border-[#1A1A1A]/40 bg-[#F9F7F4] hover:bg-[#F2EDE7]"
                  }`}
                >
                  <Upload className="w-8 h-8 text-[#1A1A1A]/40 mb-2" />
                  <p className="text-xs font-bold uppercase tracking-wide text-[#1A1A1A] mb-1 text-center">
                    Drag and drop file here
                  </p>
                  <p className="text-[10px] text-[#1A1A1A]/60 mb-4 text-center">PDF, PNG, JPG up to 10MB</p>
                  
                  <input
                    type="file"
                    id="file-upload"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="file-upload"
                    className="px-4 py-2 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white text-[10px] font-bold uppercase tracking-widest cursor-pointer shadow-xs transition duration-200 rounded-none"
                  >
                    Select File
                  </label>
                </div>

                {uploadedFile && (
                  <div className="mt-4 p-3 bg-[#F2EDE7] border border-[#1A1A1A] rounded-none flex items-center justify-between">
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <FileText className="w-4 h-4 text-[#1A1A1A] shrink-0" />
                      <div className="truncate">
                        <p className="text-xs font-bold text-[#1A1A1A] truncate">{uploadedFile.name}</p>
                        <p className="text-[10px] font-mono text-[#1A1A1A]/60">{uploadedFile.size}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUploadedFile(null);
                        setFileUrl("");
                      }}
                      className="p-1 hover:bg-[#1A1A1A]/15 text-[#1A1A1A]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex gap-3 justify-end mt-6">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 border border-[#1A1A1A] hover:bg-[#F2EDE7] text-[#1A1A1A] font-bold text-[10px] uppercase tracking-wider rounded-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold text-[10px] uppercase tracking-widest transition duration-200 cursor-pointer rounded-none"
                >
                  Add to Vault
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      )}

      {/* Grid of Existing Documents */}
      <div className="grid md:grid-cols-3 gap-8">
        {/* Left 2 Cols: Document cards list */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex justify-between items-center mb-4 border-b border-[#1A1A1A] pb-1">
            <h3 className="text-[10px] font-bold text-[#1A1A1A] uppercase tracking-widest">Academic Registry</h3>
            <span className="text-[10px] font-mono text-[#1A1A1A]/60 uppercase">{documents.length} Items Total</span>
          </div>
          
          {loading ? (
            <div className="text-center py-12 text-[#1A1A1A]/60 text-xs italic">Loading academic vault items...</div>
          ) : documents.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-[#1A1A1A] rounded-none bg-[#F9F7F4] p-6">
              <FileText className="w-10 h-10 text-[#1A1A1A]/30 mx-auto mb-2" />
              <h4 className="text-sm font-bold uppercase tracking-wider">Vault is empty</h4>
              <p className="text-xs text-[#1A1A1A]/60 italic mt-1">Start upload of your Portfolios, CVs, and certificates.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-6">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => setSelectedDoc(doc)}
                  className={`p-5 border bg-[#FDFCFB] rounded-none transition duration-200 flex flex-col justify-between h-48 cursor-pointer relative ${
                    selectedDoc?.id === doc.id ? "border-[#1A1A1A] ring-2 ring-[#1A1A1A] bg-[#F2EDE7]" : "border-[#1A1A1A]/30 hover:border-[#1A1A1A]"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="p-2 bg-[#F2EDE7] border border-[#1A1A1A]">
                        {getDocIcon(doc.type)}
                      </div>

                      {/* Status label */}
                      <div className="flex items-center">
                        {doc.status === "approved" ? (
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

                    <div>
                      <h4 className="text-[9px] font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest">{getDocLabel(doc.type)}</h4>
                      <h3 className="font-serif text-lg font-bold text-[#1A1A1A] leading-tight line-clamp-2 mt-1">{doc.title}</h3>
                    </div>
                  </div>

                  <div className="flex justify-between items-center border-t border-[#1A1A1A]/20 pt-3">
                    <span className="text-[10px] text-[#1A1A1A]/60 font-mono">
                      {new Date(doc.createdAt).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setSelectedDoc(doc)}
                        className="p-1.5 hover:bg-[#1A1A1A]/10 text-[#1A1A1A] transition"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="p-1.5 hover:bg-red-50 hover:text-red-700 text-[#1A1A1A]/60 transition"
                        title="Delete Material"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: Selected document viewer */}
        <div className="bg-[#F9F7F4] border border-[#1A1A1A] p-6 h-fit sticky top-24">
          <h3 className="text-[10px] font-bold text-[#1A1A1A] uppercase tracking-widest mb-4 border-b border-[#1A1A1A] pb-3">Document Reader</h3>
          
          {selectedDoc ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-white border border-[#1A1A1A]">
                  {getDocIcon(selectedDoc.type)}
                </div>
                <div>
                  <h4 className="text-[9px] font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest">{getDocLabel(selectedDoc.type)}</h4>
                  <h3 className="font-serif text-base font-bold text-[#1A1A1A] leading-tight mt-0.5">{selectedDoc.title}</h3>
                </div>
              </div>

              <div className="bg-[#FDFCFB] border border-[#1A1A1A] p-4 text-xs text-[#1A1A1A]/80 leading-relaxed font-sans max-h-56 overflow-y-auto whitespace-pre-wrap">
                {selectedDoc.content}
              </div>

              {selectedDoc.fileUrl && (
                <div className="p-3 bg-[#F2EDE7] border border-[#1A1A1A]/40 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#1A1A1A]">
                    <FileText className="w-4 h-4 text-[#1A1A1A]" />
                    <span className="uppercase tracking-wider text-[9px] font-mono">Attachment Source</span>
                  </div>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      alert(`Mock downloading attachment: ${selectedDoc.fileUrl}`);
                    }}
                    className="text-[10px] font-mono font-bold uppercase underline hover:text-[#1A1A1A]/70"
                  >
                    Download PDF
                  </a>
                </div>
              )}

              {selectedDoc.status === "pending" && (
                <div className="p-3 bg-amber-50 border border-amber-200 flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-amber-950 font-serif italic leading-relaxed">
                    This file is undergoing registry verification. It will remain hidden from SABS community channels until approved.
                  </p>
                </div>
              )}

              <div className="pt-2 text-[9px] text-[#1A1A1A]/60 space-y-1 font-mono uppercase tracking-wider">
                <p><strong>Created By:</strong> SABS Registry</p>
                <p><strong>Timestamp:</strong> {new Date(selectedDoc.createdAt).toLocaleString()}</p>
                <p><strong>Verification ID:</strong> {selectedDoc.id}</p>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-[#1A1A1A]/50 text-xs italic font-serif">
              Select any academic document from your registry to view contents.
            </div>
          )}
        </div>
      </div>

      <DynamicSectionsManager user={user} pageKey="vault" onUpdateUser={onUpdateUser} />
    </div>
  );
}
