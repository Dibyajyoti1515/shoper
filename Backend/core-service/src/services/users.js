import { ObjectId } from 'mongodb';
import { userCollection } from '../models/user.js';

const shape = u => ({ id: String(u._id), name: u.name, email: u.email, role: u.role ?? 'user', is_active: u.is_active ?? true, is_verified: u.is_verified ?? false, total_orders: u.total_orders ?? 0, total_amount_paid: u.total_amount_paid ?? 0.0, order_ids: u.order_ids ?? [], last_order_date: u.last_order_date ?? null, created_at: u.created_at, updated_at: u.updated_at });
export async function createUser(db, input) {
  const now = new Date();
  const doc = { ...input, is_active: true, is_verified: false, total_orders: 0, total_amount_paid: 0.0, order_ids: [], last_order_date: null, created_at: now, updated_at: now };
  const result = await userCollection(db).insertOne(doc);
  return shape(await userCollection(db).findOne({ _id: result.insertedId }));
}
export async function getUser(db, id) {
  if (!ObjectId.isValid(id)) return null;
  const user = await userCollection(db).findOne({ _id: new ObjectId(id) });
  return user ? shape(user) : null;
}
export async function login(db, { email, password }) {
  const user = await userCollection(db).findOne({ email });
  if (!user) return { success: false, message: 'User not found' };
  if (user.password !== password) return { success: false, message: 'Incorrect password' };
  return { success: true, user: shape(user) };
}
