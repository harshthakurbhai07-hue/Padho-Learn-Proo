import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Grid,
  X,
  XCircle,
} from "lucide-react";
import type {
  MistakeEntry,
  Subject,
  TestAttempt,
  TestPaperMeta,
} from "../types";
import { generateExamPaperQuestions } from "../data/examCatalog";
import { formatHMS } from "../store/useAppStore";

interface TestEngineProps {
  paper: TestPaperMeta;
  onExit: () => void;
  onFinish: (attempt: TestAttempt, mistakes: MistakeEntry[]) => void;
}

export const TestEngine: React.FC<TestEngineProps> = ({
  paper,
  onExit,
  onFinish,
}) => {
  const questions = useMemo(() => generateExamPaperQuestions(paper), [paper]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [visited, setVisited] = useState<Record<string, boolean>>({
    [questions[0]?.id ?? ""]: true,
  });
  const [secondsLeft, setSecondsLeft] = useState(paper.durationMinutes * 60);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [result, setResult] = useState<TestAttempt | null>(null);

  const q = questions[currentIdx];

  useEffect(() => {
    if (submitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [submitted]);

  const goTo = (idx: number) => {
    const safe = Math.max(0, Math.min(questions.length - 1, idx));
    setCurrentIdx(safe);
    setVisited((prev) => ({ ...prev, [questions[safe].id]: true }));
    setPaletteOpen(false);
  };

  const toggleMultiOption = (qId: string, optIdx: number) => {
    const current = (answers[qId] || "")
      .split(",")
      .filter((x) => x !== "");
    const key = String(optIdx);
    const next = current.includes(key)
      ? current.filter((x) => x !== key)
      : [...current, key].sort();
    setAnswers((prev) => ({ ...prev, [qId]: next.join(",") }));
  };

  const handleSubmit = () => {
    let score = 0;
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;
    const breakdown: TestAttempt["subjectBreakdown"] = {};
    const ensureSub = (sub: Subject) => {
      if (!breakdown[sub]) {
        breakdown[sub] = { correct: 0, wrong: 0, unattempted: 0, score: 0 };
      }
      return breakdown[sub]!;
    };
    const newMistakes: MistakeEntry[] = [];

    for (const item of questions) {
      const userAns = (answers[item.id] ?? "").trim();
      const bucket = ensureSub(item.subject);
      if (!userAns) {
        unattempted++;
        bucket.unattempted++;
        continue;
      }

      const isCorrect =
        item.type === "numerical"
          ? Math.abs(parseFloat(userAns) - parseFloat(item.correctAnswer)) <= 0.15
          : userAns === item.correctAnswer;

      if (isCorrect) {
        correct++;
        score += item.marksCorrect;
        bucket.correct++;
        bucket.score += item.marksCorrect;
      } else {
        wrong++;
        score += item.marksWrong;
        bucket.wrong++;
        bucket.score += item.marksWrong;
        newMistakes.push({
          id: `m-${Date.now()}-${item.id}`,
          questionId: item.id,
          subject: item.subject,
          chapterName: item.chapterName,
          questionText: item.text,
          yourAnswer: userAns,
          correctAnswer: item.correctAnswer,
          reasonTag: "Conceptual",
          note: "",
          solution: item.solution,
          createdAt: new Date().toISOString(),
        });
      }
    }

    const attempt: TestAttempt = {
      id: `att-${Date.now()}`,
      paperId: paper.id,
      paperTitle: paper.title,
      exam: paper.exam,
      completedAt: new Date().toISOString(),
      durationUsedSec: Math.max(1, paper.durationMinutes * 60 - secondsLeft),
      score,
      totalMarks: paper.totalMarks,
      correct,
      wrong,
      unattempted,
      accuracy:
        correct + wrong > 0
          ? Math.round((correct / (correct + wrong)) * 100)
          : 0,
      subjectBreakdown: breakdown,
    };

    setResult(attempt);
    setSubmitted(true);
    setConfirmSubmit(false);
    onFinish(attempt, newMistakes);
  };

  if (submitted && result) {
    return (
      <div className="mx-auto max-w-4xl space-y-5 px-4 py-6 pb-20">
        <div className="card-glow-accent rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-accent">TEST SUBMITTED</div>
              <h2 className="font-display text-2xl font-bold text-white mt-0.5">
                {paper.title}
              </h2>
            </div>
            <div className="font-mono-num text-4xl font-bold text-accent">
              {result.score}
              <span className="text-slate-400 text-xl">/{result.totalMarks}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-xs text-slate-400">Correct</div>
              <div className="font-mono-num text-xl font-bold text-emerald-400">
                {result.correct}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-xs text-slate-400">Wrong</div>
              <div className="font-mono-num text-xl font-bold text-rose-400">
                {result.wrong}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-xs text-slate-400">Skipped</div>
              <div className="font-mono-num text-xl font-bold text-slate-300">
                {result.unattempted}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-xs text-slate-400">Accuracy</div>
              <div className="font-mono-num text-xl font-bold text-accent">
                {result.accuracy}%
              </div>
            </div>
          </div>

          <button
            onClick={onExit}
            className="rounded-xl btn-accent px-5 py-2.5 text-xs font-bold"
          >
            ← Back to Test Series Hub
          </button>
        </div>

        {/* Solutions review */}
        <div className="space-y-3">
          <h3 className="font-display text-lg font-bold text-white">
            Detailed Solutions ({questions.length} Qs)
          </h3>
          {questions.slice(0, 20).map((item) => {
            const ua = answers[item.id] ?? "";
            const isOk =
              ua &&
              (item.type === "numerical"
                ? Math.abs(parseFloat(ua) - parseFloat(item.correctAnswer)) <= 0.15
                : ua === item.correctAnswer);
            return (
              <div key={item.id} className="card-surface rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-sky-400">
                    Q{item.index} · {item.subject} · {item.chapterName}
                  </span>
                  {!ua ? (
                    <span className="text-slate-400">Skipped</span>
                  ) : isOk ? (
                    <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-rose-400 font-semibold">
                      <XCircle className="h-3.5 w-3.5" /> Wrong (Saved to Mistakes)
                    </span>
                  )}
                </div>
                <p className="text-sm text-white">{item.text}</p>
                <div className="text-xs text-slate-300 bg-slate-900/70 rounded-xl p-3 space-y-1">
                  <div>
                    <strong className="text-accent">Answer:</strong>{" "}
                    {item.options
                      ? item.correctAnswer
                          .split(",")
                          .map((i) => String.fromCharCode(65 + Number(i)))
                          .join(", ")
                      : item.correctAnswer}
                  </div>
                  <div>
                    <strong className="text-sky-300">Formula:</strong> {item.formula}
                  </div>
                  <div>{item.solution}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const subjectsPresent = Array.from(
    new Set(questions.map((item) => item.subject))
  ) as Subject[];

  const answeredCount = Object.values(answers).filter((v) => v !== "").length;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 pb-20">
      {/* Exam Header */}
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onExit}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
            aria-label="Exit exam"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold text-white">
              {paper.title}
            </div>
            <div className="text-[11px] text-slate-400">
              {answeredCount}/{questions.length} answered ·{" "}
              {paper.exam === "main" ? "JEE Main CBT" : "JEE Advanced CBT"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-950/30 px-3 py-1.5 font-mono-num text-sm font-bold text-amber-300">
            <Clock className="h-4 w-4" />
            {formatHMS(secondsLeft)}
          </div>
          <button
            onClick={() => setPaletteOpen((o) => !o)}
            className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-200 lg:hidden"
          >
            <Grid className="h-4 w-4" />
            Palette
          </button>
          <button
            onClick={() => setConfirmSubmit(true)}
            className="rounded-xl btn-accent px-4 py-2 text-xs font-bold"
          >
            Submit
          </button>
        </div>
      </div>

      {/* Subject Tabs */}
      <div className="flex flex-wrap gap-2">
        {subjectsPresent.map((sub) => {
          const firstIdx = questions.findIndex((item) => item.subject === sub);
          const isCur = q.subject === sub;
          return (
            <button
              key={sub}
              onClick={() => goTo(firstIdx)}
              className={`rounded-xl px-4 py-1.5 text-xs font-semibold ${
                isCur
                  ? "bg-sky-500 text-white"
                  : "border border-slate-700 bg-slate-900 text-slate-300"
              }`}
            >
              {sub}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-start">
        {/* Question Card */}
        <section className="card-surface rounded-3xl p-5 sm:p-6 lg:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 text-xs">
            <span className="font-bold text-accent">
              Question {q.index} of {questions.length}
            </span>
            <span className="text-slate-400">
              {q.subject} · {q.type === "multi" ? "Multiple Correct" : q.type === "numerical" ? "Numerical" : "Single Correct"} ·{" "}
              <span className="text-emerald-400">+{q.marksCorrect}</span> /{" "}
              <span className="text-rose-400">{q.marksWrong}</span>
            </span>
          </div>

          <p className="text-base sm:text-lg leading-relaxed text-white font-medium">
            {q.text}
          </p>

          <div className="text-[11px] text-slate-400">
            Chapter: {q.chapterName} · Difficulty: {q.difficulty} · {q.yearTag}
          </div>

          {q.type === "numerical" ? (
            <div className="space-y-2">
              <label className="text-xs text-slate-300">
                Enter your numerical answer:
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={answers[q.id] ?? ""}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                }
                placeholder="e.g. 42.5"
                className="w-full max-w-xs rounded-xl border border-slate-600 bg-slate-950 px-4 py-3 font-mono-num text-lg text-white focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          ) : (
            <div className="space-y-2.5">
              {q.options?.map((opt, idx) => {
                const selected =
                  q.type === "multi"
                    ? (answers[q.id] || "").split(",").includes(String(idx))
                    : answers[q.id] === String(idx);
                return (
                  <button
                    key={idx}
                    onClick={() =>
                      q.type === "multi"
                        ? toggleMultiOption(q.id, idx)
                        : setAnswers((prev) => ({ ...prev, [q.id]: String(idx) }))
                    }
                    className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left text-sm transition-colors ${
                      selected
                        ? "border-[var(--accent-primary)] bg-[rgba(var(--accent-primary-rgb),0.12)] text-white"
                        : "border-slate-800 bg-slate-900/60 text-slate-200 hover:border-slate-600"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        selected
                          ? "btn-accent"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800">
            <div className="flex gap-2">
              <button
                onClick={() =>
                  setMarked((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                }
                className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                  marked[q.id]
                    ? "border-violet-400 bg-violet-500/20 text-violet-200"
                    : "border-slate-700 bg-slate-900 text-slate-300"
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                {marked[q.id] ? "Marked" : "Mark for Review"}
              </button>
              <button
                onClick={() =>
                  setAnswers((prev) => {
                    const next = { ...prev };
                    delete next[q.id];
                    return next;
                  })
                }
                className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs text-slate-300 hover:text-white"
              >
                Clear
              </button>
            </div>

            <div className="flex gap-2">
              <button
                disabled={currentIdx === 0}
                onClick={() => goTo(currentIdx - 1)}
                className="flex items-center gap-1 rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              {currentIdx < questions.length - 1 ? (
                <button
                  onClick={() => goTo(currentIdx + 1)}
                  className="flex items-center gap-1 rounded-xl btn-accent px-5 py-2 text-xs font-bold"
                >
                  Save & Next
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  onClick={() => setConfirmSubmit(true)}
                  className="rounded-xl btn-accent px-5 py-2 text-xs font-bold"
                >
                  Finish Test
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Question Palette */}
        <aside
          className={`card-surface rounded-3xl p-4 lg:col-span-4 space-y-4 ${
            paletteOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Question Palette</h3>
            <button
              onClick={() => setPaletteOpen(false)}
              className="lg:hidden text-slate-400"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-6 gap-1.5 max-h-[380px] overflow-y-auto pr-1">
            {questions.map((item, idx) => {
              const hasAns = (answers[item.id] ?? "") !== "";
              const isMark = !!marked[item.id];
              const isVis = !!visited[item.id];
              const bg = isMark
                ? "bg-violet-600 text-white"
                : hasAns
                ? "bg-emerald-500 text-slate-950 font-bold"
                : isVis
                ? "bg-rose-500/80 text-white"
                : "bg-slate-800 text-slate-300";
              return (
                <button
                  key={item.id}
                  onClick={() => goTo(idx)}
                  className={`h-9 rounded-lg font-mono-num text-xs transition-transform ${bg} ${
                    idx === currentIdx ? "ring-2 ring-white scale-105" : ""
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-2 border-t border-slate-800">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Answered
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-rose-500/80" /> Not Answered
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-violet-600" /> Marked
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-slate-800" /> Not Visited
            </span>
          </div>
        </aside>
      </div>

      {/* Confirm Submit Modal */}
      {confirmSubmit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-[#0d1420] p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-white">
              Submit Test?
            </h3>
            <p className="text-xs text-slate-300">
              You have answered <strong>{answeredCount}</strong> of{" "}
              <strong>{questions.length}</strong> questions. Wrong answers will be added automatically to your Mistakes Journal.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmSubmit(false)}
                className="flex-1 rounded-xl bg-slate-800 py-2.5 text-xs font-semibold text-slate-200"
              >
                Keep Solving
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 rounded-xl btn-accent py-2.5 text-xs font-bold"
              >
                Submit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
