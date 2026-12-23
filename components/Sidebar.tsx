import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Compass,
  Crosshair,
  ExternalLink,
  FileText,
  Flame,
  Gauge,
  Gift,
  GraduationCap,
  Grid,
  HelpCircle,
  Home,
  Layers,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  LogOut,
  Map,
  Maximize2,
  MessageSquare,
  Network,
  Palette,
  PenTool,
  PlaySquare,
  Rocket,
  Search,
  Share2,
  Sigma,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Target,
  Timer,
  TrendingUp,
  Trophy,
  User,
  Users,
  X,
  Zap,
  Brain,
  BarChart3,
  BookMarked,
  BookText,
  Puzzle,
  ShieldCheck,
  Info,
} from "lucide-react";
import type { AppLanguage, RouteId, ViewStyle } from "../types";
import { PWAInstallButton } from "./PWAInstallButton";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  liteMode: boolean;
  onToggleLiteMode: () => void;
  viewStyle: ViewStyle;
  onToggleViewStyle: () => void;
  studentName: string;
  studentClass?: string;
  targetExamYear?: number;
  credits: number;
  onOpenWalkthrough: () => void;
  onOpenCustomize: () => void;
  onOpenHT: () => void;
  onLogout: () => void;
}

interface NavItem {
  id: RouteId;
  label: string;
  labelHi: string;
  icon: React.ComponentType<{ className?: string }>;
  indent?: boolean;
  external?: boolean;
  tag?: string;
}

interface NavSection {
  key: string;
  title: string;
  titleHi: string;
  count: number;
  accentBg: string;
  accentText: string;
  icon: React.ComponentType<{ className?: string }>;
  items: NavItem[];
}

const SECTIONS: NavSection[] = [
  {
    key: "learn",
    title: "Learn",
    titleHi: "सीखें (Learn)",
    count: 25,
    accentBg: "bg-sky-500/20 border-sky-400/30",
    accentText: "text-sky-400",
    icon: BookOpen,
    items: [
      { id: "doubt-solver", label: "Ask a Doubt", labelHi: "डाउट पूछें", icon: HelpCircle },
      { id: "doubt-solver", label: "AI Doubt Solver", labelHi: "AI डाउट सॉल्वर", icon: Sparkles, indent: true },
      { id: "recharge", label: "Recharge credits", labelHi: "क्रेडिट रीचार्ज", icon: Zap, indent: true },
      { id: "priority-map", label: "Chapter Priority Map", labelHi: "चैप्टर प्रायोरिटी मैप", icon: Target },
      { id: "topic-lists", label: "Topic Lists", labelHi: "टॉपिक लिस्ट (1,044)", icon: ListChecks, indent: true },
      { id: "class-12-boards", label: "Class 12 Boards", labelHi: "कक्षा 12 बोर्ड", icon: GraduationCap },
      { id: "flash-cards", label: "Flash Cards & Theory", labelHi: "फ्लैश कार्ड्स व थ्योरी", icon: Layers },
      { id: "formula-sheets", label: "Formula Sheets", labelHi: "फ़ॉर्मूला शीट्स", icon: Sigma },
      { id: "mind-maps", label: "Mind Maps", labelHi: "माइंड मैप्स (174)", icon: Network },
      { id: "ncert-mapping", label: "NCERT to PYQ Mapping", labelHi: "NCERT → PYQ मैपिंग", icon: Map },
      { id: "notes-library", label: "Notes Library", labelHi: "नोट्स लाइब्रेरी", icon: FileText },
      { id: "pyq-xray", label: "PYQ X-Ray", labelHi: "PYQ X-Ray", icon: Crosshair, indent: true },
      { id: "one-pager", label: "1 Pager notes", labelHi: "1 पेजर नोट्स", icon: BookText, indent: true },
      { id: "short-notes", label: "Short notes", labelHi: "शॉर्ट नोट्स", icon: BookMarked, indent: true },
      { id: "pyq-analysis", label: "PYQ Analysis & 2027 Predictor", labelHi: "PYQ विश्लेषण और प्रेडिक्टर", icon: BarChart3 },
      { id: "pyq-papers", label: "PYQ Papers", labelHi: "PYQ पेपर्स", icon: ClipboardList },
      { id: "chapter-pyqs", label: "Chapter-wise PYQs", labelHi: "चैप्टर-वाइज PYQs", icon: ListChecks, indent: true },
      { id: "rank-booster", label: "Rank Booster", labelHi: "रैंक बूस्टर", icon: Rocket },
      { id: "elimination-lab", label: "Smart Elimination Lab", labelHi: "स्मार्ट एलिमिनेशन लैब", icon: Crosshair },
      { id: "test-series", label: "Test Series & Mocks", labelHi: "टेस्ट सीरीज़ और मॉक्स", icon: ClipboardList },
      { id: "test-series-advanced", label: "JEE Advanced (40 Papers)", labelHi: "JEE एडवांस्ड (40 पेपर्स)", icon: GraduationCap, indent: true },
      { id: "test-series-main", label: "JEE Main (75 Qs)", labelHi: "JEE मेन (75 प्रश्न)", icon: ClipboardList, indent: true },
      { id: "unique-pyqs", label: "Unique PYQs", labelHi: "यूनिक PYQs", icon: Sparkles },
      { id: "question-bank", label: "Question Bank (45K+)", labelHi: "क्वेश्चन बैंक (45K+)", icon: BookOpen, tag: "LIVE" },
    ],
  },
  {
    key: "plan",
    title: "Plan & Focus",
    titleHi: "प्लान और फोकस",
    count: 8,
    accentBg: "bg-amber-500/20 border-amber-400/30",
    accentText: "text-amber-400",
    icon: Calendar,
    items: [
      { id: "focus-mode", label: "Focus Mode", labelHi: "फोकस मोड", icon: Timer },
      { id: "mistakes-journal", label: "Mistakes Journal", labelHi: "गलतियों की डायरी", icon: BookMarked },
      { id: "self-test-analysis", label: "Self-Test Analysis", labelHi: "स्वयं-टेस्ट विश्लेषण", icon: TrendingUp, indent: true },
      { id: "daily-plan", label: "My Daily Plan", labelHi: "मेरा डेली प्लान", icon: Calendar },
      { id: "planner-maker", label: "Planner Maker", labelHi: "प्लानर मेकर", icon: PenTool },
      { id: "season-xp", label: "Season XP & Prizes", labelHi: "सीज़न XP और इनाम", icon: Flame },
      { id: "sunday-blitz", label: "Sunday Blitz", labelHi: "संडे ब्लिट्ज़", icon: Zap, indent: true },
      { id: "season-leaderboard", label: "Season Leaderboard", labelHi: "सीज़न लीडरबोर्ड", icon: Trophy, indent: true },
    ],
  },
  {
    key: "community",
    title: "Community",
    titleHi: "कम्युनिटी",
    count: 5,
    accentBg: "bg-pink-500/20 border-pink-400/30",
    accentText: "text-pink-400",
    icon: Users,
    items: [
      { id: "college-counselling", label: "College Counselling", labelHi: "कॉलेज काउंसलिंग", icon: GraduationCap, external: true },
      { id: "exam-communities", label: "Exam Communities", labelHi: "एग्जाम कम्युनिटीज़", icon: Users },
      { id: "global-chat", label: "Global Chat", labelHi: "ग्लोबल चैट", icon: MessageSquare },
      { id: "search-peers", label: "Search for Peers", labelHi: "साथी खोजें", icon: Search },
      { id: "social-feed", label: "Social Profile & Feed", labelHi: "सोशल प्रोफ़ाइल व फ़ीड", icon: User },
    ],
  },
  {
    key: "play",
    title: "Play & Compete",
    titleHi: "खेलें और जीतें",
    count: 4,
    accentBg: "bg-violet-500/20 border-violet-400/30",
    accentText: "text-violet-400",
    icon: Trophy,
    items: [
      { id: "exam-contests", label: "Exam Contests", labelHi: "एग्जाम कॉन्टेस्ट", icon: Swords },
      { id: "iq-calculator", label: "IQ Calculator", labelHi: "IQ कैलकुलेटर", icon: Brain },
      { id: "mind-arena", label: "Mind Arena", labelHi: "माइंड एरिना", icon: Puzzle },
      { id: "ratings", label: "Rating & Leaderboards", labelHi: "रेटिंग और लीडरबोर्ड", icon: Trophy },
    ],
  },
  {
    key: "resources",
    title: "Free Resources",
    titleHi: "फ्री संसाधन",
    count: 11,
    accentBg: "bg-emerald-500/20 border-emerald-400/30",
    accentText: "text-emerald-400",
    icon: Gift,
    items: [
      { id: "one-shots", label: "Chapter Roadmap & One Shots", labelHi: "चैप्टर रोडमैप व वन शॉट्स", icon: SlidersHorizontal },
      { id: "one-shots", label: "Manzil & Mission One Shots", labelHi: "मंज़िल व मिशन वन शॉट्स", icon: PlaySquare, indent: true },
      { id: "manzil-planner", label: "Manzil & Mission Planner", labelHi: "मंज़िल व मिशन प्लानर", icon: Calendar, indent: true },
      { id: "one-shot-planner", label: "One Shot Planner", labelHi: "वन शॉट प्लानर", icon: Calendar, indent: true },
      { id: "cutoffs-ranks", label: "Cut-offs & Ranks", labelHi: "कट-ऑफ और रैंक", icon: TrendingUp, external: true },
      { id: "distraction-free", label: "Distraction free Mode", labelHi: "डिस्ट्रैक्शन फ्री मोड", icon: Maximize2 },
      { id: "formula-sheets", label: "Formula Sheets", labelHi: "फ़ॉर्मूला शीट्स", icon: Sigma },
      { id: "free-material", label: "Free Study Material", labelHi: "फ्री स्टडी मटेरियल", icon: BookOpen },
      { id: "pyq-papers", label: "JEE Main & Advanced PYQs", labelHi: "JEE मेन व एडवांस्ड PYQs", icon: ClipboardList },
      { id: "readiness-check", label: "JEE Readiness Check", labelHi: "JEE तैयारी जांच", icon: Gauge },
      { id: "ncert-solutions", label: "NCERT Solutions", labelHi: "NCERT सॉल्यूशंस", icon: ShieldCheck },
    ],
  },
  {
    key: "more",
    title: "More",
    titleHi: "अधिक (More)",
    count: 4,
    accentBg: "bg-yellow-500/20 border-yellow-400/30",
    accentText: "text-yellow-400",
    icon: Grid,
    items: [
      { id: "customization", label: "Customize App & Themes", labelHi: "कस्टमाइज़ेशन और थीम्स", icon: Palette },
      { id: "day-card", label: "Shareable Day Card", labelHi: "डे कार्ड शेयर करें", icon: Share2 },
      { id: "test-analysis", label: "Overall Test Analysis", labelHi: "समग्र टेस्ट विश्लेषण", icon: BarChart3 },
      { id: "about", label: "About & Reset Data", labelHi: "ऐप जानकारी व रीसेट", icon: Info },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  open,
  onClose,
  activeRoute,
  onNavigate,
  language,
  onLanguageChange,
  liteMode,
  onToggleLiteMode,
  viewStyle,
  onToggleViewStyle,
  studentName,
  studentClass,
  targetExamYear,
  credits,
  onOpenWalkthrough,
  onOpenCustomize,
  onOpenHT,
  onLogout,
}) => {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    learn: true,
    plan: true,
    community: false,
    play: false,
    resources: false,
    more: true,
  });

  const isHi = language === "hi";

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SECTIONS;
    return SECTIONS.map((sec) => ({
      ...sec,
      items: sec.items.filter(
        (it) =>
          it.label.toLowerCase().includes(q) ||
          it.labelHi.toLowerCase().includes(q) ||
          sec.title.toLowerCase().includes(q)
      ),
    })).filter((sec) => sec.items.length > 0);
  }, [query]);

  const handleSelect = (route: RouteId) => {
    if (route === "customization") {
      onOpenCustomize();
    } else {
      onNavigate(route);
    }
    onClose();
  };

  const toggleSection = (key: string) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[288px] max-w-[86vw] flex-col bg-[#0b1019] border-r border-slate-800/80 transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Primary Sidebar Navigation"
      >
        {/* Top Brand Row */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <button
            onClick={() => handleSelect("home")}
            className="flex items-center gap-2.5 text-left"
          >
            <img
              src="/icon-192x192.png"
              alt="padho Learn Pro logo"
              className="h-9 w-9 shrink-0 rounded-xl object-cover shadow-lg shadow-blue-900/40"
            />
            <div>
              <div className="font-display text-lg font-bold tracking-tight text-white leading-none">
                padho Learn Pro
              </div>
              <div className="text-[11px] font-medium text-slate-400 mt-1 text-right">
                {isHi ? "बाय हर्ष ठाकुर" : "by Harsh Thakur"}
              </div>
            </div>
          </button>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Classic / Modern switch */}
        <div className="px-4 pb-2.5">
          <button
            onClick={onToggleViewStyle}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-600 transition-colors"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            {viewStyle === "classic"
              ? isHi ? "→ मॉडर्न व्यू" : "→ Modern View"
              : viewStyle === "aurora"
              ? isHi ? "← क्लासिक व्यू (Aurora)" : "← Classic View (Aurora)"
              : isHi ? "← क्लासिक व्यू" : "← Classic View"}
          </button>
        </div>

        {/* Search features */}
        <div className="px-4 pb-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-accent" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isHi ? "फ़ीचर खोजें..." : "Search features"}
              className="w-full rounded-xl border border-slate-700/70 bg-[#0d1320] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
        </div>

        {/* Walkthrough & HT AI Mode buttons */}
        <div className="px-4 pb-3 space-y-2">
          <button
            onClick={() => {
              onOpenHT();
              onClose();
            }}
            className="flex w-full items-center justify-between rounded-xl border border-sky-400/45 bg-sky-500/10 px-3.5 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/18 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sky-300" />
              {isHi ? "HT AI मोड खोलें" : "Open HT AI Mode"}
            </span>
            <span className="rounded-md bg-sky-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
              AI
            </span>
          </button>

          <button
            onClick={() => {
              onOpenWalkthrough();
              onClose();
            }}
            className="flex w-full items-center justify-between rounded-xl border border-[rgba(var(--accent-primary-rgb),0.45)] bg-[rgba(var(--accent-primary-rgb),0.08)] px-3.5 py-2 text-xs font-semibold text-accent hover:bg-[rgba(var(--accent-primary-rgb),0.14)] transition-colors"
          >
            <span className="flex items-center gap-2">
              <Compass className="h-4 w-4" />
              {isHi ? "ऐप वॉकथ्रू गाइड" : "Walkthrough"}
            </span>
            <span className="rounded-md bg-[var(--accent-primary)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-primary-ink)]">
              NEW
            </span>
          </button>

          <PWAInstallButton language={language} />
        </div>

        {/* Language toggle */}
        <div className="px-4 pb-2.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium tracking-wide text-slate-400">
            {isHi ? "भाषा" : "Language"}
          </span>
          <div className="flex items-center rounded-xl border border-slate-700/70 bg-slate-900/70 p-0.5">
            <button
              onClick={() => onLanguageChange("en")}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                language === "en"
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              English
            </button>
            <button
              onClick={() => onLanguageChange("hi")}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                language === "hi"
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              हिंदी
            </button>
          </div>
        </div>

        {/* Lite mode toggle */}
        <div className="px-4 pb-3 flex items-center justify-between border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-slate-400" />
            <div>
              <div className="text-xs font-medium text-slate-200 leading-tight">
                {isHi ? "लाइट मोड" : "Lite mode"}
              </div>
              <div className="text-[10px] text-slate-500">
                {isHi ? "धीमे फ़ोन पर तेज़ चले" : "Faster on low-end devices"}
              </div>
            </div>
          </div>
          <button
            onClick={onToggleLiteMode}
            role="switch"
            aria-checked={liteMode}
            className={`relative h-6 w-11 rounded-full transition-colors ${
              liteMode ? "bg-[var(--accent-primary)]" : "bg-slate-700"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                liteMode ? "left-5.5" : "left-0.5"
              }`}
            />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5">
          <button
            onClick={() => handleSelect("profile")}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
              activeRoute === "profile"
                ? "bg-slate-800 text-white"
                : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
            }`}
          >
            <User className="h-4 w-4" />
            <span>{isHi ? "मेरी प्रोफ़ाइल व सेटिंग्स" : "My Profile"}</span>
          </button>

          <button
            onClick={() => handleSelect("home")}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
              activeRoute === "home"
                ? "border border-[rgba(var(--accent-primary-rgb),0.55)] bg-[rgba(var(--accent-primary-rgb),0.10)] text-accent"
                : "text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Home className="h-4 w-4" />
            <span>{isHi ? "होम डैशबोर्ड" : "Home"}</span>
          </button>

          {filteredSections.map((sec) => {
            const isOpen = query.trim().length > 0 || expanded[sec.key];
            const SecIcon = sec.icon;
            return (
              <div
                key={sec.key}
                className="rounded-2xl border border-slate-800/80 bg-[#0d1420]/70 overflow-hidden"
              >
                <button
                  onClick={() => toggleSection(sec.key)}
                  className="flex w-full items-center justify-between px-3 py-2.5 hover:bg-slate-800/40 transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg border ${sec.accentBg} ${sec.accentText}`}
                    >
                      <SecIcon className="h-4 w-4" />
                    </span>
                    <span className={`text-sm font-semibold ${sec.accentText}`}>
                      {isHi ? sec.titleHi : sec.title}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-slate-400">
                    <span className="tabular-nums">{sec.count}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-2 pb-2 space-y-0.5">
                    {sec.items.map((item, idx) => {
                      const Icon = item.icon;
                      const active = activeRoute === item.id && !item.indent;
                      return (
                        <button
                          key={`${sec.key}-${item.label}-${idx}`}
                          onClick={() => handleSelect(item.id)}
                          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors ${
                            item.indent ? "pl-7 text-slate-300" : "text-slate-200 font-medium"
                          } ${
                            active
                              ? "bg-[rgba(var(--accent-primary-rgb),0.14)] text-accent"
                              : "hover:bg-slate-800/70 hover:text-white"
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon className="h-4 w-4 shrink-0 text-slate-400" />
                            <span className="truncate">
                              {isHi ? item.labelHi : item.label}
                            </span>
                          </span>
                          {item.external && (
                            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                          )}
                          {item.tag && (
                            <span className="text-[10px] font-semibold tracking-wide text-accent shrink-0">
                              {item.tag}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Profile Card */}
        <div className="border-t border-slate-800/80 bg-[#090e17] p-3 flex items-center justify-between gap-2">
          <button
            onClick={() => handleSelect("profile")}
            className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-90"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-500/20 border border-sky-400/40 text-sm font-bold text-sky-300">
              {(studentName || "S").slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-white">
                {studentName || "Student"}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 truncate">
                {studentClass ? <span>{studentClass}</span> : null}
                {targetExamYear ? <span>· {targetExamYear}</span> : null}
                <span className="text-amber-400 inline-flex items-center gap-0.5 tabular-nums">
                  <Zap className="h-2.5 w-2.5" />
                  {credits}
                </span>
              </div>
            </div>
          </button>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={onOpenCustomize}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
              title={isHi ? "कस्टमाइज़ करें" : "Customize & Settings"}
              aria-label="Open customization settings"
            >
              <Palette className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
              title={isHi ? "लॉग आउट" : "Log Out"}
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
