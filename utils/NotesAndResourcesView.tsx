import React, { useMemo, useState } from "react";
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Flame,
  Lightbulb,
  Rocket,
  Search,
  Sigma,
  Sparkles,
} from "lucide-react";
import type { AppState, ExamType, RouteId, Subject } from "../types";
import {
  getChaptersForExam,
  getExamConfig,
  getExamTestCatalog,
} from "../data/examCatalog";
import {
  JEE_ADVANCED_PAPERS,
  JEE_MAIN_PYQ_SHIFTS,
  QUESTION_BANK_INDEX_STATS,
  searchQuestionBank,
} from "../data/questionEngine";
import { getChapterCardCount } from "../data/flashcardEngine";
import { MathDisplay } from "./MathDisplay";

interface NotesAndResourcesViewProps {
  route: RouteId;
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onToggleBookmark: (id: string) => void;
  onSaveCustomNote: (key: string, note: string) => void;
}

const TITLES: Partial<Record<RouteId, { title: string; subtitle: string }>> = {
  "formula-sheets": {
    title: "Formula Sheets",
    subtitle: "Every key formula across all 87 Physics, Chemistry & Maths chapters.",
  },
  "notes-library": {
    title: "Notes Library",
    subtitle: "Structured revision notes, exceptions, and personal note editor per chapter.",
  },
  "pyq-xray": {
    title: "PYQ X-Ray",
    subtitle: "Repeated concepts, hit frequency, and exact exam traps across JEE shifts.",
  },
  "one-pager": {
    title: "One-Pager Cheat Sheets",
    subtitle: "Single-screen rapid chapter overview for exam-morning revision.",
  },
  "short-notes": {
    title: "Short Notes & Exceptions",
    subtitle: "Ultra-crisp summaries plus high-risk exceptions to avoid −1 marks.",
  },
  "ncert-mapping": {
    title: "NCERT Mapping",
    subtitle: "Chapter-to-NCERT textbook references for Board & JEE Main alignment.",
  },
  "class-12-boards": {
    title: "Class 12 Boards Tracker",
    subtitle: "High-weightage Class 12 chapters mapped for Boards + JEE overlap.",
  },
  "pyq-analysis": {
    title: "PYQ Analysis",
    subtitle: "Weightage, difficulty (Easy %), and multi-year trends across 87 chapters.",
  },
  "pyq-papers": {
    title: "PYQ Papers Archive",
    subtitle: "162 JEE Main shift papers (75 Qs) & 40 JEE Advanced papers (54 Qs).",
  },
  "chapter-pyqs": {
    title: "Chapter-wise PYQs",
    subtitle: "Open targeted PYQ counts and practice drills by chapter.",
  },
  "rank-booster": {
    title: "Rank Booster · Forgetting Radar",
    subtitle: "High-chance chapters not yet marked Done — protect your highest-ROI marks.",
  },
  "elimination-lab": {
    title: "Elimination Lab",
    subtitle: "Learn boundary-value checks, units audit, and trap spotting tricks.",
  },
  "unique-pyqs": {
    title: "Unique PYQs",
    subtitle: "Hand-filtered tricky & conceptual patterns from 45,000+ indexed questions.",
  },
  "question-bank": {
    title: "Question Bank (45,000+ Indexed)",
    subtitle: "Searchable multi-chapter drill engine with instant solutions & exam traps.",
  },
  "one-shots": {
    title: "One-Shot Lecture Directory",
    subtitle: "Recommended chapter revision roadmap for fast syllabus completion.",
  },
  "manzil-planner": {
    title: "Manzil Planner",
    subtitle: "Structured sprint schedule from Must-do chapters to full mocks.",
  },
  "one-shot-planner": {
    title: "One-Shot Planner",
    subtitle: "Track which rapid chapter lectures you want to revise next.",
  },
  "cutoffs-ranks": {
    title: "IIT / NIT Cutoffs & Ranks",
    subtitle: "Reference target percentile & score brackets for JEE Main & Advanced.",
  },
  "distraction-free": {
    title: "Distraction-Free Study Mode",
    subtitle: "Jump straight into full-screen Focus Timer with ambient sounds.",
  },
  "free-material": {
    title: "Free Material Hub",
    subtitle: "All built-in sheets, PYQ archives, mind maps, and chapter flashcards.",
  },
  "readiness-check": {
    title: "JEE Readiness Check",
    subtitle: "Live snapshot computed strictly from your real completed progress.",
  },
  "ncert-solutions": {
    title: "NCERT Solutions Reference",
    subtitle: "Key formulas, examples, and chapter notes aligned to every NCERT unit.",
  },
};

export const NotesAndResourcesView: React.FC<NotesAndResourcesViewProps> = ({
  route,
  state,
  onNavigate,
  onToggleBookmark,
  onSaveCustomNote,
}) => {
  const examConfig = getExamConfig(state.preferences.examGoal);
  const examChapters = useMemo(
    () => getChaptersForExam(state.preferences.examGoal),
    [state.preferences.examGoal]
  );
  const examTotalTopics = useMemo(
    () => examChapters.reduce((s, c) => s + c.topics.length, 0),
    [examChapters]
  );
  const examTotalCards = useMemo(
    () => examChapters.reduce((s, c) => s + getChapterCardCount(c), 0),
    [examChapters]
  );
  const examCatalog = useMemo(
    () => getExamTestCatalog(state.preferences.examGoal),
    [state.preferences.examGoal]
  );

  const [subject, setSubject] = useState<Subject | "All">("All");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const effectiveSubject: Subject | "All" =
    subject === "All" || examConfig.subjects.includes(subject) ? subject : "All";

  // Question bank pagination state
  const [qbExam, setQbExam] = useState<ExamType | "All">("All");
  const [qbDiff, setQbDiff] = useState<"All" | "Easy" | "Medium" | "Hard">("All");
  const [qbPage, setQbPage] = useState(1);
  const [revealedSol, setRevealedSol] = useState<Record<string, boolean>>({});

  const meta = TITLES[route] ?? {
    title: "Study Resources",
    subtitle: "Explore syllabus formulas, notes, and question banks.",
  };

  const chapters = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = examChapters.filter((ch) => {
      if (route === "class-12-boards" && ch.classLevel !== 12 && ch.classLevel !== 10) return false;
      if (effectiveSubject !== "All" && ch.subject !== effectiveSubject) return false;
      if (q && !ch.name.toLowerCase().includes(q) && !ch.summary.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    if (route === "rank-booster" || route === "pyq-analysis") {
      list = [...list].sort((a, b) => b.chance2027 - a.chance2027);
    }
    return list;
  }, [examChapters, route, effectiveSubject, search]);

  const qbQuestions = useMemo(() => {
    if (route !== "question-bank" && route !== "unique-pyqs") return [];
    const qbSub =
      effectiveSubject === "Physics" ||
      effectiveSubject === "Chemistry" ||
      effectiveSubject === "Maths"
        ? effectiveSubject
        : "All";
    return searchQuestionBank({
      subject: qbSub,
      exam: qbExam,
      difficulty: qbDiff,
      page: qbPage,
      pageSize: 10,
    });
  }, [route, effectiveSubject, qbExam, qbDiff, qbPage]);

  // Special Question Bank / Unique PYQs view
  if (route === "question-bank" || route === "unique-pyqs") {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-5 sm:px-6 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-bold tracking-wider text-accent uppercase">
              {QUESTION_BANK_INDEX_STATS.totalQuestionsCataloged.toLocaleString()}+ QUESTIONS INDEXED
            </div>
            <h1 className="font-display text-3xl font-bold text-white mt-0.5">
              {meta.title}
            </h1>
            <p className="text-sm text-slate-400 mt-1">{meta.subtitle}</p>
          </div>
          <button
            onClick={() => onNavigate("test-series")}
            className="rounded-xl btn-accent px-4 py-2 text-xs font-bold whitespace-nowrap"
          >
            Open Full Test Hub →
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["All", "Physics", "Chemistry", "Maths"] as const).map((sub) => (
            <button
              key={sub}
              onClick={() => {
                setSubject(sub);
                setQbPage(1);
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${
                subject === sub
                  ? "btn-accent border-transparent"
                  : "border-slate-700 bg-slate-900 text-slate-300"
              }`}
            >
              {sub}
            </button>
          ))}
          <select
            value={qbExam}
            onChange={(e) => {
              setQbExam(e.target.value as ExamType | "All");
              setQbPage(1);
            }}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
          >
            <option value="All">Main & Advanced</option>
            <option value="main">JEE Main</option>
            <option value="advanced">JEE Advanced</option>
          </select>
          <select
            value={qbDiff}
            onChange={(e) => {
              setQbDiff(e.target.value as "All" | "Easy" | "Medium" | "Hard");
              setQbPage(1);
            }}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <div className="space-y-3">
          {qbQuestions.map((q) => {
            const shown = !!revealedSol[q.id];
            return (
              <div key={q.id} className="card-surface rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-num font-bold text-accent">#{q.index}</span>
                    <span className="rounded-lg bg-slate-800 px-2 py-0.5 text-slate-200 font-semibold">
                      {q.subject}
                    </span>
                    <span className="text-slate-400">{q.chapterName}</span>
                    <span className="text-sky-400 font-semibold">{q.yearTag}</span>
                  </div>
                  <span
                    className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                      q.difficulty === "Hard"
                        ? "bg-rose-500/20 text-rose-300"
                        : q.difficulty === "Medium"
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {q.difficulty} · {q.type.toUpperCase()}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-white leading-relaxed">{q.text}</p>

                {q.options && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs text-slate-200"
                      >
                        <span className="font-mono-num font-bold text-slate-400 mr-2">
                          ({String.fromCharCode(65 + idx)})
                        </span>
                        {opt}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() =>
                      setRevealedSol((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                    className="rounded-xl border border-[rgba(var(--accent-primary-rgb),0.45)] bg-[rgba(var(--accent-primary-rgb),0.08)] px-3.5 py-1.5 text-xs font-bold text-accent"
                  >
                    {shown ? "Hide Solution" : "Show Solution & Trap"}
                  </button>
                  <button
                    onClick={() => onToggleBookmark(q.id)}
                    className={`p-1.5 rounded-lg border ${
                      state.bookmarks[q.id]
                        ? "border-amber-400 bg-amber-500/20 text-amber-300"
                        : "border-slate-700 text-slate-400"
                    }`}
                  >
                    <Bookmark className="h-4 w-4" />
                  </button>
                </div>

                {shown && (
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/25 p-4 space-y-1.5 text-xs">
                    <div className="font-bold text-emerald-300">
                      Correct Answer:{" "}
                      {q.type === "numerical"
                        ? q.correctAnswer
                        : q.correctAnswer
                            .split(",")
                            .map((i) => String.fromCharCode(65 + Number(i)))
                            .join(", ")}
                    </div>
                    <div className="text-slate-200">{q.solution}</div>
                    <div className="font-mono-num text-sky-300">Formula: {q.formula}</div>
                    <div className="text-amber-300">Exam trap: {q.examTrap}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            disabled={qbPage <= 1}
            onClick={() => setQbPage((p) => Math.max(1, p - 1))}
            className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-200 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>
          <span className="font-mono-num text-xs text-slate-400">
            Page {qbPage} of 4,500+
          </span>
          <button
            onClick={() => setQbPage((p) => p + 1)}
            className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-200"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  // Readiness Check / Cutoffs / Distraction-Free special cards
  if (route === "readiness-check") {
    const doneCh = examChapters.filter((c) => state.chapterStatuses[c.id] === "Done").length;
    const tickedTopics = examChapters.reduce(
      (s, c) => s + c.topics.filter((t) => state.tickedTopics[t.id]).length,
      0
    );
    const masteredFc = Object.values(state.flashcardRatings).filter((r) => r === "remembered").length;
    const revisedMm = Object.values(state.mindMapRevised).filter(Boolean).length;
    const readinessPct = Math.min(
      100,
      Math.round(
        (doneCh / Math.max(1, examChapters.length)) * 40 +
          (tickedTopics / Math.max(1, examTotalTopics)) * 20 +
          (masteredFc / Math.max(1, examTotalCards)) * 20 +
          (Math.min(state.testAttempts.length, 10) / 10) * 20
      )
    );
    return (
      <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-6 sm:px-6 pb-20">
        <div>
          <div className="text-xs font-bold text-accent uppercase">
            LIVE DIAGNOSTIC · {examConfig.shortLabel}
          </div>
          <h1 className="font-display text-3xl font-bold text-white mt-0.5">
            {examConfig.shortLabel} Readiness Check
          </h1>
          <p className="text-sm text-slate-400 mt-1">{meta.subtitle}</p>
        </div>
        <div className="card-glow-accent rounded-3xl p-8 text-center space-y-2">
          <div className="font-mono-num text-6xl font-bold text-accent">{readinessPct}%</div>
          <div className="text-sm text-slate-200 font-semibold">
            Current {examConfig.shortLabel} Readiness Score (starts strictly at 0%)
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Chapters Done", val: `${doneCh}/${examChapters.length}` },
            { label: "Topics Ticked", val: `${tickedTopics}/${examTotalTopics}` },
            { label: "Flashcards", val: `${masteredFc}/${examTotalCards}` },
            { label: "Mind Map Nodes", val: `${revisedMm}` },
          ].map((x) => (
            <div key={x.label} className="card-surface rounded-2xl p-4 text-center">
              <div className="font-mono-num text-xl font-bold text-white">{x.val}</div>
              <div className="text-xs text-slate-400 mt-0.5">{x.label}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === "cutoffs-ranks") {
    const rows = [
      { target: "Top 5 IITs (CSE / Circuital)", adv: "AIR 1 – 1,200", score: "215+ / 360" },
      { target: "All IITs (Core Branches)", adv: "AIR 1,200 – 8,500", score: "145+ / 360" },
      { target: "NIT Trichy / Surathkal / Warangal CSE", adv: "99.7+ %ile", score: "225+ / 300 (Main)" },
      { target: "Top 10 NITs (Good Branches)", adv: "98.8+ %ile", score: "185+ / 300 (Main)" },
      { target: "JEE Advanced Qualification (Gen)", adv: "93.2+ %ile", score: "110+ / 300 (Main)" },
    ];
    return (
      <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-6 sm:px-6 pb-20">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">{meta.title}</h1>
          <p className="text-sm text-slate-400 mt-1">{meta.subtitle}</p>
        </div>
        <div className="card-surface rounded-3xl overflow-hidden">
          <div className="divide-y divide-slate-800">
            {rows.map((r) => (
              <div key={r.target} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <span className="font-semibold text-sm text-white">{r.target}</span>
                <div className="flex items-center gap-3 text-xs font-mono-num">
                  <span className="text-sky-400">{r.adv}</span>
                  <span className="text-accent font-bold">{r.score}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (route === "distraction-free") {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-5 px-4 py-12 text-center">
        <Rocket className="h-12 w-12 text-accent mx-auto" />
        <h1 className="font-display text-3xl font-bold text-white">{meta.title}</h1>
        <p className="text-sm text-slate-300">
          Launch the dedicated Pomodoro, Grind, and Stopwatch workspace with ambient audio synthesis.
        </p>
        <button
          onClick={() => onNavigate("focus-mode")}
          className="rounded-xl btn-accent px-8 py-3.5 text-sm font-bold"
        >
          Open Focus Mode
        </button>
      </div>
    );
  }

  if (route === "pyq-papers") {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-5 sm:px-6 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">
              {examConfig.shortLabel} · PYQ Papers Archive
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {examConfig.isJeeTrack
                ? `${JEE_MAIN_PYQ_SHIFTS.length} JEE Main shift papers & ${JEE_ADVANCED_PAPERS.length} JEE Advanced papers.`
                : `${examCatalog.pyqPapers.length} ${examConfig.shortLabel} past papers (${examConfig.pyqYears}).`}
            </p>
          </div>
          <button
            onClick={() => onNavigate("test-series")}
            className="rounded-xl btn-accent px-4 py-2 text-xs font-bold"
          >
            Attempt Inside Test Hub →
          </button>
        </div>
        {examConfig.isJeeTrack ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="card-glow-accent rounded-3xl p-5 space-y-3">
              <div className="font-display text-xl font-bold text-white">
                JEE Main Shift Papers ({JEE_MAIN_PYQ_SHIFTS.length})
              </div>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {JEE_MAIN_PYQ_SHIFTS.slice(0, 20).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => onNavigate("test-series-main")}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-left text-xs hover:border-[var(--accent-primary)]"
                  >
                    <span className="text-slate-200 truncate">{p.title}</span>
                    <span className="font-mono-num text-accent shrink-0 ml-2">75 Qs</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="card-glow-purple rounded-3xl p-5 space-y-3">
              <div className="font-display text-xl font-bold text-white">
                JEE Advanced Papers ({JEE_ADVANCED_PAPERS.length})
              </div>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {JEE_ADVANCED_PAPERS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => onNavigate("test-series-advanced")}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-left text-xs hover:border-violet-400"
                  >
                    <span className="text-slate-200 truncate">{p.title}</span>
                    <span className="font-mono-num text-violet-300 shrink-0 ml-2">54 Qs</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="card-glow-accent rounded-3xl p-5 space-y-3">
            <div className="font-display text-xl font-bold text-white">
              {examConfig.shortLabel} PYQ Papers ({examCatalog.pyqPapers.length})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-96 overflow-y-auto pr-1">
              {examCatalog.pyqPapers.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onNavigate("test-series")}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2.5 text-left text-xs hover:border-[var(--accent-primary)]"
                >
                  <span className="text-slate-200 truncate">{p.title}</span>
                  <span className="font-mono-num text-accent shrink-0 ml-2">
                    {p.totalQuestions} Qs
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Generic rich Chapter-driven Resource / Notes / Formula / X-Ray / NCERT / Rank Booster view
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-5 sm:px-6 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-bold tracking-wider text-accent uppercase">
            {route === "rank-booster"
              ? "HIGH-ROI FORGETTING RADAR"
              : `${examConfig.shortLabel} · ${examChapters.length} CHAPTERS · ${examTotalTopics.toLocaleString()} TOPICS`}
          </div>
          <h1 className="font-display text-3xl font-bold text-white mt-0.5">
            {meta.title}
          </h1>
          <p className="text-sm text-slate-400 mt-1">{meta.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onNavigate("mind-maps")}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:border-slate-500"
          >
            Mind Maps
          </button>
          <button
            onClick={() => onNavigate("flash-cards")}
            className="rounded-xl btn-accent px-3 py-2 text-xs font-bold"
          >
            Flash Cards
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search chapters, formulas, exceptions..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500"
          />
        </div>
        {(["All", ...examConfig.subjects] as const).map((sub) => (
          <button
            key={sub}
            onClick={() => setSubject(sub)}
            className={`rounded-xl border px-3 py-2 text-xs font-bold ${
              effectiveSubject === sub
                ? "btn-accent border-transparent"
                : "border-slate-700 bg-slate-900 text-slate-300"
            }`}
          >
            {sub}
          </button>
        ))}
      </div>

      {/* Chapter Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {chapters.map((ch) => {
          const customNote = state.customNotes[ch.id] ?? "";
          const isEditing = editingId === ch.id;
          return (
            <div key={ch.id} className="card-surface rounded-2xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <span className="text-sky-400">{ch.subject}</span>
                    <span className="text-slate-500">· Class {ch.classLevel}</span>
                    <span className="text-amber-300">· {ch.ncertRef}</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-white mt-0.5">
                    {ch.name}
                  </h2>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="rounded-lg bg-orange-500/15 px-2 py-0.5 text-[11px] font-mono-num font-bold text-orange-300">
                    {ch.chance2027}%
                  </span>
                  <button
                    onClick={() => onToggleBookmark(ch.id)}
                    className={`p-1.5 rounded-lg border ${
                      state.bookmarks[ch.id]
                        ? "border-amber-400 bg-amber-500/20 text-amber-300"
                        : "border-slate-700 text-slate-400"
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{ch.summary}</p>

              {/* Key Formulas */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1 text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
                  <Sigma className="h-3.5 w-3.5" />
                  Key Formulas
                </div>
                {ch.keyFormulas.slice(0, route === "formula-sheets" ? 5 : 2).map((f) => (
                  <div
                    key={f.name}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-3 text-xs space-y-1.5"
                  >
                    <div className="font-semibold text-slate-200">{f.name}</div>
                    <MathDisplay
                      expr={f.expr}
                      size="sm"
                      tone="light"
                      className="!items-start !text-left"
                    />
                  </div>
                ))}
              </div>

              {/* Exceptions / Traps */}
              {(route === "short-notes" ||
                route === "elimination-lab" ||
                route === "pyq-xray" ||
                route === "one-pager" ||
                route === "notes-library" ||
                route === "rank-booster") && (
                <div className="rounded-xl border border-amber-500/25 bg-amber-950/25 px-3 py-2 text-xs space-y-1">
                  <div className="flex items-center gap-1 font-bold text-amber-300">
                    {route === "elimination-lab" ? (
                      <Lightbulb className="h-3.5 w-3.5" />
                    ) : (
                      <Flame className="h-3.5 w-3.5" />
                    )}
                    {route === "elimination-lab" ? "Elimination Trick" : "Exam Trap / Exception"}
                  </div>
                  <div className="text-amber-100/90">{ch.examTraps[0]}</div>
                </div>
              )}

              {/* PYQ Stats row */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-1">
                <span className="tabular-nums">
                  Main: {ch.pyqCountMain} PYQs · Adv: {ch.pyqCountAdv} PYQs · Easy {ch.easyPct}%
                </span>
                <button
                  onClick={() => {
                    if (isEditing) {
                      onSaveCustomNote(ch.id, noteDraft);
                      setEditingId(null);
                    } else {
                      setNoteDraft(customNote);
                      setEditingId(ch.id);
                    }
                  }}
                  className="flex items-center gap-1 font-semibold text-accent hover:underline"
                >
                  <FileText className="h-3 w-3" />
                  {isEditing ? "Save Note" : customNote ? "Edit Note" : "+ My Note"}
                </button>
              </div>

              {isEditing ? (
                <textarea
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Write your custom note for this chapter..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              ) : customNote ? (
                <div className="rounded-xl border border-sky-500/25 bg-sky-950/25 px-3 py-2 text-xs text-sky-200 flex items-start gap-2">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5 text-sky-400" />
                  <span>{customNote}</span>
                </div>
              ) : null}

              {(route === "free-material" || route === "one-shots" || route === "chapter-pyqs") && (
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => onNavigate("test-series-main")}
                    className="flex items-center gap-1 text-[11px] font-bold text-accent hover:underline"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Practice Test
                  </button>
                  <button
                    onClick={() => onNavigate("mind-maps")}
                    className="flex items-center gap-1 text-[11px] font-bold text-sky-400 hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Mind Map
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
