import React from "react";
import { Menu, Palette } from "lucide-react";
import type {
  AppLanguage,
  ExamGoal,
  RouteId,
  TargetExamYear,
  ViewStyle,
} from "../types";
import { HTRobotIcon } from "./HTAssistant";

interface HeaderProps {
  onOpenMenu: () => void;
  onNavigate: (route: RouteId) => void;
  examGoal: ExamGoal;
  onChangeExamGoal: (goal: ExamGoal) => void;
  targetYear: TargetExamYear;
  onChangeTargetYear: (year: TargetExamYear) => void;
  viewStyle: ViewStyle;
  onToggleViewStyle: () => void;
  onOpenCustomize: () => void;
  onOpenHT: () => void;
  language: AppLanguage;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMenu,
  onNavigate,
  examGoal,
  onChangeExamGoal,
  targetYear,
  onChangeTargetYear,
  viewStyle,
  onToggleViewStyle,
  onOpenCustomize,
  onOpenHT,
  language,
}) => {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-slate-800/80 bg-[#080d14]/90 px-3 sm:px-5 backdrop-blur-md">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          onClick={onOpenMenu}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[rgba(var(--accent-primary-rgb),0.4)] bg-[rgba(var(--accent-primary-rgb),0.08)] text-accent hover:bg-[rgba(var(--accent-primary-rgb),0.15)] transition-colors lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          onClick={() => onNavigate("home")}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 text-left"
        >
          <img
            src="/icon-192x192.png"
            alt="padho Learn Pro logo"
            className="h-8 w-8 shrink-0 rounded-lg object-cover shadow-md shadow-blue-900/40"
          />
          <span className="flex flex-col leading-none">
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap">
              padho Learn Pro
            </span>
            <span className="text-[10px] font-medium text-slate-400 tracking-wide whitespace-nowrap mt-0.5">
              {language === "hi" ? "बाय हर्ष ठाकुर" : "by Harsh Thakur"}
            </span>
          </span>
        </button>
      </div>

      <nav className="hidden xl:flex items-center gap-5 text-sm text-slate-300">
        <button
          onClick={() => onNavigate("home")}
          className="hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          {language === "hi" ? "होम" : "Home"}
        </button>
        <button
          onClick={() => onNavigate("test-series")}
          className="hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          {language === "hi" ? "टेस्ट सीरीज़" : "Tests"}
        </button>
        <button
          onClick={() => onNavigate("mind-maps")}
          className="hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          {language === "hi" ? "माइंड मैप्स" : "Mind Maps"}
        </button>
        <button
          onClick={() => onNavigate("flash-cards")}
          className="hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          {language === "hi" ? "फ्लैश कार्ड्स" : "Flash Cards"}
        </button>
        <button
          onClick={() => onNavigate("focus-mode")}
          className="hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          {language === "hi" ? "फोकस" : "Focus"}
        </button>
      </nav>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          onClick={onOpenHT}
          className="flex h-9 items-center gap-1.5 rounded-xl border border-[rgba(var(--accent-primary-rgb),0.55)] bg-[rgba(var(--accent-primary-rgb),0.1)] px-2.5 text-xs font-bold text-accent hover:bg-[rgba(var(--accent-primary-rgb),0.18)] transition-colors whitespace-nowrap"
          title="Open HT AI Mode"
        >
          <HTRobotIcon mood="idle" className="h-5 w-5" />
          <span>HT</span>
        </button>

        <select
          value={examGoal}
          onChange={(e) => onChangeExamGoal(e.target.value as ExamGoal)}
          aria-label="Active Exam Track"
          className="hidden md:block rounded-xl border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 text-xs font-semibold text-sky-300 focus:border-[var(--accent-primary)] focus:outline-none max-w-[148px]"
        >
          <option value="JEE Main + Advanced">JEE Main + Adv</option>
          <option value="JEE Main">JEE Main</option>
          <option value="JEE Advanced">JEE Advanced</option>
          <option value="NEET UG">NEET UG</option>
          <option value="CUET">CUET UG</option>
          <option value="Class 11 / 12 Boards">11 / 12 Boards</option>
          <option value="Class 10th Boards">Class 10th Boards</option>
          <option value="Foundation (Olympiad / NTSE)">Foundation / NTSE</option>
        </select>

        <select
          value={targetYear}
          onChange={(e) =>
            onChangeTargetYear(Number(e.target.value) as TargetExamYear)
          }
          aria-label="Target Exam Year"
          className="hidden sm:block rounded-xl border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 text-xs font-semibold text-accent focus:border-[var(--accent-primary)] focus:outline-none"
        >
          <option value={2027}>2027</option>
          <option value={2028}>2028</option>
          <option value={2029}>2029</option>
          <option value={2030}>2030</option>
        </select>

        <button
          onClick={onOpenCustomize}
          className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 px-2.5 sm:px-3 text-xs font-medium text-slate-200 hover:border-slate-500 transition-colors whitespace-nowrap"
          title="Customize App"
        >
          <Palette className="h-3.5 w-3.5 text-accent" />
          <span className="hidden md:inline">
            {language === "hi" ? "कस्टमाइज़" : "Customize"}
          </span>
        </button>

        <button
          onClick={onToggleViewStyle}
          className="hidden sm:flex h-9 items-center rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 text-xs font-semibold text-slate-200 hover:border-slate-500 transition-colors capitalize whitespace-nowrap"
        >
          {viewStyle === "modern"
            ? "Classic"
            : viewStyle === "classic"
            ? "Aurora"
            : "Modern"}
        </button>
      </div>
    </header>
  );
};
