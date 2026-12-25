export type KolkataArea =
  | "Salt Lake / Sector V"
  | "Jadavpur & JU"
  | "College Street"
  | "Gariahat"
  | "New Town"
  | "Howrah / Shibpur";

export type ListingCategory =
  | "Tables & Furniture"
  | "Cameras"
  | "Laptops"
  | "Calculators"
  | "Projectors"
  | "Travel & Camping"
  | "Power Tools"
  | "Audio";

export interface User {
  id: string;
  name: string;
  area: KolkataArea;
  rating: number;
  reviewCount: number;
  verified: boolean;
  memberSince: string;
  institution?: string;
}

export interface Listing {
  id: string;
  title: string;
  category: ListingCategory;
  description: string;
  dailyPrice: number;
  deposit: number;
  area: KolkataArea;
  condition: "Like New" | "Excellent" | "Good";
  available: boolean;
  owner: User;
  highlights: string[];
  imageUrl: string;
}

export const KOLKATA_AREAS: KolkataArea[] = [
  "Salt Lake / Sector V",
  "Jadavpur & JU",
  "College Street",
  "Gariahat",
  "New Town",
  "Howrah / Shibpur",
];

export const LISTING_CATEGORIES: ListingCategory[] = [
  "Tables & Furniture",
  "Cameras",
  "Laptops",
  "Calculators",
  "Projectors",
  "Travel & Camping",
  "Power Tools",
  "Audio",
];

export const MOCK_USERS: User[] = [
  {
    id: "usr-arjun",
    name: "Arjun Chatterjee",
    area: "Salt Lake / Sector V",
    rating: 4.9,
    reviewCount: 38,
    verified: true,
    memberSince: "2024",
    institution: "Techno Main Salt Lake",
  },
  {
    id: "usr-ananya",
    name: "Ananya Sen",
    area: "Jadavpur & JU",
    rating: 4.8,
    reviewCount: 27,
    verified: true,
    memberSince: "2024",
    institution: "Jadavpur University",
  },
  {
    id: "usr-ritwik",
    name: "Ritwik Mukherjee",
    area: "College Street",
    rating: 4.7,
    reviewCount: 19,
    verified: true,
    memberSince: "2025",
    institution: "Presidency University",
  },
  {
    id: "usr-sneha",
    name: "Sneha Roy",
    area: "Gariahat",
    rating: 4.9,
    reviewCount: 44,
    verified: true,
    memberSince: "2023",
  },
  {
    id: "usr-dev",
    name: "Debdeep Ghosh",
    area: "Salt Lake / Sector V",
    rating: 4.6,
    reviewCount: 12,
    verified: false,
    memberSince: "2025",
  },
  {
    id: "usr-priya",
    name: "Priyadarshini Das",
    area: "Jadavpur & JU",
    rating: 4.8,
    reviewCount: 21,
    verified: true,
    memberSince: "2024",
    institution: "Jadavpur University",
  },
  {
    id: "usr-sourav",
    name: "Sourav Banerjee",
    area: "New Town",
    rating: 4.8,
    reviewCount: 31,
    verified: true,
    memberSince: "2024",
    institution: "Sister Nivedita University",
  },
  {
    id: "usr-moumita",
    name: "Moumita Chakraborty",
    area: "Howrah / Shibpur",
    rating: 4.9,
    reviewCount: 26,
    verified: true,
    memberSince: "2023",
    institution: "IIEST Shibpur",
  },
  {
    id: "usr-subhankar",
    name: "Subhankar Bose",
    area: "College Street",
    rating: 4.7,
    reviewCount: 15,
    verified: true,
    memberSince: "2025",
    institution: "University of Calcutta",
  },
  {
    id: "usr-tania",
    name: "Tania Sengupta",
    area: "Gariahat",
    rating: 4.8,
    reviewCount: 33,
    verified: true,
    memberSince: "2024",
    institution: "St. Xavier's College",
  },
  {
    id: "usr-ayan",
    name: "Ayan Paul",
    area: "New Town",
    rating: 4.6,
    reviewCount: 9,
    verified: false,
    memberSince: "2025",
  },
  {
    id: "usr-shreya",
    name: "Shreya Mitra",
    area: "Howrah / Shibpur",
    rating: 4.8,
    reviewCount: 18,
    verified: true,
    memberSince: "2024",
    institution: "IIEST Shibpur",
  },
];

export const MOCK_LISTINGS: Listing[] = [
  // --- Cameras (3) ---
  {
    id: "lst-sony-a7iii",
    title: "Sony Alpha A7III",
    category: "Cameras",
    description:
      "Full-frame mirrorless camera body with 28–70mm kit lens, 2 batteries, and 64GB SD card. Great for college fests, portraits, and weekend shoots around Prinsep Ghat.",
    dailyPrice: 1200,
    deposit: 5000,
    area: "Salt Lake / Sector V",
    condition: "Like New",
    available: true,
    owner: MOCK_USERS[0],
    highlights: ["28–70mm kit lens", "2 NP-FZ100 batteries", "64GB SanDisk Extreme"],
    imageUrl:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "lst-canon-1500d",
    title: "Canon EOS 1500D",
    category: "Cameras",
    description:
      "Beginner-friendly 24.1MP DSLR with 18–55mm lens, shoulder bag, and 32GB memory card. Ideal for campus photography walks, event coverage, and travel diaries.",
    dailyPrice: 650,
    deposit: 3000,
    area: "Gariahat",
    condition: "Excellent",
    available: true,
    owner: MOCK_USERS[9],
    highlights: ["18–55mm IS II lens", "32GB SD card included", "Padded camera bag"],
    imageUrl:
      "https://images.unsplash.com/photo-1502982720700-bfff97f2ecac?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "lst-tripod-ringlight-kit",
    title: "DSLR Tripod & Ring Light Kit",
    category: "Cameras",
    description:
      "Sturdy 65-inch aluminium tripod paired with a 10-inch dimmable LED ring light, quick-release plate, and phone clamp. Great for reels, interviews, and club shoots.",
    dailyPrice: 180,
    deposit: 600,
    area: "Jadavpur & JU",
    condition: "Like New",
    available: true,
    owner: MOCK_USERS[5],
    highlights: ["65-inch aluminium tripod", "10-inch LED ring light", "Phone & DSLR mounts"],
    imageUrl:
      "https://images.unsplash.com/photo-1536245802005-4ac4ba836e84?auto=format&fit=crop&w=900&q=80",
  },

  // --- Tables & Furniture (3) ---
  {
    id: "lst-folding-wooden-table",
    title: "Folding Wooden Study Table",
    category: "Tables & Furniture",
    description:
      "Solid sheesham-finish folding wooden study table that sets up in seconds. Ideal for PG rooms, exam weeks, and compact study setups near JU.",
    dailyPrice: 90,
    deposit: 400,
    area: "Jadavpur & JU",
    condition: "Good",
    available: true,
    owner: MOCK_USERS[1],
    highlights: ["Fold-flat design", "Sturdy metal legs", "Fits laptop + notebooks"],
    imageUrl:
      "https://images.unsplash.com/photo-1562034475-0292da13283a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "lst-adjustable-bed-table",
    title: "Adjustable Laptop Bed Table",
    category: "Tables & Furniture",
    description:
      "Ergonomic height- and tilt-adjustable laptop desk with cup slot and tablet groove. Easy to carry home from Sector V for late-night coding or study sessions.",
    dailyPrice: 60,
    deposit: 250,
    area: "Salt Lake / Sector V",
    condition: "Like New",
    available: true,
    owner: MOCK_USERS[4],
    highlights: ["5-level height adjust", "Built-in cup holder", "Lightweight & foldable"],
    imageUrl:
      "https://images.unsplash.com/photo-1621891337421-af0e6b355e2f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "lst-compact-hostel-desk",
    title: "Compact Hostel Study Desk",
    category: "Tables & Furniture",
    description:
      "Spacious engineered-wood study desk with a small under-shelf for textbooks and stationery. Great temporary setup for semester stays or entrance prep near College Street.",
    dailyPrice: 180,
    deposit: 700,
    area: "College Street",
    condition: "Excellent",
    available: true,
    owner: MOCK_USERS[2],
    highlights: ["Under-desk book shelf", "Wide 3×2 ft tabletop", "Anti-slip leg pads"],
    imageUrl:
      "https://images.unsplash.com/photo-1575318634028-6a0cfcb60c59?auto=format&fit=crop&w=900&q=80",
  },

  // --- Laptops (2) ---
  {
    id: "lst-macbook-pro-14-m2",
    title: 'MacBook Pro 14" M2',
    category: "Laptops",
    description:
      "M2 Pro (16GB RAM, 512GB SSD) with MagSafe charger and protective sleeve. Ideal for hackathons, video edits, coding sprints, or study and thesis rendering weeks.",
    dailyPrice: 1500,
    deposit: 8000,
    area: "Jadavpur & JU",
    condition: "Excellent",
    available: true,
    owner: MOCK_USERS[1],
    highlights: ["M2 Pro / 16GB / 512GB", "Original MagSafe charger", "Tomtoc sleeve"],
    imageUrl:
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "lst-dell-xps-13",
    title: "Dell XPS 13",
    category: "Laptops",
    description:
      "Ultralight 13-inch Intel Core i7 laptop (16GB RAM, 512GB SSD) with USB-C charger. Reliable backup machine for placements, presentations, and remote study days.",
    dailyPrice: 950,
    deposit: 5000,
    area: "New Town",
    condition: "Good",
    available: true,
    owner: MOCK_USERS[6],
    highlights: ["Core i7 / 16GB / 512GB", "Full-day battery life", "65W USB-C charger"],
    imageUrl:
      "https://images.unsplash.com/photo-1593642533144-3d62aa4783ec?auto=format&fit=crop&w=900&q=80",
  },

  // --- Calculators (2) ---
  {
    id: "lst-casio-fx-991ex",
    title: "Casio fx-991EX Scientific Calculator",
    category: "Calculators",
    description:
      "Exam-approved ClassWiz non-programmable scientific calculator with protective slide cover. Fresh battery installed for semester exams, study sessions, and GATE prep.",
    dailyPrice: 40,
    deposit: 300,
    area: "College Street",
    condition: "Good",
    available: true,
    owner: MOCK_USERS[2],
    highlights: ["Exam-approved model", "Slide-on hard cover", "Fresh battery"],
    imageUrl:
      "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "lst-ti-84-plus",
    title: "Texas Instruments TI-84 Plus",
    category: "Calculators",
    description:
      "Graphing calculator for engineering labs, statistics courses, and SAT/GRE prep. Comes with protective cover, AAA batteries, and USB cable.",
    dailyPrice: 120,
    deposit: 800,
    area: "Howrah / Shibpur",
    condition: "Excellent",
    available: true,
    owner: MOCK_USERS[7],
    highlights: ["Full graphing display", "Hard protective case", "USB link cable"],
    imageUrl:
      "https://images.unsplash.com/photo-1648201637025-1c77b9be3013?auto=format&fit=crop&w=900&q=80",
  },

  // --- Projectors (2) ---
  {
    id: "lst-epson-projector",
    title: "Epson HD Projector",
    category: "Projectors",
    description:
      "Bright Full-HD Epson classroom/home projector with HDMI cable and remote. Perfect for college society events, film screenings, flatmate match nights, or client demos.",
    dailyPrice: 700,
    deposit: 2500,
    area: "Salt Lake / Sector V",
    condition: "Good",
    available: true,
    owner: MOCK_USERS[4],
    highlights: ["Full-HD resolution", "HDMI + power cables", "Carry pouch & remote"],
    imageUrl:
      "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "lst-mini-led-projector",
    title: "Portable Mini LED Projector",
    category: "Projectors",
    description:
      "Compact 1080p-supported mini LED projector with wireless screen cast and built-in speaker. Easy to carry in a backpack for hostel movie nights and small society presentations.",
    dailyPrice: 380,
    deposit: 1200,
    area: "New Town",
    condition: "Like New",
    available: true,
    owner: MOCK_USERS[10],
    highlights: ["Wireless mirroring", "Built-in speaker", "Tripod mount ready"],
    imageUrl:
      "https://images.unsplash.com/photo-1756729924040-9d0084a4fdbe?auto=format&fit=crop&w=900&q=80",
  },

  // --- Travel & Camping (2) ---
  {
    id: "lst-quechua-tent-4p",
    title: "Quechua 4-Person Tent",
    category: "Travel & Camping",
    description:
      "Waterproof Quechua Arpenaz 4-person dome tent with pegs and carry bag. Easy 10-minute setup for Purulia, Tajpur, or North Bengal weekend trips.",
    dailyPrice: 450,
    deposit: 1500,
    area: "Gariahat",
    condition: "Excellent",
    available: true,
    owner: MOCK_USERS[3],
    highlights: ["Waterproof rainfly", "4-person spacious interior", "Compact carry bag"],
    imageUrl:
      "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "lst-60l-trekking-backpack",
    title: "60L Trekking Backpack",
    category: "Travel & Camping",
    description:
      "Durable 60L rucksack with rain cover, padded hip belt, and shoe compartment. Clean and ready for Sandakphu, Sikkim, or weekend Himalayan treks.",
    dailyPrice: 190,
    deposit: 700,
    area: "Howrah / Shibpur",
    condition: "Good",
    available: true,
    owner: MOCK_USERS[11],
    highlights: ["Rain cover included", "Padded waist support", "60L multi-pocket"],
    imageUrl:
      "https://images.unsplash.com/photo-1499803270242-467f7311582d?auto=format&fit=crop&w=900&q=80",
  },

  // --- Power Tools (2) ---
  {
    id: "lst-bosch-cordless-drill",
    title: "Bosch Cordless Drill Kit",
    category: "Power Tools",
    description:
      "12V Bosch cordless drill driver with battery charger, screwdriver bits, and masonry drill set. Handy for flat setups, shelf mounting, and engineering prototypes.",
    dailyPrice: 260,
    deposit: 1000,
    area: "Howrah / Shibpur",
    condition: "Excellent",
    available: true,
    owner: MOCK_USERS[7],
    highlights: ["12V rechargeable battery", "24-piece bit set", "Hard carry case"],
    imageUrl:
      "https://images.unsplash.com/photo-1622044939413-0b829c342434?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "lst-soldering-glue-toolkit",
    title: "Hot Glue & Soldering Toolkit",
    category: "Power Tools",
    description:
      "Complete DIY electronics kit featuring a temperature-controlled soldering iron, solder wire, wire stripper, and hot glue gun. Popular for robotics labs and JU tech fest projects.",
    dailyPrice: 80,
    deposit: 350,
    area: "Jadavpur & JU",
    condition: "Good",
    available: true,
    owner: MOCK_USERS[5],
    highlights: ["Soldering iron + stand", "Hot glue gun + sticks", "Wire stripper & tweezers"],
    imageUrl:
      "https://images.unsplash.com/photo-1562568068-7a90cf9e499d?auto=format&fit=crop&w=900&q=80",
  },

  // --- Audio (2) ---
  {
    id: "lst-blue-yeti-mic",
    title: "Blue Yeti USB Microphone",
    category: "Audio",
    description:
      "Studio-grade USB condenser microphone with pop filter and desk stand. Plug-and-play clarity for podcasts, YouTube voiceovers, music demos, and online club sessions.",
    dailyPrice: 250,
    deposit: 1200,
    area: "College Street",
    condition: "Like New",
    available: true,
    owner: MOCK_USERS[8],
    highlights: ["4 pickup patterns", "Foam pop filter", "Braided USB cable"],
    imageUrl:
      "https://images.unsplash.com/photo-1660631228116-b3643559f611?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "lst-jbl-partybox-speaker",
    title: "JBL PartyBox Speaker",
    category: "Audio",
    description:
      "Loud Bluetooth party speaker with deep bass boost, dynamic light ring, and mic input. Keeps rooftop birthdays, society events, and hostel farewells energized.",
    dailyPrice: 600,
    deposit: 2500,
    area: "Gariahat",
    condition: "Excellent",
    available: true,
    owner: MOCK_USERS[3],
    highlights: ["Bass boost & LED ring", "Wireless Bluetooth 5.1", "Mic & guitar input"],
    imageUrl:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80",
  },
];
