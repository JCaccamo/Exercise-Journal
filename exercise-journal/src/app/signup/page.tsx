"use client";
import React from "react";
import AuthNav from "../../components/AuthNav";

export default function SignupPage() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign up failed");
      } else {
        setSuccess("Sign up successful! You can now log in.");
        setEmail("");
        setPassword("");
      }
    } catch (err) {
      setError("Sign up failed");
    }
  }

  return (
    <>
      <AuthNav />
      <main className="container mx-auto p-4" style={{ background: 'var(--background)', color: 'var(--foreground)' }}>
        <h1 className="text-2xl font-bold mb-4">Sign Up</h1>
        <form className="max-w-md mx-auto p-6 rounded shadow" style={{ background: 'var(--card)', color: 'var(--foreground)', border: '1px solid var(--border)' }} onSubmit={handleSubmit}>
          <label className="block mb-2 font-semibold">Email</label>
          <input
            type="email"
            className="w-full mb-4 p-2 border rounded"
            style={{ background: 'var(--background)', color: 'var(--foreground)', borderColor: 'var(--border)' }}
            placeholder="Enter your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <label className="block mb-2 font-semibold">Password</label>
          <input
            type="password"
            className="w-full mb-4 p-2 border rounded"
            style={{ background: 'var(--background)', color: 'var(--foreground)', borderColor: 'var(--border)' }}
            placeholder="Enter your password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <button
            type="submit"
            className="text-white px-4 py-2 rounded font-semibold w-full"
            style={{ background: 'var(--primary)' }}
            onMouseOver={e => (e.currentTarget.style.background = 'var(--primary-hover)')}
            onMouseOut={e => (e.currentTarget.style.background = 'var(--primary)')}
          >
            Sign Up
          </button>
          {error && <p style={{ color: 'var(--danger)' }} className="mt-4">{error}</p>}
          {success && <p style={{ color: 'var(--secondary)' }} className="mt-4">{success}</p>}
        </form>
      </main>
    </>
  );
}
