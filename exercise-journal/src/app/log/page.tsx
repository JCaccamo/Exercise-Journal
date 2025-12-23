"use client";
import React from "react";
import AuthNav from "../../components/AuthNav";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LogExercisePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);
  if (status === "loading") return <div>Loading...</div>;
  if (!session) return null;
  return (
    <>
      <AuthNav />
      <main className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Log Workout</h1>
        <p>Here you can log a new workout entry.</p>
      </main>
    </>
  );
}
