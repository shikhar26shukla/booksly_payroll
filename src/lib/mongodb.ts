import { MongoClient, type Db, type MongoClientOptions } from "mongodb";

const uri = process.env.MONGODB_URI;

export const MONGO_CLIENT_OPTIONS: MongoClientOptions = {
  serverSelectionTimeoutMS: 30000,
  connectTimeoutMS: 30000,
  family: 4,
};

declare global {
   
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function createClient(): MongoClient {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }
  return new MongoClient(uri, MONGO_CLIENT_OPTIONS);
}

function mongoDiagnostic(): string {
  const dbName = process.env.MONGODB_DB_NAME ?? "booksly_payroll";
  if (!uri) return `db=${dbName}, uri=not configured`;
  try {
    const host = new URL(uri.replace(/^mongodb(\+srv)?:\/\//, "http://")).hostname;
    return `host=${host}, db=${dbName}`;
  } catch {
    return `db=${dbName}`;
  }
}

function connectClient(): Promise<MongoClient> {
  return createClient()
    .connect()
    .catch((err) => {
      console.error(`MongoDB connection failed (${mongoDiagnostic()}):`, err);
      if (process.env.NODE_ENV === "development") {
        global._mongoClientPromise = undefined;
      }
      throw err;
    });
}

function getClientPromise(): Promise<MongoClient> {
  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      global._mongoClientPromise = connectClient();
    }
    return global._mongoClientPromise;
  }
  return connectClient();
}

export async function getDb(): Promise<Db> {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }
  const client = await getClientPromise();
  const dbName = process.env.MONGODB_DB_NAME ?? "booksly_payroll";
  return client.db(dbName);
}

export const COLLECTIONS = {
  forms: "forms",
  formLinks: "form_links",
  submissions: "submissions",
  correctionNotes: "correction_notes",
  users: "users",
  notificationSettings: "notification_settings",
} as const;
