import { PrismaClient } from "@prisma/client";
import { resetDemoWorkspace } from "../src/lib/demo/reset.js";

const prisma = new PrismaClient();

async function main() {
  const forceReset = process.argv.includes("--force");
  const existingUsers = await prisma.user.count();

  if (existingUsers > 0 && !forceReset) {
    console.log("ℹ️  Database already initialized — skipping demo seed (pass --force to reset).");
    return;
  }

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
