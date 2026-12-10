"use client";

import { useState } from "react";
import Button3D from "@/components/Button3D";

const FIELD =
  "w-full border border-rose-200 bg-white px-4 py-2.5 text-[0.95rem] text-rose-950 outline-none placeholder:text-rose-900/40 focus:border-rose-400 focus:ring-2 focus:ring-rose-200";

// Opens the visitor's mail app with the message filled in. No server or database needed.
export default function ContactForm({ email }) {
  const [status, setStatus] = useState("idle"); // idle | sent | missing

  function onSubmit(e) {
    e.preventDefault();
    if (!email) {
      setStatus("missing");
      return;
    }
    const d = new FormData(e.currentTarget);
    const subject = encodeURIComponent(`Message from ${d.get("name")}`);
    const body = encodeURIComponent(`${d.get("message")}\n\nFrom: ${d.get("name")} (${d.get("email")})`);
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    setStatus("sent");
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-4 rounded-[1.75rem] bg-white/90 p-6 shadow-[0_6px_0_#f9c5d8] ring-1 ring-rose-200/80 sm:p-8"
    >
      <h3 className="font-[family-name:var(--font-ui)] text-2xl font-semibold text-rose-950">Send us a Message</h3>

      <label className="flex flex-col gap-1.5 text-sm font-semibold text-rose-950">
        Name
        <input name="name" required autoComplete="name" className={`${FIELD} rounded-full`} placeholder="Your Name" />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-rose-950">
        Email Address
        <input name="email" type="email" required autoComplete="email" className={`${FIELD} rounded-full`} placeholder="your@email.com" />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-rose-950">
        Message / Feedback
        <textarea
          name="message"
          required
          rows={4}
          className={`${FIELD} resize-none rounded-2xl`}
          placeholder="Tell us what's on your mind..."
        />
      </label>

      <Button3D type="submit" size="lg" className="mt-2 w-full">
        <svg viewBox="0 0 24 24" className="mr-2 h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 2 11 13" />
          <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
        </svg>
        Send Message
      </Button3D>

      {status === "sent" && (
        <p className="text-sm text-rose-900/70" role="status">
          Your mail app should open with the message ready. Press send there to finish.
        </p>
      )}
      {status === "missing" && (
        <p className="text-sm text-rose-700" role="status">
          The contact email is not set yet.
        </p>
      )}
    </form>
  );
}
