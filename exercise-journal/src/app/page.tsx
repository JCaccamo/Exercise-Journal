import React from "react";
import NavBar from "../components/NavBar";

export default function HomePage() {
  return (
    <>
      <NavBar />
      <main className="container mx-auto p-4">
        <h1 className="text-3xl font-bold mb-4">Welcome to Your Exercise Journal</h1>
        <p className="mb-6">
          Track your workouts, monitor your progress, and stay motivated!
        </p>
      </main>
    </>
  );
}
