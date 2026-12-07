import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import api from "@/config/api";

const Cart = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("logged_user") || "null");

  const [cart, setCart] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("cart") || "[]");
    setCart(stored);
  }, []);

  // Remove a product from cart
  const removeItem = (id) => {
    const updated = cart.filter((item) => item.id !== id);
    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));

    window.dispatchEvent(new Event("storage"));
  };

  // Billing calculations
  const subTotal = cart.reduce((sum, item) => sum + Number(item.price), 0);

  const discountTotal = cart.reduce((sum, item) => {
    return sum + (item.discount ? (item.price * item.discount) / 100 : 0);
  }, 0);

  const finalAmount = subTotal - discountTotal;

  // Buy all → Create order
  const buyAll = async () => {
    if (!user) {
      alert("Please login to place an order!");
      navigate("/login");
      return;
    }

    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    try {
      const productIds = cart.map((item) => item.id);

      const response = await api.post("/orders/", {
        user_id: user.id,
        product_ids: productIds,
        total_amount: finalAmount,
        delivery_user_id: null
      });

      const order = response.data;

      localStorage.setItem("cart", "[]");
      window.dispatchEvent(new Event("storage"));

      navigate(`/order-success/${order.id}`);
    } catch (err) {
      console.error(err);
      alert("Failed to place order!");
    }
  };

  return (
    <>
      <Header />

      {/* Background */}
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-blue-200 py-14">

        <div className="container mx-auto px-4 py-6 max-w-4xl">

          {/* Page Title */}
          <h1 className="text-4xl font-extrabold text-gray-800 mb-10 text-center">
            🛒 Your Shopping Cart
          </h1>

          {cart.length === 0 ? (
            <p className="text-xl text-gray-600 text-center">Your cart is empty.</p>
          ) : (
            <div className="space-y-6">

              {/* Cart Items */}
              {cart.map((item, index) => (
                <div
                  key={item.id}
                  className="p-5 bg-white shadow-lg rounded-xl border border-gray-200 hover:shadow-2xl transition-all duration-300"
                >
                  <div className="flex justify-between items-start">

                    {/* Left side: details */}
                    <div>
                      <h2 className="text-xl font-semibold text-gray-800">
                        {index + 1}. {item.name}
                      </h2>

                      <p className="text-gray-600 text-sm mt-1">
                        MFG: <span className="font-medium">{item.mfg || "N/A"}</span>
                      </p>

                      <p className="text-gray-600 text-sm">
                        EXP: <span className="font-medium">{item.exp || "N/A"}</span>
                      </p>

                      <p className="text-gray-800 text-lg mt-2">
                        Price:  
                        <span className="font-semibold"> ₹{item.price}</span>
                      </p>

                      {item.discount > 0 && (
                        <p className="text-green-600 font-medium">
                          Discount: {item.discount}% (−₹{(item.price * item.discount / 100).toFixed(2)})
                        </p>
                      )}
                    </div>

                    {/* Remove button */}
                    <button
                      title="Remove"
                      onClick={() => removeItem(item.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-7 h-7" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Billing Summary */}
              <div className="p-6 bg-white rounded-xl shadow-xl border border-gray-200 mt-10">
                <h2 className="text-2xl font-bold mb-4">🧾 Billing Summary</h2>

                <div className="space-y-2 text-gray-700">
                  <p className="flex justify-between text-lg">
                    <span>Subtotal:</span>
                    <span>₹{subTotal.toFixed(2)}</span>
                  </p>

                  <p className="flex justify-between text-lg text-green-600">
                    <span>Discount:</span>
                    <span>− ₹{discountTotal.toFixed(2)}</span>
                  </p>

                  <hr className="my-3" />

                  <p className="flex justify-between text-2xl font-bold text-gray-900">
                    <span>Total Amount:</span>
                    <span>₹{finalAmount.toFixed(2)}</span>
                  </p>
                </div>

                <Button
                  className="mt-5 w-full text-lg py-4"
                  onClick={buyAll}
                >
                  Buy All Products
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Cart;
