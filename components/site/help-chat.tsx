"use client";

// The help chat (15 Dec 2026): a button on the help pages that opens the in2min2
// helper (Anthropic's Haiku, answering only from the help library; see
// lib/ai/help-chat.ts). It shows only when the Worker setting HELP_CHAT is "on".
// "Talk to a person" opens /contact with the question and the helper's answer
// already written in, so the owner sees the context in /admin. Nothing said here
// is kept on our side, and the chat is forgotten when the page is closed.

import { usePathname } from "next/navigation";
import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import AppLink from "@/components/site/app-link";

const MARK = "[[PERSON]]";
export const HANDOVER_KEY = "in2min2.handover";
type Turn = { role: "user" | "assistant"; text: string; person?: boolean };

// The window's own words. On the Nepali pages (/ne...) the chat is in Nepali; the answers come from the Nepali help articles.
const WORDS = {
  en: {
    starters: ["How do I send my invitation?", "How much does it cost?", "How do guests add photos?"],
    nudge: "Questions? Ask me.", fab: "Ask AI", fabLabel: "Ask the in2min2 helper", dialog: "in2min2 helper", title: "in2min2 helper", close: "Close the helper", hideNudge: "Hide this",
    hello: "Hello! I’m the in2min2 helper, an AI. Ask me how to do something. I can’t see your account.", thinking: "Thinking…", writing: "Writing",
    person: "Talk to a person", placeholder: "Type your question", questionLabel: "Your question", send: "Send",
    foot: "AI can be wrong. Please don’t type passwords or personal details.",
    failed: "That didn’t send. Please check your signal and try again, or talk to a person.", stopped: "The answer stopped part-way. Please try again, or talk to a person.",
    contact: "/contact",
  },
  ne: {
    starters: ["निमन्त्रणा कसरी पठाउने?", "यसको मूल्य कति पर्छ?", "पाहुनाले फोटो कसरी थप्छन्?"],
    nudge: "प्रश्न छ? मलाई सोध्नुहोस्।", fab: "AI लाई सोध्नुहोस्", fabLabel: "in2min2 सहयोगीलाई सोध्नुहोस्", dialog: "in2min2 सहयोगी", title: "in2min2 सहयोगी", close: "सहयोगी बन्द गर्नुहोस्", hideNudge: "यो लुकाउनुहोस्",
    hello: "नमस्ते! म in2min2 सहयोगी हुँ, एक AI। कुनै काम कसरी गर्ने भनेर मलाई सोध्नुहोस्। म तपाईंको खाता देख्न सक्दिनँ।", thinking: "सोच्दै छु…", writing: "लेख्दै छु",
    person: "व्यक्तिसँग कुरा गर्नुहोस्", placeholder: "आफ्नो प्रश्न लेख्नुहोस्", questionLabel: "तपाईंको प्रश्न", send: "पठाउनुहोस्",
    foot: "AI ले गल्ती गर्न सक्छ। कृपया पासवर्ड वा व्यक्तिगत विवरण नलेख्नुहोस्।",
    failed: "यो पठाइएन। कृपया सिग्नल जाँचेर फेरि प्रयास गर्नुहोस्, वा व्यक्तिसँग कुरा गर्नुहोस्।", stopped: "जवाफ बीचमै रोकियो। कृपया फेरि प्रयास गर्नुहोस्, वा व्यक्तिसँग कुरा गर्नुहोस्।",
    contact: "/ne/contact",
  },
} as const;

// What the visitor sees: the marker taken out (also when only half of it has arrived).
function clean(text: string): { text: string; person: boolean } {
  const person = text.includes(MARK);
  return { text: text.replace(MARK, "").replace(/\[{1,2}P?E?R?S?O?N?\]?\]?$/, "").trim(), person };
}

// **bold** and [links](/help/x). Only links inside in2min2 are allowed, whatever the AI writes.
const SAFE = /^(\/(?!\/)[\w\-./#?=]*|mailto:hello@in2min2\.com)$/;
function rich(text: string): ReactNode[] {
  return text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/g).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) return SAFE.test(link[2]) ? <a key={i} href={link[2]}>{link[1]}</a> : <Fragment key={i}>{link[1]}</Fragment>;
    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    return bold ? <strong key={i}>{bold[1]}</strong> : <Fragment key={i}>{part}</Fragment>;
  });
}


// A chat bubble with two sparkles: the "AI" look of the helper (stars twinkle unless motion is reduced).
const STAR = "M12 2c.8 5.5 4.5 9.2 10 10-5.5.8-9.2 4.5-10 10-.8-5.5-4.5-9.2-10-10 5.5-.8 9.2-4.5 10-10z";
function AiSpark({ size = 26 }: { size?: number }) {
  return (
    <svg className="s-ai" width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <path transform="translate(-0.5 2) scale(0.9)" d="M2.5 12.5A4 4 0 0 1 6.5 8.5h7a4 4 0 0 1 4 4v3.5a4 4 0 0 1-4 4H9.6l-3.6 3v-3A4 4 0 0 1 2.5 16z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <g transform="translate(14 0) scale(0.58)"><path className="s-ai-star s-ai-star1" d={STAR} /></g>
      <g transform="translate(20.5 13.5) scale(0.32)"><path className="s-ai-star s-ai-star2" d={STAR} /></g>
      <g transform="translate(7.4 11) scale(0.22)"><path className="s-ai-star s-ai-star3" d={STAR} /></g>
    </svg>
  );
}

const NUDGE_KEY = "in2min2.chat.nudge";

export function HelpChat() {
  const lang = (usePathname() ?? "").startsWith("/ne") ? "ne" : "en";
  const w = WORDS[lang];
  const [on, setOn] = useState(false);
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [nudge, setNudge] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/help-chat", { cache: "no-store" }).then((r) => r.json()).then((j: { on?: boolean }) => { if (live) setOn(!!j.on); }).catch(() => {});
    return () => { live = false; };
  }, []);
  // A small "Questions?" bubble, once per visit, after 20 seconds: never a pop-up window.
  useEffect(() => {
    if (!on) return;
    let seen = false;
    try { seen = sessionStorage.getItem(NUDGE_KEY) === "1"; } catch { /* private mode: show it once per page */ }
    if (seen) return;
    const t = setTimeout(() => setNudge(true), 20000);
    return () => clearTimeout(t);
  }, [on]);
  function hideNudge() {
    setNudge(false);
    try { sessionStorage.setItem(NUDGE_KEY, "1"); } catch { /* fine */ }
  }
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [turns, open]);
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const ask = useCallback(async (question: string) => {
    const q = question.trim();
    if (!q || busy) return;
    const history: Turn[] = [...turns, { role: "user", text: q }];
    setTurns([...history, { role: "assistant", text: "" }]);
    setText(""); setBusy(true); setProblem(null);
    const res = await fetch("/api/help-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang, messages: history.slice(-7).map((t) => ({ role: t.role, content: t.role === "assistant" ? clean(t.text).text || "…" : t.text })) }),
    }).catch(() => null);
    if (!res?.ok || !res.body) {
      const j = res ? ((await res.json().catch(() => ({}))) as { error?: string }) : {};
      setTurns(history);
      setProblem(j.error ?? w.failed);
      setBusy(false);
      return;
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let all = "";
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        all += decoder.decode(value, { stream: true });
        const c = clean(all);
        setTurns([...history, { role: "assistant", text: c.text, person: c.person }]);
      }
    } catch {
      setProblem(w.stopped);
    }
    setBusy(false);
  }, [busy, turns, lang, w]);

  // Leaves the question and answer for the contact form, then the link opens it.
  function saveHandover() {
    const lastQ = [...turns].reverse().find((t) => t.role === "user")?.text ?? "";
    const lastA = [...turns].reverse().find((t) => t.role === "assistant")?.text ?? "";
    const note = [lastQ && `My question: ${lastQ}`, lastA && `What the in2min2 helper said: ${lastA.slice(0, 600)}`].filter(Boolean).join("\n\n");
    try { sessionStorage.setItem(HANDOVER_KEY, note ? `(From the help chat)\n\n${note}\n\n` : ""); } catch { /* private mode: they just write it themselves */ }
  }

  if (!on) return null;
  return (
    <>
      {!open && nudge && (
        <div className="s-chat-nudge" role="status">
          <button type="button" className="s-chat-nudge-ask" onClick={() => { hideNudge(); setOpen(true); }}>{w.nudge}</button>
          <button type="button" className="s-chat-nudge-x" onClick={hideNudge} aria-label={w.hideNudge}><Icon name="close" /></button>
        </div>
      )}
      {!open && (
        <button type="button" className="s-chat-fab" onClick={() => { hideNudge(); setOpen(true); }} aria-label={w.fabLabel}>
          <AiSpark /> {w.fab}
        </button>
      )}
      {open && (
        <section className="s-chat" role="dialog" aria-label={w.dialog}>
          <header className="s-chat-head">
            <span><AiSpark size={28} /> {w.title} <small>AI</small></span>
            <button type="button" onClick={() => setOpen(false)} aria-label={w.close}><Icon name="close" /></button>
          </header>
          <div className="s-chat-body" aria-live="polite">
            <p className="s-chat-bot">{w.hello}</p>
            {turns.length === 0 && (
              <div className="s-chat-starters">
                {w.starters.map((s) => <button key={s} type="button" onClick={() => void ask(s)}>{s}</button>)}
              </div>
            )}
            {turns.map((t, i) => t.role === "user"
              ? <p key={i} className="s-chat-me">{t.text}</p>
              : (
                <div key={i} className="s-chat-bot">
                  {t.text ? <p>{rich(t.text)}</p> : <p className="s-chat-dots" aria-label={w.writing}><AiSpark size={22} /> {w.thinking}</p>}
                  {t.person && !busy && <AppLink className="s-chat-person" href={w.contact} onClick={saveHandover}><Icon name="user" className="s-i" /> {w.person}</AppLink>}
                </div>
              ))}
            {problem && <p className="s-chat-problem" role="alert"><Icon name="alert" className="s-i" /> {problem}</p>}
            <div ref={end} />
          </div>
          <form className="s-chat-form" onSubmit={(e) => { e.preventDefault(); void ask(text); }}>
            <textarea ref={input} rows={1} value={text} maxLength={500} placeholder={w.placeholder} aria-label={w.questionLabel}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void ask(text); } }} />
            <button type="submit" disabled={busy || !text.trim()} aria-label={w.send}><Icon name="next" /></button>
          </form>
          <p className="s-chat-foot">
            {w.foot}{" "}
            <AppLink href={w.contact} onClick={saveHandover}>{w.person}</AppLink>
          </p>
        </section>
      )}
    </>
  );
}
