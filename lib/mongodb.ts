import { MongoClient } from "mongodb";

const uri = process.env.DATABASE_URL as string;
const options = {};

let client;
let clientPromise: Promise<MongoClient>;

if (!process.env.DATABASE_URL) {
  throw new Error("Please add your MongoDB connection string to .env.local");
}

if (process.env.NODE_ENV === "development") {
  // Gunakan global agar tidak bikin koneksi berulang saat hot reload
  if (!(global as any)._mongoClientPromise) {
    client = new MongoClient(uri, options);
    (global as any)._mongoClientPromise = client.connect();
  }
  clientPromise = (global as any)._mongoClientPromise;
} else {
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

export default clientPromise;
