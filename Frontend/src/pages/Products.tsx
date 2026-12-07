import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { ShoppingBag } from "lucide-react";
import Header from "@/components/Header";
import api from "@/config/api";

const fetchProducts = async () => {
  const res = await api.get("/products/");
  return res.data;
};

const shortDescription = (text: string, wordLimit = 20) => {
  if (!text) return "";
  const words = text.split(" ");

  if (words.length <= wordLimit) return text;   // no truncation needed

  return words.slice(0, wordLimit).join(" ") + " ...";
};


const Products = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });

  const user = JSON.parse(localStorage.getItem("logged_user") || "null");
  const addToCart = (product: any) => {
    if (!user) {
      alert("Please login to add products to cart!");
      return;
    }

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    cart.push({
      ...product,
      quantity: 1,
      user_id: user.id
    });

    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("storage")); // 🔥 triggers update in header

  };

  const buyNow = async (product: any) => {
    if (!user) {
      alert("Please login to place orders!");
      return;
    }

    try {
      const response = await api.post("/orders/", {
        user_id: user.id,
        product_ids: [product.id],
        total_amount: product.price,
        delivery_user_id: null
      });

      const order = response.data;
      console.log("ORDER CREATED:", order);

      // Redirect to order page
      window.location.href = `/order-success/${order.id}`;

    } catch (err) {
      console.error(err);
      alert("Failed to create order!");
    }
  };


  if (isLoading) return <p className="p-10 text-center">Loading products...</p>;
  if (isError) return <p className="p-10 text-center text-red-500">Failed to load products</p>;

  return (
    <>
      <Header />
      <div className="container mx-auto px-4 py-20">
        <h1 className="text-4xl font-bold mb-10 text-center">All Products</h1>

        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
          {data.map((product: any) => (
            <Card
              key={product.id}
              className="p-5 hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="aspect-square bg-muted rounded-lg mb-4 flex items-center justify-center">
                  <ShoppingBag className="w-12 h-12 text-muted-foreground" />
                </div>

                <h3 className="font-semibold text-lg">{product.name}</h3>

                <p className="text-sm text-muted-foreground mt-1">
                  {shortDescription(product.description, 10)}
                </p>

                <div className="mt-3 flex justify-between items-center">
                  <span className="text-primary font-bold">${product.price}</span>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                    Stock: {product.stock}
                  </span>
                </div>
              </div>

              {/* Buttons Section */}
              <div className="mt-5 flex gap-3">
                <button
                  className="flex-1 bg-primary text-white py-2 rounded-md hover:bg-primary/90 transition"
                  onClick={() => buyNow(product)}
                >
                  Buy Now
                </button>

                <button
                  className="flex-1 border border-primary text-primary py-2 rounded-md hover:bg-primary/10 transition"
                  onClick={() => addToCart(product)}
                >
                  Add to Cart
                </button>
              </div>

            </Card>

          ))}
        </div>
      </div>
    </>
  );
};

export default Products;
