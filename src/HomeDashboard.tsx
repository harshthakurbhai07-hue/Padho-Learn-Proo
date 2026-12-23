import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Calendar,
  Check,
  ClipboardCheck,
  Flame,
  GraduationCap,
  Play,
  Plus,
  Rocket,
  RotateCcw,
  Share2,
  Square,
  Timer,
  Trash2,
  Zap,
} from "lucide-react";
import type { AppState, DailyTask, RouteId } from "../types";
import { formatHMS } from "../store/useAppStore";

interface HomeDashboardProps {
  state: AppState;
  focusRunning: boolean;
  focusSubject: string;
  onSetFocusSubject: (s: string) => void;
  onToggleFocus: () => void;
  onNavigate: (route: RouteId) => void;
  onAddTask: (text: string, subject?: DailyTask["subject"]) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onResetAll: () => void;
}

function getCountdown(targetIso: string, nowMs: number) {
  const diff = Math.max(0, new Date(targetIso + "T09:00:00").getTime() - nowMs);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return { d, h, m, s };
}

function getLevelInfo(secondsToday: number) {
  const hrs = secondsToday / 3600;
  if (hrs >= 10) return { lv: 8, name: "LEGEND", next: "Max reached" };
  if (hrs >= 8) return { lv: 7, name: "IITIAN", next: `${Math.ceil((10 - hrs) * 60)}m to Legend` };
  if (hrs >= 6) return { lv: 6, name: "MASTER", next: `${Math.ceil((8 - hrs) * 60)}m to IITian` };
  if (hrs >= 4) return { lv: 5, name: "ACHIEVER", next: `${Math.ceil((6 - hrs) * 60)}m to Master` };
  if (hrs >= 2.5) return { lv: 4, name: "GRINDER", next: `${Math.ceil((4 - hrs) * 60)}m to Achiever` };
  if (hrs >= 1.5) return { lv: 3, name: "SOLVER", next: `${Math.ceil((2.5 - hrs) * 60)}m to Grinder` };
  if (hrs >= 0.5) return { lv: 2, name: "BUILDER", next: `${Math.ceil((1.5 - hrs) * 60)}m to Solver` };
  return { lv: 1, name: "BEGINNER", next: `${Math.max(1, Math.ceil((0.5 - hrs) * 60))}m to Builder` };
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  state,
  focusRunning,
  focusSubject,
  onSetFocusSubject,
  onToggleFocus,
  onNavigate,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onResetAll,
}) => {
  const { preferences } = state;
  const isHi = preferences.language === "hi";
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [quickTask, setQuickTask] = useState("");
  const [quickSub, setQuickSub] = useState<DailyTask["subject"]>("Physics");

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const cdJan = getCountdown(preferences.examDates.mainJan, nowMs);
  const cdApr = getCountdown(preferences.examDates.mainApr, nowMs);
  const cdAdv = getCountdown(preferences.examDates.advanced, nowMs);

  const hoursToday = state.focusSecondsToday / 3600;
  const goalPct = Math.min(100, Math.round((hoursToday / preferences.dailyGoalHours) * 100));
  const doneTasks = state.tasks.filter((t) => t.done).length;
  const levelInfo = getLevelInfo(state.focusSecondsToday);

  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    if (hr < 12) return isHi ? "सुप्रभात" : "Good morning";
    if (hr < 17) return isHi ? "नमस्कार" : "Good afternoon";
    return isHi ? "शुभ संध्या" : "Good evening";
  }, [isHi]);

  const circumference = 2 * Math.PI * 20;
  const strokeDashoffset = circumference - (goalPct / 100) * circumference;

  const avgMin = Math.round(
    state.last7DaysSeconds.reduce((s, d) => s + d.seconds, 0) / 7 / 60
  );
  const moreForPurple = Math.max(0, 120 - avgMin);
  const mHrs = Math.floor(moreForPurple / 60);
  const mMins = moreForPurple % 60;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-5 sm:px-6 pb-20">
      {/* Rank Booster Banner */}
      <button
        onClick={() => onNavigate("rank-booster")}
        className="card-glow-amber flex w-full items-center justify-between gap-4 rounded-2xl p-4 sm:p-5 text-left hover:brightness-105 transition-all"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/20 border border-amber-400/30 text-amber-300">
            <Rocket className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-white">
              {isHi ? "रैंक बूस्टर" : "Rank Booster"}
            </h2>
            <p className="text-xs sm:text-sm text-amber-100/80 line-clamp-2">
              {isHi
                ? "फ़ॉरगेटिंग रडार: जो कॉन्सेप्ट भूल रहे हैं उन्हें तुरंत रिवाइज़ करें और मार्क्स बचाएँ।"
                : "Forgetting Radar: the concepts slipping out of memory, and the marks at risk."}
            </p>
          </div>
        </div>
        <ArrowRight className="h-5 w-5 shrink-0 text-amber-300" />
      </button>

      {/* Main Grid: Hero + Quick Focus */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        {/* Hero Greeting Card */}
        <section className="card-glow-accent rounded-3xl p-5 sm:p-6 lg:col-span-7 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs font-semibold tracking-wide text-sky-300">
                {preferences.examGoal} {preferences.targetExamYear} · Class {preferences.studentClass}
              </div>
              <button
                onClick={onResetAll}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/70 text-slate-300 hover:text-white hover:border-slate-500"
                title={isHi ? "सब 00:00 रीसेट करें" : "Reset stats to 00:00"}
                aria-label="Reset stats to zero"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {greeting},{" "}
              <span className="text-accent">
                {preferences.studentName?.trim() || "Student"}!
              </span>
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
              {isHi
                ? "अपना स्टडी ट्रैकर शुरू करें — सब कुछ 00:00 से फ्रेश शुरू है।"
                : "Make your study tracker and I'll line up your tasks every day. All stats start fresh at zero."}
            </p>

            <p className="text-xs text-slate-400">
              {isHi ? "आपका रंग:" : "Your colour:"}{" "}
              <span className="font-semibold text-emerald-400">Green</span> ·{" "}
              <span className="tabular-nums">{avgMin}m/day average</span> ·{" "}
              <span className="tabular-nums">
                {mHrs}h {mMins}m
              </span>{" "}
              {isHi ? "और प्रति दिन" : "more a day for"}{" "}
              <span className="font-semibold text-violet-400">Purple</span>
            </p>
          </div>

          {/* Exam Countdowns */}
          <div className="space-y-2">
            {[
              {
                label: "JEE MAIN JAN ATTEMPT",
                date: preferences.examDates.mainJan,
                cd: cdJan,
                border: "border-emerald-500/30 bg-emerald-950/30",
                accent: "text-emerald-400",
              },
              {
                label: "JEE MAIN APRIL ATTEMPT",
                date: preferences.examDates.mainApr,
                cd: cdApr,
                border: "border-sky-500/30 bg-sky-950/30",
                accent: "text-sky-400",
              },
              {
                label: "JEE ADVANCED",
                date: preferences.examDates.advanced,
                cd: cdAdv,
                border: "border-violet-500/30 bg-violet-950/30",
                accent: "text-violet-400",
              },
            ].map((row) => (
              <div
                key={row.label}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${row.border}`}
              >
                <div>
                  <div className={`text-[11px] font-bold tracking-wide ${row.accent}`}>
                    {row.label}
                  </div>
                  <div className="text-[11px] text-slate-400">{row.date}</div>
                </div>
                <div className="font-mono-num text-sm sm:text-base font-semibold text-white">
                  {row.cd.d}d {String(row.cd.h).padStart(2, "0")}h{" "}
                  {String(row.cd.m).padStart(2, "0")}m{" "}
                  {String(row.cd.s).padStart(2, "0")}s
                </div>
              </div>
            ))}
          </div>

          {/* 2x2 Stat Cards — All Strictly Zeroed Initially */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-sky-500/20 bg-sky-950/25 p-4">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900/90 border border-slate-700/70 text-sky-400">
                <ClipboardCheck className="h-5 w-5" />
              </div>
              <div className="font-mono-num text-2xl font-bold text-sky-400">
                {doneTasks}
                <span className="text-slate-400 text-lg">/{state.tasks.length}</span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {isHi ? "आज के टास्क" : "Tasks today"}
              </div>
            </div>

            <div className="rounded-2xl border border-[rgba(var(--accent-primary-rgb),0.24)] bg-[#141d0f]/60 p-4">
              <div className="mb-2 flex items-center justify-between">
                <div className="relative flex h-12 w-12 items-center justify-center">
                  <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      fill="none"
                      stroke="rgba(148,163,184,0.18)"
                      strokeWidth="4"
                    />
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      fill="none"
                      stroke="var(--accent-primary)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                    />
                  </svg>
                  <Timer className="h-4 w-4 text-accent absolute" />
                </div>
              </div>
              <div className="font-mono-num text-2xl font-bold text-accent">
                {hoursToday.toFixed(1)}
                <span className="text-slate-400 text-sm font-normal">
                  /{preferences.dailyGoalHours} hrs
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {isHi ? "आज का फोकस" : "Focus today"}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-500/20 bg-amber-950/20 p-4">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900/90 border border-slate-700/70 text-amber-400">
                <Flame className="h-5 w-5" />
              </div>
              <div className="font-mono-num text-2xl font-bold text-white">
                {state.dayStreak}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {isHi ? "दिनों की स्ट्रीक" : "Day streak"}
              </div>
            </div>

            <div className="rounded-2xl border border-fuchsia-500/20 bg-fuchsia-950/25 p-4">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900/90 border border-slate-700/70 text-fuchsia-400">
                <Zap className="h-5 w-5" />
              </div>
              <div className="font-mono-num text-2xl font-bold text-fuchsia-400">
                {state.seasonXp}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {isHi ? "सीज़न XP" : "Season XP"}
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Live Focus Timer + Level Compass */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Quick Focus Timer Card */}
          <section className="card-surface rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-slate-400">
                {focusRunning
                  ? isHi ? `फोकस चालू है · ${focusSubject}` : `Focusing · ${focusSubject}`
                  : isHi ? "जब आप तैयार हों" : "Ready when you are"}
              </div>
              <button
                onClick={() => onNavigate("focus-mode")}
                className="text-xs font-semibold text-accent hover:underline"
              >
                {isHi ? "पूरा फोकस मोड →" : "Full focus →"}
              </button>
            </div>

            <div>
              <div className="font-mono-num text-4xl font-bold tracking-wider text-white">
                {formatHMS(state.focusSecondsToday)}
              </div>
              <div className="text-[11px] font-medium tracking-widest text-slate-400 mt-1">
                TODAY
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={focusSubject}
                onChange={(e) => onSetFocusSubject(e.target.value)}
                className="flex-1 min-w-[120px] rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-medium text-white focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Maths">Maths</option>
                {state.customSubjects.map((cs) => (
                  <option key={cs.id} value={cs.name}>
                    {cs.name}
                  </option>
                ))}
              </select>

              <button
                onClick={onToggleFocus}
                className="flex items-center justify-center gap-2 rounded-xl btn-accent px-5 py-2.5 text-sm font-bold whitespace-nowrap"
              >
                {focusRunning ? (
                  <>
                    <Square className="h-4 w-4 fill-current" />
                    {isHi ? "रोकें" : "Pause focus"}
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    {isHi ? "फोकस शुरू करें" : "Start focus"}
                  </>
                )}
              </button>
            </div>

            <div className="text-xs text-slate-400">
              <span className="font-semibold text-accent">
                Level {levelInfo.lv} · {levelInfo.name}
              </span>{" "}
              · {levelInfo.next}
            </div>
          </section>

          {/* Compass Level Emblem Card */}
          <section className="card-glow-accent flex-1 rounded-3xl p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
              <span className="tabular-nums">
                ~{cdJan.d} days to JEE Main {preferences.targetExamYear}
              </span>
              <button
                onClick={() => onNavigate("day-card")}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-slate-500"
              >
                <Share2 className="h-3.5 w-3.5" />
                Day card
              </button>
            </div>

            <div className="flex items-center justify-center py-2">
              <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-[rgba(var(--accent-primary-rgb),0.45)] bg-[radial-gradient(circle,rgba(var(--accent-primary-rgb),0.22),transparent_70%)]">
                <div className="flex h-24 w-24 items-center justify-center rounded-full border border-dashed border-[rgba(var(--accent-primary-rgb),0.55)]">
                  <GraduationCap className="h-12 w-12 text-accent" />
                </div>
              </div>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold tracking-wider text-slate-400">
                  LEVEL {levelInfo.lv} / 8 · TODAY
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-accent tracking-wide">
                  {levelInfo.name}
                </div>
              </div>
              <button
                onClick={() => onNavigate("test-analysis")}
                className="flex items-center gap-1.5 rounded-xl border border-[rgba(var(--accent-primary-rgb),0.55)] bg-[rgba(var(--accent-primary-rgb),0.08)] px-4 py-2 text-xs font-bold text-accent hover:bg-[rgba(var(--accent-primary-rgb),0.16)]"
              >
                <BarChart3 className="h-4 w-4" />
                Analysis
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Quick Test Series Hub Shortcut */}
      <button
        onClick={() => onNavigate("test-series")}
        className="card-glow-accent flex w-full items-center justify-between gap-4 rounded-2xl p-4 sm:p-5 text-left hover:brightness-105 transition-all"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl btn-accent">
            <ClipboardCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold tracking-wider text-accent">
              TEST SERIES HUB
            </div>
            <div className="font-display text-lg font-bold text-white">
              {isHi
                ? "JEE Main (75 Qs) और JEE Advanced (40 पेपर्स · 54 Qs)"
                : "JEE Main & Advanced Test Series (45,000+ Questions)"}
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              {isHi
                ? "बड़ा हब खोलें — अपनी पसंद के अनुसार JEE Main या Advanced चुनें।"
                : "Click to open the full hub and choose JEE Main or JEE Advanced papers."}
            </div>
          </div>
        </div>
        <ArrowRight className="h-5 w-5 shrink-0 text-accent" />
      </button>

      {/* Biweekly Test Alert */}
      <div className="card-glow-blue rounded-2xl p-4 sm:p-5 space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1.5 font-bold text-sky-400 tracking-wide">
            <Bell className="h-3.5 w-3.5" />
            15-DAY BIWEEKLY TEST ALERT
          </span>
          <span className="text-[11px] font-semibold text-accent">
            SYLLABUS READY
          </span>
        </div>
        <div className="font-display text-base sm:text-lg font-bold text-white">
          Upcoming Minor Test · Advance 1-Week Syllabus
        </div>
        <p className="text-xs sm:text-sm text-slate-300">
          Phy: Units & Kinematics · Chem: Mole & Atomic Structure · Maths: Quadratic & Sequence
        </p>
      </div>

      {/* Bottom Row: My Daily Plan + 91-Day Consistency Heatmap */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* My Daily Plan */}
        <section className="card-surface rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-accent" />
              <h2 className="font-display text-lg font-bold text-white">
                {isHi ? "मेरा डेली प्लान" : "My Daily Plan"}
              </h2>
              <span className="text-xs text-slate-400 tabular-nums">
                {doneTasks} of {state.tasks.length} done
              </span>
            </div>
            <button
              onClick={() => onNavigate("daily-plan")}
              className="text-xs font-semibold text-accent hover:underline"
            >
              {isHi ? "पूरा प्लान →" : "Open my plan →"}
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!quickTask.trim()) return;
              onAddTask(quickTask, quickSub);
              setQuickTask("");
            }}
            className="flex flex-wrap sm:flex-nowrap gap-2"
          >
            <input
              type="text"
              value={quickTask}
              onChange={(e) => setQuickTask(e.target.value)}
              placeholder={isHi ? "+ नया टास्क जोड़ें..." : "+ Add quick task..."}
              className="flex-1 min-w-[160px] rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
            />
            <select
              value={quickSub}
              onChange={(e) =>
                setQuickSub(e.target.value as DailyTask["subject"])
              }
              className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-slate-200"
            >
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Maths">Maths</option>
              <option value="General">General</option>
            </select>
            <button
              type="submit"
              className="flex items-center gap-1 rounded-xl btn-accent px-4 py-2 text-xs font-bold"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>

          {state.tasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 p-5 text-center text-xs text-slate-400">
              {isHi
                ? "अभी 0 टास्क हैं। ऊपर से अपना पहला लक्ष्य जोड़ें!"
                : "0 tasks yet — add your first daily target above to begin."}
            </div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {state.tasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2.5"
                >
                  <button
                    onClick={() => onToggleTask(task.id)}
                    className="flex items-center gap-2.5 min-w-0 text-left flex-1"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        task.done
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]"
                          : "border-slate-600"
                      }`}
                    >
                      {task.done && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span
                      className={`truncate text-sm ${
                        task.done ? "line-through text-slate-500" : "text-slate-100"
                      }`}
                    >
                      {task.text}
                    </span>
                  </button>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {task.subject}
                  </span>
                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="text-slate-500 hover:text-rose-400 p-1"
                    aria-label="Delete task"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 91-Day Consistency Heatmap */}
        <section className="card-surface rounded-3xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                {isHi ? "91-दिन स्टडी कंसिस्टेंसी" : "91-Day Study Consistency Heatmap"}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {isHi ? "13 सप्ताह · फ्रेश 00:00 शुरुआत" : "13 weeks · Live local sync"}
              </p>
            </div>
            <div className="text-xs font-mono-num text-accent">
              {state.heatmap91.filter((x) => x > 0).length}/91 days
            </div>
          </div>

          <div className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-1.5">
            {state.heatmap91.map((secs, idx) => {
              const hrs = secs / 3600;
              const bg =
                hrs >= 6
                  ? "bg-[var(--accent-primary)]"
                  : hrs >= 3
                  ? "bg-[rgba(var(--accent-primary-rgb),0.65)]"
                  : hrs >= 1
                  ? "bg-[rgba(var(--accent-primary-rgb),0.38)]"
                  : hrs > 0
                  ? "bg-[rgba(var(--accent-primary-rgb),0.2)]"
                  : "bg-slate-800/75";
              return (
                <div
                  key={idx}
                  title={`Day ${idx + 1}: ${(hrs).toFixed(1)} hrs`}
                  className={`aspect-square rounded-[4px] ${bg}`}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>{isHi ? "कम" : "Less"}</span>
            <div className="flex items-center gap-1">
              <span className="h-3 w-3 rounded-[3px] bg-slate-800/75" />
              <span className="h-3 w-3 rounded-[3px] bg-[rgba(var(--accent-primary-rgb),0.2)]" />
              <span className="h-3 w-3 rounded-[3px] bg-[rgba(var(--accent-primary-rgb),0.38)]" />
              <span className="h-3 w-3 rounded-[3px] bg-[rgba(var(--accent-primary-rgb),0.65)]" />
              <span className="h-3 w-3 rounded-[3px] bg-[var(--accent-primary)]" />
            </div>
            <span>{isHi ? "अधिक" : "More"}</span>
          </div>
        </section>
      </div>
    </div>
  );
};
