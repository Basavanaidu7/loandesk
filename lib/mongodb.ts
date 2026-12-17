
import {
  MongoClient,
  Db,
  Collection,
  Document
} from "mongodb";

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

// Validate URI and explicitly make its type string
const mongoUri: string = (() => {
  const value = process.env.MONGODB_URI;

  if (!value || value.trim() === "") {
    throw new Error(
      "MONGODB_URI is missing. Please configure your environment variables."
    );
  }

  return value;
})();

const dbName = process.env.MONGODB_DB || "loandesk";
if (!mongoUri) {
  throw new Error("MONGODB_URI is missing");
}
if (!dbName) {
  throw new Error("MONGODB_DB is missing");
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
  let promise = globalForMongo.mongoClientPromise;

  if (!promise) {
    console.log("Connecting to MongoDB Atlas...");

    promise = (async (): Promise<MongoClient> => {
      let lastError: unknown;

      for (let attempt = 1; attempt <= 2; attempt++) {
        const client = new MongoClient(mongoUri, clientOptions);

        try {
          const connectedClient = await client.connect();

          console.log("MongoDB Atlas connected successfully!");

          return connectedClient;
        } catch (error) {
          lastError = error;

          await client.close().catch(() => {});

          if (attempt < 2) {
            await new Promise((resolve) =>
              setTimeout(resolve, 500)
            );
          }
        }
      }

      throw lastError;
    })().catch((error) => {
      console.error("MongoDB connection failed:", error);

      globalForMongo.mongoClientPromise = undefined;

      throw error;
    });

    globalForMongo.mongoClientPromise = promise;
  }

  return promise;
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

  return database.collection("accounts");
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

