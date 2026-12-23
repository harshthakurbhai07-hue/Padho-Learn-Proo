import React, { useState } from "react";
import {
  Check,
  Download,
  LogOut,
  Palette,
  RotateCcw,
  Upload,
  User,
  X,
} from "lucide-react";
import type {
  AccentTheme,
  AppState,
  ExamGoal,
  StudentClass,
  StudyStream,
  TargetExamYear,
  UserPreferences,
  ViewStyle,
} from "../types";

interface CustomizationModalProps {
  open: boolean;
  onClose: () => void;
  state: AppState;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  onResetAll: () => void;
  onImportJson: (raw: string) => boolean;
  onLogout: () => void;
}

const ACCENTS: { id: AccentTheme; label: string; color: string }[] = [
  { id: "lime", label: "Electric Lime", color: "#c8f52e" },
  { id: "blue", label: "Sky Cyan", color: "#38bdf8" },
  { id: "amber", label: "Solar Amber", color: "#fbbf24" },
  { id: "purple", label: "Aurora Violet", color: "#c084fc" },
  { id: "emerald", label: "Emerald Mint", color: "#34d399" },
];

const VIEW_STYLES: { id: ViewStyle; label: string; desc: string }[] = [
  { id: "modern", label: "Modern Grid", desc: "Graph dark canvas + glow cards" },
  { id: "classic", label: "Classic Slate", desc: "Clean neutral navy layout" },
  { id: "aurora", label: "Aurora Night", desc: "Deep indigo ambient aesthetic" },
];

export const CustomizationModal: React.FC<CustomizationModalProps> = ({
  open,
  onClose,
  state,
  onUpdatePrefs,
  onResetAll,
  onImportJson,
  onLogout,
}) => {
  const { preferences } = state;
  const isHi = preferences.language === "hi";
  const [confirmReset, setConfirmReset] = useState(false);
  const [importMsg, setImportMsg] = useState("");

  if (!open) return null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `padho-learn-pro-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJson(String(reader.result || ""));
      setImportMsg(
        ok
          ? isHi ? "बैकअप सफलतापूर्वक लोड हुआ!" : "Backup restored successfully!"
          : isHi ? "अमान्य बैकअप फ़ाइल।" : "Invalid backup JSON file."
      );
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/70 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-[#0c121e] border-l border-slate-800 shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Palette className="h-5 w-5 text-accent" />
            <h2 className="font-display text-lg font-bold text-white">
              {isHi ? "कस्टमाइज़ेशन और सेटिंग्स" : "Customize padho Learn Pro"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close customization panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Student Profile */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-400">
              <User className="h-3.5 w-3.5" />
              {isHi ? "प्रोफ़ाइल और लक्ष्य" : "Profile & Exam Target"}
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                {isHi ? "आपका नाम" : "Student Name"}
              </label>
              <input
                type="text"
                value={preferences.studentName}
                onChange={(e) => onUpdatePrefs({ studentName: e.target.value })}
                placeholder="Enter your name"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  {isHi ? "कक्षा (Class)" : "Class"}
                </label>
                <select
                  value={preferences.studentClass}
                  onChange={(e) =>
                    onUpdatePrefs({
                      studentClass: e.target.value as StudentClass,
                    })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  <option value="9th">Class 9th</option>
                  <option value="10th">Class 10th</option>
                  <option value="11th">Class 11th</option>
                  <option value="12th">Class 12th</option>
                  <option value="Dropper">Dropper</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  {isHi ? "स्ट्रीम" : "Stream"}
                </label>
                <select
                  value={preferences.stream}
                  onChange={(e) =>
                    onUpdatePrefs({ stream: e.target.value as StudyStream })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  <option value="PCM">PCM</option>
                  <option value="PCB">PCB</option>
                  <option value="PCMB">PCMB</option>
                  <option value="Foundation">Foundation</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                {isHi ? "तैयारी का लक्ष्य" : "Exam Goal"}
              </label>
              <select
                value={preferences.examGoal}
                onChange={(e) =>
                  onUpdatePrefs({ examGoal: e.target.value as ExamGoal })
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="JEE Main + Advanced">JEE Main + Advanced</option>
                <option value="JEE Main">JEE Main</option>
                <option value="JEE Advanced">JEE Advanced</option>
                <option value="NEET UG">NEET UG</option>
                <option value="CUET">CUET</option>
                <option value="Class 11 / 12 Boards">Class 11 / 12 Boards</option>
                <option value="Class 10th Boards">Class 10th Boards</option>
                <option value="Foundation (Olympiad / NTSE)">
                  Foundation (Olympiad / NTSE)
                </option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  {isHi ? "टारगेट वर्ष" : "Target Year"}
                </label>
                <select
                  value={preferences.targetExamYear}
                  onChange={(e) =>
                    onUpdatePrefs({
                      targetExamYear: Number(e.target.value) as TargetExamYear,
                    })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  <option value={2027}>Target 2027</option>
                  <option value={2028}>Target 2028</option>
                  <option value={2029}>Target 2029</option>
                  <option value={2030}>Target 2030</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  {isHi ? "दैनिक लक्ष्य (घंटे)" : "Daily Goal (hrs)"}
                </label>
                <select
                  value={preferences.dailyGoalHours}
                  onChange={(e) =>
                    onUpdatePrefs({ dailyGoalHours: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  {[2, 4, 6, 8, 10, 12, 14].map((h) => (
                    <option key={h} value={h}>
                      {h} hours
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {preferences.email ? (
              <div className="text-[11px] text-slate-400 truncate">
                {isHi ? "ईमेल:" : "Signed in as:"}{" "}
                <span className="text-slate-200">{preferences.email}</span>
              </div>
            ) : null}
          </section>

          {/* Accent Colors */}
          <section className="space-y-3">
            <div className="text-xs font-semibold tracking-wide text-slate-400">
              {isHi ? "एक्सेंट कलर थीम" : "Accent Color Theme"}
            </div>
            <div className="grid grid-cols-5 gap-2">
              {ACCENTS.map((ac) => {
                const active = preferences.accentTheme === ac.id;
                return (
                  <button
                    key={ac.id}
                    onClick={() => onUpdatePrefs({ accentTheme: ac.id })}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-colors ${
                      active
                        ? "border-white bg-slate-800"
                        : "border-slate-800 bg-slate-900/60 hover:border-slate-600"
                    }`}
                  >
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-full"
                      style={{ backgroundColor: ac.color }}
                    >
                      {active && <Check className="h-4 w-4 text-slate-950" />}
                    </span>
                    <span className="text-[10px] text-slate-300 truncate w-full text-center">
                      {ac.label.split(" ")[1] || ac.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Layout Theme */}
          <section className="space-y-2.5">
            <div className="text-xs font-semibold tracking-wide text-slate-400">
              {isHi ? "इंटरफ़ेस स्टाइल" : "Visual Style"}
            </div>
            <div className="space-y-2">
              {VIEW_STYLES.map((st) => (
                <button
                  key={st.id}
                  onClick={() => onUpdatePrefs({ viewStyle: st.id })}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                    preferences.viewStyle === st.id
                      ? "border-[rgba(var(--accent-primary-rgb),0.55)] bg-[rgba(var(--accent-primary-rgb),0.10)]"
                      : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {st.label}
                    </div>
                    <div className="text-xs text-slate-400">{st.desc}</div>
                  </div>
                  {preferences.viewStyle === st.id && (
                    <Check className="h-4 w-4 text-accent" />
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* Font Scale & Language */}
          <section className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-xs font-semibold text-slate-400 mb-2">
                {isHi ? "फ़ॉन्ट साइज़" : "Text Size"}
              </div>
              <div className="flex rounded-xl border border-slate-700 bg-slate-900 p-0.5">
                {(["sm", "md", "lg"] as const).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => onUpdatePrefs({ fontScale: sz })}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-semibold uppercase ${
                      preferences.fontScale === sz
                        ? "bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]"
                        : "text-slate-400"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-400 mb-2">
                {isHi ? "ऐप भाषा" : "Language"}
              </div>
              <div className="flex rounded-xl border border-slate-700 bg-slate-900 p-0.5">
                <button
                  onClick={() => onUpdatePrefs({ language: "en" })}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
                    preferences.language === "en"
                      ? "bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]"
                      : "text-slate-400"
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => onUpdatePrefs({ language: "hi" })}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
                    preferences.language === "hi"
                      ? "bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]"
                      : "text-slate-400"
                  }`}
                >
                  हिंदी
                </button>
              </div>
            </div>
          </section>

          {/* Timer Custom Durations */}
          <section className="space-y-3">
            <div className="text-xs font-semibold tracking-wide text-slate-400">
              {isHi ? "कस्टम टाइमर सेटिंग्स (मिनट)" : "Custom Timer Durations (min)"}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-400">Pomodoro Focus</label>
                <input
                  type="number"
                  min={5}
                  max={120}
                  value={preferences.pomodoroFocusMin}
                  onChange={(e) =>
                    onUpdatePrefs({
                      pomodoroFocusMin: Math.max(5, Number(e.target.value) || 25),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white tabular-nums"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400">Pomodoro Break</label>
                <input
                  type="number"
                  min={1}
                  max={45}
                  value={preferences.pomodoroBreakMin}
                  onChange={(e) =>
                    onUpdatePrefs({
                      pomodoroBreakMin: Math.max(1, Number(e.target.value) || 5),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white tabular-nums"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400">Grind Focus</label>
                <input
                  type="number"
                  min={15}
                  max={180}
                  value={preferences.grindFocusMin}
                  onChange={(e) =>
                    onUpdatePrefs({
                      grindFocusMin: Math.max(15, Number(e.target.value) || 50),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white tabular-nums"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400">Grind Break</label>
                <input
                  type="number"
                  min={5}
                  max={60}
                  value={preferences.grindBreakMin}
                  onChange={(e) =>
                    onUpdatePrefs({
                      grindBreakMin: Math.max(5, Number(e.target.value) || 10),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white tabular-nums"
                />
              </div>
            </div>
          </section>

          {/* Exam Dates Customization */}
          <section className="space-y-2.5">
            <div className="text-xs font-semibold tracking-wide text-slate-400">
              {isHi ? "एग्जाम काउंटडाउन तिथियां" : "Countdown Exam Dates"}
            </div>
            <div className="space-y-2">
              <label className="flex items-center justify-between gap-3 text-xs text-slate-300">
                <span>JEE Main Jan</span>
                <input
                  type="date"
                  value={preferences.examDates.mainJan}
                  onChange={(e) =>
                    onUpdatePrefs({
                      examDates: {
                        ...preferences.examDates,
                        mainJan: e.target.value,
                      },
                    })
                  }
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-white"
                />
              </label>
              <label className="flex items-center justify-between gap-3 text-xs text-slate-300">
                <span>JEE Main Apr</span>
                <input
                  type="date"
                  value={preferences.examDates.mainApr}
                  onChange={(e) =>
                    onUpdatePrefs({
                      examDates: {
                        ...preferences.examDates,
                        mainApr: e.target.value,
                      },
                    })
                  }
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-white"
                />
              </label>
              <label className="flex items-center justify-between gap-3 text-xs text-slate-300">
                <span>JEE Advanced</span>
                <input
                  type="date"
                  value={preferences.examDates.advanced}
                  onChange={(e) =>
                    onUpdatePrefs({
                      examDates: {
                        ...preferences.examDates,
                        advanced: e.target.value,
                      },
                    })
                  }
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-white"
                />
              </label>
            </div>
          </section>

          {/* Backup & Reset */}
          <section className="space-y-3 pt-3 border-t border-slate-800">
            <div className="text-xs font-semibold tracking-wide text-slate-400">
              {isHi ? "बैकअप और रीसेट" : "Backup & Reset Progress"}
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleExport}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON
              </button>
              <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500">
                <Upload className="h-3.5 w-3.5" />
                Import JSON
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </label>
            </div>
            {importMsg && (
              <p className="text-xs text-accent">{importMsg}</p>
            )}

            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
              >
                <RotateCcw className="h-4 w-4" />
                {isHi
                  ? "सभी आँकड़े 00:00 पर रीसेट करें"
                  : "Reset All Progress & Timers to 00:00"}
              </button>
            ) : (
              <div className="rounded-xl border border-rose-500/50 bg-rose-500/10 p-3 space-y-2.5">
                <p className="text-xs text-rose-200">
                  {isHi
                    ? "पक्का सभी पढ़ाई के घंटे, टेस्ट, फ्लैशकार्ड्स और स्ट्रिक को 0 पर रीसेट करें?"
                    : "Reset all focus hours, tasks, flashcards, mind map progress, tests, and streak back to zero?"}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      onResetAll();
                      setConfirmReset(false);
                    }}
                    className="flex-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                  >
                    {isHi ? "हाँ, 00:00 करें" : "Yes, Reset to Zero"}
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
            <button
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-rose-500/40 hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
              {isHi ? "लॉग आउट करें" : "Log Out"}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
