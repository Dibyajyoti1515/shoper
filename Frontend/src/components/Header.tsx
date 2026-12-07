import { Bot, ArrowRight, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import Circle from "@/components/Circle";
import { useEffect, useState } from "react";

const Header = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("logged_user") || "null");
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCartCount(cart.length);

    // Update cart count when localstorage changes
    window.addEventListener("storage", () => {
      const updatedCart = JSON.parse(localStorage.getItem("cart") || "[]");
      setCartCount(updatedCart.length);
    });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("logged_user");
    navigate("/login");
  };

  const scrollToChat = () => {
    const chatSection = document.getElementById("chat-section");
    chatSection?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
            <Bot className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold">Agent Shoper</span>
        </div>
        <div className="flex items-center gap-4">
          <div
            className="relative cursor-pointer"
            onClick={() => navigate("/cart")}
          >
            <ShoppingCart className="w-6 h-6 text-primary" />

            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            )}
          </div>

          {!user && (
            <>
              <Button variant="outline" onClick={() => navigate("/login")}>
                LogIn
              </Button>

              <Button variant="outline" onClick={() => navigate("/signin")}>
                Sign In
              </Button>
            </>
          )}

          {/* If user exists → Show Profile Circle */}
          {user && <Circle user={user} onLogout={handleLogout} />}

          {/* () => navigate("/chart-chart") */}
          <Button onClick={scrollToChat} className="gap-2">
            Start Chat
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
