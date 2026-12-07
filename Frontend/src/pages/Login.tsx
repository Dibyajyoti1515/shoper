import { useState } from "react";
import axios from "axios";
import { useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import api from "@/config/api";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const loginMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/users/login", {
        email,
        password,
      });
      return res.data;
    },
    onSuccess: (data) => {
      setMessage("✅ Login Successful!");
      
      localStorage.setItem("logged_user", JSON.stringify(data.user));

      navigate("/");
    },
    onError: (err: any) => {
      if (err.response?.status === 404) {
        setMessage("❌ User not found");
      } else if (err.response?.status === 401) {
        setMessage("❌ Incorrect password");
      } else {
        setMessage("❌ Something went wrong");
      }
    },
  });

  const handleLogin = () => {
    if (!email || !password) {
      setMessage("Please enter email & password");
      return;
    }

    loginMutation.mutate();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="p-8 w-full max-w-md shadow-lg">
        <h1 className="text-3xl font-bold mb-6 text-center">Login</h1>

        {/* EMAIL */}
        <label htmlFor="email" className="text-sm font-medium mb-1 block">
          Email
        </label>
        <input
          id="email"
          type="email"
          placeholder="Enter email"
          className="w-full border rounded px-3 py-2 mb-4 bg-background"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* PASSWORD */}
        <label htmlFor="password" className="text-sm font-medium mb-1 block">
          Password
        </label>
        <input
          id="password"
          type="password"
          placeholder="Enter password"
          className="w-full border rounded px-3 py-2 mb-6 bg-background"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* LOGIN BUTTON */}
        <Button
          className="w-full py-2 text-lg"
          onClick={handleLogin}
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending ? "Logging in..." : "Login"}
        </Button>

        {message && (
          <p className="text-center mt-4 text-sm font-medium">{message}</p>
        )}
      </Card>
    </div>
  );
};

export default Login;
