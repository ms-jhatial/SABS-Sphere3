export type UserRole = 'student' | 'faculty' | 'alumni' | 'professional' | 'recruiter' | 'employer' | 'guest' | 'admin' | 'superadmin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department: string;
  status: 'pending' | 'approved';
  bio?: string;
  createdAt: string;
  
  // SABS Profile Custom Fields
  profilePic?: string;
  coverImage?: string;
  skills?: string; // Comma separated
  languages?: string; // Comma separated
  experience?: string; // custom experience text
  education?: string; // custom education text
  awards?: string; // awards text
  publications?: string; // publications text
  socialLinks?: string; // links text or JSON
  availability?: 'full-time' | 'part-time' | 'freelance' | 'not-available';
  freelanceStatus?: 'open' | 'closed';
  portfolioWorks?: string; // stringified JSON array of work items
  themeColor?: string;
  customSections?: string; // stringified JSON of custom sections per option/tab

  // AI Generated Indicators (SABS AI Assessment)
  adminSubRole?: string;
  creativeScore?: number;
  employabilityScore?: number;
  portfolioStrength?: number;
  designMaturity?: number;
  researchPotential?: number;
  innovationScore?: number;
}

export type DocumentType = 'portfolio' | 'cv' | 'cover_letter' | 'fee_voucher' | 'journal' | 'article' | 'certificate';

export interface DocumentItem {
  id: string;
  userId: string;
  type: DocumentType;
  title: string;
  content: string;
  fileUrl?: string;
  createdAt: string;
  status: 'pending' | 'approved';
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  title: string;
  textContent: string;
  imageUrl?: string;
  videoUrl?: string;
  hashtags: string;
  createdAt: string;
  status: 'pending' | 'approved';
}

export interface ChatMessage {
  id: string;
  roomId: string; // e.g. "lounge", "fine-arts", "design", "dm-ai"
  senderId: string;
  senderName: string;
  senderRole: string;
  recipientId?: string; // for direct messages
  content: string;
  createdAt: string;
}

export interface CareerRecommendation {
  summary: string;
  departments: Array<{
    name: string;
    score: number; // 0 to 100
    reason: string;
    careers: string[];
  }>;
  materialsSuggested: string[];
  isLocalFallback?: boolean;
}

// RESUME / CV STUDIO TYPES
export interface Resume {
  id: string;
  userId: string;
  title: string;
  templateType: 'ats' | 'modern' | 'creative' | 'minimal' | 'academic' | 'artist';
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  website?: string;
  summaryText?: string;
  experienceText?: string; // Custom multiline text
  educationText?: string; // Custom multiline text
  skillsText?: string; // Custom comma separated
  awardsText?: string;
  atsScore?: number;
  createdAt: string;
  customSections?: string; // JSON array of custom sections
}

// FREELANCE MARKETPLACE TYPES
export interface Job {
  id: string;
  employerId: string;
  employerName: string;
  title: string;
  department: string;
  description: string;
  skillsRequired: string;
  salaryRange?: string;
  location?: string;
  createdAt: string;
  status: 'open' | 'closed';
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  employerName: string;
  studentId: string;
  studentName: string;
  coverLetter: string;
  resumeId?: string;
  status: 'pending' | 'shortlisted' | 'hired' | 'rejected';
  createdAt: string;
}

// COMMERCE MODULE TYPES
export interface Product {
  id: string;
  sellerId: string;
  sellerName: string;
  title: string;
  type: 'painting' | 'sculpture' | 'textile' | 'digital' | 'fashion' | 'consultancy' | 'workshop';
  price: number;
  description: string;
  imageUrl?: string;
  fileUrl?: string; // for digital downloads
  status: 'available' | 'sold';
  createdAt: string;
  mediaType?: 'image' | 'video';
}

export interface ProductBooking {
  id: string;
  productId: string;
  productTitle: string;
  sellerName: string;
  buyerId: string;
  buyerName: string;
  status: 'completed' | 'pending';
  createdAt: string;
}

// RESEARCH HUB TYPES
export interface ResearchArticle {
  id: string;
  userId: string;
  userName: string;
  title: string;
  doi?: string;
  citation?: string;
  abstractText: string;
  fileUrl?: string;
  status: 'pending' | 'approved';
  createdAt: string;
}

export interface AppSettings {
  appName: string;
  logoUrl?: string;
  heroTitle: string;
  heroSubtitle: string;
  primaryColor: string;
  fontSans: string;
  themeVibe: string;
  enableFeed: string;
  enableLounge: string;
  enableGigs: string;
  enableStore: string;
  enableResearch: string;
  bannerActive: string;
  bannerMessage: string;
  departments?: string;
  layoutDensity?: 'spacious' | 'compact';
  cornerRadius?: 'none' | 'sm' | 'lg' | 'full';
  bgTexture?: 'solid' | 'grain' | 'grid';
  preloadText?: string;
  preloadImageUrl?: string;
  introEnabled?: string;
}
