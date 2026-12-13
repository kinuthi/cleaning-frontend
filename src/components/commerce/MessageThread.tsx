"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface Msg {
  id: string;
  body: string;
  masked: boolean;
  mine: boolean;
  senderName?: string;
  createdAt: string;
}

/** Chat between customer and vendor about one booking or order. Contacts are masked until paid. */
export function MessageThread({ type, id, canSend = true, locked = false }: { type: "booking" | "order"; id: string; canSend?: boolean; locked?: boolean }) {
  const { token } = useAuth();
  const [messages, setMessages] = useState<Msg[] | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    api<{ results: Msg[] }>(`/messages/${type}/${id}`, { token })
      .then(({ results }) => setMessages(results))
      .catch((e: Error) => setError(e.message));
  }, [type, id, token]);

  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => end.current?.scrollIntoView({ block: "nearest" }), [messages?.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setError("");
    try {
      const { message } = await api<{ message: Msg }>(`/messages/${type}/${id}`, { method: "POST", token, body: { body: text } });
      setMessages((m) => [...(m ?? []), message]);
      setText("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-medium tracking-wide text-slate-500 uppercase">Messages</h2>
      <div className="mt-3 max-h-80 space-y-2 overflow-y-auto">
        {messages === null && <p className="text-sm text-slate-500">Loading…</p>}
        {messages?.length === 0 && <p className="text-sm text-slate-500">No messages yet.</p>}
        {messages?.map((m) => (
          <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.mine ? "bg-navy-700 text-white" : "bg-slate-100 text-slate-900"}`}>
              {!m.mine && m.senderName && <p className="text-xs font-medium opacity-70">{m.senderName}</p>}
              <p className="whitespace-pre-line break-words">{m.body}</p>
              <p className="mt-0.5 text-[10px] opacity-60">
                {new Date(m.createdAt).toLocaleString("en-KE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                {m.masked ? " · contact details hidden" : ""}
              </p>
            </div>
          </div>
        ))}
        <div ref={end} />
      </div>
      {canSend && (
        <form onSubmit={send} className="mt-3 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={2000}
            placeholder="Write a message…"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-navy-500"
          />
          <button disabled={busy || !text.trim()} className="rounded-lg bg-navy-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
            Send
          </button>
        </form>
      )}
      {locked && <p className="mt-2 text-xs text-slate-500">Phone numbers and emails are hidden until payment is made.</p>}
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </section>
  );
}
