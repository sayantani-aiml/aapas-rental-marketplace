const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding AAPAS database...');

  // Placeholder password hashes for sample users (auth hashing will be added in a later chunk)
  const usersData = [
    {
      name: 'Arjun Chatterjee',
      email: 'arjun.chatterjee@example.com',
      passwordHash: '$2b$10$sampleHashForArjunReplaceWhenAuthIsAdded000000000000000',
      collegeOrArea: 'Jadavpur University, Jadavpur',
      phone: '+91 98300 11223',
    },
    {
      name: 'Ananya Sen',
      email: 'ananya.sen@example.com',
      passwordHash: '$2b$10$sampleHashForAnanyaReplaceWhenAuthIsAdded00000000000000',
      collegeOrArea: 'Techno India, Salt Lake Sector V',
      phone: '+91 98301 44556',
    },
    {
      name: 'Rohan Banerjee',
      email: 'rohan.banerjee@example.com',
      passwordHash: '$2b$10$sampleHashForRohanReplaceWhenAuthIsAdded000000000000000',
      collegeOrArea: 'IIEST Shibpur, Howrah',
      phone: '+91 98302 77889',
    },
  ];

  const users = [];
  for (const userData of usersData) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: userData,
    });
    users.push(user);
  }

  const [arjun, ananya, rohan] = users;

  const listingsData = [
    {
      ownerId: arjun.id,
      title: 'Canon EOS 1500D DSLR Camera',
      description: '24.1MP DSLR with 18-55mm kit lens, battery, charger, and carry bag. Great for college fests and weekend shoots.',
      category: 'Cameras',
      dailyRate: 450,
      securityDeposit: 2000,
      area: 'Jadavpur',
      imageUrl: 'https://placehold.co/600x400?text=Canon+EOS+1500D',
      isAvailable: true,
    },
    {
      ownerId: ananya.id,
      title: 'Digitek 67-inch Professional Tripod',
      description: 'Lightweight aluminium tripod with 3-way head and mobile holder. Stable enough for DSLRs and smartphones.',
      category: 'Photography',
      dailyRate: 120,
      securityDeposit: 500,
      area: 'Salt Lake',
      imageUrl: 'https://placehold.co/600x400?text=Digitek+Tripod',
      isAvailable: true,
    },
    {
      ownerId: rohan.id,
      title: 'Casio fx-991EX Scientific Calculator',
      description: 'ClassWiz non-programmable scientific calculator allowed in semester exams. Fresh battery included.',
      category: 'Study Gear',
      dailyRate: 40,
      securityDeposit: 300,
      area: 'Howrah',
      imageUrl: 'https://placehold.co/600x400?text=Casio+fx-991EX',
      isAvailable: true,
    },
    {
      ownerId: arjun.id,
      title: 'Yamaha F280 Acoustic Guitar',
      description: 'Full-size spruce-top acoustic guitar with padded gig bag and two picks. Ideal for jams, open mics, or practice.',
      category: 'Musical Instruments',
      dailyRate: 200,
      securityDeposit: 1200,
      area: 'South Kolkata',
      imageUrl: 'https://placehold.co/600x400?text=Yamaha+F280+Guitar',
      isAvailable: true,
    },
    {
      ownerId: ananya.id,
      title: 'Catan & Monopoly Board Game Combo',
      description: 'Complete sets with all cards, dice, and pieces verified. Perfect for hostel game nights and house parties.',
      category: 'Games & Fun',
      dailyRate: 150,
      securityDeposit: 600,
      area: 'New Town',
      imageUrl: 'https://placehold.co/600x400?text=Board+Game+Combo',
      isAvailable: true,
    },
    {
      ownerId: ananya.id,
      title: 'Quechua MH100 2-Person Camping Tent',
      description: 'Easy-pitch waterproof tent with rainfly and pegs. Used twice on trips to Purulia and Sundarbans.',
      category: 'Outdoor & Camping',
      dailyRate: 300,
      securityDeposit: 1500,
      area: 'Salt Lake',
      imageUrl: 'https://placehold.co/600x400?text=Quechua+Camping+Tent',
      isAvailable: true,
    },
    {
      ownerId: rohan.id,
      title: 'Epson Mini Portable HD Projector',
      description: 'Compact HDMI/USB projector supporting up to 100-inch screen. Great for IPL screenings, movie nights, and project demos.',
      category: 'Electronics',
      dailyRate: 400,
      securityDeposit: 2000,
      area: 'New Town',
      imageUrl: 'https://placehold.co/600x400?text=HD+Projector',
      isAvailable: true,
    },
    {
      ownerId: arjun.id,
      title: 'JBL Flip 6 Bluetooth Speaker',
      description: 'Waterproof portable speaker with punchy bass and 12-hour battery life. Charging cable included.',
      category: 'Audio',
      dailyRate: 180,
      securityDeposit: 1000,
      area: 'Jadavpur',
      imageUrl: 'https://placehold.co/600x400?text=JBL+Flip+6',
      isAvailable: true,
    },
    {
      ownerId: rohan.id,
      title: 'Wacom One Pen Drawing Tablet',
      description: 'Small USB graphics tablet with pressure-sensitive stylus. Ideal for digital illustration, UI sketches, and online tutoring.',
      category: 'Electronics',
      dailyRate: 160,
      securityDeposit: 900,
      area: 'South Kolkata',
      imageUrl: 'https://placehold.co/600x400?text=Wacom+One+Tablet',
      isAvailable: true,
    },
    {
      ownerId: rohan.id,
      title: '10-inch LED Ring Light with Stand',
      description: 'Adjustable warm/cool/neutral lighting with extendable floor stand and phone clamp for reels, interviews, or video calls.',
      category: 'Photography',
      dailyRate: 100,
      securityDeposit: 400,
      area: 'Howrah',
      imageUrl: 'https://placehold.co/600x400?text=LED+Ring+Light',
      isAvailable: true,
    },
  ];

  let createdCount = 0;
  for (const listing of listingsData) {
    const existing = await prisma.listing.findFirst({
      where: {
        ownerId: listing.ownerId,
        title: listing.title,
      },
    });
    if (!existing) {
      await prisma.listing.create({ data: listing });
      createdCount += 1;
    }
  }

  console.log(`Seed complete: ${users.length} users ready, ${createdCount} new listings created (${listingsData.length} total defined).`);
}

main()
  .catch((error) => {
    console.error('Error seeding database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
