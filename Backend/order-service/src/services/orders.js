import { ObjectId } from 'mongodb';
import { orderCollection } from '../models/order.js';

export const generate_delivery_time = () => new Date(Date.now() + (Math.floor(Math.random() * 11) + 10) * 60000);
const shape = o => ({ id: String(o._id), user_id: o.user_id, product_ids: o.product_ids, total_amount: o.total_amount, order_time: o.order_time, delivery_user_id: o.delivery_user_id ?? null, delivery_status: o.delivery_status, is_delivered: o.is_delivered, delivered_at: o.delivered_at ?? null, delivery_time: o.delivery_time ?? null });
export async function createOrder(db, input) {
  const doc = { ...input, order_time: new Date(), delivery_status: 'pending', is_delivered: false, delivered_at: null, delivery_time: generate_delivery_time() };
  const result = await orderCollection(db).insertOne(doc);
  return shape(await orderCollection(db).findOne({ _id: result.insertedId }));
}
export async function getOrder(db, id) {
  if (!ObjectId.isValid(id)) return null;
  const order = await orderCollection(db).findOne({ _id: new ObjectId(id) });
  return order ? shape(order) : null;
}
export async function getUserOrders(db, userId) { return (await orderCollection(db).find({ user_id: userId }).limit(1000).toArray()).map(shape); }
export async function chartData(db) {
  const end = new Date(); const start = new Date(end.getTime() - 6 * 86400000);
  const orders = await orderCollection(db).find({ order_time: { $gte: start, $lte: end } }).limit(1000).toArray();
  const dayMap = Array(7).fill(0);
  for (const order of orders) { const day = (order.order_time.getUTCDay() + 6) % 7; dayMap[day] += Number(order.total_amount); }
  return { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], data: dayMap, label: 'Total Sales (Last 7 Days)' };
}

export async function businessSummary(db) {
  const coll = orderCollection(db);
  const totalOrders = await coll.countDocuments({});
  const grouped = await coll.aggregate([{ $group: { _id: null, revenue: { $sum: '$total_amount' }, avg_order_value: { $avg: '$total_amount' }, pending_orders: { $sum: { $cond: [{ $eq: ['$delivery_status', 'pending'] }, 1, 0] } }, completed_orders: { $sum: { $cond: [{ $eq: ['$is_delivered', true] }, 1, 0] } }, products_sold: { $sum: { $size: '$product_ids' } } } }]).toArray();
  const kpis = { total_orders: totalOrders, revenue: 0, avg_order_value: 0, pending_orders: 0, completed_orders: 0, products_sold: 0, ...(grouped[0] || {}) }; delete kpis._id;
  const productStats = await coll.aggregate([{ $unwind: '$product_ids' }, { $group: { _id: '$product_ids', units_sold: { $sum: 1 }, revenue: { $sum: '$total_amount' } } }, { $sort: { units_sold: -1 } }]).toArray();
  const productIds = [...new Set(productStats.map(p => p._id))];
  let products = [];
  if (productIds.length) {
    const response = await fetch(`${(process.env.CORE_SERVICE_URL || 'http://core-service:8080').replace(/\/$/, '')}/products/`, { headers: { 'x-internal-api-key': process.env.INTERNAL_API_KEY } });
    if (!response.ok) throw new Error(`core-service product lookup returned ${response.status}`);
    products = await response.json();
  }
  const productById = new Map(products.map(p => [p.id, p]));
  const performance = productStats.filter(p => productById.has(p._id)).map(p => ({ product_id: p._id, product_name: productById.get(p._id).name, price: productById.get(p._id).price, units_sold: p.units_sold, revenue: p.revenue }));
  const daily = await coll.aggregate([{ $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$order_time' } }, orders: { $sum: 1 }, revenue: { $sum: '$total_amount' } } }, { $sort: { _id: -1 } }]).toArray();
  return { kpis, product_performance: performance, daily_sales: daily.map(row => ({ date: row._id, orders: row.orders, revenue: row.revenue })) };
}
