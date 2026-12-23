import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Flame,
  List,
  Maximize2,
  Minimize2,
  Minus,
  Network,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { AppState, ExamType, MindMapBranch, Subject } from "../types";
import { getChaptersForExam, getExamConfig } from "../data/examCatalog";
import { getChapterMindMap } from "../data/mindMapEngine";
import { MathDisplay } from "./MathDisplay";

interface MindMapsViewProps {
  state: AppState;
  onToggleRevised: (nodeId: string) => void;
  onSaveNote: (nodeId: string, note: string) => void;
}

type NodePayload = MindMapBranch["nodes"][number] & { branchTitle: string };

export const MindMapsView: React.FC<MindMapsViewProps> = ({
  state,
  onToggleRevised,
  onSaveNote,
}) => {
  const isHi = state.preferences.language === "hi";
  const examConfig = getExamConfig(state.preferences.examGoal);
  const examChapters = useMemo(
    () => getChaptersForExam(state.preferences.examGoal),
    [state.preferences.examGoal]
  );
  const examTotalMaps = examConfig.isJeeTrack
    ? examChapters.length * 2
    : examChapters.length;
  const examTotalTopics = useMemo(
    () => examChapters.reduce((s, c) => s + c.topics.length, 0),
    [examChapters]
  );

  const [exam, setExam] = useState<ExamType>("main");
  const [subject, setSubject] = useState<Subject>("Physics");
  const [sortBy, setSortBy] = useState<"revise" | "order">("revise");
  const [search, setSearch] = useState("");
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);

  const activeSubject: Subject = examConfig.subjects.includes(subject)
    ? subject
    : examConfig.subjects[0];

  // Map view controls
  const [viewMode, setViewMode] = useState<"map" | "list">("map");
  const [hotOnly, setHotOnly] = useState(false);
  const [recallMode, setRecallMode] = useState(false);
  const [expandedBranches, setExpandedBranches] = useState<Record<string, boolean>>({});
  const [zoom, setZoom] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeNode, setActiveNode] = useState<NodePayload | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const chapterList = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = examChapters.filter((ch) => {
      if (ch.subject !== activeSubject) return false;
      if (q && !ch.name.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sortBy === "revise") {
      return [...filtered].sort((a, b) => b.chance2027 - a.chance2027);
    }
    return [...filtered].sort((a, b) => a.order - b.order);
  }, [examChapters, activeSubject, search, sortBy]);

  const activeChapter = selectedChapterId
    ? examChapters.find((c) => c.id === selectedChapterId) ?? null
    : null;
  const activeMap = useMemo(() => {
    if (!activeChapter) return null;
    return getChapterMindMap(activeChapter.id, exam);
  }, [activeChapter, exam]);

  const openChapterMap = (id: string) => {
    const m = getChapterMindMap(id, exam);
    const exp: Record<string, boolean> = {};
    // Expand first branch by default for crisp visual branching
    if (m.branches[0]) exp[m.branches[0].id] = true;
    if (m.branches[1]) exp[m.branches[1].id] = true;
    setExpandedBranches(exp);
    setSelectedChapterId(id);
    setZoom(1);
    setHotOnly(false);
    setRecallMode(false);
    setViewMode("map");
  };

  const openNodeModal = (node: MindMapBranch["nodes"][number], branchTitle: string) => {
    setActiveNode({ ...node, branchTitle });
    setNoteDraft(state.mindMapNotes[node.id] ?? "");
  };

  const toggleAllBranches = () => {
    if (!activeMap) return;
    const allOpen = activeMap.branches.every((b) => expandedBranches[b.id]);
    const next: Record<string, boolean> = {};
    activeMap.branches.forEach((b) => {
      next[b.id] = !allOpen;
    });
    setExpandedBranches(next);
  };

  // --- CHAPTER PICKER VIEW ---
  if (!activeChapter || !activeMap) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-5 sm:px-6 pb-20">
        <div className="space-y-2">
          <div className="text-xs font-bold tracking-wider text-accent uppercase">
            {isHi ? "विज़ुअल कॉन्सेप्ट मैप्स" : "INTERACTIVE VISUAL REVISION"}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            {isHi ? "माइंड मैप्स" : "Mind Maps"}
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            {isHi
              ? `${examConfig.labelHi}: ${examChapters.length} चैप्टर्स (${examTotalMaps} मैप्स) और ${examTotalTopics.toLocaleString()}+ टॉपिक्स पूरी थ्योरी व ${state.preferences.targetExamYear} चांस मीटर के साथ।`
              : `${examConfig.shortLabel}: Interactive vertical branching concept maps across ${examChapters.length} chapters (${examTotalMaps} maps, ${examTotalTopics.toLocaleString()}+ topics with full theory & formulas).`}
          </p>
        </div>

        {/* Stat Header Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="card-glow-accent rounded-2xl p-4">
            <div className="font-mono-num text-2xl sm:text-3xl font-bold text-accent">
              {examTotalMaps}
            </div>
            <div className="text-xs text-slate-300 font-semibold mt-0.5">
              Chapter Maps
            </div>
            <div className="text-[11px] text-slate-400">{examConfig.shortLabel}</div>
          </div>
          <div className="card-glow-blue rounded-2xl p-4">
            <div className="font-mono-num text-2xl sm:text-3xl font-bold text-sky-400">
              {examTotalTopics.toLocaleString()}+
            </div>
            <div className="text-xs text-slate-300 font-semibold mt-0.5">
              Topics / Concepts
            </div>
            <div className="text-[11px] text-slate-400">Theory, formula & trap</div>
          </div>
          <div className="card-surface rounded-2xl p-4 col-span-2 sm:col-span-1">
            <div className="font-mono-num text-2xl sm:text-3xl font-bold text-emerald-400">
              {Object.values(state.mindMapRevised).filter(Boolean).length}
            </div>
            <div className="text-xs text-slate-300 font-semibold mt-0.5">
              Nodes Revised
            </div>
            <div className="text-[11px] text-slate-400">Starts at 0</div>
          </div>
        </div>

        {/* Toggles */}
        <div className="flex flex-wrap items-center gap-2.5">
          {examConfig.isJeeTrack && (
            <div className="inline-flex rounded-xl border border-slate-700 bg-slate-900 p-1">
              <button
                onClick={() => setExam("main")}
                className={`rounded-lg px-4 py-1.5 text-xs font-bold ${
                  exam === "main" ? "btn-accent" : "text-slate-300"
                }`}
              >
                JEE Main
              </button>
              <button
                onClick={() => setExam("advanced")}
                className={`rounded-lg px-4 py-1.5 text-xs font-bold ${
                  exam === "advanced" ? "btn-accent" : "text-slate-300"
                }`}
              >
                JEE Advanced
              </button>
            </div>
          )}

          <div className="inline-flex flex-wrap rounded-xl border border-slate-700 bg-slate-900 p-1 gap-0.5">
            {examConfig.subjects.map((sub) => (
              <button
                key={sub}
                onClick={() => setSubject(sub)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                  activeSubject === sub
                    ? "bg-sky-500/20 text-sky-300 border border-sky-400/40"
                    : "text-slate-300 border border-transparent"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "revise" | "order")}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
          >
            <option value="revise">Sort: Revise first</option>
            <option value="order">Sort: Chapter order</option>
          </select>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chapter..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
        </div>

        {/* Chapter Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {chapterList.map((ch) => {
            const m = getChapterMindMap(ch.id, exam);
            const allNodes = m.branches.flatMap((b) => b.nodes);
            const revised = allNodes.filter((n) => state.mindMapRevised[n.id]).length;
            const pct = Math.round((revised / Math.max(1, allNodes.length)) * 100);
            return (
              <button
                key={ch.id}
                onClick={() => openChapterMap(ch.id)}
                className="card-surface group flex flex-col justify-between gap-3 rounded-2xl p-4 text-left hover:border-[rgba(var(--accent-primary-rgb),0.45)] transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-slate-400">
                      Class {ch.classLevel} · {m.totalPyqs} PYQs
                    </div>
                    <h3 className="font-display text-base font-bold text-white group-hover:text-accent truncate mt-0.5">
                      {ch.name}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-lg bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[11px] font-mono-num font-bold text-amber-300">
                    {m.chance2027}%
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-slate-300 tabular-nums">
                  <span>{m.totalConcepts} concepts</span>
                  <span className="flex items-center gap-1 text-orange-400 font-semibold">
                    <Flame className="h-3 w-3" />
                    {m.hotCount} hot
                  </span>
                  <span className="text-slate-400 ml-auto">{revised}/{m.totalConcepts}</span>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-[var(--accent-primary)]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // --- INTERACTIVE CHAPTER MIND MAP VIEW ---
  const allNodes = activeMap.branches.flatMap((b) => b.nodes);
  const revisedCount = allNodes.filter((n) => state.mindMapRevised[n.id]).length;
  const revisedPct = Math.round((revisedCount / Math.max(1, allNodes.length)) * 100);

  // Semicircle gauge math
  const gaugeR = 54;
  const gaugeArc = Math.PI * gaugeR;
  const gaugeOffset = gaugeArc - (activeMap.chance2027 / 100) * gaugeArc;

  const wrapperClass = fullscreen
    ? "fixed inset-0 z-50 overflow-y-auto bg-[#070b12] p-4 sm:p-6"
    : "mx-auto w-full max-w-6xl space-y-5 px-4 py-5 sm:px-6 pb-20";

  return (
    <div className={wrapperClass}>
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => {
              setFullscreen(false);
              setSelectedChapterId(null);
            }}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-accent uppercase tracking-wide">
              {examConfig.isJeeTrack
                ? exam === "main"
                  ? "JEE Main"
                  : "JEE Advanced"
                : examConfig.shortLabel}{" "}
              · {activeChapter.subject} · Class {activeChapter.classLevel}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white truncate">
              {activeChapter.name}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {examConfig.isJeeTrack && (
            <button
              onClick={() => setExam(exam === "main" ? "advanced" : "main")}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:border-slate-500"
            >
              Switch to {exam === "main" ? "Advanced" : "Main"}
            </button>
          )}
          <button
            onClick={() => setFullscreen((f) => !f)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500"
            title="Toggle fullscreen"
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Summary Dashboard Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 mb-4">
        {/* 2027 Chance Gauge */}
        <div className="card-glow-accent rounded-2xl p-5 flex flex-col items-center justify-center lg:col-span-3">
          <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase mb-1">
            2027 CHANCE
          </div>
          <svg viewBox="0 0 140 82" className="w-40 h-24 overflow-visible">
            <path
              d="M 16 70 A 54 54 0 0 1 124 70"
              fill="none"
              stroke="rgba(148,163,184,0.18)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M 16 70 A 54 54 0 0 1 124 70"
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={gaugeArc}
              strokeDashoffset={gaugeOffset}
            />
            <text
              x="70"
              y="62"
              textAnchor="middle"
              className="fill-white font-bold"
              style={{ fontSize: "26px", fontFamily: "IBM Plex Mono, monospace" }}
            >
              {activeMap.chance2027}%
            </text>
          </svg>
          <div className="text-xs text-slate-400 tabular-nums mt-1">
            {activeMap.totalPyqs} PYQs analyzed
          </div>
        </div>

        {/* Repeated Concepts */}
        <div className="card-surface rounded-2xl p-5 space-y-3 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">
              REPEATED CONCEPTS
            </span>
            <span className="text-xs font-mono-num text-accent">
              Top 10 cover {activeMap.top10CoveragePct}%
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-orange-500/10 border border-orange-500/25 p-2.5">
              <div className="font-mono-num text-lg font-bold text-orange-400">
                {activeMap.hotCount}
              </div>
              <div className="text-[11px] text-slate-400">Hot 5+</div>
            </div>
            <div className="rounded-xl bg-sky-500/10 border border-sky-500/25 p-2.5">
              <div className="font-mono-num text-lg font-bold text-sky-400">
                {activeMap.repeatedCount}
              </div>
              <div className="text-[11px] text-slate-400">Repeated</div>
            </div>
            <div className="rounded-xl bg-slate-800/70 border border-slate-700 p-2.5">
              <div className="font-mono-num text-lg font-bold text-slate-200">
                {activeMap.onceCount}
              </div>
              <div className="text-[11px] text-slate-400">Once</div>
            </div>
          </div>
          <div className="space-y-1.5">
            {activeMap.branches.slice(0, 3).map((b) => (
              <div key={b.id} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="truncate text-slate-300">{b.title}</span>
                  <span className="font-mono-num text-slate-400">{b.pyqHits} hits</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-sky-400"
                    style={{ width: `${Math.min(100, b.chance2027)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Revise First List */}
        <div className="card-surface rounded-2xl p-5 space-y-2.5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wider text-amber-300 uppercase">
              REVISE FIRST
            </span>
            <span className="text-xs text-slate-400">Highest frequency</span>
          </div>
          <div className="space-y-1.5">
            {activeMap.reviseFirstList.map((item) => {
              const branch = activeMap.branches.find((b) => b.id === item.branchId);
              const node = branch?.nodes.find((n) => n.id === item.nodeId);
              return (
                <button
                  key={item.nodeId}
                  onClick={() => branch && node && openNodeModal(node, branch.title)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-left text-xs hover:border-amber-400/40"
                >
                  <span className="truncate text-slate-200">{item.title}</span>
                  <span className="shrink-0 font-mono-num text-orange-400 font-bold">
                    ×{item.hits}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Revision Progress & Controls Bar */}
      <div className="card-surface rounded-2xl p-3.5 space-y-3 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex rounded-xl border border-slate-700 bg-slate-900 p-0.5">
              <button
                onClick={() => setViewMode("map")}
                className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${
                  viewMode === "map" ? "btn-accent" : "text-slate-300"
                }`}
              >
                <Network className="h-3.5 w-3.5" />
                Mind map
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${
                  viewMode === "list" ? "btn-accent" : "text-slate-300"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
            </div>

            <button
              onClick={() => setHotOnly((v) => !v)}
              className={`flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                hotOnly
                  ? "border-orange-400 bg-orange-500/20 text-orange-300"
                  : "border-slate-700 bg-slate-900 text-slate-300"
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              Hot only
            </button>

            <button
              onClick={() => setRecallMode((v) => !v)}
              className={`flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                recallMode
                  ? "border-violet-400 bg-violet-500/20 text-violet-300"
                  : "border-slate-700 bg-slate-900 text-slate-300"
              }`}
            >
              {recallMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              Recall
            </button>

            <button
              onClick={toggleAllBranches}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
            >
              Expand all
            </button>
          </div>

          {viewMode === "map" && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.1).toFixed(2)))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200"
                aria-label="Zoom out"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono-num text-xs text-slate-300 w-12 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(2)))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200"
                aria-label="Zoom in"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setZoom(1)}
                className="flex h-8 items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs text-slate-300"
              >
                <RotateCcw className="h-3 w-3" />
                Fit
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
              style={{ width: `${revisedPct}%` }}
            />
          </div>
          <span className="font-mono-num text-xs text-accent whitespace-nowrap">
            Revised {revisedCount}/{allNodes.length} · {revisedPct}%
          </span>
        </div>
      </div>

      {/* MIND MAP TREE VIEW */}
      {viewMode === "map" ? (
        <div className="card-surface rounded-3xl p-5 sm:p-8 overflow-auto min-h-[460px]">
          <div
            className="origin-top-left transition-transform space-y-6"
            style={{ transform: `scale(${zoom})`, width: `${100 / Math.min(1, zoom)}%` }}
          >
            {/* Root Chapter Node */}
            <div className="flex flex-col items-start">
              <div className="card-glow-accent rounded-2xl px-6 py-4 shadow-lg">
                <div className="text-[10px] font-bold tracking-widest text-accent uppercase">
                  {activeChapter.subject} · CLASS {activeChapter.classLevel}
                </div>
                <div className="font-display text-xl font-bold text-white mt-0.5">
                  {activeChapter.name}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {activeMap.totalConcepts} concepts · {activeMap.hotCount} hot ·{" "}
                  {activeChapter.ncertRef}
                </div>
              </div>

              {/* Vertical Trunk & Branches */}
              <div className="ml-6 mt-2 border-l-2 border-[rgba(var(--accent-primary-rgb),0.4)] pl-6 space-y-5 w-full max-w-4xl">
                {activeMap.branches.map((branch) => {
                  const isOpen = !!expandedBranches[branch.id];
                  const visibleNodes = hotOnly
                    ? branch.nodes.filter((n) => n.isHot)
                    : branch.nodes;
                  if (hotOnly && visibleNodes.length === 0) return null;

                  return (
                    <div key={branch.id} className="relative">
                      {/* Horizontal connector */}
                      <span className="absolute -left-6 top-6 h-0.5 w-6 bg-[rgba(var(--accent-primary-rgb),0.4)]" />

                      <button
                        onClick={() =>
                          setExpandedBranches((prev) => ({
                            ...prev,
                            [branch.id]: !prev[branch.id],
                          }))
                        }
                        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-sky-500/35 bg-sky-950/35 px-4 py-3 text-left hover:border-sky-400 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="font-display text-base font-bold text-white">
                            {branch.title}
                          </div>
                          <div className="text-[11px] text-sky-300/90 tabular-nums mt-0.5">
                            {visibleNodes.length} concepts · {branch.pyqHits} PYQ hits ·{" "}
                            {branch.chance2027}% chance
                          </div>
                        </div>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-sky-400/40 bg-slate-900 text-sky-300">
                          {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                        </span>
                      </button>

                      {/* Leaf Concept Nodes */}
                      {isOpen && (
                        <div className="ml-6 mt-3 border-l-2 border-slate-700/80 pl-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {visibleNodes.map((node) => {
                            const done = !!state.mindMapRevised[node.id];
                            return (
                              <div
                                key={node.id}
                                className={`relative rounded-2xl border p-3.5 transition-all cursor-pointer ${
                                  done
                                    ? "border-emerald-500/45 bg-emerald-950/25"
                                    : node.isHot
                                    ? "border-orange-500/40 bg-orange-950/20 hover:border-orange-400"
                                    : "border-slate-700/80 bg-slate-900/75 hover:border-slate-500"
                                }`}
                                onClick={() => openNodeModal(node, branch.title)}
                              >
                                <span className="hidden sm:block absolute -left-5 top-5 h-0.5 w-5 bg-slate-700/80" />
                                <div className="flex items-start justify-between gap-2">
                                  <div className="font-semibold text-sm text-white leading-snug">
                                    {node.title}
                                  </div>
                                  {node.isHot && (
                                    <span className="shrink-0 flex items-center gap-0.5 rounded-lg bg-orange-500/20 px-1.5 py-0.5 text-[10px] font-mono-num font-bold text-orange-300">
                                      <Flame className="h-3 w-3" />×{node.hits}
                                    </span>
                                  )}
                                </div>
                                <p
                                  className={`text-xs text-slate-400 mt-1.5 line-clamp-2 ${
                                    recallMode ? "blur-[4px] select-none hover:blur-none transition-all" : ""
                                  }`}
                                >
                                  {node.theory}
                                </p>
                                <div className="flex items-center justify-between mt-2.5">
                                  <span className="font-mono-num text-[11px] text-emerald-300 truncate max-w-[72%]">
                                    {recallMode ? "Tap to recall formula" : node.formula}
                                  </span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onToggleRevised(node.id);
                                    }}
                                    className={`flex h-6 w-6 items-center justify-center rounded-md border ${
                                      done
                                        ? "border-emerald-400 bg-emerald-400 text-slate-950"
                                        : "border-slate-600 text-transparent hover:border-slate-400"
                                    }`}
                                    aria-label="Mark node revised"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* LIST VIEW */
        <div className="space-y-3">
          {activeMap.branches.map((branch) => {
            const visibleNodes = hotOnly
              ? branch.nodes.filter((n) => n.isHot)
              : branch.nodes;
            if (visibleNodes.length === 0) return null;
            return (
              <div key={branch.id} className="card-surface rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-sky-300">
                    {branch.title}
                  </h3>
                  <span className="text-xs font-mono-num text-slate-400">
                    {branch.pyqHits} hits
                  </span>
                </div>
                <div className="divide-y divide-slate-800">
                  {visibleNodes.map((node) => {
                    const done = !!state.mindMapRevised[node.id];
                    return (
                      <div
                        key={node.id}
                        className="flex items-center justify-between gap-3 py-2.5 cursor-pointer hover:bg-slate-900/50 rounded-lg px-2"
                        onClick={() => openNodeModal(node, branch.title)}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white truncate">
                              {node.title}
                            </span>
                            {node.isHot && (
                              <span className="text-[10px] font-mono-num font-bold text-orange-400">
                                ×{node.hits}
                              </span>
                            )}
                          </div>
                          <div
                            className={`text-xs text-slate-400 truncate mt-0.5 ${
                              recallMode ? "blur-[4px]" : ""
                            }`}
                          >
                            {node.formula}
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleRevised(node.id);
                          }}
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                            done
                              ? "border-emerald-400 bg-emerald-400 text-slate-950"
                              : "border-slate-600 text-transparent"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Node Theory Detail Modal */}
      {activeNode && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="card-surface w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold text-sky-400 uppercase">
                  {activeNode.branchTitle}
                </div>
                <h2 className="font-display text-xl font-bold text-white mt-0.5">
                  {activeNode.title}
                </h2>
              </div>
              <button
                onClick={() => setActiveNode(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-lg bg-orange-500/20 border border-orange-500/30 px-2.5 py-1 font-mono-num font-bold text-orange-300">
                Appeared ×{activeNode.hits} in PYQs
              </span>
              {activeNode.isHot && (
                <span className="rounded-lg bg-rose-500/20 border border-rose-500/30 px-2.5 py-1 font-bold text-rose-300">
                  High-Yield Hot Topic
                </span>
              )}
            </div>

            <div className="space-y-3 text-sm">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-1">
                  CONCEPT THEORY
                </div>
                <p className="text-slate-100 leading-relaxed">{activeNode.theory}</p>
              </div>

              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/35 p-4 space-y-2">
                <div className="text-[10px] font-bold tracking-wider text-emerald-400 uppercase text-center">
                  KEY FORMULA
                </div>
                <MathDisplay expr={activeNode.formula} size="md" tone="light" />
              </div>

              <div className="rounded-2xl border border-sky-500/30 bg-sky-950/30 p-4">
                <div className="text-[10px] font-bold tracking-wider text-sky-400 uppercase mb-1">
                  SOLVED / WORKED APPROACH
                </div>
                <p className="text-slate-200 leading-relaxed">{activeNode.example}</p>
              </div>

              <div className="rounded-2xl border border-amber-500/30 bg-amber-950/30 p-4">
                <div className="text-[10px] font-bold tracking-wider text-amber-400 uppercase mb-1">
                  EXAM TRAP TO AVOID
                </div>
                <p className="text-amber-100 leading-relaxed">{activeNode.trap}</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-accent" />
                  Your Personal Note
                </label>
                <textarea
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Write your mnemonic, shortcut or teacher's tip..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                onClick={() => onToggleRevised(activeNode.id)}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold border ${
                  state.mindMapRevised[activeNode.id]
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                    : "border-slate-700 bg-slate-900 text-slate-200"
                }`}
              >
                <Check className="h-4 w-4" />
                {state.mindMapRevised[activeNode.id] ? "Revised" : "Mark Revised"}
              </button>

              <button
                onClick={() => {
                  onSaveNote(activeNode.id, noteDraft);
                  setActiveNode(null);
                }}
                className="rounded-xl btn-accent px-5 py-2 text-xs font-bold"
              >
                Save Note & Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
