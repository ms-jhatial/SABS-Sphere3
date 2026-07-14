import React, { useState, useEffect } from "react";
import { User, Product, ProductBooking } from "../types";
import { 
  ShoppingBag, Tag, Image as ImageIcon, Plus, Calendar, DollarSign, 
  Search, Eye, Shield, Check, Loader2, BookOpen, Clock, Heart, History, Sparkles,
  Camera, Play, Video, X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import DynamicSectionsManager from "./DynamicSectionsManager";

interface CommerceStoreProps {
  user: User;
  onUpdateUser?: (updatedUser: User) => void;
}

export default function CommerceStore({ user, onUpdateUser }: CommerceStoreProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [bookings, setBookings] = useState<ProductBooking[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Tabs / Views
  const [activeTab, setActiveTab] = useState<"browse" | "sell" | "history">("browse");
  const [categoryFilter, setCategoryFilter] = useState("");

  // Product post form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Painting");
  const [imageUrl, setImageUrl] = useState("");
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [isUploading, setIsUploading] = useState(false);
  const [bookingDate, setBookingDate] = useState("");

  // Active Selected Product for Behance Popup Modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // SABS AI Artwork Social Advertising States
  const [adLoading, setAdLoading] = useState(false);
  const [generatedAds, setGeneratedAds] = useState<Record<string, { platform: string; viralPost: string; hashtags: string }> | null>(null);
  const [activeAdTab, setActiveAdTab] = useState<string>("");
  const [copiedAdPlatform, setCopiedAdPlatform] = useState<string | null>(null);
  const [simulatedShareSuccess, setSimulatedShareSuccess] = useState<string | null>(null);

  const categories = [
    "Painting",
    "Sculpture",
    "Textile",
    "Digital Art",
    "Fashion Asset",
    "Design Consultancy",
    "Heritage Workshop"
  ];

  useEffect(() => {
    fetchProducts();
    fetchUserHistory();
  }, [user, activeTab, categoryFilter]);

  useEffect(() => {
    setGeneratedAds(null);
    setSimulatedShareSuccess(null);
    setCopiedAdPlatform(null);
  }, [selectedProduct]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = "/api/products";
      if (categoryFilter) {
        url += `?category=${encodeURIComponent(categoryFilter)}`;
      }
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserHistory = async () => {
    try {
      const res = await fetch(`/api/bookings/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePostProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setMessage(null);

    const mappedType = category === "Digital Art" ? "digital" :
                       category === "Fashion Asset" ? "fashion" :
                       category === "Design Consultancy" ? "consultancy" :
                       category === "Heritage Workshop" ? "workshop" :
                       category.toLowerCase();

    const payload = {
      sellerId: user.id,
      title,
      description,
      price,
      type: mappedType,
      imageUrl: imageUrl || "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=600&auto=format&fit=crop",
      mediaType: mediaType
    };

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Listing creation failed");

      setTitle("");
      setDescription("");
      setPrice("");
      setImageUrl("");
      setMediaType("image");
      setBookingDate("");
      setMessage("Art Listing published in SABS catalog!");
      setActiveTab("browse");
      fetchProducts();
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBuyOrBookProduct = async (product: Product) => {
    setActionLoading(true);
    setMessage(null);

    try {
      const res = await fetch(`/api/products/buy/${product.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerId: user.id,
          buyerName: user.name
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Transaction declined");

      setMessage(`Transaction authorized! You successfully acquired or booked '${product.title}' for PKR ${product.price}.`);
      
      fetchUserHistory();
      setActiveTab("history");
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="py-2 max-w-6xl mx-auto text-[#1A1A1A] font-sans" id="commerce-store-wrapper">
      {/* SABS Commerce Header */}
      <div className="flex border-b border-[#1A1A1A] mb-8 gap-1 flex-wrap">
        <button
          onClick={() => setActiveTab("browse")}
          className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer ${
            activeTab === "browse" ? "border-[#1A1A1A] text-[#1A1A1A]" : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
          }`}
        >
          Explore Art & Services
        </button>
        <button
          onClick={() => setActiveTab("sell")}
          className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer ${
            activeTab === "sell" ? "border-[#1A1A1A] text-[#1A1A1A]" : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
          }`}
        >
          Publish Listing
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-5 py-3 text-[10px] uppercase tracking-wider font-bold border-b-2 transition duration-150 cursor-pointer ${
            activeTab === "history" ? "border-[#1A1A1A] text-[#1A1A1A]" : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
          }`}
        >
          My Orders & Bookings ({bookings.length})
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold mb-6 rounded-none flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-700" />
          <span>{message}</span>
        </div>
      )}

      {/* VIEW 1: BROWSE ART */}
      {activeTab === "browse" && (
        <div className="space-y-6">
          {/* Categories Selector */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-[#1A1A1A]/10">
            <button
              onClick={() => setCategoryFilter("")}
              className={`px-3.5 py-1.5 border text-[10px] font-mono uppercase tracking-tight rounded-none cursor-pointer transition ${
                categoryFilter === "" ? "bg-[#1A1A1A] text-white border-[#1A1A1A]" : "bg-[#FDFCFB] text-[#1A1A1A]/70 border-[#1A1A1A]/20 hover:border-[#1A1A1A]"
              }`}
            >
              All Assets
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 border text-[10px] font-mono uppercase tracking-tight rounded-none cursor-pointer transition shrink-0 ${
                  categoryFilter === cat ? "bg-[#1A1A1A] text-white border-[#1A1A1A]" : "bg-[#FDFCFB] text-[#1A1A1A]/70 border-[#1A1A1A]/20 hover:border-[#1A1A1A]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center py-12 text-xs italic font-serif text-[#1A1A1A]/60 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#1A1A1A]" /> Auditing store registry...
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 bg-[#F9F7F4] border border-dashed border-[#1A1A1A] text-xs text-[#1A1A1A]/50 italic">
              No active listings listed inside this catalog category.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-8">
              {products.map((prod) => {
                const isService = prod.type === "consultancy" || prod.type === "workshop";
                const isMyListing = (prod.sellerId === user.id) || (prod.userId === user.id);
                return (
                  <div 
                    key={prod.id} 
                    onClick={() => setSelectedProduct(prod)}
                    className="bg-[#FDFCFB] border border-[#1A1A1A] rounded-none flex flex-col justify-between overflow-hidden cursor-pointer hover:border-black transition duration-200 group"
                  >
                    {/* Image/Video space */}
                    <div className="h-48 bg-[#F2EDE7] border-b border-[#1A1A1A] relative overflow-hidden">
                      {prod.mediaType === "video" ? (
                        <div className="w-full h-full bg-neutral-950 flex items-center justify-center relative">
                          <video 
                            src={prod.imageUrl} 
                            className="w-full h-full object-cover opacity-80 group-hover:opacity-90 transition duration-300" 
                            preload="metadata"
                            muted
                            playsInline
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                            <div className="p-2.5 bg-black/60 rounded-full border border-white/20 text-white transition-transform group-hover:scale-110">
                              <Play className="w-4.5 h-4.5 fill-white ml-0.5" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <img 
                          src={prod.imageUrl} 
                          alt={prod.title} 
                          className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <span className="absolute top-3 left-3 bg-[#1A1A1A] text-white border border-white/20 text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 shadow-sm flex items-center gap-1">
                        {prod.mediaType === "video" && <Video className="w-3 h-3 text-indigo-400" />}
                        {prod.type}
                      </span>
                    </div>

                    {/* Content Detail */}
                    <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex justify-between items-start gap-1">
                          <h4 className="font-serif font-bold text-base text-[#1A1A1A] leading-tight truncate group-hover:underline">{prod.title}</h4>
                          <span className="font-mono text-xs font-black text-[#1A1A1A] shrink-0">PKR {prod.price}</span>
                        </div>
                        <p className="text-xs text-[#1A1A1A]/70 font-serif leading-relaxed line-clamp-2 italic">
                          "{prod.description}"
                        </p>
                      </div>

                      {isService && prod.bookingDate && (
                        <div className="p-2 bg-[#F2EDE7]/60 border border-[#1A1A1A]/10 text-[9px] font-mono text-gray-600 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> Event: {new Date(prod.bookingDate).toLocaleDateString()}
                        </div>
                      )}

                      <div className="pt-3 border-t border-[#1A1A1A]/10 flex justify-between items-center text-[10px] font-mono" onClick={(e) => e.stopPropagation()}>
                        <span className="text-gray-400 truncate max-w-[120px]">By {prod.sellerName || `Creator #${prod.sellerId || prod.userId}`}</span>
                        {isMyListing ? (
                          <span className="text-[#1A1A1A] bg-[#F2EDE7] px-2 py-0.5 text-[9px] font-bold uppercase">My Listing</span>
                        ) : (
                          <button
                            onClick={() => handleBuyOrBookProduct(prod)}
                            disabled={actionLoading}
                            className="px-3.5 py-1.5 bg-[#1A1A1A] text-white font-bold uppercase text-[9px] tracking-wider rounded-none cursor-pointer transition hover:bg-black disabled:opacity-50"
                          >
                            {isService ? "Book Slot" : "Acquire Asset"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: SELL / ADD PRODUCT LISTING */}
      {activeTab === "sell" && (
        <form onSubmit={handlePostProduct} className="p-6 bg-[#FDFCFB] border border-[#1A1A1A] space-y-6">
          <div className="border-b border-[#1A1A1A]/10 pb-4">
            <h3 className="font-serif text-lg font-bold">List Masterpiece or Professional Class</h3>
            <p className="text-xs text-[#1A1A1A]/60 italic font-serif mt-0.5">Publish physical artworks or booking details immediately inside our campus catalog.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-1 md:col-span-2">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Asset Name or Service Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Handwoven Sindhi Carpet Piece"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Catalog Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none text-[#1A1A1A]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Price in PKR (Numerical)</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 12000"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Media Type</label>
              <select
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value as "image" | "video")}
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none text-[#1A1A1A]"
              >
                <option value="image">Still Image / Canvas</option>
                <option value="video">Art Video / Process Reel</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Direct Media URL Link</label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Paste direct JPG/PNG or MP4 link"
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none font-mono"
              />
            </div>
          </div>

          {/* Option to Upload Local File */}
          <div className="bg-[#F9F7F4] p-4 border border-[#1A1A1A] space-y-3">
            <h4 className="text-[10px] font-bold font-mono uppercase tracking-wider text-[#1A1A1A]/60">Or Upload Media File Directly</h4>
            <div className="grid md:grid-cols-2 gap-4 items-center">
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-[#1A1A1A]/50 uppercase tracking-widest block">Select Local Art File</span>
                <label className="flex items-center justify-center px-4 py-2.5 bg-[#F2EDE7] hover:bg-[#1A1A1A]/10 border border-[#1A1A1A]/40 text-[#1A1A1A] text-[10px] font-mono uppercase font-bold tracking-wider cursor-pointer transition">
                  <Camera className="w-3.5 h-3.5 mr-2 shrink-0" />
                  {isUploading ? "Reading file..." : "Browse Local File"}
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
                        setMediaType("video");
                      } else if (file.type.startsWith("image/")) {
                        setMediaType("image");
                      }

                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setImageUrl(reader.result as string);
                        setIsUploading(false);
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>

              {imageUrl && (
                <div className="border border-[#1A1A1A] bg-white p-3 flex flex-col items-center space-y-1.5 max-w-xs justify-self-center md:justify-self-end w-full">
                  <span className="text-[8px] font-mono font-bold text-[#1A1A1A]/40 uppercase tracking-widest block">Art Preview</span>
                  {mediaType === "video" ? (
                    <video src={imageUrl} controls className="max-h-24 max-w-full object-contain border border-gray-200" />
                  ) : (
                    <img src={imageUrl} alt="Preview" className="max-h-24 max-w-full object-contain border border-gray-200" referrerPolicy="no-referrer" />
                  )}
                  <button
                    type="button"
                    onClick={() => setImageUrl("")}
                    className="text-[9px] font-mono text-red-600 hover:underline uppercase font-bold"
                  >
                    Clear Media
                  </button>
                </div>
              )}
            </div>
          </div>

          {(category === "Design Consultancy" || category === "Heritage Workshop") && (
            <div className="space-y-1">
              <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Event / Booking Date (Consultancy/Workshop Only)</label>
              <input
                type="date"
                required
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none text-[#1A1A1A]"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-[#1A1A1A]/70">Asset Description & Provenance Details</label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline physical dimensions, raw materials (e.g., camel bone, natural pigments, organic canvas), and spatial inspirations behind the artwork..."
              className="w-full px-4 py-2.5 bg-[#FDFCFB] border border-[#1A1A1A] text-xs rounded-none h-32 font-serif resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={actionLoading}
            className="px-6 py-3 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-wider rounded-none cursor-pointer flex items-center justify-center gap-2"
          >
            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Publish Art Listing
          </button>
        </form>
      )}

      {/* VIEW 3: ORDER HISTORY & BOOKINGS */}
      {activeTab === "history" && (
        <div className="space-y-6">
          <h3 className="text-[10px] font-mono font-bold text-[#1A1A1A]/60 uppercase tracking-widest">My Order Log & Booked Classes</h3>
          {bookings.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-[#1A1A1A] bg-[#F9F7F4] text-xs text-[#1A1A1A]/50 italic">
              You haven't purchased any masterpiece or scheduled any consultancies yet.
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <div key={b.id} className="p-5 bg-[#FDFCFB] border border-[#1A1A1A] rounded-none flex justify-between items-center">
                  <div className="space-y-1.5">
                    <span className="font-mono text-[9px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 border border-emerald-300">
                      Authorized Purchase
                    </span>
                    <h4 className="font-serif font-bold text-sm text-[#1A1A1A]">Asset/Service Reference ID: #{b.productId}</h4>
                    <span className="text-[10px] font-mono text-[#1A1A1A]/60 block">
                      Transaction Date: {new Date(b.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-[#1A1A1A] block">Reference Code</span>
                    <span className="text-[11px] font-mono bg-[#F2EDE7] border border-[#1A1A1A]/20 px-2.5 py-1">
                      SABS-TXN-{b.id}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* BEHANCE-STYLE PRODUCT DETAIL MODAL */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 md:p-8 backdrop-blur-md"
            onClick={() => setSelectedProduct(null)}
          >
            {/* Close button */}
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 z-50 p-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Container */}
            <div
              className="relative max-w-5xl w-full h-full max-h-[85vh] bg-[#1A1A1A] border border-white/10 text-white flex flex-col md:flex-row overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Media viewer */}
              <div className="flex-grow flex items-center justify-center bg-black p-4 relative min-h-0">
                {selectedProduct.mediaType === "video" ? (
                  <video
                    src={selectedProduct.imageUrl}
                    controls
                    autoPlay
                    loop
                    className="max-w-full max-h-full object-contain select-none"
                  />
                ) : (
                  <img
                    src={selectedProduct.imageUrl}
                    alt={selectedProduct.title}
                    className="max-w-full max-h-full object-contain select-none shadow-lg"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>

              {/* Sidebar Info Section */}
              <div className="w-full md:w-80 bg-[#1A1A1A] p-6 border-t md:border-t-0 md:border-l border-white/10 flex flex-col justify-between shrink-0 font-sans overflow-y-auto">
                <div className="space-y-5">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 bg-white/10 border border-white/20 text-white text-[9px] font-mono uppercase font-bold tracking-widest mb-2">
                      {selectedProduct.type}
                    </span>
                    <h3 className="font-serif text-xl font-bold tracking-tight text-[#F2EDE7] leading-tight">
                      {selectedProduct.title}
                    </h3>
                  </div>

                  <div className="p-3 bg-white/5 border border-white/10 flex justify-between items-center">
                    <span className="text-[10px] font-mono text-white/55 uppercase tracking-wider">Acquisition Cost</span>
                    <span className="font-mono text-sm font-black text-[#F2EDE7]">PKR {selectedProduct.price}</span>
                  </div>

                  {selectedProduct.description && (
                    <div className="space-y-1.5">
                      <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest block">Curation & Provenance</span>
                      <p className="text-xs font-serif text-white/80 leading-relaxed italic whitespace-pre-line">
                        "{selectedProduct.description}"
                      </p>
                    </div>
                  )}

                  <div className="pt-2.5 border-t border-white/5 text-[10px] font-mono text-white/50 space-y-1">
                    <p>🎨 Creator: <strong className="text-white">{selectedProduct.sellerName || "SABS Artist"}</strong></p>
                    <p>🎟️ Asset ID: <span className="text-white">#{selectedProduct.id}</span></p>
                    <p>🕒 Cataloged: <span className="text-white">{new Date(selectedProduct.createdAt).toLocaleDateString()}</span></p>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/5 space-y-3">
                  {(selectedProduct.sellerId === user.id || selectedProduct.userId === user.id) ? (
                    <div className="w-full py-2.5 bg-white/10 text-white border border-white/20 text-center font-mono text-[9px] uppercase font-bold tracking-wider">
                      My Published Listing
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        handleBuyOrBookProduct(selectedProduct);
                        setSelectedProduct(null);
                      }}
                      disabled={actionLoading}
                      className="w-full py-3 bg-[#FDFCFB] hover:bg-[#F2EDE7] text-[#1A1A1A] font-bold text-[10px] uppercase tracking-wider rounded-none border border-[#1A1A1A] flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      {actionLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" /> 
                          {selectedProduct.type === "consultancy" || selectedProduct.type === "workshop" ? "Book Slot Now" : "Acquire Masterpiece"}
                        </>
                      )}
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="w-full py-2 bg-transparent hover:bg-white/5 text-white/60 hover:text-white font-mono text-[9px] uppercase tracking-wider border border-white/10 transition cursor-pointer"
                  >
                    Return to Catalog
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <DynamicSectionsManager user={user} pageKey="commerce" onUpdateUser={onUpdateUser} />
    </div>
  );
}
