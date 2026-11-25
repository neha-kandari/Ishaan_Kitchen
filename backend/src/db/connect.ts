import mongoose from "mongoose";
import { env } from "../config/env.js";

export async function connectDb(): Promise<void> {
  mongoose.set("strictQuery", true);
  try {
    await mongoose.connect(env.mongodbUri);
    console.log("[db] connected to MongoDB");
  } catch (err) {
    console.error("[db] failed to connect to MongoDB:", err);
    process.exit(1);
  }
}
