const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const allBlocks = await prisma.siteContent.findMany({ where: { type: 'image' } });
  console.log(allBlocks);
}
run().catch(console.error).finally(() => prisma.$disconnect());
