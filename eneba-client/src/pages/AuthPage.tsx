import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = (location.state as { from?: string })?.from || "/";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegister) {
      await register(username || email.split("@")[0], email, password);
    } else {
      await login(email, password);
    }
    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="max-w-md mx-auto bg-eneba-surface border border-white/15 rounded-xl p-8 mt-8">
      <h1 className="text-2xl font-black mb-1">
        {isRegister ? "Create Account" : "Sign In"}
      </h1>
      <p className="text-xs text-white/60 mb-6">
        Sign in to complete checkout and access your purchased digital keys.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegister && (
          <div>
            <label className="block text-xs font-bold uppercase text-white/70 mb-1">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-eneba-bg border border-white/20 rounded px-3 py-2 text-sm"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-bold uppercase text-white/70 mb-1">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="gamer@example.com"
            className="w-full bg-eneba-bg border border-white/20 rounded px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-white/70 mb-1">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-eneba-bg border border-white/20 rounded px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-eneba-accent hover:bg-eneba-accent-hover text-eneba-bg font-extrabold py-2.5 rounded-md transition cursor-pointer"
        >
          {isRegister ? "Register & Continue" : "Sign In"}
        </button>
      </form>

      <button
        onClick={() => setIsRegister(!isRegister)}
        className="w-full text-center text-xs text-eneba-accent hover:underline mt-4"
      >
        {isRegister
          ? "Already have an account? Sign in"
          : "Don't have an account? Create one"}
      </button>
    </div>
  );
}
