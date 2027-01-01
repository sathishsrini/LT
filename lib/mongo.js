import { MongoClient } from 'mongodb';
import { readInitialData } from './loadData.server.js';

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'sathishdb';
const COLLECTION = 'tracker';
const DOC_ID = 'main';

const globalForMongo = globalThis;

function getClient() {
  if (!uri || uri.includes('<db_password>')) {
    throw new Error('Set MONGODB_URI in .env.local with your real database password.');
  }
  if (!globalForMongo.__learningMongo) {
    globalForMongo.__learningMongo = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 }).connect();
  }
  return globalForMongo.__learningMongo;
}

async function collection() {
  const client = await getClient();
  return client.db(dbName).collection(COLLECTION);
}

export async function readData() {
  const col = await collection();
  const doc = await col.findOne({ _id: DOC_ID });
  if (doc) return { goal: doc.goal, topics: doc.topics };
  const seed = readInitialData();
  await col.updateOne({ _id: DOC_ID }, { $setOnInsert: { goal: seed.goal, topics: seed.topics } }, { upsert: true });
  return seed;
}

export async function writeData(data) {
  const col = await collection();
  await col.replaceOne({ _id: DOC_ID }, { goal: data.goal, topics: data.topics }, { upsert: true });
  return { goal: data.goal, topics: data.topics };
}

export const dbConfigured = () => Boolean(uri && !uri.includes('<db_password>'));
