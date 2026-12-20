import mongoose from "mongoose";
import { env } from "../config/env.js";

// Serverless functions reuse a warm container across invocations, so the
// connection is cached on the module scope instead of reconnecting (or
// exiting the process, which would kill the whole function) on every call.
let connectPromise: Promise<typeof mongoose> | null = null;

export function ensureDbConnected(): Promise<typeof mongoose> {
  if (!connectPromise) {
    mongoose.set("strictQuery", true);
    connectPromise = mongoose.connect(env.mongodbUri).catch((err) => {
      connectPromise = null;
      throw err;
    });
  }
  return connectPromise;
}
