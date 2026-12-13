import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const INPUT =
  "w-full bg-[#3d1598] px-5 py-4 text-sm placeholder:text-white/50 outline-none focus:ring-2 focus:ring-yellow-400";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = (location.state as { from?: string })?.from || "/";

  // Connect your OAuth flow here
  const handleSocial = (provider: string) =>
    setError(`${provider} sign-in is not available yet.`);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(username || email.split("@")[0], email, password);
      } else {
        await login(email, password);
      }
      navigate(redirectTo, { replace: true });
    } catch {
      setError(
        isRegister
          ? "Could not create the account. Please try again."
          : "Could not sign in. Check your email and password.",
      );
      setSubmitting(false);
    }
  };

  return (
    <>
      <h1 className="text-xl font-black">
        {isRegister ? "Create account" : "Sign in"}
      </h1>
      <p className="text-xs font-bold text-white/60 mb-7">
        {isRegister ? "Already have an account? " : "New user? "}
        <Link
          to={isRegister ? "/login" : "/register"}
          state={location.state}
          className="text-yellow-400 hover:underline"
        >
          {isRegister ? "Sign in" : "Create an account"}
        </Link>
      </p>

      <div className="flex items-center gap-2 my-6 text-xs text-white/30">
        <span className="h-px flex-1 bg-white/15" />
        or
        <span className="h-px flex-1 bg-white/15" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {isRegister && (
          <input
            type="text"
            required
            aria-label="Username"
            placeholder="Username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={INPUT}
          />
        )}
        <input
          type="email"
          required
          aria-label="Email"
          placeholder="Email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={INPUT}
        />
        <input
          type="password"
          required
          aria-label="Password"
          placeholder="Password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={INPUT}
        />
        {error && (
          <p role="alert" className="text-xs text-rose-300">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full !mt-6 h-9 bg-yellow-400 hover:bg-yellow-300 text-black text-sm font-bold cursor-pointer disabled:opacity-60"
        >
          {isRegister ? "Create account" : "Sign in"}
        </button>
      </form>
    </>
  );
}
