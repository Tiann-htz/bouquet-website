"use client";
import { useEffect } from "react";
import { diagAlert } from "@/lib/viewDiag";

// Last safety net: used when even the root layout fails. Plain styles only (globals.css may not be there).
export default function GlobalError({ error }) {
  useEffect(() => {
    diagAlert(`App crashed: ${error?.message || error}`);
  }, [error]);
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24, textAlign: "center", background: "#fff7f5", fontFamily: "system-ui, sans-serif" }}>
        <p style={{ fontSize: 18 }}>Something went wrong while opening this page.</p>
        <button type="button" onClick={() => location.reload()} style={{ border: 0, borderRadius: 999, padding: "12px 24px", background: "#e11d48", color: "#fff", fontWeight: 600 }}>
          Reload the page
        </button>
      </body>
    </html>
  );
}
