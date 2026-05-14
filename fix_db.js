const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fix() {
  const allBlocks = await prisma.siteContent.findMany();
  for (const block of allBlocks) {
    let val = block.value;
    if (val && val.includes('/preview/')) {
       let clean = val;
       if (clean.startsWith('http')) {
           try {
               const u = new URL(clean);
               clean = u.pathname + u.search + u.hash;
           } catch(e) {}
       }
       if (clean.startsWith('/preview/')) clean = clean.substring(9);
       if (clean.startsWith('/')) clean = clean.substring(1);
       
       await prisma.siteContent.update({
           where: { key: block.key },
           data: { value: clean }
       });
       console.log(`Cleaned ${block.key}: ${val} -> ${clean}`);
    }
  }
  console.log('Done cleaning DB!');
}
fix().catch(console.error).finally(() => prisma.$disconnect());
