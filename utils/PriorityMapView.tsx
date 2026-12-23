import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Crown,
  Flame,
  Search,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type {
  AppState,
  ChapterStatus,
  ExamType,
  PriorityTier,
  Subject,
} from "../types";
import { getChaptersForExam, getExamConfig } from "../data/examCatalog";

interface PriorityMapViewProps {
  state: AppState;
  initialTab?: "hub" | "topics";
  onSetChapterStatus: (chapterId: string, status: ChapterStatus) => void;
  onToggleTopic: (topicId: string) => void;
}

const PRIORITY_TIERS: {
  tier: PriorityTier;
  color: string;
  bg: string;
  border: string;
  desc: string;
}[] = [
  {
    tier: "Must-do",
    color: "text-rose-300",
    bg: "bg-rose-950/35",
    border: "border-rose-500/35",
    desc: "Expect 1–2 Qs in every paper",
  },
  {
    tier: "High-value",
    color: "text-amber-300",
    bg: "bg-amber-950/35",
    border: "border-amber-500/35",
    desc: "Strong return per hour",
  },
  {
    tier: "Solid scorer",
    color: "text-emerald-300",
    bg: "bg-emerald-950/35",
    border: "border-emerald-500/35",
    desc: "Reliable marks builder",
  },
  {
    tier: "Backup",
    color: "text-sky-300",
    bg: "bg-sky-950/35",
    border: "border-sky-500/35",
    desc: "Cover after core tiers",
  },
  {
    tier: "Can wait",
    color: "text-slate-300",
    bg: "bg-slate-900/70",
    border: "border-slate-700",
    desc: "Lowest frequency",
  },
];

const STATUS_OPTIONS: ChapterStatus[] = ["Not Done", "Ongoing", "Done", "Revise"];

function MiniSparkline({ trend, seed }: { trend: string; seed: number }) {
  const pts =
    trend === "Rising"
      ? [18, 15, 16, 11, 8, 4]
      : trend === "Falling"
      ? [4, 7, 6, 11, 15, 17]
      : [11, 9, 12, 10, 11, 10];
  const d = pts
    .map((y, i) => `${i === 0 ? "M" : "L"} ${i * 12} ${y + ((seed + i) % 2)}`)
    .join(" ");
  const stroke =
    trend === "Rising" ? "#34d399" : trend === "Falling" ? "#fb7185" : "#38bdf8";
  return (
    <svg width="64" height="22" viewBox="0 0 64 22" className="shrink-0">
      <path d={d} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export const PriorityMapView: React.FC<PriorityMapViewProps> = ({
  state,
  initialTab = "hub",
  onSetChapterStatus,
  onToggleTopic,
}) => {
  const isHi = state.preferences.language === "hi";
  const examConfig = getExamConfig(state.preferences.examGoal);
  const examChapters = useMemo(
    () => getChaptersForExam(state.preferences.examGoal),
    [state.preferences.examGoal]
  );
  const totalTopics = useMemo(
    () => examChapters.reduce((sum, c) => sum + c.topics.length, 0),
    [examChapters]
  );
  const classLevels = useMemo(
    () => Array.from(new Set(examChapters.map((c) => c.classLevel))).sort((a, b) => a - b),
    [examChapters]
  );

  const [screen, setScreen] = useState<"hub" | "map">(
    initialTab === "topics" ? "map" : "hub"
  );
  const [exam, setExam] = useState<ExamType>("main");
  const [tab, setTab] = useState<"priority" | "subject" | "topics">(
    initialTab === "topics" ? "topics" : "priority"
  );
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState<Subject | "All">("All");
  const [classFilter, setClassFilter] = useState<"All" | 9 | 10 | 11 | 12>("All");
  const [tierFilter, setTierFilter] = useState<PriorityTier | "All">("All");
  const [statusFilter, setStatusFilter] = useState<ChapterStatus | "All">("All");
  const [expandedCh, setExpandedCh] = useState<Record<string, boolean>>({});

  const effectiveSubjectFilter: Subject | "All" =
    subjectFilter === "All" || examConfig.subjects.includes(subjectFilter)
      ? subjectFilter
      : "All";
  const effectiveClassFilter: "All" | 9 | 10 | 11 | 12 =
    classFilter === "All" || classLevels.includes(classFilter)
      ? classFilter
      : "All";

  const tierCounts = useMemo(() => {
    const out: Record<PriorityTier, number> = {
      "Must-do": 0,
      "High-value": 0,
      "Solid scorer": 0,
      Backup: 0,
      "Can wait": 0,
    };
    examChapters.forEach((c) => {
      out[c.priority]++;
    });
    return out;
  }, [examChapters]);

  const subjectProgress = useMemo(() => {
    return examConfig.subjects.map((s) => {
      const chs = examChapters.filter((c) => c.subject === s);
      const done = chs.filter((c) => state.chapterStatuses[c.id] === "Done").length;
      const pct = Math.round((done / Math.max(1, chs.length)) * 100);
      return { subject: s, done, total: chs.length, pct };
    });
  }, [examConfig.subjects, examChapters, state.chapterStatuses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return examChapters.filter((ch) => {
      const status = state.chapterStatuses[ch.id] ?? "Not Done";
      if (effectiveSubjectFilter !== "All" && ch.subject !== effectiveSubjectFilter) return false;
      if (effectiveClassFilter !== "All" && ch.classLevel !== effectiveClassFilter) return false;
      if (tierFilter !== "All" && ch.priority !== tierFilter) return false;
      if (statusFilter !== "All" && status !== statusFilter) return false;
      if (
        q &&
        !ch.name.toLowerCase().includes(q) &&
        !ch.topics.some((t) => t.name.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    }).sort((a, b) =>
      tab === "priority" ? b.qsPerPaper - a.qsPerPaper : a.order - b.order
    );
  }, [
    examChapters,
    search,
    effectiveSubjectFilter,
    effectiveClassFilter,
    tierFilter,
    statusFilter,
    state.chapterStatuses,
    tab,
  ]);

  if (screen === "hub") {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 pb-20">
        <div>
          <div className="text-xs font-bold tracking-wider text-accent uppercase">
            SYLLABUS INTELLIGENCE
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
            {isHi ? "प्रायोरिटी मैप व टॉपिक लिस्ट" : "Priority Map & Topic Lists"}
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            {examChapters.length} {examConfig.shortLabel} chapters and{" "}
            {totalTopics.toLocaleString()} tickable topics ranked by PYQ
            frequency, trend, and {state.preferences.targetExamYear} weightage.
          </p>
        </div>

        {examConfig.isJeeTrack ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <button
              onClick={() => {
                setExam("main");
                setScreen("map");
              }}
              className="card-glow-accent group flex flex-col justify-between gap-6 rounded-3xl p-6 sm:p-8 text-left transition-all hover:scale-[1.01]"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl btn-accent">
                  <Target className="h-7 w-7" />
                </div>
                <span className="rounded-xl border border-[rgba(var(--accent-primary-rgb),0.4)] bg-[rgba(var(--accent-primary-rgb),0.1)] px-3 py-1 text-xs font-bold text-accent">
                  {examChapters.length} Chapters · {totalTopics.toLocaleString()} Topics
                </span>
              </div>
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  JEE Main
                </h2>
                <p className="text-sm text-slate-300 mt-2">
                  Must-do chapters, easy % scoreability, rising trends & topic checklists.
                </p>
              </div>
              <div className="flex items-center justify-between text-sm font-bold text-accent">
                <span>Open Main Priority Map</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </div>
            </button>

            <button
              onClick={() => {
                setExam("advanced");
                setScreen("map");
              }}
              className="card-glow-purple group flex flex-col justify-between gap-6 rounded-3xl p-6 sm:p-8 text-left transition-all hover:scale-[1.01]"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500 text-white shadow-lg shadow-violet-500/30">
                  <Crown className="h-7 w-7" />
                </div>
                <span className="rounded-xl border border-violet-400/40 bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-300">
                  Deep Syllabus Tracker
                </span>
              </div>
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  JEE Advanced
                </h2>
                <p className="text-sm text-slate-300 mt-2">
                  Paper 1 & Paper 2 high-yield chapters, traps & full topic-by-topic progress.
                </p>
              </div>
              <div className="flex items-center justify-between text-sm font-bold text-violet-300">
                <span>Open Advanced Map</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              setExam("main");
              setScreen("map");
            }}
            className="card-glow-accent group flex w-full flex-col justify-between gap-5 rounded-3xl p-6 sm:p-8 text-left transition-all hover:scale-[1.005]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl btn-accent">
                <Target className="h-7 w-7" />
              </div>
              <span className="rounded-xl border border-[rgba(var(--accent-primary-rgb),0.4)] bg-[rgba(var(--accent-primary-rgb),0.1)] px-3 py-1 text-xs font-bold text-accent">
                {examChapters.length} Chapters · {totalTopics.toLocaleString()} Topics
              </span>
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {isHi ? examConfig.labelHi : examConfig.goal}
              </h2>
              <p className="text-sm text-slate-300 mt-2">
                {isHi ? examConfig.taglineHi : examConfig.tagline}
              </p>
            </div>
            <div className="flex items-center justify-between text-sm font-bold text-accent">
              <span>{isHi ? "पूरा सिलेबस और प्रायोरिटी मैप खोलें" : `Open ${examConfig.shortLabel} Priority Map`}</span>
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </div>
          </button>
        )}

        {/* 3 Subject Zeroed Rings */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {subjectProgress.map((sp) => {
            const c = 2 * Math.PI * 24;
            const off = c - (sp.pct / 100) * c;
            return (
              <div
                key={sp.subject}
                className="card-surface rounded-2xl p-4 flex items-center gap-4"
              >
                <div className="relative flex h-14 w-14 items-center justify-center shrink-0">
                  <svg className="h-14 w-14 -rotate-90" viewBox="0 0 60 60">
                    <circle
                      cx="30"
                      cy="30"
                      r="24"
                      fill="none"
                      stroke="rgba(148,163,184,0.18)"
                      strokeWidth="5"
                    />
                    <circle
                      cx="30"
                      cy="30"
                      r="24"
                      fill="none"
                      stroke="var(--accent-primary)"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={c}
                      strokeDashoffset={off}
                    />
                  </svg>
                  <span className="font-mono-num text-xs font-bold text-white absolute">
                    {sp.pct}%
                  </span>
                </div>
                <div>
                  <div className="font-display text-base font-bold text-white">
                    {sp.subject}
                  </div>
                  <div className="text-xs font-mono-num text-slate-400">
                    {sp.done}/{sp.total} chapters done
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-5 sm:px-6 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setScreen("hub")}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {examConfig.isJeeTrack
                ? `${exam === "main" ? "JEE Main" : "JEE Advanced"} · Priority Map`
                : `${examConfig.shortLabel} · Priority Map`}
            </h1>
            <p className="text-xs text-slate-400 tabular-nums">
              {examChapters.length} chapters ·{" "}
              {examChapters.reduce(
                (s, c) => s + c.topics.filter((t) => state.tickedTopics[t.id]).length,
                0
              )}
              /{totalTopics} topics ticked
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-slate-700 bg-slate-900 p-1">
          {[
            { id: "priority", label: "Priority chapters" },
            { id: "subject", label: "Subject-wise" },
            { id: "topics", label: "Topic lists" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as "priority" | "subject" | "topics")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                tab === t.id ? "btn-accent" : "text-slate-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 5 Priority Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {PRIORITY_TIERS.map((pt) => {
          const active = tierFilter === pt.tier;
          return (
            <button
              key={pt.tier}
              onClick={() => setTierFilter(active ? "All" : pt.tier)}
              className={`rounded-2xl border p-3 text-left transition-all ${pt.bg} ${
                active ? "ring-2 ring-[var(--accent-primary)] " + pt.border : pt.border
              }`}
            >
              <div className={`text-xs font-bold ${pt.color}`}>{pt.tier}</div>
              <div className="font-mono-num text-xl font-bold text-white mt-0.5">
                {tierCounts[pt.tier]}
              </div>
              <div className="text-[10px] text-slate-400 line-clamp-1">{pt.desc}</div>
            </button>
          );
        })}
      </div>

      {/* Subject Progress Rings */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {subjectProgress.map((sp) => (
          <div
            key={sp.subject}
            className="card-surface rounded-2xl p-3.5 flex items-center justify-between"
          >
            <div>
              <div className="text-xs font-bold text-slate-200">{sp.subject}</div>
              <div className="font-mono-num text-xs text-slate-400">
                {sp.done}/{sp.total} done
              </div>
            </div>
            <div className="font-mono-num text-lg font-bold text-accent">{sp.pct}%</div>
          </div>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search chapters or topics..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500"
          />
        </div>
        <select
          value={effectiveSubjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value as Subject | "All")}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
        >
          <option value="All">All Subjects</option>
          {examConfig.subjects.map((sub) => (
            <option key={sub} value={sub}>
              {sub}
            </option>
          ))}
        </select>
        {classLevels.length > 1 && (
          <select
            value={effectiveClassFilter}
            onChange={(e) =>
              setClassFilter(
                e.target.value === "All"
                  ? "All"
                  : (Number(e.target.value) as 9 | 10 | 11 | 12)
              )
            }
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          >
            <option value="All">All Classes</option>
            {classLevels.map((cl) => (
              <option key={cl} value={String(cl)}>
                Class {cl}
              </option>
            ))}
          </select>
        )}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ChapterStatus | "All")}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
        >
          <option value="All">Any Status</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Chapters List */}
      <div className="space-y-3">
        {filtered.map((ch, idx) => {
          const status = state.chapterStatuses[ch.id] ?? "Not Done";
          const isOpen = !!expandedCh[ch.id] || tab === "topics";
          const tickedInCh = ch.topics.filter((t) => state.tickedTopics[t.id]).length;
          return (
            <div key={ch.id} className="card-surface rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-mono-num text-slate-500">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="font-semibold text-sky-400">{ch.subject}</span>
                    <span className="text-slate-500">· Class {ch.classLevel}</span>
                    <span className="text-slate-400">· {ch.priority}</span>
                    <span
                      className={`inline-flex items-center gap-0.5 font-semibold ${
                        ch.trend === "Rising"
                          ? "text-emerald-400"
                          : ch.trend === "Falling"
                          ? "text-rose-400"
                          : "text-sky-400"
                      }`}
                    >
                      {ch.trend === "Rising" ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : ch.trend === "Falling" ? (
                        <TrendingDown className="h-3 w-3" />
                      ) : null}
                      {ch.trend}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white mt-0.5">
                    {ch.name}
                  </h3>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <MiniSparkline trend={ch.trend} seed={idx} />
                  <select
                    value={status}
                    onChange={(e) =>
                      onSetChapterStatus(ch.id, e.target.value as ChapterStatus)
                    }
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${
                      status === "Done"
                        ? "border-emerald-500/40 bg-emerald-950/50 text-emerald-300"
                        : status === "Ongoing"
                        ? "border-sky-500/40 bg-sky-950/50 text-sky-300"
                        : status === "Revise"
                        ? "border-amber-500/40 bg-amber-950/50 text-amber-300"
                        : "border-slate-700 bg-slate-900 text-slate-300"
                    }`}
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Per-paper & Easy bars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">Per paper</span>
                    <span className="font-mono-num text-white font-bold">
                      {ch.qsPerPaper} Qs
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-sky-400"
                      style={{ width: `${Math.min(100, (ch.qsPerPaper / 2.6) * 100)}%` }}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">Easy %</span>
                    <span className="font-mono-num text-emerald-300 font-bold">
                      {ch.easyPct}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-400"
                      style={{ width: `${ch.easyPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Topics accordion */}
              <div className="pt-1">
                <button
                  onClick={() =>
                    setExpandedCh((prev) => ({ ...prev, [ch.id]: !isOpen }))
                  }
                  className="flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                >
                  {isOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                  Topics ({tickedInCh}/{ch.topics.length} done)
                </button>

                {isOpen && (
                  <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ch.topics.map((topic) => {
                      const ticked = !!state.tickedTopics[topic.id];
                      return (
                        <button
                          key={topic.id}
                          onClick={() => onToggleTopic(topic.id)}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                            ticked
                              ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-200"
                              : "border-slate-800 bg-slate-900/60 text-slate-200 hover:border-slate-600"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                ticked
                                  ? "border-emerald-400 bg-emerald-400 text-slate-950"
                                  : "border-slate-600"
                              }`}
                            >
                              {ticked && <Check className="h-3 w-3" />}
                            </span>
                            <span className="truncate">{topic.name}</span>
                          </div>
                          {topic.isHot && (
                            <Flame className="h-3 w-3 shrink-0 text-orange-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
