import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  BarChart3,
  BookOpen,
  Brain,
  Check,
  ClipboardList,
  Crown,
  FileText,
  GraduationCap,
  History,
  Layers,
  Play,
  Search,
  SlidersHorizontal,
  Target,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import type {
  AppState,
  ExamType,
  MistakeEntry,
  RouteId,
  Subject,
  TestAttempt,
  TestPaperMeta,
} from "../types";
import {
  CHAPTER_WISE_TESTS,
  JEE_ADVANCED_PAPERS,
  JEE_MAIN_FULL_MOCKS,
  JEE_MAIN_PYQ_SHIFTS,
  QUESTION_BANK_INDEX_STATS,
  UNIT_AND_CLASS_TESTS,
} from "../data/questionEngine";
import { ALL_CHAPTERS } from "../data/syllabusData";
import { getExamConfig } from "../data/examCatalog";
import { ExamTrackTestHub } from "./ExamTrackTestHub";
import { TestEngine } from "./TestEngine";

interface TestSeriesHubProps {
  state: AppState;
  initialMode?: "hub" | "main" | "advanced" | "analysis" | "leaderboard" | "iq";
  onNavigate: (route: RouteId) => void;
  onRecordAttempt: (attempt: TestAttempt, mistakes: MistakeEntry[]) => void;
}

type HubSection = "hub" | "main" | "advanced" | "analysis" | "leaderboard" | "iq";
type MainSubTab = "overview" | "chapters" | "units" | "mocks" | "pyqs" | "builder";

export const TestSeriesHub: React.FC<TestSeriesHubProps> = ({
  state,
  initialMode = "hub",
  onNavigate,
  onRecordAttempt,
}) => {
  const isHi = state.preferences.language === "hi";
  const examConfig = getExamConfig(state.preferences.examGoal);
  const isJeeTrack = examConfig.isJeeTrack;
  const [section, setSection] = useState<HubSection>(initialMode);
  const [mainTab, setMainTab] = useState<MainSubTab>("overview");
  const [activePaper, setActivePaper] = useState<TestPaperMeta | null>(null);
  const [chapFilter, setChapFilter] = useState<Subject | "All">("All");
  const [chapSearch, setChapSearch] = useState("");
  const [advYearFilter, setAdvYearFilter] = useState<string>("All");
  const [analysisTab, setAnalysisTab] = useState<"overview" | "subjects" | "chapters" | "history">("overview");
  const [lbFilter, setLbFilter] = useState<"Overall" | Subject>("Overall");

  // Custom Test Builder state (multi-chapter)
  const [buildExam, setBuildExam] = useState<ExamType>("main");
  const [buildSubject, setBuildSubject] = useState<Subject | "All">("All");
  const [buildClassFilter, setBuildClassFilter] = useState<"All" | 11 | 12>("All");
  const [buildSearch, setBuildSearch] = useState<string>("");
  const [buildChapters, setBuildChapters] = useState<string[]>([]);
  const [buildCount, setBuildCount] = useState<number>(25);
  const [buildDuration, setBuildDuration] = useState<number>(60);

  const completedIds = useMemo(
    () => new Set(state.testAttempts.map((a) => a.paperId)),
    [state.testAttempts]
  );

  const filteredChapterTests = useMemo(() => {
    const q = chapSearch.trim().toLowerCase();
    return CHAPTER_WISE_TESTS.filter((t) => {
      if (chapFilter !== "All" && t.subject !== chapFilter) return false;
      if (q && !t.title.toLowerCase().includes(q)) return false;
      return true;
    }).slice(0, 60);
  }, [chapFilter, chapSearch]);

  const filteredAdvPapers = useMemo(() => {
    if (advYearFilter === "All") return JEE_ADVANCED_PAPERS;
    return JEE_ADVANCED_PAPERS.filter((p) => String(p.year) === advYearFilter);
  }, [advYearFilter]);

  const builderVisibleChapters = useMemo(() => {
    const q = buildSearch.trim().toLowerCase();
    return ALL_CHAPTERS.filter((c) => {
      if (buildSubject !== "All" && c.subject !== buildSubject) return false;
      if (buildClassFilter !== "All" && c.classLevel !== buildClassFilter) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.subject.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [buildSubject, buildClassFilter, buildSearch]);

  const buildChapterSet = useMemo(() => new Set(buildChapters), [buildChapters]);

  const toggleBuildChapter = (id: string) => {
    setBuildChapters((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAllVisibleBuilderChapters = () => {
    setBuildChapters((prev) => {
      const next = new Set(prev);
      builderVisibleChapters.forEach((c) => next.add(c.id));
      return Array.from(next);
    });
  };

  const clearVisibleBuilderChapters = () => {
    const visibleIds = new Set(builderVisibleChapters.map((c) => c.id));
    setBuildChapters((prev) => prev.filter((id) => !visibleIds.has(id)));
  };

  const latestAttempt = state.testAttempts[0];
  const avgPct =
    state.testAttempts.length > 0
      ? Math.round(
          (state.testAttempts.reduce((s, a) => s + a.score / Math.max(1, a.totalMarks), 0) /
            state.testAttempts.length) *
            1000
        ) / 10
      : null;

  const predictedPercentile =
    avgPct !== null ? Math.min(99.95, Math.max(42, 55 + avgPct * 0.45)).toFixed(2) : "—";
  const expectedAir =
    avgPct !== null
      ? Math.max(120, Math.round(1538000 * (1 - Number(predictedPercentile) / 100))).toLocaleString()
      : "—";

  if (activePaper) {
    return (
      <TestEngine
        paper={activePaper}
        onExit={() => setActivePaper(null)}
        onFinish={(attempt, mistakes) => {
          onRecordAttempt(attempt, mistakes);
        }}
      />
    );
  }

  const startCustomTest = () => {
    const selectedObjs = buildChapters
      .map((id) => ALL_CHAPTERS.find((c) => c.id === id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));

    const uniqueSubjects = Array.from(new Set(selectedObjs.map((c) => c.subject)));
    const singleSubject =
      selectedObjs.length > 0
        ? uniqueSubjects.length === 1
          ? uniqueSubjects[0]
          : undefined
        : buildSubject === "All"
        ? undefined
        : buildSubject;

    const title =
      selectedObjs.length === 1
        ? `Custom: ${selectedObjs[0].name}`
        : selectedObjs.length > 1
        ? `Custom: ${selectedObjs.length} Chapters Test`
        : `Custom ${buildExam === "main" ? "JEE Main" : "JEE Advanced"} Test`;

    const subtitle =
      selectedObjs.length > 0
        ? `${buildCount} Qs · ${buildDuration} min · ${selectedObjs.length} chapter${selectedObjs.length > 1 ? "s" : ""} (${uniqueSubjects.join(", ")})`
        : `${buildCount} Qs · ${buildDuration} min · ${buildSubject}`;

    const paper: TestPaperMeta = {
      id: `custom-${buildExam}-${selectedObjs.length}-${Date.now()}`,
      title,
      subtitle,
      exam: buildExam,
      category: "custom",
      totalQuestions: buildCount,
      durationMinutes: buildDuration,
      totalMarks: buildCount * 4,
      subject: singleSubject,
      chapterId: selectedObjs.length === 1 ? selectedObjs[0].id : undefined,
      chapterIds: selectedObjs.length > 0 ? selectedObjs.map((c) => c.id) : undefined,
    };
    setActivePaper(paper);
  };

  const leaderboardRows = [
    { rank: 1, name: "Aarav Sharma", acc: 91.4, tests: 38, score: 86.2, sub: "Overall" },
    { rank: 2, name: "Riya Deshmukh", acc: 88.2, tests: 31, score: 81.9, sub: "Physics" },
    { rank: 3, name: "Kabir Malhotra", acc: 84.5, tests: 29, score: 78.4, sub: "Maths" },
    { rank: 4, name: "Ananya Iyer", acc: 86.1, tests: 24, score: 74.0, sub: "Chemistry" },
    { rank: 5, name: "Pranav Kulkarni", acc: 79.8, tests: 22, score: 69.5, sub: "Overall" },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-5 sm:px-6 pb-20">
      {/* Top 4 Navigation Pills (matches screenshots) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <button
          onClick={() => setSection("hub")}
          className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
            section === "hub" || section === "main" || section === "advanced"
              ? "btn-accent border-transparent"
              : "border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-slate-500"
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          {isJeeTrack ? "JEE" : examConfig.shortLabel} Test Hub
        </button>
        <button
          onClick={() => setSection("analysis")}
          className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
            section === "analysis"
              ? "btn-accent border-transparent"
              : "border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-slate-500"
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          Overall Analysis
        </button>
        <button
          onClick={() => setSection("leaderboard")}
          className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
            section === "leaderboard"
              ? "btn-accent border-transparent"
              : "border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-slate-500"
          }`}
        >
          <Trophy className="h-4 w-4" />
          Leaderboard
        </button>
        <button
          onClick={() => setSection("iq")}
          className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
            section === "iq"
              ? "btn-accent border-transparent"
              : "border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-slate-500"
          }`}
        >
          <Brain className="h-4 w-4" />
          Test IQ
        </button>
      </div>

      {/* NON-JEE EXAM TRACK TEST HUB */}
      {!isJeeTrack &&
        section !== "analysis" &&
        section !== "leaderboard" &&
        section !== "iq" && (
          <ExamTrackTestHub
            key={state.preferences.examGoal}
            state={state}
            goal={state.preferences.examGoal}
            onRecordAttempt={onRecordAttempt}
          />
        )}

      {/* BIG GLOWING HUB VIEW (Opens First!) */}
      {isJeeTrack && section === "hub" && (
        <div className="space-y-5">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Hi, <span className="text-accent">{state.preferences.studentName || "Student"}</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {isHi
                ? "अपनी परीक्षा चुनें — कुल 45,000+ प्रश्न, 75-प्रश्नों के JEE Main पेपर्स और 40 JEE Advanced पेपर्स (54 प्रश्न प्रति पेपर)।"
                : `Choose your test arena: ${QUESTION_BANK_INDEX_STATS.totalQuestionsCataloged.toLocaleString()}+ indexed questions across JEE Main & Advanced.`}
            </p>
          </div>

          {/* Two Giant Glowing Hub Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* JEE Main Big Card */}
            <button
              onClick={() => {
                setSection("main");
                setMainTab("overview");
              }}
              className="card-glow-accent rounded-3xl p-6 sm:p-8 text-left flex flex-col justify-between gap-6 hover:scale-[1.01] transition-transform"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl btn-accent shadow-lg">
                    <Atom className="h-8 w-8" />
                  </div>
                  <span className="rounded-lg bg-[var(--accent-primary)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent-primary-ink)]">
                    Live
                  </span>
                </div>
                <div>
                  <h2 className="font-display text-3xl font-bold text-accent">
                    JEE Main
                  </h2>
                  <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                    Every full paper has <strong className="text-white">75 questions</strong> (25P + 25C + 25M: 20 MCQ + 5 Numerical). Chapter tests, unit tests, 162 PYQ shifts, and full CBT mocks.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 text-xs text-slate-200">
                  <span>162 PYQ shifts</span>
                  <span>·</span>
                  <span>435 Chapter tests</span>
                  <span>·</span>
                  <span>24 Full mocks</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-bold text-accent">
                  Open JEE Main Test Series
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </button>

            {/* JEE Advanced Big Card */}
            <button
              onClick={() => setSection("advanced")}
              className="card-glow-blue rounded-3xl p-6 sm:p-8 text-left flex flex-col justify-between gap-6 hover:scale-[1.01] transition-transform"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-400 text-slate-950 shadow-lg shadow-sky-500/30">
                    <GraduationCap className="h-8 w-8" />
                  </div>
                  <span className="rounded-lg bg-sky-400 px-2.5 py-1 text-[11px] font-bold text-slate-950">
                    40 Papers
                  </span>
                </div>
                <div>
                  <h2 className="font-display text-3xl font-bold text-sky-400">
                    JEE Advanced
                  </h2>
                  <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                    Complete <strong className="text-white">40 Papers (2007–2026)</strong> — Paper 1 & Paper 2 styles with <strong className="text-white">54 questions each</strong> (Single, Multi-Correct & Numerical).
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 text-xs text-slate-200">
                  <span>40 Full papers</span>
                  <span>·</span>
                  <span>54 Qs / paper</span>
                  <span>·</span>
                  <span>Paper 1 & 2</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-bold text-sky-400">
                  Open JEE Advanced Papers
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </button>
          </div>

          {/* Quick Secondary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <button
              onClick={() => {
                setSection("main");
                setMainTab("builder");
              }}
              className="card-surface rounded-2xl p-4 text-left hover:border-[var(--accent-primary)] transition-colors space-y-1.5"
            >
              <SlidersHorizontal className="h-5 w-5 text-accent" />
              <div className="font-display text-base font-bold text-white">
                Build Your Own Test
              </div>
              <div className="text-xs text-slate-400">
                Custom chapters, length, exam & timer.
              </div>
            </button>

            <button
              onClick={() => onNavigate("question-bank")}
              className="card-surface rounded-2xl p-4 text-left hover:border-sky-400 transition-colors space-y-1.5"
            >
              <BookOpen className="h-5 w-5 text-sky-400" />
              <div className="font-display text-base font-bold text-white">
                45,000+ Question Bank
              </div>
              <div className="text-xs text-slate-400">
                Browse & practice across all 87 chapters.
              </div>
            </button>

            <button
              onClick={() => onNavigate("mistakes-journal")}
              className="card-surface rounded-2xl p-4 text-left hover:border-rose-400 transition-colors space-y-1.5"
            >
              <Zap className="h-5 w-5 text-amber-400" />
              <div className="font-display text-base font-bold text-white">
                Mistakes Journal ({state.mistakes.length})
              </div>
              <div className="text-xs text-slate-400">
                Every wrong test answer auto-saved here.
              </div>
            </button>
          </div>
        </div>
      )}

      {/* JEE MAIN DRILLDOWN */}
      {isJeeTrack && section === "main" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSection("hub")}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  JEE Main Test Series
                </h2>
                <p className="text-xs text-slate-400">
                  75 Qs per full paper · NTA CBT interface · +4 / −1 marking
                </p>
              </div>
            </div>

            <button
              onClick={() => setActivePaper(JEE_MAIN_FULL_MOCKS[0])}
              className="flex items-center gap-2 rounded-xl bg-sky-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:brightness-105"
            >
              <Play className="h-4 w-4 fill-current" />
              Try a free full mock (75 Qs)
            </button>
          </div>

          {/* Sub tabs */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["overview", "Overview"],
                ["chapters", "Chapter Tests (435)"],
                ["units", "Unit Tests (88)"],
                ["mocks", "Full Mocks (24)"],
                ["pyqs", "PYQ Shifts (162)"],
                ["builder", "Build Your Own"],
              ] as [MainSubTab, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                onClick={() => setMainTab(k)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  mainTab === k
                    ? "btn-accent"
                    : "border border-slate-700 bg-slate-900/70 text-slate-300 hover:text-white"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {mainTab === "overview" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <button
                  onClick={() => setMainTab("chapters")}
                  className="card-glow-blue rounded-3xl p-6 text-left flex items-center justify-between gap-4 hover:brightness-105"
                >
                  <div className="space-y-1.5">
                    <h3 className="font-display text-2xl font-bold text-white">
                      Chapter-wise Tests
                    </h3>
                    <p className="text-xs text-slate-300">
                      5 tests for every single one of the 87 chapters (25 Qs each).
                    </p>
                    <div className="pt-2 font-mono-num text-sm font-bold text-sky-400">
                      {CHAPTER_WISE_TESTS.filter((t) => completedIds.has(t.id)).length} /{" "}
                      {CHAPTER_WISE_TESTS.length} completed
                    </div>
                  </div>
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sky-500/25 border border-sky-400/40 text-sky-300">
                    <BookOpen className="h-8 w-8" />
                  </div>
                </button>

                <button
                  onClick={() => setMainTab("units")}
                  className="card-glow-emerald rounded-3xl p-6 text-left flex items-center justify-between gap-4 hover:brightness-105"
                >
                  <div className="space-y-1.5">
                    <h3 className="font-display text-2xl font-bold text-white">
                      Unit & Class Tests
                    </h3>
                    <p className="text-xs text-slate-300">
                      45-question mixed tests across Class 11 & 12 units.
                    </p>
                    <div className="pt-2 font-mono-num text-sm font-bold text-emerald-400">
                      {UNIT_AND_CLASS_TESTS.filter((t) => completedIds.has(t.id)).length} /{" "}
                      {UNIT_AND_CLASS_TESTS.length} completed
                    </div>
                  </div>
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/25 border border-emerald-400/40 text-emerald-300">
                    <Layers className="h-8 w-8" />
                  </div>
                </button>

                <button
                  onClick={() => setMainTab("mocks")}
                  className="card-glow-purple rounded-3xl p-6 text-left flex items-center justify-between gap-4 hover:brightness-105"
                >
                  <div className="space-y-1.5">
                    <h3 className="font-display text-2xl font-bold text-white">
                      Full-Length Mocks
                    </h3>
                    <p className="text-xs text-slate-300">
                      NTA-style 75-question, 300-mark, 180-minute papers.
                    </p>
                    <div className="pt-2 font-mono-num text-sm font-bold text-violet-300">
                      {JEE_MAIN_FULL_MOCKS.filter((t) => completedIds.has(t.id)).length} /{" "}
                      {JEE_MAIN_FULL_MOCKS.length} completed
                    </div>
                  </div>
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-violet-500/25 border border-violet-400/40 text-violet-300">
                    <Target className="h-8 w-8" />
                  </div>
                </button>

                <button
                  onClick={() => setMainTab("pyqs")}
                  className="card-glow-amber rounded-3xl p-6 text-left flex items-center justify-between gap-4 hover:brightness-105"
                >
                  <div className="space-y-1.5">
                    <h3 className="font-display text-2xl font-bold text-white">
                      Previous Year Papers
                    </h3>
                    <p className="text-xs text-slate-300">
                      162 real-pattern JEE Main shifts (2019–2026) with solutions.
                    </p>
                    <div className="pt-2 font-mono-num text-sm font-bold text-amber-300">
                      {JEE_MAIN_PYQ_SHIFTS.filter((t) => completedIds.has(t.id)).length} /{" "}
                      {JEE_MAIN_PYQ_SHIFTS.length} completed
                    </div>
                  </div>
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-amber-500/25 border border-amber-400/40 text-amber-300">
                    <FileText className="h-8 w-8" />
                  </div>
                </button>
              </div>

              {/* Build Your Own Test */}
              <button
                onClick={() => setMainTab("builder")}
                className="card-glow-accent flex w-full items-center justify-between gap-4 rounded-3xl p-6 text-left hover:brightness-105"
              >
                <div className="space-y-1.5 max-w-xl">
                  <h3 className="font-display text-2xl font-bold text-white">
                    Build Your Own Test
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300">
                    Pick your exact chapters, question count (10–75), exam difficulty, and custom timer.
                  </p>
                  <div className="pt-1 text-sm font-bold text-accent flex items-center gap-1.5">
                    Build a test <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl btn-accent">
                  <SlidersHorizontal className="h-8 w-8" />
                </div>
              </button>

              {/* Test History */}
              <div className="card-surface rounded-3xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <History className="h-5 w-5 text-accent" />
                  <h3 className="font-display text-lg font-bold text-white">
                    Test history
                  </h3>
                </div>
                {state.testAttempts.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-800 p-6 text-center space-y-3">
                    <div className="text-base font-bold text-white">No tests yet</div>
                    <p className="text-xs text-slate-400">
                      Your first test shows up here with its score, accuracy, and predicted rank.
                    </p>
                    <button
                      onClick={() => setActivePaper(JEE_MAIN_PYQ_SHIFTS[0])}
                      className="rounded-xl btn-accent px-5 py-2.5 text-xs font-bold"
                    >
                      Take a free PYQ paper →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {state.testAttempts.slice(0, 6).map((at) => (
                      <div
                        key={at.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3"
                      >
                        <div>
                          <div className="text-sm font-semibold text-white">
                            {at.paperTitle}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {at.exam === "main" ? "JEE Main" : "JEE Advanced"} ·{" "}
                            {new Date(at.completedAt).toLocaleDateString()} · Accuracy {at.accuracy}%
                          </div>
                        </div>
                        <div className="font-mono-num text-base font-bold text-accent">
                          {at.score}/{at.totalMarks}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {mainTab === "chapters" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={chapSearch}
                  onChange={(e) => setChapSearch(e.target.value)}
                  placeholder="Search chapter tests..."
                  className="flex-1 min-w-[200px] rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                />
                {(["All", "Physics", "Chemistry", "Maths"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setChapFilter(s)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                      chapFilter === s
                        ? "btn-accent"
                        : "border border-slate-700 bg-slate-900 text-slate-300"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredChapterTests.map((t) => (
                  <div
                    key={t.id}
                    className="card-surface rounded-2xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="text-[11px] font-semibold text-sky-400">
                        {t.subject} · 25 Qs · 60 min
                      </div>
                      <div className="text-sm font-bold text-white mt-0.5">
                        {t.title}
                      </div>
                    </div>
                    <button
                      onClick={() => setActivePaper(t)}
                      className="rounded-xl btn-accent py-2 text-xs font-bold"
                    >
                      {completedIds.has(t.id) ? "Retake Test" : "Start Test"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mainTab === "units" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {UNIT_AND_CLASS_TESTS.slice(0, 36).map((t) => (
                <div
                  key={t.id}
                  className="card-surface rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-[11px] font-semibold text-emerald-400">
                      {t.subject} · 45 Qs · 90 min
                    </div>
                    <div className="text-sm font-bold text-white mt-0.5">{t.title}</div>
                  </div>
                  <button
                    onClick={() => setActivePaper(t)}
                    className="rounded-xl btn-accent py-2 text-xs font-bold"
                  >
                    Start Unit Test
                  </button>
                </div>
              ))}
            </div>
          )}

          {mainTab === "mocks" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {JEE_MAIN_FULL_MOCKS.map((t) => (
                <div
                  key={t.id}
                  className="card-surface rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-[11px] font-semibold text-violet-300">
                      75 Qs · 300 Marks · 180 min
                    </div>
                    <div className="text-sm font-bold text-white mt-0.5">{t.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{t.subtitle}</div>
                  </div>
                  <button
                    onClick={() => setActivePaper(t)}
                    className="rounded-xl btn-accent py-2 text-xs font-bold"
                  >
                    Launch Full Mock
                  </button>
                </div>
              ))}
            </div>
          )}

          {mainTab === "pyqs" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {JEE_MAIN_PYQ_SHIFTS.slice(0, 48).map((t) => (
                <div
                  key={t.id}
                  className="card-surface rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-[11px] font-semibold text-amber-300">
                      {t.year} Shift · 75 Qs · 180 min
                    </div>
                    <div className="text-sm font-bold text-white mt-0.5">{t.title}</div>
                  </div>
                  <button
                    onClick={() => setActivePaper(t)}
                    className="rounded-xl btn-accent py-2 text-xs font-bold"
                  >
                    Attempt Shift
                  </button>
                </div>
              ))}
            </div>
          )}

          {mainTab === "builder" && (
            <div className="card-surface rounded-3xl p-5 sm:p-6 max-w-4xl space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-white">
                    {isHi ? "अपना कस्टम टेस्ट बनाएँ" : "Custom Test Builder"}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {isHi
                      ? "Physics, Chemistry और Maths से जितने चाहें उतने चैप्टर्स चुनें।"
                      : "Pick as many chapters as you want across Physics, Chemistry & Maths."}
                  </p>
                </div>
                <div className="rounded-xl border border-[rgba(var(--accent-primary-rgb),0.4)] bg-[rgba(var(--accent-primary-rgb),0.1)] px-3 py-1.5 text-xs font-bold text-accent tabular-nums">
                  {buildChapters.length}{" "}
                  {isHi
                    ? "चैप्टर चुने गए"
                    : `chapter${buildChapters.length === 1 ? "" : "s"} selected`}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-xs text-slate-400">
                    {isHi ? "एग्ज़ाम पैटर्न" : "Exam Pattern"}
                  </label>
                  <select
                    value={buildExam}
                    onChange={(e) => setBuildExam(e.target.value as ExamType)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  >
                    <option value="main">JEE Main (MCQ + Numerical)</option>
                    <option value="advanced">JEE Advanced (Single/Multi/Num)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">
                    {isHi ? "प्रश्नों की संख्या" : "Number of Questions"}
                  </label>
                  <select
                    value={buildCount}
                    onChange={(e) => setBuildCount(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  >
                    <option value={10}>10 Questions (Quick Drill)</option>
                    <option value={15}>15 Questions</option>
                    <option value={25}>25 Questions (Chapter Test)</option>
                    <option value={30}>30 Questions</option>
                    <option value={45}>45 Questions (Unit Test)</option>
                    <option value={54}>54 Questions (JEE Advanced Full)</option>
                    <option value={60}>60 Questions</option>
                    <option value={75}>75 Questions (JEE Main Full)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">
                    {isHi ? "समय (मिनट)" : "Duration (Minutes)"}
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={240}
                    value={buildDuration}
                    onChange={(e) => setBuildDuration(Math.max(10, Number(e.target.value) || 60))}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white tabular-nums"
                  />
                </div>
              </div>

              {/* Selected Chapters Summary Chips */}
              {buildChapters.length > 0 && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-300">
                      {isHi ? "चुने हुए चैप्टर्स" : "Selected Chapters"} ({buildChapters.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setBuildChapters([])}
                      className="font-semibold text-rose-400 hover:underline"
                    >
                      {isHi ? "सभी हटाएँ" : "Clear all"}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                    {buildChapters.map((id) => {
                      const ch = ALL_CHAPTERS.find((c) => c.id === id);
                      if (!ch) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => toggleBuildChapter(id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(var(--accent-primary-rgb),0.4)] bg-[rgba(var(--accent-primary-rgb),0.12)] px-2.5 py-1 text-[11px] font-semibold text-accent hover:bg-[rgba(var(--accent-primary-rgb),0.2)]"
                        >
                          <span className="opacity-75">{ch.subject.slice(0, 3)}:</span>
                          <span className="max-w-[160px] truncate">{ch.name}</span>
                          <X className="h-3 w-3 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Multi-Chapter Selector */}
              <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(["All", "Physics", "Chemistry", "Maths"] as const).map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setBuildSubject(sub)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors ${
                          buildSubject === sub
                            ? "btn-accent border-transparent"
                            : "border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
                        }`}
                      >
                        {sub === "All" ? "PCM (All)" : sub}
                      </button>
                    ))}
                    <select
                      value={buildClassFilter}
                      onChange={(e) =>
                        setBuildClassFilter(
                          e.target.value === "All" ? "All" : (Number(e.target.value) as 11 | 12)
                        )
                      }
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
                    >
                      <option value="All">Class 11 & 12</option>
                      <option value="11">Class 11</option>
                      <option value="12">Class 12</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={selectAllVisibleBuilderChapters}
                      className="font-semibold text-accent hover:underline"
                    >
                      {isHi ? "दिख रहे सभी चुनें" : `Select all (${builderVisibleChapters.length})`}
                    </button>
                    <span className="text-slate-600">·</span>
                    <button
                      type="button"
                      onClick={clearVisibleBuilderChapters}
                      className="font-semibold text-slate-400 hover:text-rose-400"
                    >
                      {isHi ? "हटाएँ" : "Unselect shown"}
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={buildSearch}
                    onChange={(e) => setBuildSearch(e.target.value)}
                    placeholder={
                      isHi ? "चैप्टर खोजें और टिक करें..." : "Search chapters to add (multiple allowed)..."
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/70 pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>

                {builderVisibleChapters.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    {isHi ? "कोई चैप्टर नहीं मिला।" : "No chapters match your filter."}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 max-h-72 overflow-y-auto pr-1">
                    {builderVisibleChapters.map((c) => {
                      const checked = buildChapterSet.has(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleBuildChapter(c.id)}
                          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all ${
                            checked
                              ? "border-[rgba(var(--accent-primary-rgb),0.55)] bg-[rgba(var(--accent-primary-rgb),0.12)] text-white"
                              : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600"
                          }`}
                        >
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              checked
                                ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]"
                                : "border-slate-600 bg-slate-950"
                            }`}
                          >
                            {checked && <Check className="h-3 w-3 stroke-[3]" />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-semibold leading-snug">
                              {c.name}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {c.subject} · Class {c.classLevel}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <p className="text-[11px] text-slate-400">
                  {buildChapters.length === 0
                    ? isHi
                      ? "कोई चैप्टर न चुनने पर चुने गए सब्जेक्ट के सभी चैप्टर्स से मिक्स टेस्ट बनेगा।"
                      : "Tip: Leave empty to mix across all chapters in the selected subject, or tick any number of chapters above."
                    : isHi
                    ? `आपके चुने हुए ${buildChapters.length} चैप्टर्स से बराबर सवाल लिए जाएँगे।`
                    : `Questions will be balanced across your ${buildChapters.length} selected chapter${buildChapters.length === 1 ? "" : "s"} and grouped by subject.`}
                </p>
              </div>

              <button
                onClick={startCustomTest}
                className="w-full rounded-xl btn-accent py-3 text-sm font-bold"
              >
                {buildChapters.length > 0
                  ? `Launch Custom Test (${buildChapters.length} Chapter${buildChapters.length === 1 ? "" : "s"} · ${buildCount} Qs · ${buildDuration} min)`
                  : `Launch Custom Test (${buildSubject} Mix · ${buildCount} Qs · ${buildDuration} min)`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* JEE ADVANCED — ALL 40 PAPERS (54 QUESTIONS EACH) */}
      {isJeeTrack && section === "advanced" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSection("hub")}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <h2 className="font-display text-2xl font-bold text-sky-400">
                  JEE Advanced · 40 Papers
                </h2>
                <p className="text-xs text-slate-400">
                  2007–2026 Paper 1 & Paper 2 · 54 questions per paper (18P + 18C + 18M)
                </p>
              </div>
            </div>

            <select
              value={advYearFilter}
              onChange={(e) => setAdvYearFilter(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
            >
              <option value="All">All Years (40 Papers)</option>
              {Array.from({ length: 20 }, (_, i) => 2026 - i).map((yr) => (
                <option key={yr} value={String(yr)}>
                  {yr} (2 Papers)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAdvPapers.map((paper) => {
              const done = completedIds.has(paper.id);
              return (
                <div
                  key={paper.id}
                  className="card-glow-blue rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-sky-300">
                      <span>54 Questions · 216 Marks</span>
                      <span>180 min</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-white mt-1">
                      {paper.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      6 Single · 6 Multi-Correct · 6 Numerical per subject
                    </p>
                  </div>
                  <button
                    onClick={() => setActivePaper(paper)}
                    className="w-full rounded-xl bg-sky-400 py-2 text-xs font-bold text-slate-950 hover:brightness-105"
                  >
                    {done ? "Retake Paper" : "Start Paper (54 Qs)"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* OVERALL TEST ANALYSIS (ZEROED INITIALLY) */}
      {section === "analysis" && (
        <div className="space-y-5">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Overall <span className="text-accent">Analysis</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              See where your marks go, and <span className="text-accent underline">win them back.</span>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="card-glow-emerald rounded-3xl p-5 space-y-2">
              <div className="text-xs font-bold tracking-wider text-slate-300">
                PREDICTED PERCENTILE
              </div>
              <div className="font-mono-num text-3xl font-bold text-accent">
                {predictedPercentile === "—" ? "—" : `${predictedPercentile}%ile`}
              </div>
              <div className="text-xs text-slate-400">
                {state.testAttempts.length === 0 ? "take a test to see it" : `from ${state.testAttempts.length} attempt(s)`}
              </div>
            </div>

            <div className="card-glow-blue rounded-3xl p-5 space-y-2">
              <div className="text-xs font-bold tracking-wider text-slate-300">
                EXPECTED RANK (AIR)
              </div>
              <div className="font-mono-num text-3xl font-bold text-sky-400">
                {expectedAir}
              </div>
              <div className="text-xs text-slate-400">among 15.38 lakh candidates</div>
            </div>

            <div className="card-glow-amber rounded-3xl p-5 space-y-2">
              <div className="text-xs font-bold tracking-wider text-slate-300">
                LAST TEST SCORE
              </div>
              <div className="font-mono-num text-3xl font-bold text-amber-300">
                {latestAttempt ? `${latestAttempt.score}/${latestAttempt.totalMarks}` : "—"}
              </div>
              <div className="text-xs text-slate-400">
                {latestAttempt ? latestAttempt.paperTitle : "after your next test"}
              </div>
            </div>

            <div className="card-glow-purple rounded-3xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-300">
                <Crown className="h-4 w-4 text-violet-300" />
                LEARN PRO RANK (ALL TESTS)
              </div>
              <div className="font-mono-num text-3xl font-bold text-violet-300">
                {state.testAttempts.length >= 10 ? "#12" : "—"}
              </div>
              <div className="text-xs text-slate-400">
                {state.testAttempts.length >= 10
                  ? "Ranked globally"
                  : `${10 - state.testAttempts.length} tests to get ranked`}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["overview", "subjects", "chapters", "history"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setAnalysisTab(tab)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize ${
                  analysisTab === tab
                    ? "btn-accent"
                    : "border border-slate-700 bg-slate-900 text-slate-300"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {state.testAttempts.length === 0 ? (
            <div className="card-glow-accent rounded-3xl p-8 text-center space-y-3">
              <h3 className="font-display text-xl font-bold text-white">
                No tests in the last 30 days.
              </h3>
              <p className="text-xs text-slate-300">
                Complete any {examConfig.shortLabel} test to unlock subject breakdowns and weak-topic insights.
              </p>
              <button
                onClick={() => {
                  setSection(isJeeTrack ? "main" : "hub");
                  setMainTab("chapters");
                }}
                className="rounded-xl btn-accent px-5 py-2.5 text-xs font-bold"
              >
                Take a chapter test
              </button>
            </div>
          ) : (
            <div className="card-surface rounded-3xl p-5 space-y-3">
              {analysisTab === "subjects" ? (
                Array.from(
                  new Set<Subject>([
                    ...examConfig.subjects,
                    ...state.testAttempts.flatMap(
                      (a) => Object.keys(a.subjectBreakdown) as Subject[]
                    ),
                  ])
                ).map((sub) => {
                  const totC = state.testAttempts.reduce(
                    (s, a) => s + (a.subjectBreakdown[sub]?.correct ?? 0),
                    0
                  );
                  const totW = state.testAttempts.reduce(
                    (s, a) => s + (a.subjectBreakdown[sub]?.wrong ?? 0),
                    0
                  );
                  const acc = totC + totW > 0 ? Math.round((totC / (totC + totW)) * 100) : 0;
                  return (
                    <div key={sub} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold text-white">{sub}</span>
                        <span className="font-mono-num text-accent">
                          {totC} right · {totW} wrong · {acc}% accuracy
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-[var(--accent-primary)]" style={{ width: `${acc}%` }} />
                      </div>
                    </div>
                  );
                })
              ) : (
                state.testAttempts.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between border-b border-slate-800/80 pb-2.5 text-sm"
                  >
                    <div>
                      <div className="font-semibold text-white">{a.paperTitle}</div>
                      <div className="text-xs text-slate-400">
                        {a.correct}✓ · {a.wrong}✗ · {a.unattempted} skipped
                      </div>
                    </div>
                    <div className="font-mono-num font-bold text-accent">
                      {a.score}/{a.totalMarks}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* LEADERBOARD */}
      {section === "leaderboard" && (
        <div className="card-glow-accent rounded-3xl p-6 space-y-5">
          <div className="flex items-center gap-3">
            <Trophy className="h-8 w-8 text-accent" />
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Leaderboard <span className="text-accent">Ranking</span>
              </h2>
              <p className="text-xs text-slate-300">
                Sample peer benchmark — take tests to climb with your real accuracy!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["Overall", ...examConfig.subjects] as const).map((f) => {
              const active =
                lbFilter === f ||
                (f === "Overall" &&
                  lbFilter !== "Overall" &&
                  !examConfig.subjects.includes(lbFilter));
              return (
                <button
                  key={f}
                  onClick={() => setLbFilter(f)}
                  className={`rounded-xl px-4 py-1.5 text-xs font-semibold ${
                    active ? "btn-accent" : "bg-slate-900 text-slate-300"
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            {leaderboardRows.map((row) => (
              <div
                key={row.rank}
                className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-3"
              >
                <div className="flex items-center gap-3.5">
                  <span className="font-mono-num w-6 text-lg font-bold text-slate-300">
                    {row.rank}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-200">
                    {row.name.split(" ").map((p) => p[0]).join("")}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{row.name}</div>
                    <div className="text-[11px] text-slate-400">
                      {row.acc}% accuracy · {row.tests} tests
                    </div>
                  </div>
                </div>
                <div className="font-mono-num text-lg font-bold text-accent">
                  {row.score}%
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between rounded-2xl border border-[rgba(var(--accent-primary-rgb),0.4)] bg-[rgba(var(--accent-primary-rgb),0.08)] px-4 py-3">
              <div className="flex items-center gap-3.5">
                <span className="font-mono-num w-6 text-lg font-bold text-accent">—</span>
                <div>
                  <div className="text-sm font-semibold text-white">
                    {state.preferences.studentName || "You"} (You)
                  </div>
                  <div className="text-[11px] text-slate-300">
                    {state.testAttempts.length} tests taken
                  </div>
                </div>
              </div>
              <div className="font-mono-num text-lg font-bold text-accent">
                {avgPct !== null ? `${avgPct}%` : "0.0%"}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TEST IQ */}
      {section === "iq" && (
        <div className="card-glow-purple rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Brain className="h-8 w-8 text-violet-300" />
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Test IQ & Accuracy Diagnostics
              </h2>
              <p className="text-xs text-slate-300">
                Tracks your negative marking leak, stamina, and guessing efficiency.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="text-xs text-slate-400">Negative Marks Lost</div>
              <div className="font-mono-num text-2xl font-bold text-rose-400 mt-1">
                {state.testAttempts.reduce((s, a) => s + a.wrong, 0)}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="text-xs text-slate-400">Average Accuracy</div>
              <div className="font-mono-num text-2xl font-bold text-accent mt-1">
                {state.testAttempts.length > 0
                  ? `${Math.round(
                      state.testAttempts.reduce((s, a) => s + a.accuracy, 0) /
                        state.testAttempts.length
                    )}%`
                  : "0%"}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="text-xs text-slate-400">Tests Completed</div>
              <div className="font-mono-num text-2xl font-bold text-sky-400 mt-1">
                {state.testAttempts.length}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
