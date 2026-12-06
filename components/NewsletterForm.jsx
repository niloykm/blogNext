"use client";

import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setStatus("error");
      setMessage("Enter an email address to subscribe.");
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        setStatus("error");
        setMessage(
          data.msg || "Unable to subscribe right now. Please try again later."
        );
        return;
      }

      setStatus("success");
      setMessage(data.msg || "Subscribed to new engineering notes.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error while subscribing. Please try again.");
    }
  }

  return (
    <div className="max-w-md">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 sm:flex-row sm:items-center"
        noValidate
      >
        <label htmlFor="newsletter-email" className="sr-only">
          Email address for new article updates
        </label>
        <input
          id="newsletter-email"
          type="email"
          name="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== "idle") {
              setStatus("idle");
              setMessage("");
            }
          }}
          placeholder="you@domain.com"
          autoComplete="email"
          className="h-10 w-full rounded-lg border border-border-strong bg-surface px-3.5 text-sm text-ink placeholder:text-ink-muted transition-colors duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 sm:w-auto sm:flex-1"
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-ink px-4 text-sm font-medium text-bg transition-colors duration-200 hover:bg-accent hover:text-white disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          {status === "success" ? (
            <>
              <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Subscribed</span>
            </>
          ) : (
            <>
              <span>{status === "submitting" ? "Joining…" : "Subscribe"}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </>
          )}
        </button>
      </form>
      {message ? (
        <p
          role="status"
          className={`mt-2 text-xs ${
            status === "error" ? "text-red-600 dark:text-red-400" : "text-ink-secondary"
          }`}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
