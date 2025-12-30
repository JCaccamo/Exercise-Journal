"use client";
import React, { useState } from "react";
import { useSession} from "next-auth/react";
import { useRouter } from "next/navigation";
import AuthNav from "../../components/AuthNav";
import { signOut } from "next-auth/react";

export default function AccountPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    } else if (session?.user?.email && email === "") {
      setEmail(session.user.email);
    }
  }, [status, session, router]);

  if (status === "loading") return <div>Loading...</div>;
  if (!session) return null;

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/account", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update account");
      setMessage("Account updated successfully.");
      setPassword("");
      setEmail(email);
      // If the email or password was changed, sign out to force session refresh
      if (email !== session?.user?.email || password) {
        setTimeout(() => signOut({ callbackUrl: "/login" }), 1500);
      }
    } catch (err: any) {
      setError(err.message || "Failed to update account");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete your account? This cannot be undone.")) return;
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/account", {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete account");
      }
      setMessage("Account deleted. Redirecting...");
      setTimeout(() => signOut({ callbackUrl: "/" }), 1200);
    } catch (err: any) {
      setError(err.message || "Failed to delete account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthNav />
      <main
        className="container mx-auto p-4 max-w-md"
        style={{ background: 'var(--background)', color: 'var(--foreground)' }}
      >
        <h1 className="text-2xl font-bold mb-4">Account</h1>
        <div
          className="mb-4 p-3 rounded text-sm"
          style={{ background: 'var(--accent)', color: 'var(--foreground)' }}
        >
          For your security, you will be required to log in again after updating your email and/or password.
        </div>
        <form
          onSubmit={handleUpdate}
          className="space-y-4 p-4 rounded shadow"
          style={{ background: 'var(--card)', color: 'var(--foreground)', border: '1px solid var(--border)' }}
        >
          <div>
            <label className="block mb-1 font-medium">Email</label>
            <input
              type="email"
              className="w-full border rounded px-2 py-1"
              style={{ background: 'var(--background)', color: 'var(--foreground)', borderColor: 'var(--border)' }}
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">New Password</label>
            <input
              type="password"
              className="w-full border rounded px-2 py-1"
              style={{ background: 'var(--background)', color: 'var(--foreground)', borderColor: 'var(--border)' }}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Leave blank to keep current password"
            />
          </div>
          <button
            type="submit"
            className="w-full text-white py-2 rounded font-semibold"
            style={{ background: 'var(--primary)' }}
            onMouseOver={e => (e.currentTarget.style.background = 'var(--primary-hover)')}
            onMouseOut={e => (e.currentTarget.style.background = 'var(--primary)')}
            disabled={loading}
          >
            Update
          </button>
        </form>
        <button
          className="w-full mt-4 text-white py-2 rounded font-semibold"
          style={{ background: 'var(--danger)' }}
          onMouseOver={e => (e.currentTarget.style.background = 'var(--danger-hover)')}
          onMouseOut={e => (e.currentTarget.style.background = 'var(--danger)')}
          onClick={handleDelete}
          disabled={loading}
        >
          Delete Account
        </button>
        {message && <div className="mt-4" style={{ color: 'var(--secondary)' }}>{message}</div>}
        {error && <div className="mt-4" style={{ color: 'var(--danger)' }}>{error}</div>}
      </main>
    </>
  );
}
