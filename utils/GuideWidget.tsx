import React, { useState } from "react";
import { MessageSquare, Send, X } from "lucide-react";
import type { AppLanguage, RouteId } from "../types";

interface GuideWidgetProps {
  language: AppLanguage;
  onNavigate: (route: RouteId) => void;
  onOpenCustomize: () => void;
}

const QUICK_CHIPS: { label: string; route?: RouteId; customize?: boolean; prompt: string }[] = [
  { label: "Test Series", route: "test-series", prompt: "Tell me about the JEE Main and Advanced test series." },
  { label: "Flash Cards", route: "flash-cards", prompt: "How do the 50 flashcards per chapter work?" },
  { label: "Mind Maps", route: "mind-maps", prompt: "How do I use the Mind Maps?" },
  { label: "AI Doubt Solver", route: "doubt-solver", prompt: "How do I use AI Doubt Solver?" },
  { label: "Customize App", customize: true, prompt: "How can I customize themes and reset stats to 0?" },
  { label: "How to prepare for JEE", prompt: "Give me a quick 3-step strategy to start JEE prep from zero." },
];

export const GuideWidget: React.FC<GuideWidgetProps> = ({
  language,
  onNavigate,
  onOpenCustomize,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<
    { role: "bot" | "user"; text: string }[]
  >([
    {
      role: "bot",
      text:
        language === "hi"
          ? "नमस्ते! मैं padho Learn Pro गाइड हूँ। पूछें कि कोई भी फ़ीचर कहाँ है या JEE की शुरुआत कैसे करें।"
          : "Hi! I am the padho Learn Pro guide. Ask me where any feature is or how to prepare for JEE.",
    },
  ]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, language }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { role: "bot", text: data.error || "Could not reach guide service." },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "bot", text: data.reply || "Happy studying!" },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "Network error. Please try again in a moment." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-20 right-4 z-40 w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-700/80 bg-[#0d1420]/98 shadow-2xl overflow-hidden flex flex-col max-h-[500px]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-[#0a1019]">
            <div>
              <div className="text-sm font-bold text-white">padho Learn Pro Guide</div>
              <div className="text-[11px] text-slate-400">
                {language === "hi" ? "ऐप सहायता" : "Help with this app"}
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close guide"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
                  m.role === "user"
                    ? "ml-8 bg-[rgba(var(--accent-primary-rgb),0.16)] text-slate-100"
                    : "mr-4 bg-slate-800/80 text-slate-200 border border-slate-700/60"
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="mr-4 rounded-xl bg-slate-800/60 px-3 py-2 text-xs text-slate-400">
                Thinking...
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  onClick={() => {
                    if (chip.customize) {
                      onOpenCustomize();
                      setOpen(false);
                    } else if (chip.route) {
                      onNavigate(chip.route);
                      setOpen(false);
                    } else {
                      sendMessage(chip.prompt);
                    }
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-[var(--accent-primary)] hover:text-accent transition-colors"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-slate-800 p-2.5 bg-[#090e17]"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === "hi" ? "अपना सवाल लिखें..." : "Type your question..."
              }
              className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex h-9 w-9 items-center justify-center rounded-xl btn-accent disabled:opacity-40"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-[rgba(var(--accent-primary-rgb),0.55)] bg-[#0f172a] text-accent shadow-xl hover:scale-105 transition-transform"
        aria-label="Open Padho Learn Pro guide"
      >
        {open ? <X className="h-5 w-5" /> : <MessageSquare className="h-5 w-5" />}
      </button>
    </>
  );
};
