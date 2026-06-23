import "./load-env";

import { MongoClient } from "mongodb";
import { readFileSync } from "fs";
import { join } from "path";
import { hashPassword } from "../src/lib/auth";
import { COLLECTIONS, MONGO_CLIENT_OPTIONS } from "../src/lib/mongodb";

const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017";
const dbName = process.env.MONGODB_DB_NAME ?? "booksly_payroll";

function loadJson<T>(relativePath: string): T {
  const fullPath = join(process.cwd(), relativePath);
  return JSON.parse(readFileSync(fullPath, "utf-8")) as T;
}

async function seed() {
  console.log(`Connecting to database "${dbName}"...`);
  const client = new MongoClient(uri, MONGO_CLIENT_OPTIONS);

  try {
    await client.connect();
  } catch (error) {
    console.error("\nFailed to connect to MongoDB Atlas.");
    console.error("Check: cluster is running (not paused), port 27017 is not blocked, VPN is off.");
    console.error(
      "Test: Test-NetConnection ac-qjlemel-shard-00-00.ieis5mz.mongodb.net -Port 27017",
    );
    throw error;
  }

  const db = client.db(dbName);

  const forms = [
    loadJson("src/mocks/forms/timesheet-v2.json"),
    loadJson("src/mocks/forms/izzet-haynes-monthly-salary.json"),
  ] as Record<string, unknown>[];

  const submissions = loadJson<Array<Record<string, unknown>>>(
    "src/mocks/submissions/submissions.json",
  );

  await db.collection(COLLECTIONS.forms).deleteMany({});
  await db.collection(COLLECTIONS.formLinks).deleteMany({});
  await db.collection(COLLECTIONS.submissions).deleteMany({});
  await db.collection(COLLECTIONS.correctionNotes).deleteMany({});
  await db.collection(COLLECTIONS.users).deleteMany({});
  await db.collection(COLLECTIONS.notificationSettings).deleteMany({});

  await db.collection(COLLECTIONS.forms).insertMany(forms);
  await db.collection(COLLECTIONS.submissions).insertMany(
    submissions.map((s) => ({
      ...s,
      periodMonth: (s.periodMonth as string) ?? "2026-05",
      correctionCount: (s.correctionCount as number) ?? 0,
    })),
  );

  await db.collection(COLLECTIONS.users).insertOne({
    id: "admin-1",
    name: "Accsol Admin",
    email: "admin@accsol.com",
    role: "admin",
    team: "Accsol",
    active: true,
    passwordHash: hashPassword("admin123"),
  });

  await db.collection(COLLECTIONS.notificationSettings).insertOne({
    id: "default",
    emails: [],
    updatedAt: new Date().toISOString(),
  });

  await db.collection(COLLECTIONS.formLinks).createIndex({ slug: 1 }, { unique: true });
  await db.collection(COLLECTIONS.submissions).createIndex({ clientName: 1, periodMonth: 1 });
  await db.collection(COLLECTIONS.submissions).createIndex({ formLinkId: 1 });
  await db.collection(COLLECTIONS.correctionNotes).createIndex({ submissionId: 1 });
  await db.collection(COLLECTIONS.users).createIndex({ email: 1 }, { unique: true });

  console.log(`Seeded ${forms.length} forms, ${submissions.length} submissions, 1 admin user.`);
  console.log("Admin login: admin@accsol.com / admin123");
  await client.close();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
