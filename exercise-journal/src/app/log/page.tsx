import React from "react";
import NavBar from "../../components/NavBar";

export default function LogExercisePage() {
  return (
    <>
      <NavBar />
      <main className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Log Workout</h1>
        <p>Here you can log a new workout entry.</p>
      </main>
    </>
  );
}
