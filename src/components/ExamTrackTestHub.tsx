import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  ClipboardList,
  Layers,
  Play,
  Search,
  SlidersHorizontal,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import type {
  AppState,
  ExamGoal,
  MistakeEntry,
  Subject,
  TestAttempt,
  TestPaperMeta,
} from "../types";
import {
  getChaptersForExam,
  getExamConfig,
  getExamTestCatalog,
} from "../data/examCatalog";
import { TestEngine } from "./TestEngine";

interface ExamTrackTestHubProps {
  state: AppState;
  goal: ExamGoal;
  onRecordAttempt: (attempt: TestAttempt, mistakes: MistakeEntry[]) => void;
  onChangeExamGoal?: (goal: ExamGoal) => void;
}

type TrackTab = "mocks" | "pyqs" | "units" | "chapters" | "builder";

export const ExamTrackTestHub: React.FC<ExamTrackTestHubProps> = ({
  state,
  goal,
  onRecordAttempt,
}) => {
  const isHi = state.preferences.language === "hi";
  const cfg = useMemo(() => getExamConfig(goal), [goal]);
  const chapters = useMemo(() => getChaptersForExam(goal), [goal]);
  const catalog = useMemo(() => getExamTestCatalog(goal), [goal]);

  const [tab, setTab] = useState<TrackTab>("mocks");
  const [activePaper, setActivePaper] = useState<TestPaperMeta | null>(null);
  const [subFilter, setSubFilter] = useState<Subject | "All">("All");
  const [search, setSearch] = useState("");

  // Multi-chapter custom builder
  const [buildSub, setBuildSub] = useState<Subject | "All">("All");
  const [buildSearch, setBuildSearch] = useState("");
  const [buildChapterIds, setBuildChapterIds] = useState<string[]>([]);
  const [buildCount, setBuildCount] = useState<number>(20);
  const [buildDuration, setBuildDuration] = useState<number>(30);

  const completedIds = useMemo(
    () => new Set(state.testAttempts.map((a) => a.paperId)),
    [state.testAttempts]
  );

  const visibleChapterTests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.chapterTests.filter((t) => {
      if (subFilter !== "All" && t.subject !== subFilter) return false;
      if (q && !t.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [catalog.chapterTests, subFilter, search]);

  const builderChapters = useMemo(() => {
    const q = buildSearch.trim().toLowerCase();
    return chapters.filter((c) => {
      if (buildSub !== "All" && c.subject !== buildSub) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.subject.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [chapters, buildSub, buildSearch]);

  const toggleBuilderChapter = (id: string) => {
    setBuildChapterIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const launchCustom = () => {
    const chosen = chapters.filter((c) => buildChapterIds.includes(c.id));
    const paper: TestPaperMeta = {
      id: `custom-${goal.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      title:
        chosen.length === 1
          ? `Custom: ${chosen[0].name}`
          : chosen.length > 1
          ? `${cfg.shortLabel} Custom (${chosen.length} Chapters)`
          : `${cfg.shortLabel} Custom Practice Test`,
      subtitle: `${cfg.markingLabel} · ${buildCount} Qs · ${buildDuration} min`,
      exam: "main",
      category: "custom",
      totalQuestions: buildCount,
      durationMinutes: buildDuration,
      totalMarks: buildCount * cfg.markingCorrect,
      chapterId: chosen.length === 1 ? chosen[0].id : undefined,
      chapterIds: chosen.length > 0 ? chosen.map((c) => c.id) : undefined,
      subject:
        chosen.length === 1
          ? chosen[0].subject
          : buildSub !== "All"
          ? buildSub
          : undefined,
      examGoal: goal,
      markingCorrect: cfg.markingCorrect,
      markingWrong: cfg.markingWrong,
    };
    setActivePaper(paper);
  };

  if (activePaper) {
    return (
      <TestEngine
        paper={activePaper}
        onExit={() => setActivePaper(null)}
        onFinish={(attempt, mistakes) => onRecordAttempt(attempt, mistakes)}
      />
    );
  }

  const tabs: { id: TrackTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "mocks", label: isHi ? "फुल मॉक्स" : `Full Mocks (${catalog.fullMocks.length})`, icon: ClipboardList },
    { id: "pyqs", label: isHi ? "PYQ पेपर्स" : `PYQ Papers (${catalog.pyqPapers.length})`, icon: Sparkles },
    { id: "units", label: isHi ? "विषय टेस्ट" : `Subject Tests (${catalog.unitTests.length})`, icon: Layers },
    { id: "chapters", label: isHi ? "चैप्टर टेस्ट" : `Chapter Tests (${catalog.chapterTests.length})`, icon: BookOpen },
    { id: "builder", label: isHi ? "कस्टम टेस्ट" : "Custom Builder", icon: SlidersHorizontal },
  ];

  const renderPaperGrid = (papers: TestPaperMeta[]) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
      {papers.map((p) => {
        const done = completedIds.has(p.id);
        return (
          <div
            key={p.id}
            className="card-surface rounded-2xl p-4 flex flex-col justify-between gap-3.5 border border-slate-800 hover:border-[rgba(var(--accent-primary-rgb),0.45)] transition-colors"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] font-bold uppercase tracking-wide ${cfg.badgeColor}`}>
                  {p.subject || cfg.shortLabel}
                </span>
                {done && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    <Check className="h-3 w-3" />
                    Done
                  </span>
                )}
              </div>
              <h3 className="font-display text-sm sm:text-base font-bold text-white leading-snug">
                {p.title}
              </h3>
              <p className="text-xs text-slate-400">{p.subtitle}</p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
              <div className="text-[11px] font-mono-num text-slate-300">
                {p.totalQuestions} Qs · {p.totalMarks} M · {p.durationMinutes}m
              </div>
              <button
                type="button"
                onClick={() => setActivePaper(p)}
                className="inline-flex items-center gap-1.5 rounded-xl btn-accent px-3 py-1.5 text-xs font-bold"
              >
                <Play className="h-3 w-3 fill-current" />
                {done ? (isHi ? "दोबारा दें" : "Retake") : isHi ? "शुरू करें" : "Start"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-5 sm:px-6 pb-20">
      {/* Hero Banner */}
      <div className="card-glow-accent rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${cfg.badgeColor}`}>
            <Target className="h-4 w-4" />
            {isHi ? cfg.labelHi : cfg.goal} · {state.preferences.targetExamYear}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {isHi ? `${cfg.labelHi} टेस्ट सीरीज़` : `${cfg.goal} Test Series`}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {isHi ? cfg.taglineHi : cfg.tagline}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-center shrink-0">
          <div className="rounded-2xl border border-slate-700/70 bg-slate-950/60 px-4 py-2.5">
            <div className="font-mono-num text-lg font-bold text-accent">
              {cfg.totalIndexedQuestions.toLocaleString()}+
            </div>
            <div className="text-[10px] text-slate-400">
              {isHi ? "कुल प्रश्न" : "Indexed Qs"}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-700/70 bg-slate-950/60 px-4 py-2.5">
            <div className="font-mono-num text-lg font-bold text-sky-300">
              {cfg.markingLabel}
            </div>
            <div className="text-[10px] text-slate-400">
              {isHi ? "मार्किंग स्कीम" : "Marking"}
            </div>
          </div>
        </div>
      </div>

      {/* Subject Pills Summary */}
      <div className="flex flex-wrap gap-2">
        {cfg.subjects.map((sub) => {
          const count = chapters.filter((c) => c.subject === sub).length;
          return (
            <span
              key={sub}
              className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-slate-200"
            >
              {sub}{" "}
              <span className="font-mono-num text-accent ml-1">{count} ch</span>
            </span>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                active
                  ? "btn-accent border-transparent"
                  : "border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-slate-500"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === "mocks" && renderPaperGrid(catalog.fullMocks)}
      {tab === "pyqs" && renderPaperGrid(catalog.pyqPapers)}
      {tab === "units" && renderPaperGrid(catalog.unitTests)}

      {tab === "chapters" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isHi ? "चैप्टर खोजें..." : "Search chapter tests..."}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(["All", ...cfg.subjects] as (Subject | "All")[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSubFilter(s)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    subFilter === s
                      ? "border-[var(--accent-primary)] bg-[rgba(var(--accent-primary-rgb),0.15)] text-accent"
                      : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {renderPaperGrid(visibleChapterTests)}
        </div>
      )}

      {tab === "builder" && (
        <div className="card-surface rounded-3xl p-5 sm:p-6 space-y-5 border border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                {isHi ? "अपना कस्टम टेस्ट बनाएँ" : `Customize Your ${cfg.shortLabel} Test`}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {isHi
                  ? "जितने चाहें उतने चैप्टर्स चुनकर अपना टेस्ट तुरंत शुरू करें।"
                  : "Select any number of chapters across subjects to generate a balanced paper."}
              </p>
            </div>
            <div className="font-mono-num text-xs font-bold text-accent">
              {buildChapterIds.length} {isHi ? "चैप्टर्स चुने गए" : "selected"}
            </div>
          </div>

          {/* Selected chips */}
          {buildChapterIds.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {buildChapterIds.map((id) => {
                const c = chapters.find((ch) => ch.id === id);
                if (!c) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleBuilderChapter(id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[rgba(var(--accent-primary-rgb),0.45)] bg-[rgba(var(--accent-primary-rgb),0.12)] px-2.5 py-1 text-[11px] font-semibold text-accent"
                  >
                    {c.name}
                    <X className="h-3 w-3" />
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setBuildChapterIds([])}
                className="rounded-xl border border-rose-500/35 px-2.5 py-1 text-[11px] font-semibold text-rose-300"
              >
                {isHi ? "सब हटाएँ" : "Clear all"}
              </button>
            </div>
          )}

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={buildSearch}
                onChange={(e) => setBuildSearch(e.target.value)}
                placeholder={isHi ? "चैप्टर खोजें..." : "Filter chapters..."}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            {(["All", ...cfg.subjects] as (Subject | "All")[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setBuildSub(s)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  buildSub === s
                    ? "border-[var(--accent-primary)] bg-[rgba(var(--accent-primary-rgb),0.15)] text-accent"
                    : "border-slate-700 bg-slate-900 text-slate-300"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex gap-2 text-xs">
            <button
              type="button"
              onClick={() =>
                setBuildChapterIds((prev) =>
                  Array.from(new Set([...prev, ...builderChapters.map((c) => c.id)]))
                )
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 font-semibold text-slate-200 hover:border-slate-500"
            >
              {isHi ? "सभी दिखाए गए चुनें" : "Select all shown"}
            </button>
            <button
              type="button"
              onClick={() => {
                const shown = new Set(builderChapters.map((c) => c.id));
                setBuildChapterIds((prev) => prev.filter((id) => !shown.has(id)));
              }}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 font-semibold text-slate-300 hover:border-slate-500"
            >
              {isHi ? "दिखाए गए हटाएँ" : "Unselect shown"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1">
            {builderChapters.map((ch) => {
              const checked = buildChapterIds.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => toggleBuilderChapter(ch.id)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                    checked
                      ? "border-[var(--accent-primary)] bg-[rgba(var(--accent-primary-rgb),0.12)] text-white"
                      : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      checked
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-slate-950"
                        : "border-slate-600"
                    }`}
                  >
                    {checked && <Check className="h-3 w-3" />}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">{ch.name}</span>
                  <span className="text-[10px] text-slate-400 shrink-0">{ch.subject}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-800">
            <div>
              <label className="text-xs text-slate-400 block mb-1">
                {isHi ? "प्रश्नों की संख्या" : "Questions"}
              </label>
              <select
                value={buildCount}
                onChange={(e) => setBuildCount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              >
                {[10, 15, 20, 30, 40, 60, 90, 120, 180].map((n) => (
                  <option key={n} value={n}>
                    {n} Questions
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">
                {isHi ? "समय (मिनट)" : "Duration (min)"}
              </label>
              <select
                value={buildDuration}
                onChange={(e) => setBuildDuration(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              >
                {[15, 20, 30, 45, 60, 90, 120, 180, 200].map((m) => (
                  <option key={m} value={m}>
                    {m} min
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={launchCustom}
                className="w-full rounded-xl btn-accent py-2.5 text-sm font-bold flex items-center justify-center gap-2"
              >
                <Play className="h-4 w-4 fill-current" />
                {isHi ? "टेस्ट शुरू करें" : "Launch Custom Test"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
