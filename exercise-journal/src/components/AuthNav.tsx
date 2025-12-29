"use client";
import React from "react";
import { useTheme } from "../app/ThemeProvider";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function AuthNav() {
  const { data: session, status } = useSession();
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="bg-gray-800 p-4 mb-6">
      <div className="flex justify-between items-center">
        <ul className="flex space-x-4">
          <li>
            <Link href="/" className="text-white hover:text-gray-300 font-semibold">Home</Link>
          </li>
          {session && (
            <>
              <li>
                <Link href="/log" className="text-white hover:text-gray-300 font-semibold">Log Workout</Link>
              </li>
              <li>
                <Link href="/journal" className="text-white hover:text-gray-300 font-semibold">Journal</Link>
              </li>
              <li>
                <Link href="/templates" className="text-white hover:text-gray-300 font-semibold">Templates</Link>
              </li>
              <li>
                <Link href="/account" className="text-white hover:text-gray-300 font-semibold">Account</Link>
              </li>
            </>
          )}
          <li>
            <Link href="/about" className="text-white hover:text-gray-300 font-semibold">About</Link>
          </li>
        </ul>
        <div className="flex space-x-2 items-center">
          <button
            onClick={toggleTheme}
            className="bg-gray-700 text-white px-3 py-1 rounded hover:bg-gray-600 font-semibold"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? "🌙 Dark" : "☀️ Light"}
          </button>
          {!session ? (
            <>
              <Link href="/signup">
                <button className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 font-semibold">Sign Up</button>
              </Link>
              <Link href="/login">
                <button className="bg-gray-700 text-white px-3 py-1 rounded hover:bg-gray-600 font-semibold">Log In</button>
              </Link>
            </>
          ) : (
            <button onClick={() => signOut({ callbackUrl: "/" })} className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 font-semibold">Log Out</button>
          )}
        </div>
      </div>
    </nav>
  );
}
