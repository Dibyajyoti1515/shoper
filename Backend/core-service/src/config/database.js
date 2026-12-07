import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGO_URL || 'mongodb://mongo:27017');
await client.connect();
export const db = client.db('shop_db');
