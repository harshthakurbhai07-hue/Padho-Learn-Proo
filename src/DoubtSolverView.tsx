import React, { useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Coins,
  Crown,
  ImagePlus,
  Lightbulb,
  Loader2,
  Send,
  Sparkles,
  Target,
  Trash2,
  Zap,
} from "lucide-react";
import type { AppState, ExamType, Subject } from "../types";

interface DoubtSolverViewProps {
  state: AppState;
  mode?: "solver" | "recharge";
  onAddCredits: (amount: number) => void;
}

interface DoubtSolution {
  concept: string;
  steps: string[];
  finalAnswer: string;
  examTrap: string;
  shortcut: string;
}

const MATH_SYMBOLS = [
  "x²",
  "x³",
  "√",
  "π",
  "θ",
  "Δ",
  "∫",
  "∑",
  "×",
  "÷",
  "±",
  "≤",
  "≥",
  "≠",
  "°",
  "∞",
  "→",
  "⇌",
];

export const DoubtSolverView: React.FC<DoubtSolverViewProps> = ({
  state,
  mode = "solver",
  onAddCredits,
}) => {
  const isHi = state.preferences.language === "hi";
  const [level, setLevel] = useState<ExamType>("main");
  const [subject, setSubject] = useState<Subject>("Physics");
  const [question, setQuestion] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>("image/jpeg");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [solution, setSolution] = useState<DoubtSolution | null>(null);
  const [showTopUp, setShowTopUp] = useState(mode === "recharge");
  const [freeNotice, setFreeNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const insertSymbol = (sym: string) => {
    const el = textareaRef.current;
    if (!el) {
      setQuestion((q) => q + sym);
      return;
    }
    const start = el.selectionStart ?? question.length;
    const end = el.selectionEnd ?? question.length;
    const next = question.slice(0, start) + sym + question.slice(end);
    setQuestion(next);
    window.setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + sym.length, start + sym.length);
    }, 0);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please attach an image file (JPG, PNG, or WebP).");
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setError("Image must be under 6 MB.");
      return;
    }
    setError(null);
    setImageMime(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      setImagePreview(result);
      const comma = result.indexOf(",");
      setImageBase64(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.readAsDataURL(file);
  };

  const handleSolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() && !imageBase64) {
      setError(isHi ? "कृपया प्रश्न लिखें या फ़ोटो जोड़ें।" : "Please enter a question or attach an image.");
      return;
    }
    setLoading(true);
    setError(null);
    setSolution(null);
    try {
      const res = await fetch("/api/doubt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.trim(),
          subject,
          level,
          language: state.preferences.language,
          imageBase64,
          imageMimeType: imageMime,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to solve right now.");
      }
      setSolution(data as DoubtSolution);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to contact doubt solver."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTopUp = (amount: number) => {
    onAddCredits(amount);
    setFreeNotice(`+${amount} study credits added to your account!`);
    window.setTimeout(() => setFreeNotice(null), 2600);
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-5 sm:px-6 pb-20">
      {/* Header + Credits Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold tracking-wider text-accent uppercase">
            {mode === "recharge" ? "CREDITS & RECHARGE" : "STEP-BY-STEP MENTOR"}
          </div>
          <h1 className="font-display text-3xl font-bold text-white mt-0.5">
            {mode === "recharge"
              ? isHi ? "क्रेडिट टॉप-अप" : "Study Credits Recharge"
              : isHi ? "डाउट सॉल्वर" : "Doubt Solver"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Get Concept, Step-by-step Derivation, Exam Trap & Fastest Shortcut in English or हिंदी.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-2xl border border-amber-500/35 bg-amber-950/30 px-4 py-2">
            <Coins className="h-4 w-4 text-amber-400" />
            <span className="font-mono-num text-sm font-bold text-amber-200">
              {state.credits} Credits
            </span>
          </div>
          <button
            onClick={() => setShowTopUp((v) => !v)}
            className="rounded-xl btn-accent px-3.5 py-2 text-xs font-bold whitespace-nowrap"
          >
            + Top Up
          </button>
        </div>
      </div>

      {/* Top Up Drawer */}
      {showTopUp && (
        <div className="card-glow-amber rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Instant Free Demo Credits
              </h2>
              <p className="text-xs text-amber-100/80">
                Top up your study credits anytime — solving doubts works freely inside padho Learn Pro.
              </p>
            </div>
            {freeNotice && (
              <span className="text-xs font-bold text-emerald-300">{freeNotice}</span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[25, 100, 500].map((amt) => (
              <button
                key={amt}
                onClick={() => handleTopUp(amt)}
                className="rounded-2xl border border-amber-400/35 bg-slate-900/80 p-3.5 text-center hover:border-amber-300 transition-colors"
              >
                <div className="font-mono-num text-xl font-bold text-amber-300">
                  +{amt}
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  Credits (Free)
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Output Feature Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          { label: "Concept", icon: Sparkles, color: "text-sky-400" },
          { label: "Steps", icon: CheckCircle2, color: "text-emerald-400" },
          { label: "Trap", icon: AlertCircle, color: "text-amber-400" },
          { label: "Shortcut", icon: Zap, color: "text-violet-400" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="card-surface flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200"
            >
              <Icon className={`h-4 w-4 ${item.color}`} />
              {item.label}
            </div>
          );
        })}
      </div>

      {/* Exam Level Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setLevel("main")}
          className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
            level === "main"
              ? "card-glow-accent border-[var(--accent-primary)]"
              : "card-surface hover:border-slate-600"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl btn-accent">
            <Target className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-base font-bold text-white">JEE Main</div>
            <div className="text-xs text-slate-400">Fast numerical & shortcut method</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setLevel("advanced")}
          className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
            level === "advanced"
              ? "card-glow-purple border-violet-400"
              : "card-surface hover:border-slate-600"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500 text-white">
            <Crown className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-base font-bold text-white">JEE Advanced</div>
            <div className="text-xs text-slate-400">Deep multi-concept & edge-case checks</div>
          </div>
        </button>
      </div>

      {/* Main Solver Form */}
      <form onSubmit={handleSolve} className="card-surface rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl border border-slate-700 bg-slate-900 p-1">
            {(["Physics", "Chemistry", "Maths"] as Subject[]).map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubject(sub)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                  subject === sub ? "btn-accent" : "text-slate-300"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500"
          >
            <ImagePlus className="h-4 w-4 text-sky-400" />
            Attach Photo
          </button>
        </div>

        {/* Math Symbol Keypad */}
        <div className="flex flex-wrap gap-1.5">
          {MATH_SYMBOLS.map((sym) => (
            <button
              key={sym}
              type="button"
              onClick={() => insertSymbol(sym)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono-num text-xs font-semibold text-slate-200 hover:border-[var(--accent-primary)] hover:text-accent"
            >
              {sym}
            </button>
          ))}
        </div>

        <textarea
          ref={textareaRef}
          rows={4}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={
            isHi
              ? "अपना JEE प्रश्न यहाँ टाइप करें या ऊपर से फ़ोटो जोड़ें..."
              : "Type your Physics, Chemistry, or Maths question here (or attach a photo)..."
          }
          className="w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
        />

        {imagePreview && (
          <div className="relative inline-block">
            <img
              src={imagePreview}
              alt="Attached doubt"
              className="max-h-40 rounded-xl border border-slate-700 object-contain"
            />
            <button
              type="button"
              onClick={() => {
                setImagePreview(null);
                setImageBase64(null);
              }}
              className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-rose-600 text-white shadow"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-2xl border border-rose-500/40 bg-rose-950/40 p-3.5 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl btn-accent px-6 py-3 text-sm font-bold disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Solving…
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Solve Doubt
              </>
            )}
          </button>
        </div>
      </form>

      {/* Structured Solution Display */}
      {solution && (
        <div className="space-y-3">
          <div className="card-glow-blue rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-sky-400 uppercase">
              <Sparkles className="h-4 w-4" />
              CORE CONCEPT & FORMULA
            </div>
            <p className="text-sm text-white leading-relaxed">{solution.concept}</p>
          </div>

          <div className="card-surface rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-400 uppercase">
              <CheckCircle2 className="h-4 w-4" />
              STEP-BY-STEP SOLUTION
            </div>
            <ol className="space-y-2.5">
              {solution.steps.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-100"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 font-mono-num text-xs font-bold text-emerald-300">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
            <div className="rounded-2xl border border-[rgba(var(--accent-primary-rgb),0.45)] bg-[rgba(var(--accent-primary-rgb),0.1)] p-4">
              <div className="text-[10px] font-bold tracking-widest text-accent uppercase">
                FINAL ANSWER
              </div>
              <div className="font-display text-lg font-bold text-white mt-0.5">
                {solution.finalAnswer}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="card-glow-amber rounded-2xl p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300 uppercase">
                <AlertCircle className="h-4 w-4" />
                EXAM TRAP
              </div>
              <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                {solution.examTrap}
              </p>
            </div>
            <div className="card-glow-purple rounded-2xl p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-violet-300 uppercase">
                <Lightbulb className="h-4 w-4" />
                SHORTCUT / TRICK
              </div>
              <p className="text-xs sm:text-sm text-violet-100/90 leading-relaxed">
                {solution.shortcut}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
