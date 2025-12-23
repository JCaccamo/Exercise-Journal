import Link from "next/link";
import React from "react";

export default function NavBar() {
  return (
    <nav className="bg-gray-800 p-4 mb-6">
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
    </nav>
  );
}
