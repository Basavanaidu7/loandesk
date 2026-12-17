
require("dotenv").config({ path: ".env.local" });

const { MongoClient } = require("mongodb");

async function main() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is missing from .env.local");
  }

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
    appName: "Lendwise-Driver-Test"
  });

  try {
    console.log("Connecting MongoDB driver...");

    await client.connect();

    console.log("MONGODB CONNECTED!");

    const db = client.db(
      process.env.MONGODB_DB || "loandesk"
    );

    const result = await db.command({ ping: 1 });

    console.log("PING SUCCESS:", result);

  } catch (error) {
    console.error("MONGODB DRIVER FAILED");
    console.error("Name:", error.name);
    console.error("Code:", error.code);
    console.error("Message:", error.message);
    console.error("Cause:", error.cause || "None");
  } finally {
    await client.close().catch(() => {});
  }
}

main();
