"use client";

import { useRef, useState } from "react";

type Line = { from: "you" | "bot"; text: string };

/** The demo chat widget. The data attribute is how Fieldwork's crawler recognizes it. */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([{ from: "bot", text: "Hi! Ask me about our hours, prices, delivery or refunds." }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const message = text.trim();
    if (!message || busy) return;
    setText("");
    setBusy(true);
    setLines((l) => [...l, { from: "you", text: message }]);
    let reply = "Sorry, something went wrong. Please try again.";
    try {
      const res = await fetch("/api/demo/juniper/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = (await res.json()) as { reply?: string };
      if (data.reply) reply = data.reply;
    } catch {
      // keep the default reply
    }
    setLines((l) => [...l, { from: "bot", text: reply }]);
    setBusy(false);
    requestAnimationFrame(() => logRef.current?.scrollTo({ top: logRef.current.scrollHeight }));
  }

  return (
    <div data-fieldwork-demo-bot="juniper" className="fixed bottom-4 right-4 z-10 flex max-w-[calc(100vw-2rem)] flex-col items-end">
      {open ? (
        <section aria-label="Chat with Juniper Bakehouse" className="mb-2 flex w-80 max-w-full flex-col overflow-hidden rounded-[22px] bg-white shadow-[0_30px_60px_-20px_rgba(74,29,15,0.55)]">
          <div className="flex items-center justify-between border-b border-hairline px-3 py-2">
            <p className="font-medium">Chat with us</p>
            <button type="button" className="btn btn-small" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
          <div ref={logRef} className="max-h-72 space-y-2 overflow-y-auto px-3 py-3 text-sm" aria-live="polite" data-testid="chat-log">
            {lines.map((l, i) => (
              <p key={i} className={l.from === "you" ? "ml-8 rounded-2xl rounded-br-sm bg-ink px-3.5 py-2.5 text-paper" : "mr-8 rounded-2xl rounded-bl-sm bg-paper px-3.5 py-2.5"}>
                {l.text}
              </p>
            ))}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-hairline p-2">
            <label className="sr-only" htmlFor="juniper-chat-input">
              Your message
            </label>
            <input id="juniper-chat-input" className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a question" maxLength={500} />
            <button className="btn btn-primary shrink-0" type="submit" disabled={busy}>
              Send
            </button>
          </form>
        </section>
      ) : null}
      <button type="button" className="btn btn-primary" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {open ? "Hide chat" : "Chat with us"}
      </button>
    </div>
  );
}
