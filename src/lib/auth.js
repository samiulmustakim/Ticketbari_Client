import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
const globalForAuth = globalThis;

function getDb() {
  if (!uri) {
    throw new Error("Missing MONGO_URI environment variable.");
  }

  if (!globalForAuth.__ticketbariMongoClient) {
    globalForAuth.__ticketbariMongoClient = new MongoClient(uri);
  }

  return globalForAuth.__ticketbariMongoClient.db();
}

const baseURL =
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  "http://localhost:3000";

export const auth = betterAuth({
  database: mongodbAdapter(getDb()),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL,
  trustedOrigins: [
    "http://localhost:3000",
    process.env.NEXT_PUBLIC_SITE_URL,
  ].filter(Boolean),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      prompt: "select_account",
    },
  },
});