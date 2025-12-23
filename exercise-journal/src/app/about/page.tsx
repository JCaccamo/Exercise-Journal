"use client";
import React from "react";
import AuthNav from "../../components/AuthNav";

export default function AboutPage() {
  return (
    <>
      <AuthNav />
      <main className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">About</h1>
        <p>This is a simple exercise journal app built with Next.js.</p>
      </main>
    </>
  );
}
