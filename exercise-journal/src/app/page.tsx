"use client";
import React from "react";
import AuthNav from "../components/AuthNav";

export default function HomePage() {
  return (
    <>
      <AuthNav />
      <main className="container mx-auto p-4">
        <h1 className="text-3xl font-bold mb-4">Welcome to Your Exercise Journal</h1>
        <p className="mb-6">
          Track your workouts, monitor your progress, and stay motivated!
        </p>
      </main>
    </>
  );
}
