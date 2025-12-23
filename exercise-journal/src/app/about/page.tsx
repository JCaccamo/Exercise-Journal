import React from "react";
import NavBar from "../../components/NavBar";

export default function AboutPage() {
  return (
    <>
      <NavBar />
      <main className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">About</h1>
        <p>This is a simple exercise journal app built with Next.js.</p>
      </main>
    </>
  );
}
