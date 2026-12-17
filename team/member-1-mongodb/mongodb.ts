
import { MongoClient, Db, Collection, Document } from "mongodb";

// ------------------------------------
// MongoDB global connection cache
// ------------------------------------

interface MongoGlobal {
  mongoClientPromise?: Promise<MongoClient>;
}

const globalForMongo = globalThis as typeof globalThis & MongoGlobal;

// ------------------------------------
// Environment configuration
// ------------------------------------

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "loandesk";

if (!uri) {
  throw new Error(
    "Please add MONGODB_URI to your environment."
  );
}

// ------------------------------------
// MongoDB client configuration
// ------------------------------------

const clientOptions = {
  serverSelectionTimeoutMS: 15000,
  connectTimeoutMS: 15000,
  socketTimeoutMS: 45000,
  maxPoolSize: 10,
  minPoolSize: 0,
  retryWrites: true,
  appName: "Lendwise-Loan-Desk"
};

// ------------------------------------
// Connect to MongoDB Atlas
// ------------------------------------

export async function connectMongo(): Promise<MongoClient> {
  if (!globalForMongo.mongoClientPromise) {
    console.log("Connecting to MongoDB Atlas...");
    globalForMongo.mongoClientPromise = (async () => {
      let lastError: unknown;
      for (let attempt = 1; attempt <= 2; attempt++) {
        const client = new MongoClient(uri as string, clientOptions);
        try {
          const connectedClient = await client.connect();
          console.log("MongoDB Atlas connected successfully!");
          return connectedClient;
        } catch (error) {
          lastError = error;
          await client.close().catch(() => {});
          if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }
      throw lastError;
    })().catch((error) => {
      console.error("MongoDB connection failed:", error);
      globalForMongo.mongoClientPromise = undefined;
      throw error;
    });
  }

  return globalForMongo.mongoClientPromise;
}

// ------------------------------------
// Get database
// ------------------------------------

export async function getDatabase(): Promise<Db> {
  const client = await connectMongo();
  return client.db(dbName);
}

// ------------------------------------
// Customer collection
// ------------------------------------

export async function customerCollection(): Promise<
  Collection<Document>
> {
  const database = await getDatabase();

  const collection = database.collection("customers");

  await collection.createIndex(
    { customerId: 1 },
    { unique: true }
  );

  return collection;
}

// ------------------------------------
// Account collection
// ------------------------------------

export async function accountCollection(): Promise<
  Collection<Document>
> {
  const database = await getDatabase();

  const collection = database.collection("accounts");

  return collection;
}

// ------------------------------------
// Health check
// ------------------------------------

export async function checkMongoConnection() {
  try {
    const database = await getDatabase();

    await database.command({ ping: 1 });

    return {
      success: true,
      message: "MongoDB Atlas connection is healthy",
      database: dbName
    };
  } catch (error) {
    console.error("MongoDB health check failed:", error);

    return {
      success: false,
      message: "MongoDB connection failed"
    };
  }
}
