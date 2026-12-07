import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { CheckCircle, Clock, Copy } from "lucide-react";
import api from "@/config/api";

interface Order {
  id: string;
  user_id: string;
  product_ids: string[];
  total_amount: number;
  order_time: string;
  delivery_time?: string | null;
  delivery_status: string;
  is_delivered: boolean;
}

const OrderSuccess = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [deliveryETA, setDeliveryETA] = useState<string>("");

  // -------------------------------------------------------
  // Generate local ETA fallback if server doesn't send one
  // -------------------------------------------------------
  const generateFallbackDeliveryDate = () => {
    const extraDays = Math.floor(Math.random() * 6) + 2; // 2–7 days
    const date = new Date();
    date.setDate(date.getDate() + extraDays);
    return date.toISOString();
  };

  // -------------------------------------------------------
  // Fetch order
  // -------------------------------------------------------
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(
          `/orders/${orderId}`
        );

        let fetched: Order = res.data;

        // Fallback if delivery time missing
        if (!fetched.delivery_time) {
          const fallback = generateFallbackDeliveryDate();
          fetched.delivery_time = fallback;
        }

        setOrder(fetched);
        setDeliveryETA(fetched.delivery_time);
      } catch (err) {
        console.error("❌ Failed to load order:", err);
        setOrder(null);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  // -------------------------------------------------------
  // Copy Order ID
  // -------------------------------------------------------
  const copyOrderId = async () => {
    if (!orderId) return;
    try {
      await navigator.clipboard.writeText(orderId);
      alert("✅ Order ID copied!");
    } catch {
      alert("❌ Failed to copy ID");
    }
  };

  // -------------------------------------------------------
  // LOADING
  // -------------------------------------------------------
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-xl text-center">
        <h2 className="text-xl font-semibold mb-3">
          Loading Order Details…
        </h2>

        <p className="text-gray-500 mb-2">
          Order ID:
        </p>

        <p className="font-mono text-primary text-lg">
          {orderId}
        </p>
      </div>
    );
  }

  // -------------------------------------------------------
  // ORDER NOT FOUND / ERROR
  // -------------------------------------------------------
  if (!order) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-xl text-center">
        <h1 className="text-3xl font-bold text-red-600 mb-5">
          ❌ Order Not Found
        </h1>

        <p className="text-gray-600 mb-2">
          We couldn’t retrieve details for your order.
        </p>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mt-4">
          <p className="font-semibold mb-1">
            Order ID:
          </p>

          <div className="flex items-center justify-center gap-2">
            <p className="font-mono text-lg text-red-600">
              {orderId}
            </p>

            <button
              title="bbbb"
              onClick={copyOrderId}
              className="text-red-600 hover:text-red-800"
            >
              <Copy className="w-5 h-5" />
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-500 mt-4">
          Please verify this ID or contact support.
        </p>
      </div>
    );
  }

  // -------------------------------------------------------
  // SUCCESS VIEW
  // -------------------------------------------------------

  const deliveryDateFormatted = new Date(deliveryETA).toLocaleString();

  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <div className="bg-white shadow-xl rounded-xl p-8 border">

        {/* ------------------------------------------------ */}
        {/* HEADER */}
        {/* ------------------------------------------------ */}
        <div className="flex items-center gap-3 mb-6">
          <CheckCircle className="w-10 h-10 text-green-600" />
          <h1 className="text-3xl font-bold">
            Order Placed Successfully!
          </h1>
        </div>

        {/* ------------------------------------------------ */}
        {/* ORDER ID */}
        {/* ------------------------------------------------ */}
        <div className="mb-3 flex items-center gap-3">
          <p className="font-semibold">
            Order ID:
          </p>

          <p className="font-mono text-primary">
            {order.id}
          </p>

          <button
            onClick={copyOrderId}
            className="text-primary hover:text-primary/70"
            title="Copy Order ID"
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>

        {/* ------------------------------------------------ */}
        {/* TOTAL */}
        {/* ------------------------------------------------ */}
        <p className="text-gray-700 mb-2">
          <strong>Total Amount:</strong>{" "}
          ₹{order.total_amount.toLocaleString()}
        </p>

        {/* ------------------------------------------------ */}
        {/* DELIVERY ETA */}
        {/* ------------------------------------------------ */}
        <div className="mt-6 bg-primary/10 rounded-lg p-5 border">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-semibold">
              Estimated Delivery
            </h2>
          </div>

          <p className="text-lg text-primary font-medium">
            {deliveryDateFormatted}
          </p>

          <p className="text-gray-500 text-sm mt-1">
            *Final delivery date may vary based on courier availability.
          </p>
        </div>

        {/* ------------------------------------------------ */}
        {/* ORDER SUMMARY */}
        {/* ------------------------------------------------ */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-3">
            Order Summary
          </h3>

          <div className="bg-gray-100 p-4 rounded-lg space-y-1">
            <p>
              <strong>User ID:</strong> {order.user_id}
            </p>

            <p>
              <strong>Products:</strong>{" "}
              {order.product_ids.join(", ")}
            </p>

            <p>
              <strong>Order Time:</strong>{" "}
              {new Date(order.order_time).toLocaleString()}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {order.delivery_status.toUpperCase()}
            </p>

            <p>
              <strong>Delivered:</strong>{" "}
              {order.is_delivered ? "✅ Yes" : "❌ No"}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default OrderSuccess;
