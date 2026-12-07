import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { MessageSquare, Copy, ExternalLink } from "lucide-react";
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

const MyOrders = () => {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("logged_user") || "null");

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // ------------------------------------------------------
  // FETCH USER ORDERS
  // ------------------------------------------------------
  useEffect(() => {
    if (!user) return;

    api
      .get(`/orders/user/${user.id}`)
      .then((res) => {
        setOrders(res.data);
      })
      .catch((err) => {
        console.error("❌ Failed to load orders", err);
      })
      .finally(() => setLoading(false));

  }, [user]);

  if (!user)
    return (
      <p className="text-center py-20 text-xl">
        Please login to view orders.
      </p>
    );

  if (loading)
    return (
      <>
        <Header />
        <p className="text-center py-20 text-xl">
          Loading your orders…
        </p>
      </>
    );

  return (
    <>
      <Header />

      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <h1 className="text-4xl font-bold mb-10 text-gray-800">
          My Orders
        </h1>

        {orders.length === 0 ? (
          <p className="text-gray-500 text-lg">
            No orders found.
          </p>
        ) : (
          <div className="space-y-6">
            {orders.map((o, idx) => (
              <div
                key={o.id}
                className="p-6 bg-white rounded-xl shadow-lg border space-y-2"
              >
                {/* ------------------------------------ */}
                {/* HEADER */}
                {/* ------------------------------------ */}
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold">
                    Order #{idx + 1}
                  </h2>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      navigator.clipboard.writeText(o.id)
                    }
                    title="Copy Order ID"
                    className="flex gap-2"
                  >
                    <Copy className="w-4 h-4" />
                    Copy ID
                  </Button>
                </div>

                {/* ------------------------------------ */}
                {/* ORDER ID */}
                {/* ------------------------------------ */}
                <p className="text-sm text-gray-700">
                  <strong>Order ID:</strong>{" "}
                  <span className="font-mono text-primary">
                    {o.id}
                  </span>
                </p>

                {/* ------------------------------------ */}
                {/* TOTAL */}
                {/* ------------------------------------ */}
                <p className="text-gray-600">
                  <strong>Total Amount:</strong>{" "}
                  ₹{o.total_amount.toLocaleString()}
                </p>

                {/* ------------------------------------ */}
                {/* STATUS */}
                {/* ------------------------------------ */}
                <p className="text-gray-600">
                  <strong>Status:</strong>{" "}
                  {o.delivery_status.toUpperCase()}
                </p>

                {/* ------------------------------------ */}
                {/* DELIVERY ETA */}
                {/* ------------------------------------ */}
                <p className="text-gray-600">
                  <strong>Delivery Time:</strong>{" "}
                  {o.delivery_time
                    ? new Date(o.delivery_time).toLocaleString()
                    : "Pending"}
                </p>

                {/* ------------------------------------ */}
                {/* PRODUCTS */}
                {/* ------------------------------------ */}
                <p className="mt-2 text-gray-700 font-medium">
                  <strong>Products:</strong>{" "}
                  {o.product_ids.join(", ")}
                </p>

                {/* ------------------------------------ */}
                {/* ACTIONS */}
                {/* ------------------------------------ */}
                <div className="flex gap-3 mt-4">

                  {/* VIEW ORDER */}
                  <Button
                    variant="outline"
                    className="flex gap-2"
                    onClick={() =>
                      navigate(`/order-success/${o.id}`)
                    }
                  >
                    <ExternalLink className="w-4 h-4" />
                    View Details
                  </Button>

                  {/* QUERY */}
                  <Button
                    variant="secondary"
                    className="flex gap-2"
                    onClick={() =>
                      alert(
                        `Support ticket created for order ${o.id}`
                      )
                    }
                  >
                    <MessageSquare className="w-4 h-4" />
                    Ask a Query
                  </Button>

                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default MyOrders;
