import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting OmniPublish CRM Clean-Slate Database Reset...");

  // 1. Purge all existing records in reverse dependency order
  console.log("Cleaning all tables...");
  await prisma.emailMessage.deleteMany();
  await prisma.emailThread.deleteMany();
  await prisma.dbEmailCampaign.deleteMany();
  await prisma.dbEmailTemplate.deleteMany();
  await prisma.chatMessage.deleteMany();
  await prisma.liveVisitor.deleteMany();
  await prisma.followupStep.deleteMany();
  await prisma.bookProject.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.brandDocTemplate.deleteMany();
  await prisma.brandPersona.deleteMany();
  await prisma.brandChatConfig.deleteMany();
  await prisma.brandEmailAccount.deleteMany();
  await prisma.blacklistEntry.deleteMany();
  await prisma.user.deleteMany();
  await prisma.brand.deleteMany();

  console.log("✓ All previous demo records successfully purged from PostgreSQL.");

  // 2. Create the Single Primary Agency Owner Account
  const defaultPasswordHash = await bcrypt.hash("password123", 10);

  const ownerUser = await prisma.user.create({
    data: {
      id: "user-owner-1",
      tenantId: "omni-tenant-01",
      realFullName: "Agency Owner",
      loginEmail: "owner@agency.com",
      passwordHash: defaultPasswordHash,
      role: "owner",
      approvalStatus: "approved",
      isActive: true,
      assignedBrandIds: "[]",
      leadAssignedBrandIds: "[]",
      westernPersonaName: "Agency Owner",
      westernPersonaTitle: "Managing Principal",
      virtualPhoneDid: "",
      brandEmail: "owner@agency.com",
      canReassignLeads: true,
      canDeleteLeads: true,
      canChat: true,
      maxConcurrentChats: 10,
      monthlyDepositTarget: 50000,
      monthlyLeadTarget: 50,
      floorAvailability: "online",
    },
  });

  console.log(`✓ Created Primary Agency Owner Account:`);
  console.log(`  - Login Email: ${ownerUser.loginEmail}`);
  console.log(`  - Password: password123`);
  console.log(`  - Role: ${ownerUser.role} (Full administrative ownership)`);
  console.log("✓ 0 brands, 0 demo leads, 0 demo visitors, 0 demo email threads.");
  console.log("🎉 Clean-Slate Reset Complete! Ready for fresh use.");
}

main()
  .catch(e => {
    console.error("❌ Reset failed with error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
