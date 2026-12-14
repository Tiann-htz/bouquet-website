"use client";
import { useEffect } from "react";
import { diagAlert } from "@/lib/viewDiag";

// Without this, any error while the page runs makes the whole screen white. Now the visitor gets a message and a button,
// and the real error text is shown in the diagnostics toast (lib/viewDiag.js).
export default function Error({ error, reset }) {
  useEffect(() => {
    diagAlert(`React crashed: ${error?.message || error}`);
  }, [error]);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center" style={{ background: "#fff7f5" }}>
      <p className="text-lg">Something went wrong while opening this page.</p>
      <button type="button" onClick={() => reset()} className="rounded-full bg-rose-600 px-6 py-3 font-semibold text-white">
        Try again
      </button>
      <button type="button" onClick={() => location.reload()} className="text-sm text-rose-800 underline">
        Reload the page
      </button>
    </main>
  );
}
