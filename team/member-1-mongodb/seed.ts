import dotenv from "dotenv";
import { MongoClient } from "mongodb";

dotenv.config({ path: ".env.local" });
dotenv.config();
const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("Set MONGODB_URI before running npm run seed.");
const now = new Date().toISOString().slice(0, 10);
const customers = [
  { customerId: "LD-2401", name: "Ananya Reddy", initials: "AR", phone: "+91 98765 43210", email: "ananya.reddy@example.com", loanType: "Personal loan", principal: 250000, outstanding: 168000, monthlyPayment: 12500, status: "On track", nextDue: "2026-12-20", joinedAt: "2025-02-14" },
  { customerId: "LD-2402", name: "Vikram Kumar", initials: "VK", phone: "+91 98450 12345", email: "vikram.kumar@example.com", loanType: "Business loan", principal: 800000, outstanding: 542000, monthlyPayment: 32000, status: "Due soon", nextDue: "2026-12-17", joinedAt: "2025-05-03" },
  { customerId: "LD-2403", name: "Meera Sharma", initials: "MS", phone: "+91 99860 77889", email: "meera.sharma@example.com", loanType: "Home improvement", principal: 450000, outstanding: 297500, monthlyPayment: 18750, status: "On track", nextDue: "2026-12-24", joinedAt: "2025-07-22" },
  { customerId: "LD-2404", name: "Arjun Naidu", initials: "AN", phone: "+91 99001 54678", email: "arjun.naidu@example.com", loanType: "Vehicle loan", principal: 620000, outstanding: 411000, monthlyPayment: 24600, status: "Overdue", nextDue: "2026-12-08", joinedAt: "2025-08-11" },
  { customerId: "LD-2405", name: "Sana Iqbal", initials: "SI", phone: "+91 98440 33221", email: "sana.iqbal@example.com", loanType: "Personal loan", principal: 180000, outstanding: 96000, monthlyPayment: 9000, status: "On track", nextDue: "2026-12-28", joinedAt: "2025-09-06" },
  { customerId: "LD-2406", name: "Rahul Desai", initials: "RD", phone: "+91 99008 11442", email: "rahul.desai@example.com", loanType: "Education loan", principal: 350000, outstanding: 228000, monthlyPayment: 14000, status: "Due soon", nextDue: "2026-12-18", joinedAt: "2025-10-19" },
].map((customer) => ({ ...customer, isSample: true, createdAt: now, updatedAt: now }));

async function main() {
  const client = new MongoClient(uri!);
  try {
    await client.connect();
    const collection = client.db(process.env.MONGODB_DB || "loandesk").collection("customers");
    await collection.createIndex({ customerId: 1 }, { unique: true });
    const operations = customers.map((customer) => ({ updateOne: { filter: { customerId: customer.customerId }, update: { $set: customer }, upsert: true } }));
    const result = await collection.bulkWrite(operations);
    console.log(`Seed complete: ${result.upsertedCount} added, ${result.modifiedCount} updated.`);
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Unable to seed MongoDB:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
