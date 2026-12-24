export type KolkataArea =
  | "Salt Lake / Sector V"
  | "Jadavpur & JU"
  | "College Street"
  | "Gariahat";

export type ListingCategory =
  | "Cameras & Optics"
  | "Laptops & Tech"
  | "Academic Essentials"
  | "Outdoor & Travel"
  | "Audio & Projection"
  | "Accessories";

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

export const LISTING_CATEGORIES: ListingCategory[] = [
  "Cameras & Optics",
  "Laptops & Tech",
  "Academic Essentials",
  "Outdoor & Travel",
  "Audio & Projection",
  "Accessories",
];

export const KOLKATA_AREAS: KolkataArea[] = [
  "Salt Lake / Sector V",
  "Jadavpur & JU",
  "College Street",
  "Gariahat",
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
];

export const MOCK_LISTINGS: Listing[] = [
  {
    id: "lst-sony-a7iii",
    title: "Sony Alpha A7III",
    category: "Cameras & Optics",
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
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "lst-macbook-pro-14-m2",
    title: 'MacBook Pro 14" M2',
    category: "Laptops & Tech",
    description:
      "M2 Pro (16GB RAM, 512GB SSD) with MagSafe charger and protective sleeve. Ideal for hackathons, video edits, or thesis rendering weeks.",
    dailyPrice: 1500,
    deposit: 8000,
    area: "Jadavpur & JU",
    condition: "Excellent",
    available: true,
    owner: MOCK_USERS[1],
    highlights: ["M2 Pro / 16GB / 512GB", "Original MagSafe charger", "Tomtoc sleeve"],
    imageUrl:
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "lst-casio-fx-991ex",
    title: "Casio fx-991EX Scientific Calculator",
    category: "Academic Essentials",
    description:
      "Exam-approved ClassWiz non-programmable scientific calculator with protective slide cover. Fresh battery installed for semester exams and GATE prep.",
    dailyPrice: 50,
    deposit: 300,
    area: "College Street",
    condition: "Good",
    available: true,
    owner: MOCK_USERS[2],
    highlights: ["Exam-approved model", "Slide-on hard cover", "Fresh battery"],
    imageUrl:
      "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "lst-quechua-tent-4p",
    title: "Quechua 4-Person Tent",
    category: "Outdoor & Travel",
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
      "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "lst-epson-projector",
    title: "Epson Projector",
    category: "Audio & Projection",
    description:
      "Bright Full-HD Epson classroom/home projector with HDMI cable and remote. Perfect for society screenings, flatmate match nights, or client demos.",
    dailyPrice: 700,
    deposit: 2500,
    area: "Salt Lake / Sector V",
    condition: "Good",
    available: true,
    owner: MOCK_USERS[4],
    highlights: ["Full-HD resolution", "HDMI + power cables", "Carry pouch & remote"],
    imageUrl:
      "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "lst-dslr-tripod",
    title: "DSLR Tripod",
    category: "Accessories",
    description:
      "Sturdy aluminium tripod extending to 65 inches with quick-release plate and phone mount. Works smoothly for long exposures and studio videos.",
    dailyPrice: 150,
    deposit: 500,
    area: "Jadavpur & JU",
    condition: "Like New",
    available: true,
    owner: MOCK_USERS[5],
    highlights: ["Max height 65 inches", "Quick-release plate", "Includes phone clamp"],
    imageUrl:
      "https://images.unsplash.com/photo-1536245802005-4ac4ba836e84?auto=format&fit=crop&w=800&q=80",
  },
];
