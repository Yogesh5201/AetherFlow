import { PrismaClient } from "@prisma/client";
import { resetDemoWorkspace } from "../src/lib/demo/reset.js";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding AetherFlow Placement Demo Workspace...");
  const result = await resetDemoWorkspace(prisma);
  console.log(`✅ Demo workspace seeded successfully for: ${result.user}`);
  console.log(`   Workflows created: ${result.workflows.join(", ")}`);
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
