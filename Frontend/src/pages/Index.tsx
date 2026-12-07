import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChatInterface } from '@/components/ChatInterface';
import { ChartPanel, ChartData } from '@/components/ChartPanel';
import { Bot, ShoppingBag, TrendingUp, Zap, ArrowRight, BarChart3, MessageSquare } from 'lucide-react';
import { BotAction } from '@/services/mockAgent';
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import { useEffect } from "react";
import api from "@/config/api";




export const fetchProducts = async () => {
  const res = await api.get("/products/");
  return res.data;
};


const Index = () => {
  const navigate = useNavigate();

  const [chartType, setChartType] = useState<'line' | 'bar' | 'pie'>('line');
  const [chartData, setChartData] = useState<ChartData>({
    labels: [],
    data: [],
    label: "",
  });

  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const fetchChart = async () => {
      try {
        const res = await api.get("/orders/chart-data");
        setChartData(res.data);
      } catch (error) {
        console.error("Error loading chart data:", error);
      }
    };

    fetchChart();
  }, []);


  const user = JSON.parse(localStorage.getItem("logged_user"));
  console.log(user);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });

  const handleLogout = () => {
    localStorage.removeItem("logged_user");
    setShowUserMenu(false);
    navigate("/login");
  };


  if (!data) return null;

  const randomProducts = [...data]
    .sort(() => Math.random() - 0.5)
    .slice(0, 4);


  const handleChartUpdate = (action: BotAction) => {
    if (action.type === 'update_chart') {
      setChartType(action.chartType);
      setChartData(action.dataset);
    }
  };


  const scrollToChat = () => {
    const chatSection = document.getElementById('chat-section');
    chatSection?.scrollIntoView({ behavior: 'smooth' });
  };

  if (isLoading) return <p className="p-10 text-center">Loading products...</p>;
  if (isError) return <p className="p-10 text-center text-red-500">Failed to load products</p>;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* Left Side Text */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium">
                <Zap className="w-4 h-4" />
                AI-Powered Shopping Assistant
              </div>

              <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                Shop Smarter with{' '}
                <span className="text-primary">Intelligent Insights</span>
              </h1>
              {user ? (
                <p className="text-lg font-medium text-green-600">
                  Welcome back, {user.name}! Explore personalized insights built just for you.
                </p>
              ) : (
                <p className="text-lg font-medium text-red-600">
                  Please login to experience our full product features!
                </p>
              )}

              <p className="text-xl text-muted-foreground leading-relaxed">
                Agent Shoper combines conversational AI with powerful analytics to help you make
                data-driven decisions. Get instant insights, compare products, and forecast
                trends—all through natural conversation.
              </p>

              {/* Buttons */}
              <div className="flex flex-wrap gap-4 pt-4">
                <Button size="lg" onClick={scrollToChat} className="gap-2 text-lg px-8">
                  <MessageSquare className="w-5 h-5" />
                  Start Chatting
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate("/products")}
                  className="gap-2 text-lg px-8"
                >
                  <ShoppingBag className="w-5 h-5" />
                  Explore Products
                </Button>
              </div>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-2 gap-4">
              {randomProducts.map((product, idx) => (
                <Card
                  key={idx}
                  onClick={() => navigate("/products")}
                  className="p-5 hover:shadow-lg transition-all duration-300 cursor-pointer group"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className="aspect-square bg-muted rounded-lg mb-4 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                    <ShoppingBag className="w-12 h-12 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <h3 className="font-semibold mb-1">{product.name}</h3>
                  <div className="mt-3 flex justify-between">
                    <span className="text-primary font-bold">${product.price}</span>
                    <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                      Stock: {product.stock}
                    </span>
                  </div>
                </Card>
              ))}
            </div>

          </div>
        </div>
      </section>

      {user?.role === "admin" ? (
        <section id="chat-section" className="py-20 scroll-mt-20">
          <div className="container mx-auto px-4 max-w-7xl">

            {/* Header */}
            <div className="text-center mb-10">
              <h2 className="text-4xl font-bold mb-3">Chat & Analyze</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Ask questions in natural language and watch your data come to life with interactive charts.
              </p>
            </div>

            {/* Category strip */}
            <div className="flex flex-wrap justify-between items-center mb-8 gap-4 bg-muted/40 rounded-lg p-4">

              <div>
                <span className="font-semibold text-sm uppercase tracking-wide">
                  Category:
                </span>
                <span className="ml-2 px-3 py-1 text-sm rounded-full bg-primary text-primary-foreground">
                  General Query
                </span>
              </div>

              <div className="text-lg font-semibold">
                Business Data Analysis
              </div>

              <div className="flex gap-2">
                <Button size="sm">New Chart</Button>
                <Button variant="outline" size="sm">Previous</Button>
                <Button variant="outline" size="sm">Agent Shopper</Button>
              </div>

              <div className="text-green-600 font-semibold">
                ● Online • Ready to help
              </div>

            </div>

            {/* Quick Actions */}
            <div className="mb-10">
              <p className="font-semibold mb-3">Quick actions:</p>
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" size="sm">Show sales last 7 days</Button>
                <Button variant="outline" size="sm">Revenue by category</Button>
                <Button variant="outline" size="sm">Compare Sneakers and Loafers</Button>
                <Button variant="outline" size="sm">Forecast next 7 days</Button>
                <Button variant="outline" size="sm">Analyze business data</Button>
              </div>
            </div>

            {/* ✅ Vertical Layout */}
            <div className="flex flex-col gap-6">

              <div className="h-[700px]">
                <ChatInterface onChartUpdate={handleChartUpdate} />
              </div>

              <div className="h-[700px]">
                <ChartPanel
                  chartType={chartType}
                  chartData={chartData}
                  onChartTypeChange={setChartType}
                />
              </div>

            </div>

          </div>
        </section>
      ) : (
        <div className="py-20">
          <div className="container mx-auto px-4 max-w-7xl">

            <div className="flex flex-col gap-6 text-center">

              {/* Chat always visible */}
              <div className="h-[700px]">
                <ChatInterface onChartUpdate={handleChartUpdate} />
              </div>

              {/* Orders section below */}
              <div className="h-[350px] flex flex-col items-center justify-center bg-muted/40 rounded-lg">
                <h2 className="text-3xl font-bold mb-4">
                  Your Orders
                </h2>
                <p className="text-gray-600 mb-6">
                  Track your purchases easily
                </p>
                <Button size="lg" onClick={() => navigate("/my-orders")}>
                  View My Orders
                </Button>
              </div>

            </div>

          </div>
        </div>
      )}





      {/* Footer */}
      <footer className="border-t py-12 mt-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-semibold">Agent Shoper</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 Agent Shoper. Your intelligent shopping companion.
            </p>
            <div className="flex gap-6 text-sm">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                Privacy
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                Terms
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
