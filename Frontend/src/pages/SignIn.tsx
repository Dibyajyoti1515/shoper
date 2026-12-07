import { useState } from "react";
import axios from "axios";
import { useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import api from "@/config/api";

const SignIn = () => {
    const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
  });

  const [message, setMessage] = useState("");

  const registerMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/users", form);
      return res.data;
    },
    onSuccess: (data) => {
        setMessage("✅ Account created successfully!");
        localStorage.setItem("logged_user", JSON.stringify(data));

        navigate("/");
    },
    onError: () => {
      setMessage("❌ Failed to create account");
    },
  });

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    if (!form.name || !form.email || !form.password) {
      setMessage("Please fill in all fields");
      return;
    }
    registerMutation.mutate();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="p-8 w-full max-w-md shadow-lg">
        <h1 className="text-3xl font-bold mb-6 text-center">Create Account</h1>

        {/* Name */}
        <label htmlFor="name" className="text-sm font-medium mb-1 block">
          Full Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          placeholder="Enter your name"
          value={form.name}
          onChange={handleChange}
          className="w-full border px-3 py-2 rounded mb-4 bg-background"
        />

        {/* Email */}
        <label htmlFor="email" className="text-sm font-medium mb-1 block">
          Email Address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          placeholder="your@email.com"
          value={form.email}
          onChange={handleChange}
          className="w-full border px-3 py-2 rounded mb-4 bg-background"
        />

        {/* Password */}
        <label htmlFor="password" className="text-sm font-medium mb-1 block">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          placeholder="Create a password"
          value={form.password}
          onChange={handleChange}
          className="w-full border px-3 py-2 rounded mb-4 bg-background"
        />

        {/* Role (optional) */}
        <label htmlFor="role" className="text-sm font-medium mb-1 block">
          Role
        </label>
        <select
          id="role"
          name="role"
          value={form.role}
          onChange={handleChange}
          className="w-full border px-3 py-2 rounded mb-6 bg-background"
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>

        {/* Submit */}
        <Button
          className="w-full py-2 text-lg"
          onClick={handleSubmit}
          disabled={registerMutation.isPending}
        >
          {registerMutation.isPending ? "Creating..." : "Sign Up"}
        </Button>

        {message && (
          <p className="mt-4 text-center text-sm font-medium">{message}</p>
        )}
      </Card>
    </div>
  );
};

export default SignIn;
