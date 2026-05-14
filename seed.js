const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 1. Create Admin User
  const hashedPassword = await bcrypt.hash('password123', 10);
  await prisma.adminUser.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword
    }
  });
  console.log("Admin user created (admin / password123)");

  // 2. Create Default Site Content based on the Master Plan
  const defaultContent = [
    // Colors
    { key: "primary-color", value: "#c1aa85", type: "color" },
    { key: "dark-color", value: "#0f100d", type: "color" },
    
    // Images
    { key: "hero-slide-1", value: "assets/img/venue-olde-dobbin.jpg", type: "image" },
    { key: "hero-slide-2", value: "assets/img/venue-iron-manor.jpg", type: "image" },
    { key: "hero-slide-3", value: "assets/img/venue-big-sky-barn.jpg", type: "image" },
    { key: "fleet-image-1", value: "assets/img/vehicle-sedan.jpg", type: "image" }, // Default placeholder paths based on standard structure
    { key: "fleet-image-2", value: "assets/img/vehicle-suv.jpg", type: "image" },
    { key: "fleet-image-3", value: "assets/img/vehicle-sprinter.jpg", type: "image" },
    
    // Text
    { key: "hero-headline", value: "Guest travel, beautifully timed.", type: "text" },
    { key: "hero-subtext", value: "Premium group transportation for wedding weekends, airport transfers, venue shuttles, concerts, games, and private celebrations across Montgomery County and Houston.", type: "text" },
    { key: "years-in-business", value: "10+", type: "text" },
    { key: "experience-headline", value: "Not a ride. A moving piece of the event design.", type: "text" },
    { key: "fleet-headline", value: "Luxury capacity without making the day feel industrial.", type: "text" },
    { key: "contact-phone", value: "936-672-2097", type: "text" }
  ];

  for (const item of defaultContent) {
    await prisma.siteContent.upsert({
      where: { key: item.key },
      update: {},
      create: item
    });
  }
  
  console.log("Default SiteContent created.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
