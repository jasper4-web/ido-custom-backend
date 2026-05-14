const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fix() {
  await prisma.siteContent.upsert({
    where: { key: 'fleet-image-1' },
    update: { value: 'assets/img/fleet-3518.jpg' },
    create: { key: 'fleet-image-1', type: 'image', value: 'assets/img/fleet-3518.jpg' }
  });
  await prisma.siteContent.upsert({
    where: { key: 'fleet-image-2' },
    update: { value: 'assets/img/fleet-3530.jpg' },
    create: { key: 'fleet-image-2', type: 'image', value: 'assets/img/fleet-3530.jpg' }
  });
  await prisma.siteContent.upsert({
    where: { key: 'fleet-image-3' },
    update: { value: 'assets/img/fleet-3459.jpg' },
    create: { key: 'fleet-image-3', type: 'image', value: 'assets/img/fleet-3459.jpg' }
  });
  await prisma.siteContent.upsert({
    where: { key: 'fleet-image-4' },
    update: { value: 'assets/img/fleet-3442.jpg' },
    create: { key: 'fleet-image-4', type: 'image', value: 'assets/img/fleet-3442.jpg' }
  });
  console.log('Fixed DB image paths!');
}
fix().catch(console.error).finally(() => prisma.$disconnect());
