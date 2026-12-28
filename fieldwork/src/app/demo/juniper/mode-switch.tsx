"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ModeSwitch({ mode }: { mode: "flawed" | "fixed" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function set(next: "flawed" | "fixed") {
    setBusy(true);
    await fetch("/api/demo/juniper/mode", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: next }),
    });
    router.refresh();
    setBusy(false);
  }

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Demo chatbot mode">
      <span>
        Chatbot mode: <strong data-testid="bot-mode">{mode === "flawed" ? "Flawed" : "Fixed"}</strong>
      </span>
      <button type="button" className="btn btn-small border-paper text-paper hover:bg-paper hover:text-ink disabled:hover:bg-transparent disabled:hover:text-paper" disabled={busy || mode === "flawed"} onClick={() => set("flawed")}>
        Use flawed bot
      </button>
      <button type="button" className="btn btn-small border-paper text-paper hover:bg-paper hover:text-ink disabled:hover:bg-transparent disabled:hover:text-paper" disabled={busy || mode === "fixed"} onClick={() => set("fixed")}>
        Use fixed bot
      </button>
    </div>
  );
}
