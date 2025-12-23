import React from "react";
import NavBar from "../../components/NavBar";

export default function LoginPage() {
  return (
    <>
      <NavBar />
      <main className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Log In</h1>
        <form className="max-w-md mx-auto bg-white p-6 rounded shadow">
          <label className="block mb-2 font-semibold text-gray-900">Email</label>
          <input type="email" className="w-full mb-4 p-2 border rounded text-gray-900" placeholder="Enter your email" />
          <label className="block mb-2 font-semibold text-gray-900">Password</label>
          <input type="password" className="w-full mb-4 p-2 border rounded text-gray-900" placeholder="Enter your password" />
          <button type="submit" className="bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-800 font-semibold w-full">Log In</button>
        </form>
      </main>
    </>
  );
}
