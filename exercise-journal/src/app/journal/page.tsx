import React from "react";
import NavBar from "../../components/NavBar";

export default function HistoryPage() {
  return (
    <>
      <NavBar />
      <main className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Journal</h1>
        <p>Here you can view past workout entries.</p>
      </main>
    </>
  );
}
