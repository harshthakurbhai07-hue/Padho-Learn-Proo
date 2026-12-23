import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Crown,
  Flame,
  Languages,
  Layers,
  Plus,
  RotateCw,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import type {
  AppLanguage,
  AppState,
  ExamType,
  Flashcard,
  FlashcardKind,
  FlashcardRating,
  Subject,
} from "../types";
import { EVERY_CHAPTER_BY_ID, getChaptersForExam, getExamConfig } from "../data/examCatalog";
import {
  getChapterCardCount,
  getChapterFlashcards,
  getChapterSizeLabel,
  MIN_CARDS_PER_CHAPTER,
} from "../data/flashcardEngine";
import { TheoryReaderView } from "./TheoryReaderView";
import { MathDisplay } from "./MathDisplay";

interface FlashCardsViewProps {
  state: AppState;
  onRateCard: (cardId: string, rating: FlashcardRating) => void;
  onAddCustomCard: (card: Omit<Flashcard, "id" | "index">) => void;
  onToggleBookmark: (id: string) => void;
  onToggleLanguage?: (lang: AppLanguage) => void;
}

type Screen = "hub" | "decks" | "study" | "theory";
type CardTab = "all" | "formula" | "concept" | "forgot";

export const FlashCardsView: React.FC<FlashCardsViewProps> = ({
  state,
  onRateCard,
  onAddCustomCard,
  onToggleBookmark,
  onToggleLanguage,
}) => {
  const isHi = state.preferences.language === "hi";
  const examConfig = getExamConfig(state.preferences.examGoal);
  const examChapters = useMemo(
    () => getChaptersForExam(state.preferences.examGoal),
    [state.preferences.examGoal]
  );
  const examTotalCards = useMemo(
    () => examChapters.reduce((s, ch) => s + getChapterCardCount(ch), 0),
    [examChapters]
  );
  const examMaxCards = useMemo(
    () => examChapters.reduce((m, ch) => Math.max(m, getChapterCardCount(ch)), MIN_CARDS_PER_CHAPTER),
    [examChapters]
  );

  const [screen, setScreen] = useState<Screen>("hub");
  const [exam, setExam] = useState<ExamType>("main");
  const [subjectFilter, setSubjectFilter] = useState<Subject | "All">("All");
  const [search, setSearch] = useState("");
  const [onlyMyRevision, setOnlyMyRevision] = useState(false);

  const effectiveSubjectFilter: Subject | "All" =
    subjectFilter === "All" || examConfig.subjects.includes(subjectFilter)
      ? subjectFilter
      : "All";

  // Study screen state
  const [activeChapterId, setActiveChapterId] = useState<string>(
    () => examChapters[0]?.id ?? "phy-units"
  );
  const [cardTab, setCardTab] = useState<CardTab>("all");
  const [skipMastered, setSkipMastered] = useState(false);
  const [shuffleOrder, setShuffleOrder] = useState<number[] | null>(null);
  const [cardCursor, setCardCursor] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [jumpOpen, setJumpOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Custom card modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newKind, setNewKind] = useState<FlashcardKind>("Using a formula");
  const [newFormula, setNewFormula] = useState("");
  const [newExplanation, setNewExplanation] = useState("");
  const [newVariables, setNewVariables] = useState("");
  const [newFront, setNewFront] = useState("");
  const [newBack, setNewBack] = useState("");
  const [newTrap, setNewTrap] = useState("");

  const totalMasteredGlobal = useMemo(() => {
    return Object.values(state.flashcardRatings).filter((r) => r === "remembered")
      .length;
  }, [state.flashcardRatings]);

  const totalForgotGlobal = useMemo(() => {
    return Object.values(state.flashcardRatings).filter((r) => r === "forgot")
      .length;
  }, [state.flashcardRatings]);

  const deckStats = useMemo(() => {
    const map: Record<
      string,
      { total: number; mastered: number; forgot: number; unsure: number }
    > = {};
    for (const ch of examChapters) {
      const cards = getChapterFlashcards(ch.id, state.customFlashcards);
      let mastered = 0;
      let forgot = 0;
      let unsure = 0;
      for (const c of cards) {
        const r = state.flashcardRatings[c.id];
        if (r === "remembered") mastered++;
        else if (r === "forgot") forgot++;
        else if (r === "unsure") unsure++;
      }
      map[ch.id] = { total: cards.length, mastered, forgot, unsure };
    }
    return map;
  }, [examChapters, state.flashcardRatings, state.customFlashcards]);

  const filteredDecks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return examChapters.filter((ch) => {
      if (effectiveSubjectFilter !== "All" && ch.subject !== effectiveSubjectFilter) return false;
      if (onlyMyRevision && (deckStats[ch.id]?.forgot ?? 0) === 0) return false;
      if (
        q &&
        !ch.name.toLowerCase().includes(q) &&
        !ch.subject.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => getChapterCardCount(b) - getChapterCardCount(a));
  }, [examChapters, effectiveSubjectFilter, search, onlyMyRevision, deckStats]);

  const activeChapter =
    examChapters.find((c) => c.id === activeChapterId) ??
    examChapters[0] ??
    EVERY_CHAPTER_BY_ID[activeChapterId];
  const fullDeck = useMemo(
    () => getChapterFlashcards(activeChapter.id, state.customFlashcards),
    [activeChapter.id, state.customFlashcards]
  );

  const studyCards = useMemo(() => {
    let list = fullDeck.filter((c) => {
      if (cardTab === "concept" && c.category !== "concept") return false;
      if (cardTab === "formula" && c.category !== "formula") return false;
      if (cardTab === "forgot" && state.flashcardRatings[c.id] !== "forgot") return false;
      if (skipMastered && state.flashcardRatings[c.id] === "remembered") return false;
      return true;
    });
    if (shuffleOrder && shuffleOrder.length === list.length) {
      list = shuffleOrder.map((idx) => list[idx]).filter(Boolean);
    }
    return list;
  }, [fullDeck, cardTab, skipMastered, state.flashcardRatings, shuffleOrder]);

  const safeCursor =
    studyCards.length === 0 ? 0 : Math.min(cardCursor, studyCards.length - 1);
  const currentCard = studyCards[safeCursor];
  const activeStats = deckStats[activeChapter.id] ?? {
    total: getChapterCardCount(activeChapter),
    mastered: 0,
    forgot: 0,
    unsure: 0,
  };

  const openDeck = (chapterId: string, initialView: "study" | "theory" = "study") => {
    setActiveChapterId(chapterId);
    setCardTab("all");
    setShuffleOrder(null);
    setCardCursor(0);
    setFlipped(false);
    setJumpOpen(false);
    setShowFilters(false);
    setScreen(initialView);
  };

  const handleShuffle = () => {
    if (studyCards.length <= 1) return;
    const indices = Array.from({ length: studyCards.length }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setShuffleOrder(indices);
    setCardCursor(0);
    setFlipped(false);
  };

  const handleRate = (rating: FlashcardRating) => {
    if (!currentCard) return;
    onRateCard(currentCard.id, rating);
    setFlipped(false);
    if (safeCursor < studyCards.length - 1) {
      setCardCursor((c) => c + 1);
    }
  };

  const handleToggleLang = () => {
    if (onToggleLanguage) {
      onToggleLanguage(isHi ? "en" : "hi");
    }
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFormula.trim() && !newFront.trim()) return;
    const explanation =
      newExplanation.trim() || newBack.trim() || "Custom textbook concept card.";
    onAddCustomCard({
      chapterId: activeChapter.id,
      kind: newKind,
      category: newKind === "Using a formula" ? "formula" : "concept",
      sectionTitle: newKind === "Using a formula" ? "formulas" : newKind.toLowerCase(),
      formula: newFormula.trim() || newFront.trim(),
      explanation,
      variables: newVariables.trim() || undefined,
      front: newFront.trim() || newFormula.trim(),
      back: newBack.trim() || explanation,
      trap: newTrap.trim() || undefined,
    });
    setNewFormula("");
    setNewExplanation("");
    setNewVariables("");
    setNewFront("");
    setNewBack("");
    setNewTrap("");
    setAddModalOpen(false);
  };

  // --- THEORY READER SCREEN (matching user's Photos 1, 2, 4) ---
  if (screen === "theory") {
    return (
      <TheoryReaderView
        chapter={activeChapter}
        language={state.preferences.language}
        onToggleLanguage={handleToggleLang}
        onBack={() => setScreen("decks")}
        onOpenFlashcards={() => openDeck(activeChapter.id, "study")}
      />
    );
  }

  // --- HUB SCREEN ---
  if (screen === "hub") {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold tracking-wider text-amber-400 uppercase">
              {isHi ? "टेक्स्टबुक फ़्लैश कार्ड्स व थ्योरी" : "TEXTBOOK FLASHCARDS & THEORY"}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
              {isHi ? "फ़्लैश कार्ड्स और थ्योरी" : "Flash Cards & Theory"}
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              {isHi
                ? `${examConfig.labelHi}: चैप्टर के साइज़ के अनुसार ${MIN_CARDS_PER_CHAPTER} से ${examMaxCards} कार्ड्स प्रति चैप्टर — कुल ${examTotalCards.toLocaleString()} कार्ड्स और पूरी चित्र-सहित थ्योरी।`
                : `${examConfig.shortLabel}: Sized dynamically by chapter weight (${MIN_CARDS_PER_CHAPTER} to ${examMaxCards} cards per chapter) — ${examTotalCards.toLocaleString()} total cards plus illustrated Theory Reader.`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="card-surface rounded-2xl px-4 py-2.5 text-center">
              <div className="font-mono-num text-xl font-bold text-accent">
                {totalMasteredGlobal}
              </div>
              <div className="text-[11px] text-slate-400">
                {isHi ? "याद किए" : "Mastered"}
              </div>
            </div>
            <div className="card-surface rounded-2xl px-4 py-2.5 text-center">
              <div className="font-mono-num text-xl font-bold text-rose-400">
                {totalForgotGlobal}
              </div>
              <div className="text-[11px] text-slate-400">
                {isHi ? "रिवीज़न" : "To Revise"}
              </div>
            </div>
          </div>
        </div>

        {examConfig.isJeeTrack ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <button
              onClick={() => {
                setExam("main");
                setScreen("decks");
              }}
              className="card-glow-amber group flex flex-col justify-between gap-6 rounded-3xl p-6 sm:p-8 text-left transition-all hover:scale-[1.01]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30">
                  <Layers className="h-7 w-7" />
                </div>
                <span className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300 tabular-nums">
                  {examChapters.length} Decks · {examTotalCards.toLocaleString()} Cards
                </span>
              </div>
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  JEE Main
                </h2>
                <p className="text-sm text-amber-100/80 mt-2 leading-relaxed">
                  {isHi
                    ? "बड़े चैप्टर्स में ज़्यादा फ्लैशकार्ड्स (50–120), पार्चमेंट फ़ॉर्मूला कार्ड्स और पूरी विज़ुअल थ्योरी।"
                    : "Parchment textbook formula cards with variables, explanations & illustrated Theory Reader."}
                </p>
              </div>
              <div className="flex items-center justify-between text-sm font-bold text-amber-300">
                <span>{isHi ? "डेक्स और थ्योरी खोलें" : "Open Main Decks & Theory"}</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </div>
            </button>

            <button
              onClick={() => {
                setExam("advanced");
                setScreen("decks");
              }}
              className="card-glow-purple group flex flex-col justify-between gap-6 rounded-3xl p-6 sm:p-8 text-left transition-all hover:scale-[1.01]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500 text-white shadow-lg shadow-violet-500/30">
                  <Crown className="h-7 w-7" />
                </div>
                <span className="rounded-xl border border-violet-400/40 bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-300 tabular-nums">
                  {MIN_CARDS_PER_CHAPTER}–{examMaxCards} Cards / Chapter
                </span>
              </div>
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  JEE Advanced
                </h2>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                  {isHi
                    ? "Centre of Mass (120), Rotational Motion (110), Electrostatics (105) जैसे बड़े चैप्टर्स के अतिरिक्त कार्ड्स।"
                    : "Deep exception audits, multi-concept proofs & expanded mega-decks for major chapters."}
                </p>
              </div>
              <div className="flex items-center justify-between text-sm font-bold text-violet-300">
                <span>{isHi ? "एडवांस्ड डेक्स खोलें" : "Open Advanced Decks"}</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              setExam("main");
              setScreen("decks");
            }}
            className="card-glow-amber group flex w-full flex-col justify-between gap-5 rounded-3xl p-6 sm:p-8 text-left transition-all hover:scale-[1.005]"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30">
                <Layers className="h-7 w-7" />
              </div>
              <span className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300 tabular-nums">
                {examChapters.length} Decks · {examTotalCards.toLocaleString()} Cards
              </span>
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {isHi ? examConfig.labelHi : examConfig.goal}
              </h2>
              <p className="text-sm text-amber-100/80 mt-2 leading-relaxed">
                {isHi
                  ? `${examConfig.subjects.join(", ")} — सभी चैप्टर्स के लिए पार्चमेंट फ़ॉर्मूला कार्ड्स और पूरी विज़ुअल थ्योरी।`
                  : `${examConfig.subjects.join(", ")} — parchment formula cards and illustrated theory for every chapter.`}
              </p>
            </div>
            <div className="flex items-center justify-between text-sm font-bold text-amber-300">
              <span>{isHi ? `${examConfig.shortLabel} डेक्स खोलें` : `Open ${examConfig.shortLabel} Decks & Theory`}</span>
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </div>
          </button>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Decks", val: `${examChapters.length}`, sub: examConfig.shortLabel },
            { label: "Cards / Chapter", val: `${MIN_CARDS_PER_CHAPTER}–${examMaxCards}`, sub: "By chapter size" },
            { label: "Total Cards", val: examTotalCards.toLocaleString(), sub: "Built-in" },
            { label: "My Custom Cards", val: `${state.customFlashcards.length}`, sub: "Created by you" },
          ].map((stat) => (
            <div key={stat.label} className="card-surface rounded-2xl p-4">
              <div className="font-mono-num text-2xl font-bold text-white">
                {stat.val}
              </div>
              <div className="text-xs font-semibold text-slate-300 mt-0.5">
                {stat.label}
              </div>
              <div className="text-[11px] text-slate-500">{stat.sub}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- DECKS LIST SCREEN ---
  if (screen === "decks") {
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
                  ? `${exam === "main" ? "JEE Main" : "JEE Advanced"} · Flashcards & Theory`
                  : `${examConfig.shortLabel} · Flashcards & Theory`}
              </h1>
              <p className="text-xs text-slate-400">
                Sorted largest chapters first ({MIN_CARDS_PER_CHAPTER}–{examMaxCards} cards per chapter) ·{" "}
                {examTotalCards.toLocaleString()} total cards
              </p>
            </div>
          </div>

          <button
            onClick={() => setOnlyMyRevision((v) => !v)}
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
              onlyMyRevision
                ? "border-rose-400 bg-rose-500/20 text-rose-300"
                : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
            }`}
          >
            <Flame className="h-4 w-4" />
            My flashcards ({totalForgotGlobal})
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isHi
                  ? `चैप्टर खोजें (${examChapters.length} चैप्टर्स)...`
                  : `Search any of ${examChapters.length} chapters...`
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>
          {(["All", ...examConfig.subjects] as const).map((sub) => (
            <button
              key={sub}
              onClick={() => setSubjectFilter(sub)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition-colors ${
                effectiveSubjectFilter === sub
                  ? "bg-amber-500 text-slate-950 border-transparent"
                  : "border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {filteredDecks.length === 0 ? (
          <div className="card-surface rounded-2xl p-10 text-center text-sm text-slate-400">
            {onlyMyRevision
              ? "No forgotten (red) cards yet! Mark cards as Forgot while studying to review them here."
              : "No chapters match your search."}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDecks.map((ch) => {
              const st = deckStats[ch.id] ?? {
                total: getChapterCardCount(ch),
                mastered: 0,
                forgot: 0,
                unsure: 0,
              };
              const sizeMeta = getChapterSizeLabel(st.total);
              const pct = Math.round((st.mastered / Math.max(1, st.total)) * 100);
              return (
                <div
                  key={ch.id}
                  className="card-surface flex flex-col justify-between gap-3 rounded-2xl p-4 hover:border-amber-400/45 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                        <span>{ch.subject} · Class {ch.classLevel}</span>
                      </div>
                      <h3 className="font-display text-base font-bold text-white truncate mt-0.5">
                        {ch.name}
                      </h3>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg border px-2 py-1 text-[11px] font-mono-num font-bold ${
                        sizeMeta.tier === "mega"
                          ? "border-amber-400/45 bg-amber-500/15 text-amber-300"
                          : sizeMeta.tier === "large"
                          ? "border-sky-400/40 bg-sky-500/15 text-sky-300"
                          : "border-slate-700 bg-slate-900 text-slate-300"
                      }`}
                    >
                      {st.total} cards
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 tabular-nums">
                        {st.mastered}/{st.total} mastered · {isHi ? sizeMeta.labelHi : sizeMeta.label}
                      </span>
                      <span className="font-mono-num text-amber-400">{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-amber-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => openDeck(ch.id, "study")}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 py-2 text-xs font-bold text-slate-950 transition-colors"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      {isHi ? "फ़्लैश कार्ड्स" : "Flashcards"}
                    </button>
                    <button
                      onClick={() => openDeck(ch.id, "theory")}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-indigo-400/35 bg-indigo-950/50 hover:bg-indigo-900/60 py-2 text-xs font-bold text-sky-300 transition-colors"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      {isHi ? "थ्योरी पढ़ें" : "Theory"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // --- TEXTBOOK CREAM/PARCHMENT FLASHCARD STUDY SCREEN (matches user's Photo 3!) ---
  const progressPct =
    studyCards.length === 0 ? 0 : ((safeCursor + 1) / studyCards.length) * 100;

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-gradient-to-b from-[#0b1024] via-[#0e152d] to-[#111530] pb-16">
      <div className="mx-auto w-full max-w-xl px-4 py-4 space-y-4">
        {/* Clean Minimal Top Bar matching Photo 3 */}
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setScreen("decks")}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-600/50 bg-slate-900/40 text-slate-200 hover:border-slate-400"
            aria-label="Back to decks"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="font-display text-base font-bold text-white">
            {isHi ? "फ़्लैश कार्ड्स" : "Flashcards"}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleLang}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-600/50 bg-slate-900/40 text-slate-200 hover:text-white"
              title="Toggle EN / हिंदी"
            >
              <Languages className="h-4 w-4" />
            </button>
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                showFilters
                  ? "border-amber-400 bg-amber-500/20 text-amber-300"
                  : "border-slate-600/50 bg-slate-900/40 text-slate-200"
              }`}
              title="Filters & Options"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Collapsible Filter & Utility Drawer */}
        {showFilters && (
          <div className="rounded-2xl border border-slate-700/70 bg-slate-900/85 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all" as CardTab, label: `All ${fullDeck.length}` },
                  { id: "formula" as CardTab, label: "Formulas" },
                  { id: "concept" as CardTab, label: "Concepts" },
                  { id: "forgot" as CardTab, label: `Forgot (${activeStats.forgot})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setCardTab(tab.id);
                      setShuffleOrder(null);
                      setCardCursor(0);
                      setFlipped(false);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold border ${
                      cardTab === tab.id
                        ? "bg-amber-500 text-slate-950 border-transparent"
                        : "border-slate-700 bg-slate-950 text-slate-300"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setScreen("theory")}
                className="flex items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-xs font-bold text-sky-300"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Read Theory
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  setSkipMastered((v) => !v);
                  setCardCursor(0);
                  setFlipped(false);
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                  skipMastered
                    ? "border-amber-400 bg-amber-500/20 text-amber-300"
                    : "border-slate-700 bg-slate-950 text-slate-300"
                }`}
              >
                Skip mastered
              </button>
              <button
                onClick={handleShuffle}
                className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-200"
              >
                <Shuffle className="h-3.5 w-3.5" />
                Shuffle
              </button>
              <button
                onClick={() => setAddModalOpen(true)}
                className="flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 text-xs font-bold text-slate-950"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Card
              </button>
            </div>
          </div>
        )}

        {/* Centered Counter, Section Title & Chapter Subtitle (matches Photo 3!) */}
        <div className="text-center space-y-1">
          <div className="relative inline-flex items-center gap-1">
            <button
              onClick={() => setJumpOpen((v) => !v)}
              className="inline-flex items-center gap-1 font-mono-num text-sm font-bold text-amber-400 hover:text-amber-300"
            >
              {studyCards.length === 0 ? "0 / 0" : `${safeCursor + 1} / ${studyCards.length}`}
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {jumpOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-7 z-30 max-h-72 w-64 overflow-y-auto rounded-2xl border border-slate-700 bg-[#0d1422] p-1.5 shadow-2xl text-left">
                {studyCards.map((c, idx) => {
                  const r = state.flashcardRatings[c.id];
                  const active = idx === safeCursor;
                  return (
                    <button
                      key={c.id}
                      onClick={() => {
                        setCardCursor(idx);
                        setFlipped(false);
                        setJumpOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs ${
                        active
                          ? "bg-amber-500/20 text-amber-300 font-bold"
                          : "text-slate-200 hover:bg-slate-800"
                      }`}
                    >
                      <span className="truncate">
                        {idx + 1}. {c.sectionTitle || c.kind}
                      </span>
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                          r === "remembered"
                            ? "bg-emerald-400"
                            : r === "forgot"
                            ? "bg-rose-400"
                            : r === "unsure"
                            ? "bg-amber-400"
                            : active
                            ? "bg-amber-300"
                            : "bg-slate-600"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <h1 className="font-display text-2xl font-bold text-white tracking-wide px-2">
            {currentCard?.sectionTitle || currentCard?.kind || "Formulas"}
          </h1>
          <div className="text-sm text-slate-400 font-medium">
            {activeChapter.name}
          </div>

          {/* Horizontal thin progress bar */}
          <div className="mx-auto mt-2.5 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-slate-700/60">
            <div
              className="h-full rounded-full bg-[#f59e0b] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cream Parchment Textbook 3D Flip Card (EXACT Photo 3 Look!) */}
        {!currentCard ? (
          <div className="card-surface rounded-3xl p-10 text-center space-y-3">
            <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
            <div className="font-display text-xl font-bold text-white">
              No cards in this filter
            </div>
            <button
              onClick={() => {
                setCardTab("all");
                setSkipMastered(false);
              }}
              className="rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-slate-950"
            >
              Show All {fullDeck.length} Cards
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              onClick={() => setFlipped((f) => !f)}
              className="perspective-1200 cursor-pointer select-none"
            >
              <div
                className={`relative min-h-[385px] sm:min-h-[420px] w-full preserve-3d ${
                  flipped ? "rotate-y-180" : ""
                }`}
              >
                {/* FRONT — Clean Blank Cream Notebook Page (EXACT Photo 5 Look!) */}
                <div className="backface-hidden flashcard-parchment absolute inset-0 flex flex-col justify-between rounded-[26px] px-7 py-6 sm:px-9 sm:py-8 overflow-y-auto">
                  <div className="flex items-center justify-end">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBookmark(currentCard.id);
                      }}
                      className={`p-1.5 rounded-lg transition-colors ${
                        state.bookmarks[currentCard.id]
                          ? "text-amber-700"
                          : "text-stone-400 hover:text-stone-700"
                      }`}
                      aria-label="Bookmark card"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          state.bookmarks[currentCard.id] ? "fill-current" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className="my-auto py-6 text-center space-y-6 font-serif-textbook">
                    {/* Real Stacked Textbook Equation */}
                    <MathDisplay
                      expr={currentCard.formula || currentCard.front}
                      size="lg"
                      tone="ink"
                    />

                    {/* Crisp Centered Explanation Paragraph */}
                    <p className="text-[16px] sm:text-[17.5px] leading-[1.68] text-[#22262c] max-w-[26rem] mx-auto">
                      {currentCard.explanation || currentCard.back}
                    </p>

                    {/* Clean Variables Footnote */}
                    {currentCard.variables && (
                      <p className="text-[12.5px] sm:text-[13px] leading-[1.6] text-[#454b53] max-w-[25rem] mx-auto">
                        <strong className="font-bold text-[#14171a]">
                          Variables:
                        </strong>{" "}
                        {currentCard.variables}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-stone-400/90">
                    <RotateCw className="h-3 w-3" />
                    Tap to check question & trap
                  </div>
                </div>

                {/* BACK — Rich Dark-Indigo Recall & Trap Side */}
                <div className="backface-hidden rotate-y-180 theory-card-dark absolute inset-0 flex flex-col justify-between rounded-[26px] px-6 py-7 sm:px-8 sm:py-8 overflow-y-auto shadow-2xl">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold tracking-wider text-amber-400 uppercase">
                      QUICK CHECK · #{currentCard.index}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setScreen("theory");
                      }}
                      className="flex items-center gap-1 text-[11px] font-bold text-sky-300 hover:underline"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Full Theory
                    </button>
                  </div>

                  <div className="my-auto py-4 space-y-4">
                    <div>
                      <div className="text-[10px] font-bold tracking-wider text-sky-400 uppercase mb-1">
                        EXAM QUESTION
                      </div>
                      <p className="font-display text-lg font-bold text-white leading-snug">
                        {currentCard.front}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/35 p-3.5">
                      <div className="text-[10px] font-bold tracking-wider text-emerald-400 uppercase mb-1">
                        ANSWER
                      </div>
                      <p className="text-sm text-emerald-50 leading-relaxed">
                        {currentCard.back}
                      </p>
                    </div>

                    {currentCard.trap && (
                      <div className="rounded-2xl border border-amber-500/35 bg-amber-950/35 p-3.5">
                        <div className="text-[10px] font-bold tracking-wider text-amber-400 uppercase mb-1">
                          EXAM TRAP
                        </div>
                        <p className="text-xs text-amber-100 leading-relaxed">
                          {currentCard.trap}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="text-center text-[11px] text-slate-400">
                    Tap to flip back to parchment formula sheet
                  </div>
                </div>
              </div>
            </div>

            {/* Rating Buttons */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                onClick={() => handleRate("forgot")}
                className="rounded-xl border border-rose-500/35 bg-rose-950/35 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-500/25 transition-colors"
              >
                Forgot
              </button>
              <button
                onClick={() => handleRate("unsure")}
                className="rounded-xl border border-amber-500/35 bg-amber-950/35 py-2.5 text-xs font-bold text-amber-300 hover:bg-amber-500/25 transition-colors"
              >
                Not sure
              </button>
              <button
                onClick={() => handleRate("remembered")}
                className="rounded-xl border border-emerald-500/35 bg-emerald-950/35 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 transition-colors"
              >
                Remembered
              </button>
            </div>

            {/* Side-by-Side Outlined Orange Prev & Solid Orange Next Buttons (matches Photo 5!) */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                disabled={safeCursor === 0}
                onClick={() => {
                  setCardCursor((c) => Math.max(0, c - 1));
                  setFlipped(false);
                }}
                className="rounded-2xl border border-[#f59e0b]/70 bg-transparent py-3.5 text-base font-bold text-[#f59e0b] hover:bg-amber-500/10 disabled:opacity-40 transition-colors"
              >
                {isHi ? "पिछला (Prev)" : "Prev"}
              </button>
              <button
                onClick={() => {
                  if (safeCursor < studyCards.length - 1) {
                    setCardCursor((c) => c + 1);
                    setFlipped(false);
                  } else {
                    setCardCursor(0);
                    setFlipped(false);
                  }
                }}
                className="rounded-2xl bg-[#f59e0b] hover:bg-[#fbbf24] py-3.5 text-base font-bold text-[#1a1102] shadow-lg shadow-amber-500/25 transition-colors"
              >
                {safeCursor < studyCards.length - 1
                  ? isHi ? "आगे (Next)" : "Next"
                  : isHi ? "फिर से शुरू करें" : "Restart"}
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
              <span className="tabular-nums">
                {activeStats.mastered} mastered · {activeStats.forgot} forgot
              </span>
              <button
                onClick={() => setScreen("theory")}
                className="font-bold text-sky-400 hover:underline flex items-center gap-1"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Open Chapter Theory
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Custom Card Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleAddCard}
            className="card-surface w-full max-w-lg rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-400" />
                <h2 className="font-display text-lg font-bold text-white">
                  Add Custom Flashcard
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-300">Category</label>
                <select
                  value={newKind}
                  onChange={(e) => setNewKind(e.target.value as FlashcardKind)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                >
                  <option value="Using a formula">Using a formula</option>
                  <option value="Concept">Concept</option>
                  <option value="Definition">Definition</option>
                  <option value="Exception">Exception</option>
                  <option value="Exam trap">Exam trap</option>
                </select>
              </div>
              <input
                type="text"
                value={newFormula}
                onChange={(e) => setNewFormula(e.target.value)}
                placeholder="Centered Formula / Headline (e.g., Q = n × u)"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              />
              <textarea
                rows={3}
                value={newExplanation}
                onChange={(e) => setNewExplanation(e.target.value)}
                placeholder="Textbook explanation shown on cream card..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={newVariables}
                onChange={(e) => setNewVariables(e.target.value)}
                placeholder="Variables (e.g., Q = quantity; n = value; u = unit)"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={newFront}
                  onChange={(e) => setNewFront(e.target.value)}
                  placeholder="Optional back-side question"
                  className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  value={newTrap}
                  onChange={(e) => setNewTrap(e.target.value)}
                  placeholder="Optional exam trap"
                  className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-slate-950"
              >
                Save to {activeChapter.name}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
