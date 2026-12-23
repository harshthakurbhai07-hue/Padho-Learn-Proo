import React, { useState } from "react";
import {
  Play,
  Plus,
  Square,
  Trash2,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import type {
  AmbientSoundId,
  AppState,
  TimerMode,
  UserPreferences,
} from "../types";
import { formatHMShort, formatHMS } from "../store/useAppStore";

interface FocusModeViewProps {
  state: AppState;
  running: boolean;
  activeSubject: string;
  timerMode: TimerMode;
  onChangeMode: (mode: TimerMode) => void;
  onSelectSubject: (subject: string) => void;
  onToggleRun: () => void;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  onAddSubject: (name: string, color: string) => void;
  onRemoveSubject: (id: string) => void;
  remainingCountdownSec: number;
  isBreak: boolean;
}

const SOUNDS: { id: AmbientSoundId; label: string }[] = [
  { id: "off", label: "Off" },
  { id: "piano", label: "Soft piano" },
  { id: "pad", label: "Calm pad" },
  { id: "chimes", label: "Wind chimes" },
  { id: "rain", label: "Gentle rain" },
  { id: "waves", label: "Ocean waves" },
];

export const FocusModeView: React.FC<FocusModeViewProps> = ({
  state,
  running,
  activeSubject,
  timerMode,
  onChangeMode,
  onSelectSubject,
  onToggleRun,
  onUpdatePrefs,
  onAddSubject,
  onRemoveSubject,
  remainingCountdownSec,
  isBreak,
}) => {
  const { preferences } = state;
  const isHi = preferences.language === "hi";
  const [showAdd, setShowAdd] = useState(false);
  const [newSubName, setNewSubName] = useState("");
  const [newSubColor, setNewSubColor] = useState("#a78bfa");

  const goalSecs = preferences.dailyGoalHours * 3600;
  const pct = Math.min(100, Math.round((state.focusSecondsToday / Math.max(1, goalSecs)) * 100));
  const circ = 2 * Math.PI * 30;
  const offset = circ - (pct / 100) * circ;

  const avgMin = Math.round(
    state.last7DaysSeconds.reduce((s, d) => s + d.seconds, 0) / 7 / 60
  );
  const moreForPurple = Math.max(0, 120 - avgMin);
  const weekTotal = state.last7DaysSeconds.reduce((s, d) => s + d.seconds, 0);
  const goalsHit = state.last7DaysSeconds.filter(
    (d) => d.seconds >= goalSecs
  ).length;

  const baseSubjects = [
    { id: "phy", name: "Physics", color: "#3b82f6", grad: "from-blue-950/80 to-blue-900/20", iconBg: "bg-blue-500" },
    { id: "chem", name: "Chemistry", color: "#f43f5e", grad: "from-rose-950/80 to-rose-900/20", iconBg: "bg-rose-500" },
    { id: "math", name: "Maths", color: "#22c55e", grad: "from-emerald-950/80 to-emerald-900/20", iconBg: "bg-emerald-500" },
  ];

  const displayTime =
    timerMode === "stopwatch"
      ? formatHMS(state.focusSecondsToday)
      : formatHMS(remainingCountdownSec);

  const maxBar = Math.max(
    1,
    ...state.last7DaysSeconds.map((d) => d.seconds),
    goalSecs
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-5 sm:px-6 pb-20">
      {/* Main Start Focus Button + Subject Selector */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <button
          onClick={onToggleRun}
          className="flex flex-1 items-center justify-center gap-3 rounded-2xl btn-accent py-4 px-6 text-base font-extrabold tracking-wide uppercase transition-transform active:scale-[0.99]"
        >
          {running ? (
            <>
              <Square className="h-5 w-5 fill-current" />
              {isHi ? `रोकें · ${activeSubject}` : `PAUSE FOCUS · ${activeSubject.toUpperCase()}`}
            </>
          ) : (
            <>
              <Play className="h-5 w-5 fill-current" />
              {isHi ? `फोकस शुरू करें · ${activeSubject}` : `START FOCUS · ${activeSubject.toUpperCase()}`}
            </>
          )}
        </button>

        <select
          value={activeSubject}
          onChange={(e) => onSelectSubject(e.target.value)}
          aria-label={isHi ? "विषय चुनें" : "Select subject"}
          className="sm:w-48 shrink-0 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-4 text-sm font-semibold text-white focus:border-[var(--accent-primary)] focus:outline-none cursor-pointer"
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
      </div>

      <div className="text-center">
        <div className="font-mono-num text-4xl sm:text-5xl font-bold text-white tracking-wider">
          {displayTime}
        </div>
        <div className="text-xs text-slate-400 mt-1">
          {timerMode === "stopwatch"
            ? isHi ? "आज का कुल स्टॉपवॉच समय" : "Total focus logged today"
            : isBreak
            ? isHi ? "ब्रेक चल रहा है — आराम करें" : "Break timer running — stretch & hydrate"
            : `${timerMode === "pomodoro" ? "Pomodoro" : "Grind"} session · ${activeSubject}`}
        </div>
      </div>

      {/* Daily Goal Ring Card */}
      <section className="card-surface rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 72 72">
              <circle
                cx="36"
                cy="36"
                r="30"
                fill="none"
                stroke="rgba(148,163,184,0.16)"
                strokeWidth="7"
              />
              <circle
                cx="36"
                cy="36"
                r="30"
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={offset}
              />
            </svg>
            <span className="font-mono-num text-sm font-bold text-accent">
              {pct}%
            </span>
          </div>
          <div>
            <div className="font-mono-num text-2xl font-bold text-white">
              {preferences.dailyGoalHours}h 0m
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              {isHi ? "दैनिक लक्ष्य" : "Daily goal"} ·{" "}
              <span className="tabular-nums">
                {formatHMShort(state.focusSecondsToday)} done
              </span>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-300">
          Your colour:{" "}
          <span className="font-semibold text-emerald-400">Green</span> ·{" "}
          <span className="tabular-nums">{avgMin}m/day average</span> ·{" "}
          <span className="tabular-nums">
            {Math.floor(moreForPurple / 60)}h {moreForPurple % 60}m
          </span>{" "}
          more a day for{" "}
          <span className="font-semibold text-violet-400">Purple</span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs text-slate-300">
            Daily goal
            <select
              value={preferences.dailyGoalHours}
              onChange={(e) =>
                onUpdatePrefs({ dailyGoalHours: Number(e.target.value) })
              }
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
            >
              {[2, 4, 6, 8, 10, 12, 14].map((h) => (
                <option key={h} value={h}>
                  {h} hours
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={preferences.lowPowerFocus}
              onChange={(e) =>
                onUpdatePrefs({ lowPowerFocus: e.target.checked })
              }
              className="h-4 w-4 accent-[var(--accent-primary)] rounded"
            />
            Low power (no animations)
          </label>
        </div>
      </section>

      {/* Timer Mode + Ambient Sounds */}
      <section className="card-surface rounded-3xl p-5 space-y-5">
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-white">
            {isHi ? "टाइमर मोड" : "Timer mode"}
          </h2>
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-slate-800 bg-slate-950/70 p-1">
            {(
              [
                { id: "stopwatch", label: "Stopwatch" },
                { id: "pomodoro", label: "Pomodoro" },
                { id: "grind", label: "Grind" },
              ] as { id: TimerMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                onClick={() => onChangeMode(m.id)}
                className={`rounded-xl py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
                  timerMode === m.id
                    ? "btn-accent"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {timerMode === "stopwatch" && (
            <p className="text-xs text-slate-400">
              Counts up until you stop. Keeps tracking smoothly while you switch features.
            </p>
          )}
          {timerMode === "pomodoro" && (
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-300">
              <span>Focus</span>
              <select
                value={preferences.pomodoroFocusMin}
                onChange={(e) =>
                  onUpdatePrefs({ pomodoroFocusMin: Number(e.target.value) })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              >
                {[15, 25, 30, 45, 50, 60].map((v) => (
                  <option key={v} value={v}>
                    {v} min
                  </option>
                ))}
              </select>
              <span>then break</span>
              <select
                value={preferences.pomodoroBreakMin}
                onChange={(e) =>
                  onUpdatePrefs({ pomodoroBreakMin: Number(e.target.value) })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              >
                {[5, 10, 15, 20].map((v) => (
                  <option key={v} value={v}>
                    {v} min
                  </option>
                ))}
              </select>
            </div>
          )}
          {timerMode === "grind" && (
            <p className="text-xs text-slate-400">
              {preferences.grindFocusMin} min focus, {preferences.grindBreakMin} min break, repeat.
            </p>
          )}
        </div>

        {/* Background Sound */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-white">
            {isHi ? "बैकग्राउंड साउंड" : "Background sound"}
          </h2>
          <div className="flex flex-wrap gap-2">
            {SOUNDS.map((s) => {
              const active = preferences.ambientSound === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => onUpdatePrefs({ ambientSound: s.id })}
                  className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "border-sky-400 bg-sky-500 text-white"
                      : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  {s.id === "off" ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  {s.label}
                </button>
              );
            })}
          </div>
          <label className="flex items-center gap-3 text-xs text-slate-400">
            Volume
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={preferences.ambientVolume}
              onChange={(e) =>
                onUpdatePrefs({ ambientVolume: Number(e.target.value) })
              }
              className="flex-1 max-w-xs accent-sky-400"
            />
            <span className="tabular-nums w-9 text-right">
              {Math.round(preferences.ambientVolume * 100)}%
            </span>
          </label>
          <p className="text-[11px] text-slate-500">
            Plays softly in your browser while a focus timer is running.
          </p>
        </div>
      </section>

      {/* Your Subjects */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-white">
          Your <span className="text-accent">subjects</span>
        </h2>

        <div className="space-y-2.5">
          {baseSubjects.map((sub) => {
            const secs = state.focusBySubject[sub.name] ?? 0;
            const isSelected = activeSubject === sub.name;
            return (
              <div
                key={sub.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border bg-gradient-to-r ${sub.grad} p-4 ${
                  isSelected ? "border-[var(--accent-primary)]" : "border-slate-800/80"
                }`}
              >
                <button
                  onClick={() => {
                    onSelectSubject(sub.name);
                    if (!running || activeSubject === sub.name) onToggleRun();
                  }}
                  className="flex items-center gap-3.5 text-left flex-1 min-w-0"
                >
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${sub.iconBg} text-white`}
                  >
                    {running && isSelected ? (
                      <Square className="h-5 w-5 fill-current" />
                    ) : (
                      <Play className="h-5 w-5 fill-current ml-0.5" />
                    )}
                  </span>
                  <div>
                    <div className="font-display text-base font-bold text-white">
                      {sub.name}
                    </div>
                    <div className="text-xs text-slate-300">
                      {running && isSelected ? "Running…" : "Tap to start"}
                    </div>
                  </div>
                </button>
                <div className="font-mono-num text-xl sm:text-2xl font-bold text-white">
                  {formatHMS(secs)}
                </div>
              </div>
            );
          })}

          {state.customSubjects.map((cs) => {
            const secs = state.focusBySubject[cs.name] ?? 0;
            const isSelected = activeSubject === cs.name;
            return (
              <div
                key={cs.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border bg-slate-900/70 p-4 ${
                  isSelected ? "border-[var(--accent-primary)]" : "border-slate-800"
                }`}
              >
                <button
                  onClick={() => {
                    onSelectSubject(cs.name);
                    if (!running || activeSubject === cs.name) onToggleRun();
                  }}
                  className="flex items-center gap-3.5 text-left flex-1 min-w-0"
                >
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: cs.color }}
                  >
                    <Play className="h-5 w-5 fill-current ml-0.5" />
                  </span>
                  <div>
                    <div className="font-display text-base font-bold text-white truncate">
                      {cs.name}
                    </div>
                    <div className="text-xs text-slate-400">Custom subject</div>
                  </div>
                </button>
                <div className="flex items-center gap-2">
                  <div className="font-mono-num text-xl font-bold text-white">
                    {formatHMS(secs)}
                  </div>
                  <button
                    onClick={() => onRemoveSubject(cs.id)}
                    className="text-slate-500 hover:text-rose-400 p-1.5"
                    aria-label="Remove custom subject"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {!showAdd ? (
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-900/40 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:border-[var(--accent-primary)] hover:text-accent"
          >
            <Plus className="h-4 w-4" />
            Add subject
          </button>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newSubName.trim()) return;
              onAddSubject(newSubName, newSubColor);
              setNewSubName("");
              setShowAdd(false);
            }}
            className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900/80 p-3"
          >
            <input
              type="text"
              value={newSubName}
              onChange={(e) => setNewSubName(e.target.value)}
              placeholder="Subject name (e.g. Revision, Backlog)"
              className="flex-1 min-w-[160px] rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:outline-none"
            />
            <input
              type="color"
              value={newSubColor}
              onChange={(e) => setNewSubColor(e.target.value)}
              className="h-9 w-10 rounded cursor-pointer bg-transparent"
            />
            <button type="submit" className="rounded-lg btn-accent px-4 py-2 text-xs font-bold">
              Add
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-lg bg-slate-800 px-3 py-2 text-xs text-slate-300"
            >
              Cancel
            </button>
          </form>
        )}
      </section>

      {/* Today by subject + Last 7 days */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="card-glow-purple rounded-3xl p-5 space-y-4">
          <h3 className="font-display text-lg font-bold text-white">
            Today by <span className="text-violet-300">subject</span>
          </h3>
          {state.focusSecondsToday === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700/80 p-6 text-center text-xs text-slate-400">
              00:00:00 studied today — tap Play on Physics, Chemistry, or Maths to begin.
            </div>
          ) : (
            <div className="space-y-3">
              {Object.entries(state.focusBySubject).map(([name, secs]) => {
                const subPct = Math.round(
                  (secs / Math.max(1, state.focusSecondsToday)) * 100
                );
                return (
                  <div key={name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-200 font-medium">{name}</span>
                      <span className="font-mono-num text-slate-300">
                        {formatHMShort(secs)} ({subPct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sky-400"
                        style={{ width: `${subPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card-glow-blue rounded-3xl p-5 space-y-4">
          <div className="flex items-start justify-between">
            <h3 className="font-display text-lg font-bold text-white">
              Last <span className="text-sky-400">7 days</span>
            </h3>
            <div className="flex items-center gap-4 text-right">
              <div>
                <div className="font-mono-num text-base font-bold text-sky-400">
                  {formatHMShort(weekTotal)}
                </div>
                <div className="text-[11px] text-slate-400">studied</div>
              </div>
              <div>
                <div className="font-mono-num text-base font-bold text-accent">
                  {goalsHit}/7
                </div>
                <div className="text-[11px] text-slate-400">goal hit</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4">
            {state.last7DaysSeconds.map((item) => {
              const hPct = Math.round((item.seconds / maxBar) * 100);
              return (
                <div
                  key={item.day}
                  className="flex flex-col items-center justify-end gap-1.5 h-full"
                >
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className="w-full rounded-t-md bg-sky-400/90 min-h-[2px]"
                      style={{ height: `${Math.max(2, hPct)}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-400">{item.day}</div>
                  <div className="text-[10px] text-slate-500 tabular-nums">
                    {item.seconds === 0 ? "—" : formatHMShort(item.seconds)}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Study Groups placeholder card */}
      <section className="card-surface rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-500/20 text-pink-300">
            <Users className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-semibold text-white">Study groups</div>
            <div className="text-xs text-slate-400">
              Start a room with friends and track live daily focus streaks together.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
