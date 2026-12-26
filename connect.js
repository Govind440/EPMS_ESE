import mongoose from "mongoose";
import env from "../config/env.js";

async function connectDatabase() {
  mongoose.set("strictQuery", true);

  try {
    await mongoose.connect(env.MONGODB_URI);
    console.log(`[database] Connected to MongoDB -> ${env.MONGODB_URI}`);
  } catch (error) {
    console.error("[database] Connection failed:", error.message);
    process.exit(1);
  }
}

export default connectDatabase;
