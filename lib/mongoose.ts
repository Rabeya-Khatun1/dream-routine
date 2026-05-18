import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  // no-op; endpoint will fallback to mock data
}

let cached: { conn: typeof mongoose | null } = (global as any)._mongooseCache || { conn: null };

export async function mongooseConnect() {
  if (cached.conn) return cached.conn;
  if (!MONGODB_URI) throw new Error("MONGODB_URI not configured");
  const conn = await mongoose.connect(MONGODB_URI, { dbName:"my-dream-tracker-db"});
  console.log("ACTUAL DB:", mongoose.connection.name);
  cached.conn = conn;
  (global as any)._mongooseCache = cached;
  return conn;
}

export default mongoose;
