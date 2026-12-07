import { ObjectId } from 'mongodb';
import { productCollection } from '../models/product.js';

const shape = p => ({ id: String(p._id), name: p.name, price: p.price, stock: p.stock, description: p.description, discount: p.discount, mfg: p.mfg, exp: p.exp });
export async function createProduct(db, input) { const result = await productCollection(db).insertOne(input); return shape(await productCollection(db).findOne({ _id: result.insertedId })); }
export async function listProducts(db) { return (await productCollection(db).find({}).toArray()).map(shape); }
export async function getProduct(db, id) {
  if (!ObjectId.isValid(id)) { const error = new Error('Invalid Product ID'); error.status = 400; throw error; }
  const product = await productCollection(db).findOne({ _id: new ObjectId(id) });
  if (!product) return null;
  return shape(product);
}
