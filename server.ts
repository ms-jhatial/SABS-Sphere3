import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize SQLite Database
const dbFile = path.join(process.cwd(), "sabsu_db.sqlite");
const db = new Database(dbFile);

// Create DB tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE,
    name TEXT,
    password TEXT,
    role TEXT,
    department TEXT,
    status TEXT,
    bio TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY,
    userId TEXT,
    type TEXT,
    title TEXT,
    content TEXT,
    fileUrl TEXT,
    createdAt TEXT,
    status TEXT,
    FOREIGN KEY(userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    userId TEXT,
    userName TEXT,
    title TEXT,
    textContent TEXT,
    imageUrl TEXT,
    videoUrl TEXT,
    hashtags TEXT,
    createdAt TEXT,
    status TEXT,
    FOREIGN KEY(userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    roomId TEXT,
    senderId TEXT,
    senderName TEXT,
    senderRole TEXT,
    recipientId TEXT,
    content TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS resumes (
    id TEXT PRIMARY KEY,
    userId TEXT,
    title TEXT,
    templateType TEXT,
    fullName TEXT,
    email TEXT,
    phone TEXT,
    location TEXT,
    website TEXT,
    summaryText TEXT,
    experienceText TEXT,
    educationText TEXT,
    skillsText TEXT,
    awardsText TEXT,
    atsScore INTEGER,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS jobs (
    id TEXT PRIMARY KEY,
    employerId TEXT,
    employerName TEXT,
    title TEXT,
    department TEXT,
    description TEXT,
    skillsRequired TEXT,
    salaryRange TEXT,
    location TEXT,
    createdAt TEXT,
    status TEXT
  );

  CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY,
    jobId TEXT,
    jobTitle TEXT,
    employerName TEXT,
    studentId TEXT,
    studentName TEXT,
    coverLetter TEXT,
    resumeId TEXT,
    status TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    sellerId TEXT,
    sellerName TEXT,
    title TEXT,
    type TEXT,
    price REAL,
    description TEXT,
    imageUrl TEXT,
    fileUrl TEXT,
    status TEXT,
    createdAt TEXT,
    mediaType TEXT DEFAULT 'image'
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    productId TEXT,
    productTitle TEXT,
    sellerName TEXT,
    buyerId TEXT,
    buyerName TEXT,
    status TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS research_articles (
    id TEXT PRIMARY KEY,
    userId TEXT,
    userName TEXT,
    title TEXT,
    doi TEXT,
    citation TEXT,
    abstractText TEXT,
    fileUrl TEXT,
    status TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Safe column additions for User Profiles & AI scores
const newCols = [
  "profilePic TEXT",
  "coverImage TEXT",
  "skills TEXT",
  "languages TEXT",
  "experience TEXT",
  "education TEXT",
  "awards TEXT",
  "publications TEXT",
  "socialLinks TEXT",
  "availability TEXT DEFAULT 'full-time'",
  "freelanceStatus TEXT DEFAULT 'open'",
  "creativeScore INTEGER DEFAULT 78",
  "employabilityScore INTEGER DEFAULT 80",
  "portfolioStrength INTEGER DEFAULT 72",
  "designMaturity INTEGER DEFAULT 68",
  "researchPotential INTEGER DEFAULT 62",
  "innovationScore INTEGER DEFAULT 70",
  "portfolioWorks TEXT DEFAULT '[]'",
  "themeColor TEXT DEFAULT 'classic'",
  "customSections TEXT DEFAULT '[]'",
  "adminSubRole TEXT DEFAULT 'System Administrator'"
];

for (const col of newCols) {
  try {
    db.exec(`ALTER TABLE users ADD COLUMN ${col}`);
  } catch (e) {
    // Column already exists, ignore
  }
}

// Safe column addition for products mediaType
try {
  db.exec(`ALTER TABLE products ADD COLUMN mediaType TEXT DEFAULT 'image'`);
} catch (e) {
  // Column already exists, ignore
}

// Safe column addition for messages imageUrl
try {
  db.exec(`ALTER TABLE messages ADD COLUMN imageUrl TEXT`);
} catch (e) {
  // Column already exists, ignore
}

// Safe column additions for resumes
try {
  db.exec(`ALTER TABLE resumes ADD COLUMN customSections TEXT DEFAULT '[]'`);
} catch (e) {
  // Column already exists, ignore
}

// Create tables for SABS Mentorship & Counseling Hub
db.exec(`
  CREATE TABLE IF NOT EXISTS mentorship_sessions (
    id TEXT PRIMARY KEY,
    mentorId TEXT,
    mentorName TEXT,
    studentId TEXT,
    studentName TEXT,
    serviceName TEXT,
    notes TEXT,
    status TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS mentorship_ratings (
    id TEXT PRIMARY KEY,
    mentorId TEXT,
    studentId TEXT,
    studentName TEXT,
    serviceName TEXT,
    rating INTEGER,
    review TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS mentorship_notes (
    id TEXT PRIMARY KEY,
    userId TEXT,
    title TEXT,
    content TEXT,
    updatedAt TEXT
  );

  CREATE TABLE IF NOT EXISTS mentorship_tasks (
    id TEXT PRIMARY KEY,
    userId TEXT,
    text TEXT,
    status TEXT,
    category TEXT,
    dueDate TEXT
  );

  CREATE TABLE IF NOT EXISTS mentorship_events (
    id TEXT PRIMARY KEY,
    title TEXT,
    description TEXT,
    category TEXT,
    date TEXT,
    time TEXT,
    location TEXT,
    createdBy TEXT,
    userName TEXT,
    imageUrl TEXT,
    isSynced INTEGER DEFAULT 1
  );
`);

// Seed default mentorship events if none exist
try {
  const checkEvents = db.prepare("SELECT COUNT(*) as count FROM mentorship_events").get() as { count: number };
  if (checkEvents.count === 0) {
    db.prepare(`
      INSERT INTO mentorship_events (id, title, description, category, date, time, location, createdBy, userName, imageUrl, isSynced)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      "event-1",
      "Alumni Annual Gala & Design Dinner",
      "Annual dinner connecting graduating students with corporate art partners, alumni studio founders, and distinguished faculty. A perfect opportunity for portfolio discussion and networking.",
      "Alumni Dinner",
      "2026-07-25",
      "19:00",
      "SABS Central Lawn, Jamshoro",
      "admin",
      "SABS Administrator",
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=600&fit=crop"
    );

    db.prepare(`
      INSERT INTO mentorship_events (id, title, description, category, date, time, location, createdBy, userName, imageUrl, isSynced)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      "event-2",
      "SABS Heritage & Miniature Exhibition",
      "A curation of Indus Valley-inspired miniaturist paintings, Hala blue pottery artifacts, and modern design posters crafted by final year SABS thesis scholars.",
      "Exhibition",
      "2026-07-28",
      "10:00",
      "Buksh Gallery, SABS University",
      "admin",
      "SABS Administrator",
      "https://images.unsplash.com/photo-1531058020387-3be344559be6?q=80&w=600&fit=crop"
    );

    db.prepare(`
      INSERT INTO mentorship_events (id, title, description, category, date, time, location, createdBy, userName, imageUrl, isSynced)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      "event-3",
      "Fine Arts Portfolio Review Masterclass",
      "Exclusive panel critique hosted by senior SABS faculty and external professional curators to refine your graduation portfolio for international opportunities.",
      "Portfolio Review",
      "2026-08-02",
      "11:30",
      "Senate Hall, SABS University",
      "admin",
      "SABS Administrator",
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=600&fit=crop"
    );
  }
} catch (e) {
  console.error("Failed to seed mentorship events:", e);
}

// Seed Initial Admin and Student if not present
const seedUsers = () => {
  const checkAdmin = db.prepare("SELECT * FROM users WHERE email = ?").get("admin@sabsu.edu.pk");
  if (!checkAdmin) {
    db.prepare(`
      INSERT INTO users (id, email, name, password, role, department, status, bio, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "admin-id-1",
      "admin@sabsu.edu.pk",
      "SABS Admin Team",
      "admin",
      "admin",
      "Administration",
      "approved",
      "Official administrator account for SABS-Sphere, managing student registries and publishing.",
      new Date().toISOString()
    );
  }

  const checkStudent1 = db.prepare("SELECT * FROM users WHERE email = ?").get("student@sabsu.edu.pk");
  if (!checkStudent1) {
    db.prepare(`
      INSERT INTO users (id, email, name, password, role, department, status, bio, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "student-id-1",
      "student@sabsu.edu.pk",
      "Sachal Jamali",
      "sabs",
      "student",
      "Fine Arts",
      "approved",
      "Passionate painter and sculptor specializing in traditional miniature art of Sindh.",
      new Date().toISOString()
    );
  }

  const checkStudent2 = db.prepare("SELECT * FROM users WHERE email = ?").get("sarah@sabsu.edu.pk");
  if (!checkStudent2) {
    db.prepare(`
      INSERT INTO users (id, email, name, password, role, department, status, bio, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "student-id-2",
      "sarah@sabsu.edu.pk",
      "Sarah Khan",
      "sabs",
      "student",
      "Communication Design",
      "pending",
      "Aspiring UI/UX designer and brand strategist based in Jamshoro.",
      new Date().toISOString()
    );
  }

  // Seed Mentors (Faculty, Alumni, Professional)
  const mentorsToSeed = [
    {
      id: "mentor-1",
      email: "ab.soomro@sabsu.edu.pk",
      name: "Professor Dr. Allah Buksh Soomro Jr.",
      password: "sabs",
      role: "faculty",
      department: "Fine Arts",
      status: "approved",
      bio: "Senior Professor and Curator with 25+ years of research in Indus Valley civilization art forms and classical miniatures.",
      profilePic: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=400&fit=crop",
      skills: "Miniatures, Sculpture, Clay modeling, Sindh Heritages, Art Curation",
      experience: "Professor of Fine Arts at SABS University (1998-Present), Curator at National Art Gallery, Islamabad",
      education: "Ph.D. in Traditional Arts, SABS, Jamshoro"
    },
    {
      id: "mentor-2",
      email: "sarah.shah@sabsu.edu.pk",
      name: "Associate Professor Dr. Sarah Shah",
      password: "sabs",
      role: "faculty",
      department: "Communication Design",
      status: "approved",
      bio: "Leading researcher on regional design vernaculars. Prepares students for global digital product roles with deep UX focus.",
      profilePic: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&fit=crop",
      skills: "UI/UX, Brand Strategy, Design Thinking, Typography, Vector Arts",
      experience: "Director Design Labs, former Senior Product Designer at Creative Agency, Karachi",
      education: "Master of Design, Indus Valley School of Art and Architecture"
    },
    {
      id: "mentor-3",
      email: "zubair.junejo@sabsu.edu.pk",
      name: "Zubair Junejo",
      password: "sabs",
      role: "alumni",
      department: "Textile Design",
      status: "approved",
      bio: "Distinguished SABS alumnus. Founder of Junejo Loom Studio, exporting modern hand-woven block-printed garments and Ajrak revivalism to Europe.",
      profilePic: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=400&fit=crop",
      skills: "Weaving, Natural Dyes, Ajrak Patterns, Screen Printing, Textile CAD",
      experience: "Founder & Creative Lead, Junejo Loom Studio (2018-Present)",
      education: "B.Des in Textile Design, SABS University, Jamshoro"
    },
    {
      id: "mentor-4",
      email: "arshad.effendi@sabsu.edu.pk",
      name: "Arshad Ceramics (Arshad Effendi)",
      password: "sabs",
      role: "professional",
      department: "Ceramics",
      status: "approved",
      bio: "Third-generation master artisan and ceramicist. Runs the Effendi Terracotta glaze laboratories in Hala/Jamshoro, preserving heritage arts.",
      profilePic: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=400&fit=crop",
      skills: "Pottery glazing, Hala Blue motifs, Kiln firing, Clay chemistry, Tile-making",
      experience: "Master Craftsman & Lecturer, Hala Blue Pottery Institute",
      education: "Apprenticeship under Master Tile Artisans of Hala, Sindh"
    }
  ];

  for (const mentor of mentorsToSeed) {
    const checkMentor = db.prepare("SELECT * FROM users WHERE email = ?").get(mentor.email);
    if (!checkMentor) {
      db.prepare(`
        INSERT INTO users (id, email, name, password, role, department, status, bio, profilePic, skills, experience, education, createdAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        mentor.id,
        mentor.email,
        mentor.name,
        mentor.password,
        mentor.role,
        mentor.department,
        mentor.status,
        mentor.bio,
        mentor.profilePic,
        mentor.skills,
        mentor.experience,
        mentor.education,
        new Date().toISOString()
      );
    }
  }

  // Seed sample ratings to give them some stars & points
  const checkRatings = db.prepare("SELECT COUNT(*) as count FROM mentorship_ratings").get() as { count: number };
  if (checkRatings.count === 0) {
    const ratingsToSeed = [
      { id: "rate-1", mentorId: "mentor-1", studentId: "student-id-1", studentName: "Sachal Jamali", serviceName: "Portfolio Masterclass Review", rating: 5, review: "Incredible critique on traditional miniature techniques. Dr. Soomro pointed out fine balance details in my brushstrokes!" },
      { id: "rate-2", mentorId: "mentor-1", studentId: "student-id-2", studentName: "Sarah Khan", serviceName: "Thesis Concept Criticism", rating: 4, review: "A very detailed history lesson combined with practical advice on earthen clay mixtures." },
      { id: "rate-3", mentorId: "mentor-2", studentId: "student-id-1", studentName: "Sachal Jamali", serviceName: "Career & Industry Launchpad", rating: 5, review: "Dr. Sarah gave me clear directions on how to pitch digital terracotta illustrations on international marketplaces!" },
      { id: "rate-4", mentorId: "mentor-3", studentId: "student-id-2", studentName: "Sarah Khan", serviceName: "Fine Art Technique Coaching", rating: 5, review: "Super helpful loom setup workshop. Absolute genius in organic dyes!" }
    ];

    for (const r of ratingsToSeed) {
      db.prepare(`
        INSERT INTO mentorship_ratings (id, mentorId, studentId, studentName, serviceName, rating, review, createdAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(r.id, r.mentorId, r.studentId, r.studentName, r.serviceName, r.rating, r.review, new Date().toISOString());
    }
  }

  // Seed sample messages for group chat rooms
  const checkMessages = db.prepare("SELECT COUNT(*) as count FROM messages").get() as { count: number };
  if (checkMessages.count === 0) {
    db.prepare(`
      INSERT INTO messages (id, roomId, senderId, senderName, senderRole, recipientId, content, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "msg-1",
      "lounge",
      "admin-id-1",
      "SABS Admin Team",
      "admin",
      null,
      "Welcome to SABS-Sphere! SABS University Jamshoro's unified digital platform.",
      new Date(Date.now() - 3600000).toISOString()
    );

    db.prepare(`
      INSERT INTO messages (id, roomId, senderId, senderName, senderRole, recipientId, content, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "msg-2",
      "lounge",
      "student-id-1",
      "Sachal Jamali",
      "student",
      null,
      "Hi everyone! Excited to use SABS-Sphere to build my Fine Arts portfolio.",
      new Date(Date.now() - 1800000).toISOString()
    );
  }
};
seedUsers();

const seedSettings = () => {
  const defaults = [
    { key: "appName", value: "SABS-Sphere" },
    { key: "logoUrl", value: "" },
    { key: "heroTitle", value: "SABS Registry & Career Hub" },
    { key: "heroSubtitle", value: "The Creative Hub of Shaheed Allah Buksh Soomro University of Art, Design and Heritages." },
    { key: "primaryColor", value: "#1A1A1A" },
    { key: "fontSans", value: "Inter" },
    { key: "themeVibe", value: "classic" },
    { key: "enableFeed", value: "true" },
    { key: "enableLounge", value: "true" },
    { key: "enableGigs", value: "true" },
    { key: "enableStore", value: "true" },
    { key: "enableResearch", value: "true" },
    { key: "bannerActive", value: "false" },
    { key: "bannerMessage", value: "Welcome to the upgraded SABS-Sphere platform!" },
    { key: "departments", value: "Fine Arts, Communication Design, Textile Design, Product Design, Ceramics, Architecture, Fashion Design" },
    { key: "preloadText", value: "Preparing SABS-Sphere Intelligent Academic Environment..." },
    { key: "preloadImageUrl", value: "" },
    { key: "introEnabled", value: "true" }
  ];

  const checkStmt = db.prepare("SELECT COUNT(*) as count FROM app_settings WHERE key = ?");
  const insertStmt = db.prepare("INSERT INTO app_settings (key, value) VALUES (?, ?)");

  for (const item of defaults) {
    const res = checkStmt.get(item.key) as any;
    if (res.count === 0) {
      insertStmt.run(item.key, item.value);
    }
  }
  // Force update old SABSphere values to SABS-Sphere
  db.prepare("UPDATE app_settings SET value = 'SABS-Sphere' WHERE key = 'appName' AND value = 'SABSphere'").run();
  db.prepare("UPDATE app_settings SET value = 'Welcome to the upgraded SABS-Sphere platform!' WHERE key = 'bannerMessage' AND value LIKE '%SABSphere%'").run();
};
seedSettings();

// Initialize GoogleGenAI SDK
let ai: GoogleGenAI | null = null;
let aiDisabled = false;

if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Highly responsive local fallback analyzer
function analyzeProfileLocally(text: string) {
  const t = text.toLowerCase();
  
  const depts = [
    {
      name: "Communication Design",
      keywords: ["graphic", "logo", "ui", "ux", "web", "digital", "branding", "animation", "illustration", "vector", "screen", "app", "experience", "computer", "media", "video", "photoshop", "illustrator"],
      baseScore: 50,
      reason: "Your profile indicates a strong affinity for digital mediums, screen experiences, and visual communications. SABS Communication Design will equip you with Graphic Design, UI/UX, brand strategy, and digital animation skills to excel in Pakistan's high-demand tech and creative markets.",
      careers: ["UI/UX Designer", "Creative Director", "Brand Identity Specialist", "Digital Illustrator"]
    },
    {
      name: "Fine Arts",
      keywords: ["paint", "sketch", "canvas", "miniature", "sculpture", "draw", "art", "artist", "gallery", "portrait", "oil", "acrylic", "charcoal", "clay", "carving", "sindh", "monument"],
      baseScore: 45,
      reason: "You possess a deep interest in raw artistic expression, classical techniques, and traditional sculpting. The Fine Arts stream at SABS Jamshoro offers extensive workshops in Painting, Sculpture, and traditional Miniature art, honoring Indus Valley heritages.",
      careers: ["Contemporary Painter", "Sculptor", "Art Curator", "Visual Arts Instructor"]
    },
    {
      name: "Textile Design",
      keywords: ["textile", "fabric", "weaving", "weave", "pattern", "color", "loom", "thread", "cotton", "silk", "dye", "print", "embroidery", "block", "ajrak"],
      baseScore: 40,
      reason: "Your focus on patterns, surface textures, and fabric manipulation aligns perfectly with Textile Design. SABS prepares you to integrate traditional block prints (like Ajrak) with contemporary apparel, weaving, and digital print technologies.",
      careers: ["Textile Print Designer", "Weaving Specialist", "Home Furnishing Consultant", "Fabric Stylist"]
    },
    {
      name: "Fashion Design",
      keywords: ["fashion", "garment", "styling", "wear", "dress", "outfit", "clothing", "runway", "tailor", "apparel", "trend", "couture", "stitching"],
      baseScore: 40,
      reason: "You express a passion for structural garments, styling, and contemporary apparel. SABS Fashion Design trains you in pattern drafting, draping, and fashion show production, preparing you for leading Pakistani and global fashion houses.",
      careers: ["Fashion Designer", "Garment Pattern Maker", "Fashion Stylist", "Apparel Brand Manager"]
    },
    {
      name: "Architecture",
      keywords: ["building", "house", "structure", "space", "drafting", "plan", "map", "blueprint", "heritage", "restoration", "monument", "site", "construction", "interior", "3d", "spatial"],
      baseScore: 40,
      reason: "You have a natural spatial awareness and a desire to shape physical environments. SABS Architecture provides a rigorous 5-year B.Arch program focusing on sustainable construction, urban design, and heritage restoration of Sindh's rich historical sites.",
      careers: ["Architect", "Interior Designer", "Heritage Conservationist", "Urban Planner"]
    },
    {
      name: "Product Design",
      keywords: ["product", "furniture", "industrial", "functional", "object", "material", "wood", "metal", "plastic", "crafts", "ceramic", "pottery", "clay"],
      baseScore: 40,
      reason: "You enjoy creating tactile, functional objects and solving real-world design challenges. SABS Product Design merges ergonomics, materials science, and traditional crafts to create functional consumer goods, furniture, and lifestyle items.",
      careers: ["Industrial Product Designer", "Furniture Designer", "Tactile Crafts Maker", "Packaging Engineer"]
    }
  ];

  const results = depts.map(d => {
    let score = d.baseScore;
    let matches = 0;
    d.keywords.forEach(keyword => {
      if (t.includes(keyword)) {
        score += 15;
        matches++;
      }
    });
    score = Math.min(score, 98);
    return { ...d, score, matches };
  });

  results.sort((a, b) => b.score - a.score || b.matches - a.matches);
  const selectedDepts = results.slice(0, 2);

  const materialsMap: Record<string, string[]> = {
    "Communication Design": [
      "Digital Branding Concept Sheet for a local Jamshoro craft brand",
      "Interactive UI/UX Wireframe Portfolio for a student portal app",
      "Typography & Poster Design Series celebrating Sindhi folklore"
    ],
    "Fine Arts": [
      "Traditional Miniature Study exploring Indus Valley motifs",
      "Oil/Acrylic Canvas Study focusing on Jamshoro landscape",
      "Clay or Plaster of Paris Sculpture maquette"
    ],
    "Textile Design": [
      "Handloom Weaving Sample Book with contemporary color palettes",
      "Original Block-Print Pattern Collection inspired by Ajrak",
      "Fabric Dyeing & Screen Print Experiment Log"
    ],
    "Fashion Design": [
      "Garment Illustration Sketchbook showing 5 runway concepts",
      "Pattern Drafting Sheet for a heritage-inspired jacket",
      "Material Board with cotton/khadi fabric swatches"
    ],
    "Architecture": [
      "Drafted Floor Plan & Elevation of a heritage site restoration",
      "3D Spatial Model study of a low-cost sustainable community center",
      "Architectural Sketchbook detailing local brick/mud structures"
    ],
    "Product Design": [
      "Functional Ceramic Pottery or Tableware design specification",
      "Ergonomic Wooden Chair or desk organizer blueprint",
      "Consumer Product Prototype using recycled materials"
    ]
  };

  const topDept = selectedDepts[0].name;
  const materialsSuggested = materialsMap[topDept] || [
    "Digital Illustration Portfolio",
    "Visual Branding Concept Sheet",
    "Contemporary Art Exhibition Review"
  ];

  let summary = `Based on your creative description, you have a highly promising affinity for ${topDept}. You express interests that bridge ${selectedDepts.map(d => d.name).join(" and ")}, showing a wonderful balance between artistic heritage and functional design. At SABS University Jamshoro, you can nurture these talents to build a highly competitive portfolio.`;

  const questionWords = ["how", "why", "what", "can i", "should i", "where", "sell", "portfolio", "trend", "money", "career", "freelance", "help", "advise", "suggest", "improve"];
  const isQuestionOrAdviceQuery = questionWords.some(w => t.includes(w));
  
  if (isQuestionOrAdviceQuery) {
    summary = `[SABS AI Counsel & Dynamic Advice] \n\nYou asked an excellent question or requested professional advice regarding: "${text}".\n\nAs your super-intelligent SABS counselor, here is your customized guidance:\n\n1. **Empower Your Creative Voice**: When dealing with your query, remember that the intersection of traditional Sindh/Indus Valley heritage with modern global practices (such as digital vector tools or industrial ergonomics) yields the highest-value intellectual property in today's creative market.\n\n2. **Actionable SABS Roadmap**: For your focus on ${topDept}, we recommend cataloging every physical drawing, block print, or 3D schematic into your SABS Document Vault. Having a single organized source-of-truth is the single best way to clear creative blockages and prepare for thesis juries or client pitches.\n\n3. **Monetization & Industry Outreach**: Start publishing your milestones to the Community Feed. This helps other peers and SABS administrators notice your work, opening up freelance, collaboration, and peer mentoring opportunities directly inside SABS-Sphere!`;
  }

  return {
    summary,
    departments: selectedDepts.map(d => ({
      name: d.name,
      score: d.score,
      reason: d.reason,
      careers: d.careers
    })),
    materialsSuggested,
    isLocalFallback: true
  };
}

// Local fallback content automator
function automateContentLocally(textDraft: string, style: string) {
  const hashtags = style 
    ? `#SABS #SABS-Sphere #${style.replace(/\s+/g, "")} #ArtAndDesign #Jamshoro #SindhHeritage`
    : "#SABS #SABS-Sphere #ArtAndDesign #Jamshoro #StudentCreative";

  const title = style 
    ? `Academic Portfolio Milestone: ${style}`
    : "SABS University Jamshoro Academic Milestone";

  const polishedContent = `🎨 SABS Student Academic Milestone 🎨\n\nI am thrilled to present my latest study at Shaheed Allah Buksh Soomro (SABS) University of Art, Design and Heritages, Jamshoro.\n\n"${textDraft}"\n\nThis project delves into the intersection of traditional heritage techniques and modern creative practices, representing my academic journey within SABS' thriving creative ecosystem. Feedback and critiques are highly welcome!`;

  return {
    title,
    textContent: polishedContent,
    hashtags,
    isLocalFallback: true
  };
}

// Local SABS Knowledge Base Chatbot
function getAIChatResponseLocally(studentName: string, content: string) {
  const c = content.toLowerCase();
  let reply = "";

  if (c.includes("hello") || c.includes("hi ") || c.includes("hey") || c.includes("greetings")) {
    reply = `Hello ${studentName}! Welcome to the SABS Academic Advisor portal. I am your specialized AI Assistant for Shaheed Allah Buksh Soomro University, Jamshoro.\n\nHow can I support you today with your SABS journey? You can ask me about:\n- Compiling your Document Vault portfolios\n- Submitting official fee voucher proof for Registrar verification\n- Matching your interests to SABS departments\n- Preparing content for the SABS community feed`;
  } else if (c.includes("voucher") || c.includes("fee") || c.includes("challan") || c.includes("payment")) {
    reply = `Regarding **SABS Fee Vouchers and Challans**:\n\nTo submit your fee voucher proof for Registrar verification:\n1. Head over to the **Document Vault** tab.\n2. Click **Add New Document**.\n3. Set the Document Type to **Academic Fee Voucher**.\n4. Input the title (e.g., "Fall 2026 Tuition Fee Challan"), fill in the payment details, paste your Google Drive/Dropbox slip link in the file URL input, and click submit.\n5. Once submitted, the status will show as **Pending** until the SABS Registry Team reviews and approves it in the Registrar Console.`;
  } else if (c.includes("portfolio") || c.includes("vault") || c.includes("document") || c.includes("upload")) {
    reply = `The **SABS Document Vault** is your official portfolio storage:\n\n- You can store visual art descriptions, research paper drafts, project proposals, or thesis ideas.\n- When you submit an item to the Vault, it remains **Pending** for moderation. This ensures all publications on SABS meet strict university guidelines.\n- Once verified by the Registrar, your files are securely cataloged, and you can publish automated milestones directly to the Community Social Feed!`;
  } else if (c.includes("feed") || c.includes("post") || c.includes("social") || c.includes("publish")) {
    reply = `To share your achievements on the **SABS Community Feed**:\n\n1. Go to the **Community Feed** tab.\n2. Click the **Content Automator** tool to let the AI draft a professionally styled post based on your study notes or projects.\n3. Review your polished post draft and click **Submit to Community Feed**.\n4. Note: To prevent spam and maintain academic standards, all student publications must be authorized by SABS moderators. Once approved, it will go live for all students and faculty to view and interact with!`;
  } else if (c.includes("jamshoro") || c.includes("sindh") || c.includes("heritage") || c.includes("culture")) {
    reply = `SABS University is proudly situated in **Jamshoro, Sindh**, the educational heart of Pakistan. Our campus draws deep inspiration from the rich heritage of the Indus Valley Civilization, traditional block-printing (Ajrak), blue pottery, miniature painting, and historic Sindhi crafts.\n\nWhether you are in Textile Design, Fine Arts, or Architecture, integrating regional heritage with contemporary practices is a core academic pillar here at SABS!`;
  } else if (c.includes("admission") || c.includes("criteria") || c.includes("department") || c.includes("career")) {
    reply = `If you are trying to find your academic focus, I highly recommend using our **SABS "Know Yourself" Profiler** tool on the dashboard!\n\nYou can type in your creative passions, and I will analyze your profile and map your talent specifically to SABS' departments (Fine Arts, Communication Design, Textile Design, Architecture, Product Design, Fashion, Ceramics).`;
  } else {
    reply = `Thank you for your question, ${studentName}! As your SABS University Academic Advisor, I am here to help you navigate your portfolios, fee vouchers, and career discoveries.\n\nTo best assist you, could you please specify if you need help with **Document Vault submissions**, **Fee Voucher verifications**, or **AI Career mapping**?`;
  }

  return reply;
}

// REST API Routes

// AUTHENTICATION API
app.post("/api/auth/register", (req, res) => {
  const { email, name, password, department, bio, role, adminSubRole } = req.body;
  if (!email || !name || !password || !department) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const userId = "usr-" + Math.random().toString(36).substr(2, 9);
    const userRole = role || "student";
    const subRole = adminSubRole || "System Administrator";
    
    // Non-students / special staff might still need approval or be auto-approved, let's keep all user registrations as pending for consistency unless it's guest, but registrar approves all.
    db.prepare(`
      INSERT INTO users (id, email, name, password, role, department, status, bio, createdAt, adminSubRole)
      VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)
    `).run(userId, email, name, password, userRole, department, bio || "", new Date().toISOString(), subRole);

    const newUser = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    res.json(newUser);
  } catch (err: any) {
    if (err.message.includes("UNIQUE")) {
      res.status(400).json({ error: "Email already registered" });
    } else {
      res.status(500).json({ error: err.message });
    }
  }
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password) as any;
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  // All roles except approved admin/superadmin or guest need approval if they are pending
  if (user.status === "pending" && user.role !== "admin" && user.role !== "superadmin") {
    return res.status(403).json({ error: `Your ${user.role} account registration is currently pending administration/registrar approval.` });
  }

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    department: user.department,
    status: user.status,
    bio: user.bio,
    createdAt: user.createdAt,
    adminSubRole: user.adminSubRole || "System Administrator"
  });
});

// PASSWORD RECOVERY STORAGE & ENDPOINTS
const activeOTPs = new Map<string, string>();

app.post("/api/auth/request-otp", (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
  if (!user) {
    return res.status(404).json({ error: "This email is not registered in our SABS database." });
  }

  // Generate a clean 6-digit OTP code
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  activeOTPs.set(email, otp);

  // Return the OTP in the API response so the client can display it for testing/simulation (in a real production app, it would be sent via email, but inside the AI Studio sandbox, we show it directly so they can test/complete the flow!)
  res.json({ 
    success: true, 
    message: "OTP sent successfully! For simulated sandbox convenience, we have generated your SABS access code.",
    otp: otp 
  });
});

app.post("/api/auth/verify-and-reset", (req, res) => {
  const { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const expectedOtp = activeOTPs.get(email);
  if (!expectedOtp || expectedOtp !== otp) {
    return res.status(400).json({ error: "Invalid or expired SABS verification code. Please request a new one." });
  }

  try {
    db.prepare("UPDATE users SET password = ? WHERE email = ?").run(newPassword, email);
    activeOTPs.delete(email); // consume OTP
    res.json({ success: true, message: "Your SABS account password has been reset successfully. You can now log in!" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// "KNOW YOURSELF" AI CAREER DISCOVERY
app.post("/api/ai/know-yourself", async (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Self-description text is required" });
  }

  if (!ai || aiDisabled) {
    // Return high quality local mock if Gemini is not ready or disabled
    return res.json(analyzeProfileLocally(text));
  }

  try {
    const prompt = `
      You are the SABS-Sphere Super-Intelligent Career Advisor and Academic Counselor at Shaheed Allah Buksh Soomro (SABS) University of Art, Design and Heritages, Jamshoro, Pakistan.
      The user submitted a query, question, or career profile description: "${text}".
      
      Your goal is to provide deep, high-value, empathetic, and super-intelligent counseling and career advice. 
      Do NOT limit yourself to only mapping SABS academic programs. If the user asks a question, seeks advice, or needs guidance (e.g. on freelance, mental blocks, research, portfolio sales, or specific design techniques), answer their question thoroughly, counsel them compassionately, and suggest actionable paths.
      
      No matter what the query is, return a structured JSON conforming exactly to this schema:
      - summary: A comprehensive, highly custom, super-intelligent counseling and advisory text response that addresses their exact query or profile with expert insights and practical steps.
      - departments: Suggest 1 to 3 SABS departments that are most relevant to their query or interests (Fine Arts, Communication Design, Textile Design, Architecture, Product Design, Fashion Design, Ceramics). Provide match scores (0-100), detailed reasons, and Pakistani/Global creative career options.
      - materialsSuggested: Provide 3 custom, actionable portfolio materials, documents, or steps they should build/take immediately to achieve their goal.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["summary", "departments", "materialsSuggested"],
          properties: {
            summary: {
              type: Type.STRING,
              description: "High-level summary of the analysis.",
            },
            departments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["name", "score", "reason", "careers"],
                properties: {
                  name: { type: Type.STRING },
                  score: { type: Type.INTEGER },
                  reason: { type: Type.STRING },
                  careers: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
              },
            },
            materialsSuggested: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (err: any) {
    const errMsg = err.message || "";
    if (errMsg.includes("denied") || errMsg.includes("403") || errMsg.includes("PERMISSION_DENIED")) {
      console.warn("Gemini API access denied. Switching permanently to high-performance SABS Local Smart Engine.");
      aiDisabled = true;
    } else {
      console.warn("Gemini API Error in know-yourself:", errMsg);
    }
    res.json(analyzeProfileLocally(text));
  }
});

// AI CONTENT CREATION AUTOMATION
app.post("/api/ai/automate-content", async (req, res) => {
  const { textDraft, style, mediaType } = req.body;
  if (!textDraft) {
    return res.status(400).json({ error: "Text draft is required" });
  }

  const sabsThemes: Record<string, string> = {
    "Fine Arts": "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80",
    "Communication Design": "https://images.unsplash.com/photo-1541462608141-2758a6e4852f?auto=format&fit=crop&w=800&q=80",
    "Textile Design": "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=800&q=80",
    Architecture: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
    "Fashion Design": "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
    "Product Design": "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80",
    Ceramics: "https://images.unsplash.com/photo-1565192647048-f997ded87958?auto=format&fit=crop&w=800&q=80"
  };

  const sabsVideos: Record<string, string> = {
    "Fine Arts": "https://assets.mixkit.co/videos/preview/mixkit-artist-painting-on-canvas-with-brush-43110-large.mp4",
    "Communication Design": "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-designer-drawing-on-a-tablet-41662-large.mp4",
    "Textile Design": "https://assets.mixkit.co/videos/preview/mixkit-close-up-of-a-loom-weaving-threads-34311-large.mp4",
    Architecture: "https://assets.mixkit.co/videos/preview/mixkit-architectural-model-of-a-modern-house-41804-large.mp4",
    "Fashion Design": "https://assets.mixkit.co/videos/preview/mixkit-sewing-machine-working-on-a-fabric-close-up-34305-large.mp4",
    "Product Design": "https://assets.mixkit.co/videos/preview/mixkit-carpenter-measuring-a-wooden-board-34293-large.mp4",
    Ceramics: "https://assets.mixkit.co/videos/preview/mixkit-spinning-pottery-wheel-with-clay-being-shaped-43093-large.mp4"
  };

  const themeImage = sabsThemes[style] || "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=800&q=80";
  const themeVideo = sabsVideos[style] || "https://assets.mixkit.co/videos/preview/mixkit-spinning-pottery-wheel-with-clay-being-shaped-43093-large.mp4";

  if (!ai || aiDisabled) {
    const result = automateContentLocally(textDraft, style);
    return res.json({
      ...result,
      imageUrl: mediaType === "video" ? undefined : themeImage,
      videoUrl: mediaType === "video" ? themeVideo : undefined
    });
  }

  try {
    const prompt = `
      You are an expert content creator specializing in marketing SABS University Jamshoro students' academic achievements.
      Take the following draft: "${textDraft}" and rewrite it into a polished, professional social media post (LinkedIn/Instagram style).
      Focus on academic discipline: "${style || 'General art and design'}".
      Return a response with:
      - title: A short catchy title
      - textContent: The highly polished body text
      - hashtags: Relevant SABS and professional hashtags
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["title", "textContent", "hashtags"],
          properties: {
            title: { type: Type.STRING },
            textContent: { type: Type.STRING },
            hashtags: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    
    // Perform AI Image Generation or Video Attachment
    if (mediaType === "video") {
      parsed.videoUrl = themeVideo;
    } else if (mediaType === "text") {
      // Text only, do not attach media
    } else {
      // Generate Image
      let imageUrl = themeImage;
      try {
        console.log("Generating AI Image via Imagen 3.0 for draft:", parsed.title || textDraft);
        const imageResponse = await ai.models.generateImages({
          model: "imagen-3.0-generate-002",
          prompt: `An artistic creation inspired by: "${parsed.title || textDraft}". Academic art discipline: ${style || 'fine arts'}. High definition, masterfully composed, detailed brush strokes, beautiful professional lighting, 8k.`,
          config: {
            numberOfImages: 1,
            outputMimeType: "image/jpeg",
            aspectRatio: "4:3",
          },
        });
        if (imageResponse.generatedImages?.[0]?.image?.imageBytes) {
          imageUrl = `data:image/jpeg;base64,${imageResponse.generatedImages[0].image.imageBytes}`;
          console.log("AI Image successfully generated via Imagen 3.0");
        } else {
          throw new Error("No image bytes returned, fallback to Pollinations");
        }
      } catch (imgErr: any) {
        console.warn("AI Image Generation via Gemini failed/unsupported. Using free Pollinations AI image generator:", imgErr.message || imgErr);
        // Fallback to beautiful Pollinations AI (completely free dynamic generated image)
        const randomSeed = Math.floor(Math.random() * 1000000);
        imageUrl = `https://image.pollinations.ai/p/${encodeURIComponent(`Stunning masterpiece painting or draft of ${parsed.title || textDraft}, in the style of ${style || 'Fine Arts'}, professional photography, exquisite depth, masterwork.`)}?width=800&height=600&seed=${randomSeed}&nologo=true`;
      }
      parsed.imageUrl = imageUrl;
    }

    res.json(parsed);
  } catch (err: any) {
    const errMsg = err.message || "";
    if (errMsg.includes("denied") || errMsg.includes("403") || errMsg.includes("PERMISSION_DENIED")) {
      console.warn("Gemini API access denied. Switching permanently to SABS Local Smart Engine.");
      aiDisabled = true;
    } else {
      console.warn("Gemini API Error in automate-content:", errMsg);
    }
    const result = automateContentLocally(textDraft, style);
    res.json({
      ...result,
      imageUrl: mediaType === "video" ? undefined : themeImage,
      videoUrl: mediaType === "video" ? themeVideo : undefined
    });
  }
});

// AI ARTWORK ADVERTISING GENERATOR FOR CONNECTED SOCIALS
app.post("/api/ai/advertise-artwork", async (req, res) => {
  const { productId, sellerId } = req.body;
  if (!productId || !sellerId) {
    return res.status(400).json({ error: "Product ID and Seller ID are required" });
  }

  // Get user profile to inspect connected social platforms
  const userRow = db.prepare("SELECT * FROM users WHERE id = ?").get(sellerId) as any;
  if (!userRow) {
    return res.status(404).json({ error: "Seller profile not found" });
  }

  const productRow = db.prepare("SELECT * FROM products WHERE id = ?").get(productId) as any;
  if (!productRow) {
    return res.status(404).json({ error: "Artwork not found" });
  }

  // Parse social links
  let socials: Record<string, string> = {};
  try {
    socials = JSON.parse(userRow.socialLinks || "{}");
  } catch {
    // If it's a flat string, we can count it as LinkedIn or personal portfolio
    if (userRow.socialLinks) {
      socials.linkedin = userRow.socialLinks;
    }
  }

  // Default platform mock-ups in case AI is disabled or fails
  const localAdvertise = () => {
    const posts: Record<string, any> = {};
    const title = productRow.title;
    const desc = productRow.description || "An exclusive SABS art catalog creation.";
    const price = productRow.price;

    if (socials.facebook) {
      posts.facebook = {
        platform: "Facebook",
        viralPost: `🌟 EXCLUSIVE REVEAL 🌟\n\nI am thrilled to announce that my latest masterpiece, "${title}", is officially available in the SABS Art Portal! 🎨✨\n\nProvenance & Story:\n"${desc}"\n\nAcquire or place an offer directly inside the portal. Support local SABS creators and heritage work! 👇\n\n#SABSUArt #SABSUJamshoro #ArtForSale #ArtPortal #FineArts #SABSArtist`,
        hashtags: "#SABSUArt #SABSUJamshoro #ArtForSale #ArtPortal"
      };
    }
    if (socials.instagram) {
      posts.instagram = {
        platform: "Instagram",
        viralPost: `🎨 "${title}" 🎨\n\nNow cataloged inside the SABS Art Portal. Deeply inspired by heritage, culture, and modern mediums.\n\n"We craft what we feel. Every stroke represents a narrative of our roots."\n\nAvailable for PKR ${price}. DM or click the bio link to explore and acquire my certified portfolio works!\n\n---\n#artistsofinstagram #SABSU #SABSUJamshoro #ArtStudio #ArtPortal #PakistanArt #ArtCollectors #Paintings #Sculpture`,
        hashtags: "#artistsofinstagram #SABSU #SABSUJamshoro #ArtPortal"
      };
    }
    if (socials.linkedin) {
      posts.linkedin = {
        platform: "LinkedIn",
        viralPost: `💼 Professional Portfolio Update | SABS Art Store 💼\n\nI am delighted to share that my newest project, "${title}", has been curated and cataloged inside the SABS Creative Commerce Index.\n\nAs a professional artist and designer at SABS University Jamshoro, this work embodies my dedicated research into ${productRow.type || 'traditional and modern mediums'}.\n\nPortfolio details:\n- Title: ${title}\n- Focus: ${desc}\n- Certified listing ID: #${productRow.id}\n\nI invite art advisors, collectors, and corporate curators to review the SABS index and explore hiring opportunities.\n\n#SABSUniversity #FineArts #CreativeIndustries #DesignThinking #ArtCuration #Jamshoro #ProductDesign`,
        hashtags: "#SABSUniversity #FineArts #CreativeIndustries #DesignThinking"
      };
    }
    if (socials.scholar) {
      posts.scholar = {
        platform: "Google Scholar",
        viralPost: `🎓 Academic Research Announcement | SABS University Jamshoro 🎓\n\nI have published an academic/practical artifact, "${title}", documenting structural and historical forms in "${desc}".\n\nThis practical research explores the synthesis of academic theory with artisan-level heritage craft.\n\nIndexing reference: SABS-ART-PORTAL-${productRow.id}\n\n#GoogleScholar #SABSU #AcademicArt #HeritageResearch #JamshoroResearch`,
        hashtags: "#GoogleScholar #SABSU #AcademicArt"
      };
    }
    if (socials.orcid) {
      posts.orcid = {
        platform: "ORCID",
        viralPost: `📝 ORCID Practical Work Indexing | SABS Jamshoro 📝\n\nCreative research output recorded: "${title}". This piece is cataloged as a validated research-led creative artifact.\n\nIdentifier: SABS-REF-${productRow.id}\n\nSummary:\n"${desc}"\n\n#ORCID #CreativeScholarship #ResearchLedPractice #SABSUniversity`,
        hashtags: "#ORCID #CreativeScholarship #SABSUniversity"
      };
    }

    // Fallback if no socials are configured
    if (Object.keys(posts).length === 0) {
      posts.general = {
        platform: "General Share",
        viralPost: `🎨 Support My Art! "${title}" is now on sale for PKR ${price} in the SABS Art Portal!\n\n"${desc}"\n\n#SABSUArt #SABSUJamshoro #ArtPortal`,
        hashtags: "#SABSUArt #SABSUJamshoro #ArtPortal"
      };
    }

    return posts;
  };

  if (!ai || aiDisabled) {
    return res.json({ posts: localAdvertise() });
  }

  try {
    const prompt = `
      You are an elite, highly viral SABS AI Social Media Publicist.
      We need to analyze and create a set of highly optimized, viral social media posts for an artwork.
      
      Artwork details:
      - Title: "${productRow.title}"
      - Description: "${productRow.description || 'An exclusive certified creative work'}"
      - Category/Type: "${productRow.type || 'Fine Arts'}"
      - Price: "PKR ${productRow.price}"
      - SABS Asset ID: "#${productRow.id}"
      
      User has connected these social media links: ${JSON.stringify(socials)}.
      
      Generate tailored, high-impact, professional viral posts with customized tone for only the connected platforms.
      Tones:
      - facebook: Friendly, storytelling, community-oriented, showcasing heritage and SABS roots.
      - instagram: Highly artistic, visual, poetic, focusing on details and emotions.
      - linkedin: Professional, structured, focusing on industry relevance, design thinking, credentials, and employability.
      - scholar: Academic, research-oriented, highlighting design-led research, methodology, and cultural heritage contribution.
      - orcid: Structured academic bibliography format with abstract/significance.
      
      If a platform is not connected or empty, do not generate content for it.
      Return a JSON object with a 'posts' map containing keys (facebook, instagram, linkedin, scholar, orcid) that are connected.
      Each value MUST be an object:
      {
        "platform": "Name of Platform",
        "viralPost": "The fully formatted viral post content (use newlines and emojis carefully)",
        "hashtags": "Space-separated viral hashtags"
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["posts"],
          properties: {
            posts: {
              type: Type.OBJECT,
              properties: {
                facebook: {
                  type: Type.OBJECT,
                  properties: {
                    platform: { type: Type.STRING },
                    viralPost: { type: Type.STRING },
                    hashtags: { type: Type.STRING }
                  }
                },
                instagram: {
                  type: Type.OBJECT,
                  properties: {
                    platform: { type: Type.STRING },
                    viralPost: { type: Type.STRING },
                    hashtags: { type: Type.STRING }
                  }
                },
                linkedin: {
                  type: Type.OBJECT,
                  properties: {
                    platform: { type: Type.STRING },
                    viralPost: { type: Type.STRING },
                    hashtags: { type: Type.STRING }
                  }
                },
                scholar: {
                  type: Type.OBJECT,
                  properties: {
                    platform: { type: Type.STRING },
                    viralPost: { type: Type.STRING },
                    hashtags: { type: Type.STRING }
                  }
                },
                orcid: {
                  type: Type.OBJECT,
                  properties: {
                    platform: { type: Type.STRING },
                    viralPost: { type: Type.STRING },
                    hashtags: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    if (!parsed.posts || Object.keys(parsed.posts).length === 0) {
      parsed.posts = localAdvertise();
    }
    res.json(parsed);

  } catch (err: any) {
    console.warn("Gemini Error in advertise-artwork:", err.message || err);
    res.json({ posts: localAdvertise() });
  }
});

// DYNAMIC GENERAL ARTWORK PROMOTION GENERATOR
app.post("/api/ai/generate-artwork-post", async (req, res) => {
  const { title, description, department, studentName, platform } = req.body;
  if (!title || !studentName) {
    return res.status(400).json({ error: "Title and Student Name are required" });
  }

  const platformName = platform || "linkedin";

  const getFallbackPost = () => {
    const desc = description || "Showcasing this creative work from SABS University.";
    if (platformName === "instagram") {
      return `🎨 "${title}" by ${studentName} (${department || 'SABS Artist'})\n\n${desc}\n\n#SABSUArt #SABSUJamshoro #ArtPortal #FineArts #SABSArtist`;
    }
    if (platformName === "facebook") {
      return `🌟 EXCLUSIVE REVEAL 🌟\n\nCheck out "${title}" by our SABS family member ${studentName} (${department || 'SABS Artist'}) inside the SABS-Sphere portal!\n\nStory behind the creation:\n"${desc}"\n\n#SABSUArt #SABSUJamshoro #ArtPortal #FineArts #SABSArtist`;
    }
    if (platformName === "scholar" || platformName === "orcid") {
      return `🎓 Academic/Practical Design Publication\n\nTitle: "${title}"\nCreator: ${studentName}\nDepartment: ${department || 'SABS University'}\n\nAbstract:\n"${desc}"\n\n#SABSUniversity #AcademicArt #HeritageResearch #Jamshoro`;
    }
    // Default to LinkedIn
    return `💼 Creative Portfolio Feature | SABS Showcase 💼\n\nI am thrilled to share the project "${title}" by SABS Scholar ${studentName} (${department || 'SABS Artist'}).\n\nDescription:\n${desc}\n\nExplore this work and find hiring/collaboration opportunities on SABS-Sphere Portal.\n\n#SABSUniversity #FineArts #CreativeIndustries #DesignThinking #Jamshoro`;
  };

  if (!ai || aiDisabled) {
    return res.json({ viralPost: getFallbackPost() });
  }

  try {
    const prompt = `
      You are an elite, SABS AI Social Media Publicist.
      Generate a single, highly optimized, viral social media post for this student artwork at SABS University Jamshoro (Sindh, Pakistan).
      
      Artwork Details:
      - Title: "${title}"
      - Description/Rationally: "${description || 'An exclusive creative design work'}"
      - Department: "${department || 'Art & Design'}"
      - Student/Designer Name: "${studentName}"
      
      Requested Platform: "${platformName}"
      
      Tones & Guidelines for Platform:
      - facebook: Warm, storytelling, community-oriented, highlighting SABS heritage, roots and Jamshoro campus life.
      - instagram: Highly artistic, visual, poetic, focusing on color motifs, traditional crafts and emotional process.
      - linkedin: Highly professional, structured, focusing on industry relevance, design thinking, problem solving, and employability.
      - scholar/orcid: Academic, research-oriented, highlighting design-led research, methodology, and cultural heritage contribution.
      
      Requirements:
      - Format with elegant spacing, bullet points if appropriate, and select emojis.
      - Include a couple of highly relevant hashtags.
      - Do NOT put Markdown code block wrappers or JSON structure, just return the raw text of the post itself.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    res.json({ viralPost: response.text || getFallbackPost() });
  } catch (err: any) {
    console.warn("Gemini Error in generate-artwork-post:", err.message || err);
    res.json({ viralPost: getFallbackPost() });
  }
});

// DOCUMENTS MANAGEMENT
app.get("/api/documents", (req, res) => {
  const { userId, role } = req.query;
  if (!userId) {
    return res.status(400).json({ error: "userId required" });
  }

  let rows;
  if (role === "admin") {
    rows = db.prepare("SELECT documents.*, users.name as userName, users.department FROM documents JOIN users ON documents.userId = users.id ORDER BY createdAt DESC").all();
  } else {
    rows = db.prepare("SELECT * FROM documents WHERE userId = ? ORDER BY createdAt DESC").all(userId);
  }
  res.json(rows);
});

app.post("/api/documents", (req, res) => {
  const { userId, type, title, content, fileUrl } = req.body;
  if (!userId || !type || !title || !content) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const docId = "doc-" + Math.random().toString(36).substr(2, 9);
  // Student document creations default to pending for SABS official documents/fee voucher proof approvals,
  // let's default everything to "pending" for students, admins can create directly approved ones.
  const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId) as any;
  const status = user && user.role === "admin" ? "approved" : "pending";

  db.prepare(`
    INSERT INTO documents (id, userId, type, title, content, fileUrl, createdAt, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(docId, userId, type, title, content, fileUrl || "", new Date().toISOString(), status);

  const newDoc = db.prepare("SELECT * FROM documents WHERE id = ?").get(docId);
  res.json(newDoc);
});

app.delete("/api/documents/:id", (req, res) => {
  const { id } = req.params;
  db.prepare("DELETE FROM documents WHERE id = ?").run(id);
  res.json({ success: true });
});

// POSTS MANAGEMENT (SOCIAL FEED)
app.get("/api/posts", (req, res) => {
  const { userId, role } = req.query;

  let rows;
  if (role === "admin") {
    // Admin sees everything
    rows = db.prepare("SELECT * FROM posts ORDER BY createdAt DESC").all();
  } else if (userId) {
    // Students see approved posts + their own pending posts
    rows = db.prepare(`
      SELECT * FROM posts 
      WHERE status = 'approved' OR userId = ? 
      ORDER BY createdAt DESC
    `).all(userId);
  } else {
    // Guest or public sees only approved
    rows = db.prepare("SELECT * FROM posts WHERE status = 'approved' ORDER BY createdAt DESC").all();
  }
  res.json(rows);
});

app.post("/api/posts", (req, res) => {
  const { userId, title, textContent, imageUrl, videoUrl, hashtags } = req.body;
  if (!userId || !title || !textContent) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const postId = "post-" + Math.random().toString(36).substr(2, 9);
  // Student posts require approval, admin posts approved immediately
  const status = user.role === "admin" ? "approved" : "pending";

  db.prepare(`
    INSERT INTO posts (id, userId, userName, title, textContent, imageUrl, videoUrl, hashtags, createdAt, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    postId,
    userId,
    user.name,
    title,
    textContent,
    imageUrl || "",
    videoUrl || "",
    hashtags || "",
    new Date().toISOString(),
    status
  );

  const newPost = db.prepare("SELECT * FROM posts WHERE id = ?").get(postId);
  res.json(newPost);
});

// MESSAGES (CHAT)
app.get("/api/chat/messages/:roomId", (req, res) => {
  const { roomId } = req.params;
  const { userId } = req.query;

  let rows;
  if (roomId.startsWith("dm-")) {
    // Private messages between userId and recipientId
    const otherId = roomId.split("dm-")[1];
    rows = db.prepare(`
      SELECT * FROM messages 
      WHERE (senderId = ? AND recipientId = ?) OR (senderId = ? AND recipientId = ?)
      ORDER BY createdAt ASC
    `).all(userId, otherId, otherId, userId);
  } else {
    // Room messaging (global channel etc)
    rows = db.prepare("SELECT * FROM messages WHERE roomId = ? ORDER BY createdAt ASC").all(roomId);
  }
  res.json(rows);
});

app.post("/api/chat/messages", async (req, res) => {
  const { roomId, senderId, senderName, senderRole, recipientId, content, imageUrl } = req.body;
  if (!senderId || !content) {
    return res.status(400).json({ error: "Missing message details" });
  }

  const msgId = "msg-" + Math.random().toString(36).substr(2, 9);
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO messages (id, roomId, senderId, senderName, senderRole, recipientId, content, createdAt, imageUrl)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(msgId, roomId, senderId, senderName, senderRole, recipientId || null, content, createdAt, imageUrl || null);

  const savedMsg = db.prepare("SELECT * FROM messages WHERE id = ?").get(msgId) as any;

  // Handle DM to Official SABS AI Advisor
  if (recipientId === "official-ai") {
    // Simulate background AI adviser reply
    const replyId = "msg-" + Math.random().toString(36).substr(2, 9);
    let replyContent = getAIChatResponseLocally(senderName, content);

    if (ai && !aiDisabled) {
      try {
        const chatPrompt = `
          You are the official SABS-Sphere AI Advisor at Shaheed Allah Buksh Soomro (SABS) University of Art, Design and Heritages, Jamshoro, Pakistan.
          Answer this student query professionally, helpfully, and with knowledge about art/design academics, portfolio curation, Jamshoro campus culture, or administrative procedures.
          Student Name: ${senderName}
          Student Message: "${content}"
        `;
        const result = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: chatPrompt,
        });
        if (result.text) {
          replyContent = result.text;
        }
      } catch (err: any) {
        const errMsg = err.message || "";
        if (errMsg.includes("denied") || errMsg.includes("403") || errMsg.includes("PERMISSION_DENIED")) {
          console.warn("Gemini API access denied. Switching permanently to high-performance SABS Local Smart Engine.");
          aiDisabled = true;
        } else {
          console.warn("Gemini Chat API Error:", errMsg);
        }
        replyContent = getAIChatResponseLocally(senderName, content);
      }
    }

    db.prepare(`
      INSERT INTO messages (id, roomId, senderId, senderName, senderRole, recipientId, content, createdAt)
      VALUES (?, ?, ?, ?, 'admin', ?, ?, ?)
    `).run(
      replyId,
      `dm-official-ai`,
      "official-ai",
      "SABS AI Advisor",
      senderId,
      replyContent,
      new Date(Date.now() + 1000).toISOString()
    );
  }

  res.json(savedMsg);
});

// ==========================================
// USER PROFILE & SABS AI PROFILE EVALUATION
// ==========================================

// Search or list SABS Profiles
app.get("/api/users/profiles", (req, res) => {
  const { department, role, search } = req.query;
  let query = "SELECT id, email, name, role, department, bio, status, profilePic, coverImage, skills, availability, freelanceStatus, creativeScore, employabilityScore, portfolioStrength, designMaturity, portfolioWorks FROM users WHERE status = 'approved'";
  const params: any[] = [];

  if (department) {
    query += " AND department = ?";
    params.push(department);
  }
  if (role) {
    query += " AND role = ?";
    params.push(role);
  }
  if (search) {
    query += " AND (name LIKE ? OR bio LIKE ? OR skills LIKE ?)";
    const wildcard = `%${search}%`;
    params.push(wildcard, wildcard, wildcard);
  }

  query += " ORDER BY creativeScore DESC";

  try {
    const rows = db.prepare(query).all(...params);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get specific SABS Profile
app.get("/api/users/profile/:userId", (req, res) => {
  const { userId } = req.params;
  try {
    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    if (!row) return res.status(404).json({ error: "User not found" });
    res.json(row);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update SABS Profile
app.put("/api/users/profile", (req, res) => {
  const { 
    id, bio, profilePic, coverImage, skills, languages, 
    experience, education, awards, publications, socialLinks, 
    availability, freelanceStatus, portfolioWorks,
    themeColor, customSections
  } = req.body;

  if (!id) return res.status(400).json({ error: "User ID is required" });

  try {
    db.prepare(`
      UPDATE users 
      SET bio = ?, profilePic = ?, coverImage = ?, skills = ?, languages = ?, 
          experience = ?, education = ?, awards = ?, publications = ?, 
          socialLinks = ?, availability = ?, freelanceStatus = ?, portfolioWorks = ?,
          themeColor = ?, customSections = ?
      WHERE id = ?
    `).run(
      bio || "",
      profilePic || "",
      coverImage || "",
      skills || "",
      languages || "",
      experience || "",
      education || "",
      awards || "",
      publications || "",
      socialLinks || "",
      availability || "full-time",
      freelanceStatus || "open",
      portfolioWorks || "[]",
      themeColor || "classic",
      customSections || "[]",
      id
    );

    const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Trigger SABS AI Evaluation Score calculations
app.post("/api/users/ai-evaluate/:userId", async (req, res) => {
  const { userId } = req.params;
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;
  if (!user) return res.status(404).json({ error: "User not found" });

  // High quality local calculation
  const calculateLocalScores = (u: any) => {
    const bioText = (u.bio || "").toLowerCase();
    const skillsText = (u.skills || "").toLowerCase();
    const expText = (u.experience || "").toLowerCase();

    let creative = 75;
    let employability = 70;
    let strength = 65;
    let maturity = 60;
    let research = 55;
    let innovation = 68;

    // Boost scores based on profile completeness
    if (u.profilePic) creative += 5;
    if (u.coverImage) strength += 5;
    if (u.skills) {
      const numSkills = u.skills.split(",").length;
      employability += Math.min(numSkills * 3, 15);
      creative += Math.min(numSkills * 2, 10);
    }
    if (u.experience && u.experience.length > 50) {
      employability += 10;
      maturity += 12;
    }
    if (u.education && u.education.length > 50) {
      maturity += 10;
    }
    if (u.awards && u.awards.length > 20) {
      creative += 8;
      innovation += 8;
    }
    if (u.publications && u.publications.length > 20) {
      research += 25;
      maturity += 5;
    }

    // Apply specific department flavor keywords
    if (bioText.includes("research") || bioText.includes("thesis") || bioText.includes("journal")) {
      research += 15;
    }
    if (skillsText.includes("ui") || skillsText.includes("ux") || skillsText.includes("figma") || skillsText.includes("ai")) {
      innovation += 10;
      employability += 5;
    }

    // Keep within boundaries
    return {
      creativeScore: Math.min(creative, 98),
      employabilityScore: Math.min(employability, 98),
      portfolioStrength: Math.min(strength, 98),
      designMaturity: Math.min(maturity, 98),
      researchPotential: Math.min(research, 98),
      innovationScore: Math.min(innovation, 98)
    };
  };

  let scores = calculateLocalScores(user);

  if (ai && !aiDisabled) {
    try {
      const prompt = `
        You are the SABS Portfolio Auditor at Shaheed Allah Buksh Soomro University, Jamshoro.
        Audit this student's profile information and generate rating scores from 40 to 99:
        Name: ${user.name}
        Department: ${user.department}
        Bio: ${user.bio || "None"}
        Skills: ${user.skills || "None"}
        Experience: ${user.experience || "None"}
        Education: ${user.education || "None"}
        Awards: ${user.awards || "None"}
        Publications: ${user.publications || "None"}

        Generate these 6 scores:
        - creativeScore: Visual & creative capability.
        - employabilityScore: Professional alignment & career readiness.
        - portfolioStrength: Richness of documented study.
        - designMaturity: Depth of critical & architectural design thinking.
        - researchPotential: Academic, historical & heritage cataloging capacity.
        - innovationScore: Forward-looking digital & modern technical integrations.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            required: ["creativeScore", "employabilityScore", "portfolioStrength", "designMaturity", "researchPotential", "innovationScore"],
            properties: {
              creativeScore: { type: Type.INTEGER },
              employabilityScore: { type: Type.INTEGER },
              portfolioStrength: { type: Type.INTEGER },
              designMaturity: { type: Type.INTEGER },
              researchPotential: { type: Type.INTEGER },
              innovationScore: { type: Type.INTEGER }
            }
          }
        }
      });

      if (response.text) {
        const parsed = JSON.parse(response.text);
        scores = {
          creativeScore: Math.min(Math.max(parsed.creativeScore || 70, 40), 99),
          employabilityScore: Math.min(Math.max(parsed.employabilityScore || 70, 40), 99),
          portfolioStrength: Math.min(Math.max(parsed.portfolioStrength || 70, 40), 99),
          designMaturity: Math.min(Math.max(parsed.designMaturity || 70, 40), 99),
          researchPotential: Math.min(Math.max(parsed.researchPotential || 70, 40), 99),
          innovationScore: Math.min(Math.max(parsed.innovationScore || 70, 40), 99)
        };
      }
    } catch (e: any) {
      console.warn("SABS Profile AI Audit Error:", e.message);
    }
  }

  try {
    db.prepare(`
      UPDATE users 
      SET creativeScore = ?, employabilityScore = ?, portfolioStrength = ?, 
          designMaturity = ?, researchPotential = ?, innovationScore = ?
      WHERE id = ?
    `).run(
      scores.creativeScore,
      scores.employabilityScore,
      scores.portfolioStrength,
      scores.designMaturity,
      scores.researchPotential,
      scores.innovationScore,
      userId
    );

    const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// RESUME / CV STUDIO API
// ==========================================

// Get user's resumes
app.get("/api/resumes/:userId", (req, res) => {
  const { userId } = req.params;
  try {
    const rows = db.prepare("SELECT * FROM resumes WHERE userId = ? ORDER BY createdAt DESC").all(userId);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create CV Resume with AI ATS Evaluation
app.post("/api/resumes", async (req, res) => {
  const { 
    userId, title, templateType, fullName, email, phone, 
    location, website, summaryText, experienceText, educationText, 
    skillsText, awardsText, customSections 
  } = req.body;

  if (!userId || !title || !fullName || !email) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  // Local ATS calculator algorithm
  const computeATSScore = (cv: any) => {
    let score = 50;
    if (cv.summaryText && cv.summaryText.length > 60) score += 10;
    if (cv.experienceText && cv.experienceText.length > 100) score += 12;
    if (cv.educationText && cv.educationText.length > 50) score += 8;
    if (cv.skillsText) {
      const count = cv.skillsText.split(",").length;
      score += Math.min(count * 2.5, 12);
    }
    if (cv.awardsText && cv.awardsText.length > 15) score += 5;
    if (cv.phone) score += 3;
    if (cv.location) score += 3;
    if (cv.website) score += 2;
    return Math.min(score, 99);
  };

  let atsScore = computeATSScore(req.body);

  if (ai && !aiDisabled) {
    try {
      const prompt = `
        You are the SABS Professional CV & Resume Screener.
        Evaluate this CV's ATS score (from 35 to 99) based on design standards and formatting completeness.
        Candidate Name: ${fullName}
        Title: ${title}
        Profile Summary: ${summaryText || "None"}
        Experience Details: ${experienceText || "None"}
        Education Details: ${educationText || "None"}
        Skills List: ${skillsText || "None"}
        Awards & Honors: ${awardsText || "None"}

        Format your JSON answer precisely:
        { "atsScore": <integer_between_35_and_99> }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            required: ["atsScore"],
            properties: {
              atsScore: { type: Type.INTEGER }
            }
          }
        }
      });

      if (response.text) {
        const parsed = JSON.parse(response.text);
        atsScore = Math.min(Math.max(parsed.atsScore || atsScore, 35), 99);
      }
    } catch (e: any) {
      console.warn("ATS Grading API Error:", e.message);
    }
  }

  const id = "cv-" + Math.random().toString(36).substr(2, 9);
  const createdAt = new Date().toISOString();

  try {
    db.prepare(`
      INSERT INTO resumes (
        id, userId, title, templateType, fullName, email, phone, 
        location, website, summaryText, experienceText, educationText, 
        skillsText, awardsText, atsScore, createdAt, customSections
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, userId, title, templateType, fullName, email, phone || "",
      location || "", website || "", summaryText || "", experienceText || "",
      educationText || "", skillsText || "", awardsText || "", atsScore, createdAt,
      customSections || "[]"
    );

    const row = db.prepare("SELECT * FROM resumes WHERE id = ?").get(id);
    res.json(row);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete CV
app.delete("/api/resumes/:id", (req, res) => {
  const { id } = req.params;
  try {
    db.prepare("DELETE FROM resumes WHERE id = ?").run(id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// SABS MENTORSHIP & COUNSELING API
// ==========================================

// Get all mentors (faculty, alumni, professional) with calculated community points and ratings
app.get("/api/mentors", (req, res) => {
  try {
    const mentors = db.prepare(`
      SELECT id, name, email, role, department, bio, profilePic, coverImage, skills, experience, education, portfolioWorks 
      FROM users 
      WHERE (role = 'faculty' OR role = 'alumni' OR role = 'professional') AND status = 'approved'
    `).all() as any[];

    // Fetch all ratings to calculate points per service
    const ratings = db.prepare("SELECT * FROM mentorship_ratings").all() as any[];

    const mentorsWithRatings = mentors.map((mentor) => {
      const mentorRatings = ratings.filter((r) => r.mentorId === mentor.id);
      
      // Calculate overall average rating and count
      const totalRatings = mentorRatings.length;
      const averageRating = totalRatings > 0 
        ? Number((mentorRatings.reduce((sum, r) => sum + r.rating, 0) / totalRatings).toFixed(1))
        : 5.0; // Default high rating for starters

      // Calculate rating points per service (e.g. Portfolio Review, Career Guidance)
      const servicesMap: { [key: string]: { sum: number; count: number; avg: number } } = {};
      mentorRatings.forEach((r) => {
        const s = r.serviceName || "General Mentorship";
        if (!servicesMap[s]) {
          servicesMap[s] = { sum: 0, count: 0, avg: 0 };
        }
        servicesMap[s].sum += r.rating;
        servicesMap[s].count += 1;
        servicesMap[s].avg = Number((servicesMap[s].sum / servicesMap[s].count).toFixed(1));
      });

      // Format services with ratings as an array
      const serviceRatings = Object.entries(servicesMap).map(([name, data]) => ({
        serviceName: name,
        averageRating: data.avg,
        totalVotes: data.count,
        points: data.sum * 10 // e.g. 5 stars * 10 = 50 points per vote
      }));

      // Calculate total community points
      const communityPoints = serviceRatings.reduce((sum, s) => sum + s.points, 0) || 50; // Starter points

      return {
        ...mentor,
        averageRating,
        totalRatings,
        communityPoints,
        serviceRatings
      };
    });

    // Sort mentors by communityPoints descending
    mentorsWithRatings.sort((a, b) => b.communityPoints - a.communityPoints);

    res.json(mentorsWithRatings);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get reviews for a specific mentor
app.get("/api/mentorship/ratings/:mentorId", (req, res) => {
  const { mentorId } = req.params;
  try {
    const rows = db.prepare("SELECT * FROM mentorship_ratings WHERE mentorId = ? ORDER BY createdAt DESC").all(mentorId);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Submit a new community rating/review
app.post("/api/mentorship/ratings", (req, res) => {
  const { id, mentorId, studentId, studentName, serviceName, rating, review } = req.body;
  if (!mentorId || !studentId || !studentName || !serviceName || !rating) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const ratingId = id || "rate-" + Math.random().toString(36).substr(2, 9);
  const createdAt = new Date().toISOString();

  try {
    db.prepare(`
      INSERT INTO mentorship_ratings (id, mentorId, studentId, studentName, serviceName, rating, review, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(ratingId, mentorId, studentId, studentName, serviceName, rating, review || "", createdAt);

    res.json({ success: true, id: ratingId });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get user's sessions (either as a student or as a mentor)
app.get("/api/mentorship/sessions/:userId", (req, res) => {
  const { userId } = req.params;
  try {
    const rows = db.prepare(`
      SELECT * FROM mentorship_sessions 
      WHERE studentId = ? OR mentorId = ? 
      ORDER BY createdAt DESC
    `).all(userId, userId);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Book a mentorship session
app.post("/api/mentorship/sessions", (req, res) => {
  const { mentorId, mentorName, studentId, studentName, serviceName, notes } = req.body;
  if (!mentorId || !mentorName || !studentId || !studentName || !serviceName) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const id = "sess-" + Math.random().toString(36).substr(2, 9);
  const createdAt = new Date().toISOString();

  try {
    db.prepare(`
      INSERT INTO mentorship_sessions (id, mentorId, mentorName, studentId, studentName, serviceName, notes, status, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    `).run(id, mentorId, mentorName, studentId, studentName, serviceName, notes || "", createdAt);

    const row = db.prepare("SELECT * FROM mentorship_sessions WHERE id = ?").get(id);
    res.json(row);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update a session status (approved, completed, cancelled)
app.put("/api/mentorship/sessions/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: "Status is required" });

  try {
    db.prepare("UPDATE mentorship_sessions SET status = ? WHERE id = ?").run(status, id);
    res.json({ success: true, status });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// SABS MENTORSHIP PRODUCTIVITY & EVENTS API
// ==========================================

// Get notes
app.get("/api/mentorship/notes/:userId", (req, res) => {
  const { userId } = req.params;
  try {
    const rows = db.prepare("SELECT * FROM mentorship_notes WHERE userId = ? ORDER BY updatedAt DESC").all(userId);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create/Update note (Insert or Replace)
app.post("/api/mentorship/notes", (req, res) => {
  const { id, userId, title, content } = req.body;
  if (!userId) return res.status(400).json({ error: "userId is required" });
  
  const noteId = id || "note-" + Math.random().toString(36).substr(2, 9);
  const updatedAt = new Date().toISOString();
  
  try {
    db.prepare(`
      INSERT INTO mentorship_notes (id, userId, title, content, updatedAt)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        content = excluded.content,
        updatedAt = excluded.updatedAt
    `).run(noteId, userId, title || "Untitled Note", content || "", updatedAt);
    
    const row = db.prepare("SELECT * FROM mentorship_notes WHERE id = ?").get(noteId);
    res.json(row);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete note
app.delete("/api/mentorship/notes/:id", (req, res) => {
  const { id } = req.params;
  try {
    db.prepare("DELETE FROM mentorship_notes WHERE id = ?").run(id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get tasks
app.get("/api/mentorship/tasks/:userId", (req, res) => {
  const { userId } = req.params;
  try {
    const rows = db.prepare("SELECT * FROM mentorship_tasks WHERE userId = ? ORDER BY dueDate ASC, id DESC").all(userId);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create task
app.post("/api/mentorship/tasks", (req, res) => {
  const { id, userId, text, status, category, dueDate } = req.body;
  if (!userId || !text) return res.status(400).json({ error: "userId and text are required" });
  
  const taskId = id || "task-" + Math.random().toString(36).substr(2, 9);
  const taskStatus = status || "todo";
  const taskCategory = category || "general";
  const dateStr = dueDate || new Date().toISOString().split("T")[0];
  
  try {
    db.prepare(`
      INSERT INTO mentorship_tasks (id, userId, text, status, category, dueDate)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(taskId, userId, text, taskStatus, taskCategory, dateStr);
    
    const row = db.prepare("SELECT * FROM mentorship_tasks WHERE id = ?").get(taskId);
    res.json(row);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update task status/fields
app.put("/api/mentorship/tasks/:id", (req, res) => {
  const { id } = req.params;
  const { status, text, category, dueDate } = req.body;
  
  try {
    const existing = db.prepare("SELECT * FROM mentorship_tasks WHERE id = ?").get(id) as any;
    if (!existing) return res.status(404).json({ error: "Task not found" });
    
    const nextStatus = status !== undefined ? status : existing.status;
    const nextText = text !== undefined ? text : existing.text;
    const nextCategory = category !== undefined ? category : existing.category;
    const nextDueDate = dueDate !== undefined ? dueDate : existing.dueDate;
    
    db.prepare(`
      UPDATE mentorship_tasks 
      SET status = ?, text = ?, category = ?, dueDate = ?
      WHERE id = ?
    `).run(nextStatus, nextText, nextCategory, nextDueDate, id);
    
    const updated = db.prepare("SELECT * FROM mentorship_tasks WHERE id = ?").get(id);
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete task
app.delete("/api/mentorship/tasks/:id", (req, res) => {
  const { id } = req.params;
  try {
    db.prepare("DELETE FROM mentorship_tasks WHERE id = ?").run(id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get mentorship events
app.get("/api/mentorship/events", (req, res) => {
  try {
    const rows = db.prepare("SELECT * FROM mentorship_events ORDER BY date ASC, time ASC").all();
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create mentorship event
app.post("/api/mentorship/events", (req, res) => {
  const { id, title, description, category, date, time, location, createdBy, userName, imageUrl } = req.body;
  if (!title || !category || !date) return res.status(400).json({ error: "Title, category and date are required" });
  
  const eventId = id || "event-" + Math.random().toString(36).substr(2, 9);
  const imgUrl = imageUrl || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=600&fit=crop";
  
  try {
    db.prepare(`
      INSERT INTO mentorship_events (id, title, description, category, date, time, location, createdBy, userName, imageUrl, isSynced)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      eventId,
      title,
      description || "",
      category,
      date,
      time || "12:00",
      location || "SABS University, Jamshoro",
      createdBy || "admin",
      userName || "SABS Administrator",
      imgUrl
    );
    
    const row = db.prepare("SELECT * FROM mentorship_events WHERE id = ?").get(eventId);
    res.json(row);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete event
app.delete("/api/mentorship/events/:id", (req, res) => {
  const { id } = req.params;
  try {
    db.prepare("DELETE FROM mentorship_events WHERE id = ?").run(id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// FREELANCE MARKETPLACE API
// ==========================================

// Get all freelance jobs
app.get("/api/jobs", (req, res) => {
  const { department, status } = req.query;
  let query = "SELECT * FROM jobs";
  const params: any[] = [];

  if (status) {
    query += " WHERE status = ?";
    params.push(status);
  } else {
    query += " WHERE status = 'open'";
  }

  if (department) {
    query += " AND department = ?";
    params.push(department);
  }

  query += " ORDER BY createdAt DESC";

  try {
    const rows = db.prepare(query).all(...params);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Post a freelance job
app.post("/api/jobs", (req, res) => {
  const { employerId, title, department, description, skillsRequired, salaryRange, location } = req.body;
  if (!employerId || !title || !description || !skillsRequired) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const employer = db.prepare("SELECT * FROM users WHERE id = ?").get(employerId) as any;
  const employerName = employer ? employer.name : "SABS Partner Client";

  const id = "job-" + Math.random().toString(36).substr(2, 9);
  const createdAt = new Date().toISOString();

  try {
    db.prepare(`
      INSERT INTO jobs (id, employerId, employerName, title, department, description, skillsRequired, salaryRange, location, createdAt, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open')
    `).run(id, employerId, employerName, title, department || "All Departments", description, skillsRequired, salaryRange || "Negotiable", location || "Remote", createdAt);

    const row = db.prepare("SELECT * FROM jobs WHERE id = ?").get(id);
    res.json(row);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Submit a proposal/application for job
app.post("/api/applications", (req, res) => {
  const { jobId, studentId, coverLetter, resumeId } = req.body;
  if (!jobId || !studentId || !coverLetter) {
    return res.status(400).json({ error: "Missing application fields" });
  }

  try {
    const job = db.prepare("SELECT * FROM jobs WHERE id = ?").get(jobId) as any;
    if (!job) return res.status(404).json({ error: "Job posting not found" });

    const student = db.prepare("SELECT * FROM users WHERE id = ?").get(studentId) as any;
    if (!student) return res.status(404).json({ error: "Student not found" });

    const id = "appl-" + Math.random().toString(36).substr(2, 9);
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO applications (id, jobId, jobTitle, employerName, studentId, studentName, coverLetter, resumeId, status, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    `).run(id, jobId, job.title, job.employerName, studentId, student.name, coverLetter, resumeId || "", createdAt);

    const row = db.prepare("SELECT * FROM applications WHERE id = ?").get(id);
    res.json(row);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get applications submitted by student
app.get("/api/applications/student/:studentId", (req, res) => {
  const { studentId } = req.params;
  try {
    const rows = db.prepare("SELECT * FROM applications WHERE studentId = ? ORDER BY createdAt DESC").all(studentId);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get applications received for a job
app.get("/api/applications/job/:jobId", (req, res) => {
  const { jobId } = req.params;
  try {
    const rows = db.prepare("SELECT * FROM applications WHERE jobId = ? ORDER BY createdAt DESC").all(jobId);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update application status
app.put("/api/applications/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // shortlisted, hired, rejected
  if (!status) return res.status(400).json({ error: "Status is required" });

  try {
    db.prepare("UPDATE applications SET status = ? WHERE id = ?").run(status, id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// COMMERCE STOREFRONT & SHOPPING API
// ==========================================

// List SABS Art & Design Products
app.get("/api/products", (req, res) => {
  const { type, sellerId } = req.query;
  let query = "SELECT * FROM products";
  const params: any[] = [];

  const clauses: string[] = [];
  if (sellerId) {
    clauses.push("sellerId = ?");
    params.push(sellerId);
  } else {
    clauses.push("status = 'available'");
  }

  if (type) {
    clauses.push("type = ?");
    params.push(type);
  }

  if (clauses.length > 0) {
    query += " WHERE " + clauses.join(" AND ");
  }

  query += " ORDER BY createdAt DESC";

  try {
    const rows = db.prepare(query).all(...params);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// List product for sale
app.post("/api/products", (req, res) => {
  const { sellerId, title, type, price, description, imageUrl, fileUrl, mediaType } = req.body;
  if (!sellerId || !title || !type || !price || !description) {
    return res.status(400).json({ error: "Missing product fields" });
  }

  const seller = db.prepare("SELECT * FROM users WHERE id = ?").get(sellerId) as any;
  const sellerName = seller ? seller.name : "SABS Creative";

  const id = "prod-" + Math.random().toString(36).substr(2, 9);
  const createdAt = new Date().toISOString();

  try {
    db.prepare(`
      INSERT INTO products (id, sellerId, sellerName, title, type, price, description, imageUrl, fileUrl, status, createdAt, mediaType)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?, ?)
    `).run(id, sellerId, sellerName, title, type, Number(price), description, imageUrl || "", fileUrl || "", createdAt, mediaType || "image");

    const row = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
    res.json(row);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Book or buy SABS items
app.post("/api/products/buy/:id", (req, res) => {
  const { id } = req.params;
  const { buyerId, buyerName } = req.body;
  if (!buyerId || !buyerName) return res.status(400).json({ error: "Buyer details are required" });

  try {
    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as any;
    if (!product) return res.status(404).json({ error: "Product or booking not found" });
    if (product.status === "sold") return res.status(400).json({ error: "Item already booked or sold" });

    // Mark as sold
    db.prepare("UPDATE products SET status = 'sold' WHERE id = ?").run(id);

    const bookingId = "book-" + Math.random().toString(36).substr(2, 9);
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO bookings (id, productId, productTitle, sellerName, buyerId, buyerName, status, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, 'completed', ?)
    `).run(bookingId, id, product.title, product.sellerName, buyerId, buyerName, createdAt);

    res.json({ success: true, bookingId });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get user purchase/booking logs
app.get("/api/bookings/:userId", (req, res) => {
  const { userId } = req.params;
  try {
    const rows = db.prepare(`
      SELECT * FROM bookings 
      WHERE buyerId = ? OR productId IN (SELECT id FROM products WHERE sellerId = ?)
      ORDER BY createdAt DESC
    `).all(userId, userId);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// RESEARCH HUB API
// ==========================================

// Get SABS Research Papers
app.get("/api/research", (req, res) => {
  const { userId, role } = req.query;
  let rows;

  try {
    if (role === "admin") {
      rows = db.prepare("SELECT * FROM research_articles ORDER BY createdAt DESC").all();
    } else if (userId) {
      rows = db.prepare(`
        SELECT * FROM research_articles 
        WHERE status = 'approved' OR userId = ? 
        ORDER BY createdAt DESC
      `).all(userId);
    } else {
      rows = db.prepare("SELECT * FROM research_articles WHERE status = 'approved' ORDER BY createdAt DESC").all();
    }
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Publish a research article / paper proposal
app.post("/api/research", (req, res) => {
  const { userId, title, doi, citation, abstractText, fileUrl } = req.body;
  if (!userId || !title || !abstractText) {
    return res.status(400).json({ error: "Missing required research fields" });
  }

  try {
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;
    if (!user) return res.status(404).json({ error: "User not found" });

    const id = "res-" + Math.random().toString(36).substr(2, 9);
    const createdAt = new Date().toISOString();
    const status = user.role === "admin" ? "approved" : "pending"; // Student research requires admin review

    db.prepare(`
      INSERT INTO research_articles (id, userId, userName, title, doi, citation, abstractText, fileUrl, status, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, userId, user.name, title, doi || "", citation || "", abstractText, fileUrl || "", status, createdAt);

    const row = db.prepare("SELECT * FROM research_articles WHERE id = ?").get(id);
    res.json(row);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ADMIN BACKEND CONTROL PANELS

app.get("/api/admin/pending-registrations", (req, res) => {
  const rows = db.prepare("SELECT * FROM users WHERE status = 'pending' ORDER BY createdAt DESC").all();
  res.json(rows);
});

app.post("/api/admin/approve-registration/:id", (req, res) => {
  const { id } = req.params;
  db.prepare("UPDATE users SET status = 'approved' WHERE id = ?").run(id);
  res.json({ success: true });
});

app.post("/api/admin/reject-registration/:id", (req, res) => {
  const { id } = req.params;
  db.prepare("DELETE FROM users WHERE id = ?").run(id);
  res.json({ success: true });
});

app.get("/api/admin/pending-content", (req, res) => {
  const pendingDocs = db.prepare("SELECT documents.*, users.name as userName, users.department FROM documents JOIN users ON documents.userId = users.id WHERE documents.status = 'pending' ORDER BY documents.createdAt DESC").all();
  const pendingPosts = db.prepare("SELECT * FROM posts WHERE status = 'pending' ORDER BY createdAt DESC").all();
  res.json({
    documents: pendingDocs,
    posts: pendingPosts,
  });
});

app.post("/api/admin/approve-content/:type/:id", (req, res) => {
  const { type, id } = req.params;
  if (type === "document") {
    db.prepare("UPDATE documents SET status = 'approved' WHERE id = ?").run(id);
  } else if (type === "post") {
    db.prepare("UPDATE posts SET status = 'approved' WHERE id = ?").run(id);
  }
  res.json({ success: true });
});

app.post("/api/admin/reject-content/:type/:id", (req, res) => {
  const { type, id } = req.params;
  if (type === "document") {
    db.prepare("DELETE FROM documents WHERE id = ?").run(id);
  } else if (type === "post") {
    db.prepare("DELETE FROM posts WHERE id = ?").run(id);
  }
  res.json({ success: true });
});

// GET global settings
app.get("/api/settings", (req, res) => {
  try {
    const rows = db.prepare("SELECT * FROM app_settings").all() as any[];
    const settingsObj: Record<string, string> = {};
    for (const row of rows) {
      settingsObj[row.key] = row.value;
    }
    res.json(settingsObj);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST update global settings
app.post("/api/admin/settings", (req, res) => {
  const settings = req.body;
  try {
    const updateStmt = db.prepare("INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)");
    const transaction = db.transaction((items) => {
      for (const [key, val] of Object.entries(items)) {
        updateStmt.run(key, String(val));
      }
    });
    transaction(settings);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Serve custom zip downloads
app.get("/SABS_Art_Portal_Full_Source.zip", (req, res) => {
  const filePath = path.join(process.cwd(), "SABS_Art_Portal_Full_Source.zip");
  res.setHeader("Content-Disposition", "attachment; filename=SABS_Art_Portal_Full_Source.zip");
  res.setHeader("Content-Type", "application/zip");
  res.sendFile(filePath);
});

app.get("/SABS_Art_Portal_Static_HTML.zip", (req, res) => {
  const filePath = path.join(process.cwd(), "SABS_Art_Portal_Static_HTML.zip");
  res.setHeader("Content-Disposition", "attachment; filename=SABS_Art_Portal_Static_HTML.zip");
  res.setHeader("Content-Type", "application/zip");
  res.sendFile(filePath);
});

app.get("/api/download/full-source", (req, res) => {
  const filePath = path.join(process.cwd(), "SABS_Art_Portal_Full_Source.zip");
  res.setHeader("Content-Disposition", "attachment; filename=SABS_Art_Portal_Full_Source.zip");
  res.setHeader("Content-Type", "application/zip");
  res.sendFile(filePath);
});

app.get("/api/download/static-html", (req, res) => {
  const filePath = path.join(process.cwd(), "SABS_Art_Portal_Static_HTML.zip");
  res.setHeader("Content-Disposition", "attachment; filename=SABS_Art_Portal_Static_HTML.zip");
  res.setHeader("Content-Type", "application/zip");
  res.sendFile(filePath);
});

// Return JSON for all non-existent API routes instead of falling back to index.html
app.all("/api/*", (req, res) => {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.url}` });
});

// Global error handler
app.use((err: any, req: any, res: any, next: any) => {
  console.error("Global express error:", err);
  res.status(500).json({ error: err.message || "Internal server error" });
});

// Mount Vite middleware or static folder
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SABS-Sphere Backend] Server running at http://0.0.0.0:${PORT}`);
  });
};

startServer();
