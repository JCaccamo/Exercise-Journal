"use client";
import React from "react";
import { useTheme } from "../app/ThemeProvider";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function AuthNav() {
  const { data: session, status } = useSession();
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="px-8 py-4 mb-6 sticky top-0 z-50" style={{ background: 'var(--primary)', boxShadow: '0 2px 8px 0 rgba(0,0,0,0.08)' }}>
      <div className="flex justify-between items-center">
        <ul className="flex space-x-8">
          <li>
            <Link href="/" className="font-semibold" style={{ color: 'var(--foreground)' }}>Home</Link>
          </li>
          {session && (
            <>
              <li>
                <Link href="/log" className="font-semibold" style={{ color: 'var(--foreground)' }}>Log Workout</Link>
              </li>
              <li>
                <Link href="/journal" className="font-semibold" style={{ color: 'var(--foreground)' }}>Journal</Link>
              </li>
              <li>
                <Link href="/templates" className="font-semibold" style={{ color: 'var(--foreground)' }}>Templates</Link>
              </li>
              <li>
                <Link href="/account" className="font-semibold" style={{ color: 'var(--foreground)' }}>Account</Link>
              </li>
            </>
          )}
          <li>
            <Link href="/about" className="font-semibold" style={{ color: 'var(--foreground)' }}>About</Link>
          </li>
        </ul>
        <div className="flex space-x-2 items-center">
          <button
            onClick={toggleTheme}
            className="px-3 py-1 rounded font-semibold mr-4"
            style={{ background: 'var(--primary-hover)', color: 'var(--foreground)' }}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? "🌙 Dark" : "☀️ Light"}
          </button>
          {!session ? (
            <>
              <Link href="/signup">
                <button
                  className="px-3 py-1 rounded font-semibold"
                  style={{ background: 'var(--primary)', color: 'var(--foreground)' }}
                  onMouseOver={e => (e.currentTarget.style.background = 'var(--primary-hover)')}
                  onMouseOut={e => (e.currentTarget.style.background = 'var(--primary)')}
                >
                  Sign Up
                </button>
              </Link>
              <Link href="/login">
                <button
                  className="px-3 py-1 rounded font-semibold"
                  style={{ background: 'var(--primary)', color: 'var(--foreground)' }}
                  onMouseOver={e => (e.currentTarget.style.background = 'var(--primary-hover)')}
                  onMouseOut={e => (e.currentTarget.style.background = 'var(--primary)')}
                >
                  Log In
                </button>
              </Link>
            </>
          ) : (
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="px-3 py-1 rounded font-semibold"
              style={{ background: 'var(--danger)', color: '#fff' }}
              onMouseOver={e => (e.currentTarget.style.background = 'var(--danger-hover)')}
              onMouseOut={e => (e.currentTarget.style.background = 'var(--danger)')}
            >
              Log Out
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
