import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME || "pixelmart";

if (!uri) {
  throw new Error("MONGODB_URI is missing in .env.local");
}

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

const client = new MongoClient(uri);
const clientPromise = global._mongoClientPromise || client.connect();

if (process.env.NODE_ENV !== "production") {
  global._mongoClientPromise = clientPromise;
}

export const getDb = async () => {
  const connectedClient = await clientPromise;
  return connectedClient.db(dbName);
};

export const getMongoClient = async () => {
  return clientPromise;
};
