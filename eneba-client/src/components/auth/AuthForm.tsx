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
    } catch (err) {
      const message = (err as Error).message;
      const json = message.match(/\{.*\}/)?.[0];
      setError(json ? JSON.parse(json).error : message);
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="mb-[25px]">
        <p className="text-[21px] font-black">
          {isRegister ? "Sukurti paskyra" : "Prisijungti"}
        </p>
        <p className="text-xs font-bold text-white/60 mb-7">
          {isRegister ? "Jau turi paskyra? " : "Naujas vartotojas? "}
          <Link
            to={isRegister ? "/login" : "/register"}
            state={location.state}
            className="text-yellow-400 hover:underline"
          >
            {isRegister ? "Prisijungti" : "Sukurti paskyra"}
          </Link>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {isRegister && (
          <input
            type="text"
            required
            aria-label="Username"
            placeholder="Vartotojo vardas"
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
          placeholder="El. paštas"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={INPUT}
        />
        <input
          type="password"
          required
          minLength={isRegister ? 8 : undefined}
          aria-label="Password"
          placeholder="Slaptažodis"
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
          className="w-full !mt-6 h-9 bg-[#fad318] hover:bg-[#f5a623] text-black text-sm font-bold cursor-pointer disabled:opacity-60"
        >
          {isRegister ? "Sukurti paskyra" : "Prisijungti"}
        </button>
      </form>
    </>
  );
}
