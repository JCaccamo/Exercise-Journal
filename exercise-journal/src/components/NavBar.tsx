
import Link from "next/link";
import React from "react";
import { useTheme } from "../app/ThemeProvider";

export default function NavBar() {
  const { theme, toggleTheme } = useTheme();
  return (
    <nav className="bg-gray-800 p-4 mb-6">
      <div className="flex justify-between items-center">
        <ul className="flex space-x-4">
          <li>
            <Link href="/" className="text-white hover:text-gray-300 font-semibold">Home</Link>
          </li>
          <li>
            <Link href="/log" className="text-white hover:text-gray-300 font-semibold">Log Workout</Link>
          </li>
          <li>
            <Link href="/journal" className="text-white hover:text-gray-300 font-semibold">Journal</Link>
          </li>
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
          <Link href="/signup">
            <button className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 font-semibold">Sign Up</button>
          </Link>
          <Link href="/login">
            <button className="bg-gray-700 text-white px-3 py-1 rounded hover:bg-gray-600 font-semibold">Log In</button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
