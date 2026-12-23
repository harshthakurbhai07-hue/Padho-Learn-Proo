import React, { useMemo, useState } from "react";
import {
  ChevronLeft,
  Languages,
  Layers,
  SlidersHorizontal,
} from "lucide-react";
import type { AppLanguage, ChapterData } from "../types";
import { MathDisplay } from "./MathDisplay";

interface TheoryReaderViewProps {
  chapter: ChapterData;
  language: AppLanguage;
  onToggleLanguage: () => void;
  onBack: () => void;
  onOpenFlashcards: () => void;
}

interface TheoryBlock {
  kind: "blue" | "gold-rule" | "diagram" | "trap";
  heading?: string;
  body?: string;
  ruleLines?: string[];
}

function renderChapterDiagram(ch: ChapterData, topicName: string) {
  const name = ch.name.toLowerCase();
  const tLower = topicName.toLowerCase();

  // Atomic Structure orbital energy order diagram (matches user Photo 1!)
  if (name.includes("atom") || tLower.includes("orbital") || tLower.includes("electronic")) {
    return (
      <div className="rounded-2xl bg-[#f1f5f9] p-3 sm:p-4 text-slate-900 shadow-lg border border-slate-300/70">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch">
          {/* Left panel: hydrogen-like */}
          <div className="sm:col-span-5 rounded-xl bg-white/85 border border-slate-300/70 p-2.5 flex flex-col">
            <div className="rounded-md bg-sky-100 border border-sky-200 px-2 py-1 text-center text-[10px] font-bold text-sky-900">
              hydrogen-like: same n degenerate
            </div>
            <svg viewBox="0 0 210 175" className="w-full h-auto mt-2">
              <line x1="22" y1="162" x2="22" y2="12" stroke="#334155" strokeWidth="1.5" />
              <polygon points="22,6 18,14 26,14" fill="#334155" />
              <text
                x="11"
                y="92"
                fontSize="9"
                fontWeight="700"
                fill="#334155"
                transform="rotate(-90 11 92)"
                textAnchor="middle"
              >
                Energy
              </text>
              {[
                { y: 148, n: "n = 1", o: "1s" },
                { y: 126, n: "n = 2", o: "2s  2p" },
                { y: 104, n: "n = 3", o: "3s  3p  3d" },
                { y: 82, n: "n = 4", o: "4s  4p  4d  4f" },
                { y: 60, n: "n = 5", o: "5s  5p  5d  5f" },
                { y: 38, n: "n = 6", o: "6s  6p  6d  6f" },
                { y: 18, n: "n = 7", o: "7s  7p  7d  7f" },
              ].map((row) => (
                <g key={row.n}>
                  <text x="30" y={row.y + 3} fontSize="8.5" fontWeight="600" fill="#1e293b">
                    {row.n}
                  </text>
                  <line x1="62" y1={row.y} x2="112" y2={row.y} stroke="#475569" strokeWidth="1.2" />
                  <text x="118" y={row.y + 3} fontSize="8.5" fontWeight="600" fill="#0f172a">
                    {row.o}
                  </text>
                </g>
              ))}
              <text x="108" y="168" fontSize="8" fill="#475569" textAnchor="middle" fontStyle="italic">
                (same n energy)
              </text>
            </svg>
          </div>

          {/* Center rule box */}
          <div className="sm:col-span-3 flex items-center justify-center">
            <div className="w-full rounded-xl bg-emerald-50 border border-emerald-300 p-2.5 text-center space-y-1.5">
              <div className="text-xs font-bold text-emerald-950 font-serif-textbook italic">
                n + l rule
              </div>
              <div className="text-[10px] leading-snug text-slate-800">
                <strong>1)</strong> Lower <em>n + l</em> = lower energy
              </div>
              <div className="text-[10px] leading-snug text-slate-800">
                <strong>2)</strong> If <em>n + l</em> tie, lower <em>n</em> breaks tie
              </div>
            </div>
          </div>

          {/* Right panel: multi-electron */}
          <div className="sm:col-span-4 rounded-xl bg-white/85 border border-slate-300/70 p-2.5 flex flex-col">
            <div className="rounded-md bg-emerald-100 border border-emerald-200 px-2 py-1 text-center text-[10px] font-bold text-emerald-900">
              multi-electron: subshells split
            </div>
            <svg viewBox="0 0 185 175" className="w-full h-auto mt-2">
              <line x1="16" y1="162" x2="16" y2="12" stroke="#334155" strokeWidth="1.5" />
              <polygon points="16,6 12,14 20,14" fill="#334155" />
              {[
                { y: 18, lbl: "7s" },
                { y: 31, lbl: "6p" },
                { y: 44, lbl: "5d" },
                { y: 57, lbl: "4f" },
                { y: 70, lbl: "6s" },
                { y: 83, lbl: "5p" },
                { y: 96, lbl: "4d" },
                { y: 109, lbl: "5s" },
                { y: 122, lbl: "4p" },
                { y: 134, lbl: "3d" },
                { y: 146, lbl: "4s" },
                { y: 158, lbl: "3p" },
                { y: 169, lbl: "1s / 2s / 2p / 3s" },
              ].map((s, i) => (
                <g key={s.lbl}>
                  <line
                    x1="28"
                    y1={s.y}
                    x2={i === 12 ? "92" : "104"}
                    y2={s.y}
                    stroke={s.lbl === "4s" || s.lbl === "3d" ? "#d97706" : "#475569"}
                    strokeWidth={s.lbl === "4s" || s.lbl === "3d" ? "1.6" : "1"}
                  />
                  <text
                    x={i === 12 ? "96" : "110"}
                    y={s.y + 3}
                    fontSize={i === 12 ? "6.8" : "8"}
                    fontWeight={s.lbl === "4s" || s.lbl === "3d" ? "700" : "600"}
                    fill={s.lbl === "4s" || s.lbl === "3d" ? "#b45309" : "#0f172a"}
                  >
                    {s.lbl}
                  </text>
                </g>
              ))}
              <line x1="158" y1="20" x2="158" y2="152" stroke="#16a34a" strokeWidth="3.5" strokeLinecap="round" />
              <polygon points="158,159 152,148 164,148" fill="#16a34a" />
              <text x="158" y="170" fontSize="7" fill="#166534" fontWeight="700" textAnchor="middle">
                lower E
              </text>
            </svg>
          </div>
        </div>
      </div>
    );
  }

  // Centre of Mass & Collisions Diagram
  if (name.includes("centre of mass") || name.includes("collision")) {
    return (
      <div className="rounded-2xl bg-[#f1f5f9] p-4 text-slate-900 shadow-lg border border-slate-300/70">
        <div className="text-[11px] font-bold text-slate-700 text-center mb-2 uppercase tracking-wide">
          Two-Particle System & Centre of Mass Shift
        </div>
        <svg viewBox="0 0 360 120" className="w-full h-auto max-h-40">
          <line x1="28" y1="78" x2="332" y2="78" stroke="#334155" strokeWidth="1.8" />
          <circle cx="80" cy="78" r="16" fill="#0284c7" />
          <text x="80" y="82" fontSize="11" fontWeight="700" fill="#fff" textAnchor="middle">m₁</text>
          <circle cx="280" cy="78" r="24" fill="#d97706" />
          <text x="280" y="82" fontSize="12" fontWeight="700" fill="#fff" textAnchor="middle">m₂</text>
          <circle cx="200" cy="78" r="6" fill="#dc2626" />
          <line x1="200" y1="42" x2="200" y2="69" stroke="#dc2626" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x="200" y="34" fontSize="11" fontWeight="700" fill="#b91c1c" textAnchor="middle">
            COM (closer to heavier m₂)
          </text>
          <text x="140" y="106" fontSize="10" fontWeight="600" fill="#0369a1" textAnchor="middle">
            d₁ = m₂d / (m₁+m₂)
          </text>
          <text x="242" y="106" fontSize="10" fontWeight="600" fill="#b45309" textAnchor="middle">
            d₂ = m₁d / (m₁+m₂)
          </text>
          <line x1="80" y1="95" x2="200" y2="95" stroke="#0369a1" strokeWidth="1.2" />
          <line x1="200" y1="95" x2="280" y2="95" stroke="#b45309" strokeWidth="1.2" />
        </svg>
      </div>
    );
  }

  // Kinematics / Projectile / Motion Diagram
  if (name.includes("motion") || name.includes("projectile")) {
    return (
      <div className="rounded-2xl bg-[#f1f5f9] p-4 text-slate-900 shadow-lg border border-slate-300/70">
        <div className="text-[11px] font-bold text-slate-700 text-center mb-2 uppercase tracking-wide">
          Trajectory & Velocity Components
        </div>
        <svg viewBox="0 0 360 125" className="w-full h-auto max-h-40">
          <line x1="30" y1="102" x2="335" y2="102" stroke="#334155" strokeWidth="1.8" />
          <line x1="40" y1="108" x2="40" y2="15" stroke="#334155" strokeWidth="1.8" />
          <path d="M 40 102 Q 180 -10 315 102" fill="none" stroke="#0284c7" strokeWidth="2.8" />
          <line x1="178" y1="46" x2="178" y2="102" stroke="#d97706" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="184" y="76" fontSize="10" fontWeight="700" fill="#b45309">H = u²sin²θ/2g</text>
          <text x="178" y="117" fontSize="10" fontWeight="700" fill="#0f172a" textAnchor="middle">
            Range R = u²sin(2θ)/g (max at 45°)
          </text>
          <text x="178" y="34" fontSize="9.5" fontWeight="700" fill="#0369a1" textAnchor="middle">
            Top: v_y = 0, v_x = u cosθ
          </text>
        </svg>
      </div>
    );
  }

  // Ray Optics Diagram
  if (name.includes("optics")) {
    return (
      <div className="rounded-2xl bg-[#f1f5f9] p-4 text-slate-900 shadow-lg border border-slate-300/70">
        <div className="text-[11px] font-bold text-slate-700 text-center mb-2 uppercase tracking-wide">
          Convex Lens Ray Construction · 1/v − 1/u = 1/f
        </div>
        <svg viewBox="0 0 360 115" className="w-full h-auto max-h-40">
          <line x1="20" y1="60" x2="340" y2="60" stroke="#475569" strokeWidth="1.2" strokeDasharray="4 3" />
          <ellipse cx="180" cy="60" rx="10" ry="44" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
          <line x1="75" y1="60" x2="75" y2="28" stroke="#dc2626" strokeWidth="3" />
          <polygon points="75,22 70,32 80,32" fill="#dc2626" />
          <line x1="75" y1="28" x2="180" y2="28" stroke="#d97706" strokeWidth="1.8" />
          <line x1="180" y1="28" x2="295" y2="94" stroke="#d97706" strokeWidth="1.8" />
          <line x1="75" y1="28" x2="295" y2="94" stroke="#0284c7" strokeWidth="1.4" />
          <circle cx="235" cy="60" r="3" fill="#0f172a" />
          <text x="235" y="52" fontSize="9" fontWeight="700" textAnchor="middle">F</text>
          <text x="75" y="75" fontSize="9" fontWeight="700" fill="#b91c1c" textAnchor="middle">Object</text>
          <text x="295" y="108" fontSize="9" fontWeight="700" fill="#0f172a" textAnchor="middle">Real Image</text>
        </svg>
      </div>
    );
  }

  // General clean Concept Flow / Equation Visual Card for all other 80+ chapters
  return (
    <div className="rounded-2xl bg-[#f1f5f9] p-3.5 sm:p-4 text-slate-900 shadow-lg border border-slate-300/70">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center items-center">
        <div className="rounded-xl bg-sky-100 border border-sky-300/70 p-3">
          <div className="text-[10px] font-bold uppercase text-sky-900">1. Identify</div>
          <div className="text-xs font-semibold text-slate-800 mt-1">{ch.ncertRef}</div>
          <div className="text-[10px] text-slate-600 mt-0.5">{ch.subject} · Class {ch.classLevel}</div>
        </div>
        <div className="rounded-xl bg-amber-50 border border-amber-300 p-3">
          <div className="text-[10px] font-bold uppercase text-amber-900">2. Apply Core Law</div>
          <div className="mt-1">
            <MathDisplay
              expr={ch.keyFormulas[0]?.expr || topicName}
              size="sm"
              tone="ink"
            />
          </div>
        </div>
        <div className="rounded-xl bg-emerald-100 border border-emerald-300/70 p-3">
          <div className="text-[10px] font-bold uppercase text-emerald-900">3. Verify Bounds</div>
          <div className="text-[11px] font-semibold text-emerald-950 mt-1">
            {ch.chance2027}% 2027 Chance
          </div>
          <div className="text-[10px] text-emerald-800 mt-0.5">
            Easy PYQs: {ch.easyPct}%
          </div>
        </div>
      </div>
    </div>
  );
}

export const TheoryReaderView: React.FC<TheoryReaderViewProps> = ({
  chapter,
  language,
  onToggleLanguage,
  onBack,
  onOpenFlashcards,
}) => {
  const isHi = language === "hi";
  const [topicIdx, setTopicIdx] = useState(0);
  const [showControls, setShowControls] = useState(false);
  const [fontScale, setFontScale] = useState<"normal" | "large">("normal");

  const topics = chapter.topics;
  const safeIdx = Math.min(topicIdx, Math.max(0, topics.length - 1));
  const topic = topics[safeIdx];

  const blocks = useMemo<TheoryBlock[]>(() => {
    if (!topic) return [];
    const list: TheoryBlock[] = [
      {
        kind: "blue",
        heading: isHi ? `${topic.name} — मुख्य सिद्धांत` : `Core Principle`,
        body: topic.theory,
      },
      {
        kind: "diagram",
      },
      {
        kind: "gold-rule",
        heading:
          chapter.name === "Structure of Atom" && topic.name.toLowerCase().includes("config")
            ? "n Plus l Rule"
            : `Key Rule · ${topic.name}`,
        body: isHi
          ? "सवाल हल करते समय इस मानक नियम का पालन करें:"
          : "Use this exact governing relation when setting up ground-level to JEE Advanced problems:",
        ruleLines:
          chapter.name === "Structure of Atom" &&
          topic.name.toLowerCase().includes("config")
            ? [
                "lower (n + l) fills first",
                "if (n + l) is equal, lower n fills first",
              ]
            : [
                topic.formula,
                chapter.keyFormulas[safeIdx % chapter.keyFormulas.length]?.expr || "",
              ].filter(Boolean),
      },
      {
        kind: "blue",
        heading: isHi ? "हल करने की विधि व उदाहरण" : "Worked Approach & Application",
        body: topic.example,
      },
      {
        kind: "blue",
        heading: isHi ? "अपवाद व महत्वपूर्ण बिंदु" : "Near-Boundary Exceptions",
        body: chapter.exceptions[safeIdx % chapter.exceptions.length],
      },
      {
        kind: "trap",
        heading: isHi ? "एग्ज़ाम ट्रैप (सावधानी)" : "Exam Trap Alert",
        body: topic.trap,
      },
    ];
    return list;
  }, [topic, chapter, safeIdx, isHi]);

  const textSizeClass = fontScale === "large" ? "text-[16px] leading-relaxed" : "text-[14.5px] leading-relaxed";

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-gradient-to-b from-[#0b1024] via-[#0e1530] to-[#12163b] pb-16">
      <div className="mx-auto w-full max-w-xl px-4 py-4 space-y-4">
        {/* Top Bar matching Photos 1, 2, 4 */}
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={onBack}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-500/40 bg-slate-900/40 text-slate-200 hover:border-slate-300"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="font-display text-base font-bold text-white">
            {isHi ? "थ्योरी" : "Theory"}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onToggleLanguage}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-600/50 bg-slate-900/40 text-slate-200 hover:text-white"
              title="Toggle English / Hindi"
            >
              <Languages className="h-4 w-4" />
            </button>
            <button
              onClick={() => setShowControls((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-600/50 bg-slate-900/40 text-slate-200 hover:text-white"
              title="Reading controls"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>

        {showControls && (
          <div className="rounded-2xl border border-slate-700/70 bg-slate-900/80 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Text size:</span>
              <button
                onClick={() => setFontScale("normal")}
                className={`rounded-lg px-2.5 py-1 font-bold ${
                  fontScale === "normal" ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-200"
                }`}
              >
                A
              </button>
              <button
                onClick={() => setFontScale("large")}
                className={`rounded-lg px-2.5 py-1 font-bold ${
                  fontScale === "large" ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-200"
                }`}
              >
                A+
              </button>
            </div>
            <button
              onClick={onOpenFlashcards}
              className="flex items-center gap-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 px-3 py-1 font-bold text-amber-300"
            >
              <Layers className="h-3.5 w-3.5" />
              Switch to Flashcards
            </button>
          </div>
        )}

        {/* Centered Numbered Topic Heading + Subtitle + Orange Segment Bar */}
        <div className="text-center space-y-1.5 pt-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
            {safeIdx + 1}. {topic?.name}
          </h1>
          <div className="text-sm text-slate-400 font-medium">{chapter.name}</div>

          {/* Clickable Segmented Progress Bar */}
          <div className="flex items-center justify-center gap-1.5 pt-2">
            {topics.map((t, i) => (
              <button
                key={t.id}
                onClick={() => setTopicIdx(i)}
                title={`${i + 1}. ${t.name}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === safeIdx
                    ? "w-7 bg-amber-500"
                    : i < safeIdx
                    ? "w-2.5 bg-amber-500/45"
                    : "w-2.5 bg-slate-600/60"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Gold Section Heading Pill Card */}
        <div className="theory-card-dark rounded-2xl px-4 py-3">
          <h2 className="font-display text-lg font-bold text-[#f3bd4d]">
            {topic?.name}
          </h2>
        </div>

        {/* Stacked Theory Cards */}
        <div className="space-y-3.5">
          {blocks.map((block, idx) => {
            if (block.kind === "diagram") {
              return (
                <div key={`diag-${idx}`}>
                  {renderChapterDiagram(chapter, topic?.name || "")}
                </div>
              );
            }

            if (block.kind === "gold-rule") {
              return (
                <div
                  key={`gold-${idx}`}
                  className="theory-rule-gold rounded-2xl p-4 sm:p-5 space-y-3"
                >
                  <h3 className="font-display text-base font-bold text-[#f3c64f]">
                    {block.heading}
                  </h3>
                  {block.body && (
                    <p className={`${textSizeClass} text-slate-200`}>{block.body}</p>
                  )}
                  <div className="rounded-xl border border-amber-400/30 bg-[#171822]/85 px-4 py-4 text-center space-y-2.5">
                    {block.ruleLines?.map((line, i) => (
                      <MathDisplay
                        key={i}
                        expr={line}
                        size="md"
                        tone="light"
                      />
                    ))}
                  </div>
                </div>
              );
            }

            if (block.kind === "trap") {
              return (
                <div
                  key={`trap-${idx}`}
                  className="rounded-2xl border border-rose-500/30 bg-rose-950/25 p-4 sm:p-5 space-y-1.5"
                >
                  <h3 className="font-display text-base font-bold text-rose-300">
                    {block.heading}
                  </h3>
                  <p className={`${textSizeClass} text-rose-100/90`}>{block.body}</p>
                </div>
              );
            }

            return (
              <div
                key={`blue-${idx}`}
                className="theory-card-dark rounded-2xl p-4 sm:p-5 space-y-2"
              >
                <h3 className="font-display text-base sm:text-lg font-bold text-[#4ba3f5]">
                  {block.heading}
                </h3>
                <p className={`${textSizeClass} text-slate-100/95`}>{block.body}</p>
              </div>
            );
          })}
        </div>

        {/* Full-Width Warm Orange Bottom Next Button (matches Photos 1-4!) */}
        <div className="sticky bottom-3 pt-2 flex gap-2.5">
          {safeIdx > 0 && (
            <button
              onClick={() => {
                setTopicIdx((i) => Math.max(0, i - 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="rounded-2xl border border-slate-600/60 bg-slate-900/90 px-4 py-3.5 text-sm font-bold text-slate-200"
            >
              {isHi ? "पिछला" : "Prev"}
            </button>
          )}
          <button
            onClick={() => {
              if (safeIdx < topics.length - 1) {
                setTopicIdx((i) => i + 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              } else {
                onOpenFlashcards();
              }
            }}
            className="flex-1 rounded-2xl bg-[#f59e0b] hover:bg-[#fbbf24] py-3.5 text-base font-bold text-[#1a1102] shadow-lg shadow-amber-500/25 transition-colors"
          >
            {safeIdx < topics.length - 1
              ? isHi ? "आगे (Next)" : "Next"
              : isHi ? "फ़्लैश कार्ड्स खोलें" : "Practice Flashcards"}
          </button>
        </div>
      </div>
    </div>
  );
};
