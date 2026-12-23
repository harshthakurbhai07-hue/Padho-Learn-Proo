import React, { useState } from "react";
import {
  AlertTriangle,
  Award,
  Brain,
  Check,
  Flame,
  Heart,
  Info,
  LogOut,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  Send,
  Share2,
  Star,
  Swords,
  Trash2,
  Trophy,
  User,
  Users,
  Zap,
} from "lucide-react";
import type {
  AppState,
  CommunityPost,
  DailyTask,
  MistakeEntry,
  RouteId,
  Subject,
} from "../types";
import { formatHMShort, formatHMS } from "../store/useAppStore";

interface PlanCommunityPlayViewProps {
  route: RouteId;
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onAddTask: (text: string, subject?: DailyTask["subject"], target?: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onAddMistake: (entry: Omit<MistakeEntry, "id" | "createdAt">) => void;
  onDeleteMistake: (id: string) => void;
  onAddPost: (text: string, subject: CommunityPost["subject"]) => void;
  onToggleLikePost: (id: string) => void;
  onSendChat: (text: string) => void;
  onAddXp: (amount: number) => void;
  onResetAll: () => void;
  onOpenCustomize: () => void;
  onLogout: () => void;
}

const IQ_QUIZ = [
  {
    q: "If 2^(x+1) = 32, what is x² + x?",
    opts: ["16", "20", "12", "24"],
    ans: 1,
  },
  {
    q: "A particle covers equal distances at 20 m/s and 30 m/s. Average speed is:",
    opts: ["25 m/s", "24 m/s", "22.5 m/s", "26 m/s"],
    ans: 1,
  },
  {
    q: "Which species is paramagnetic according to MOT?",
    opts: ["N₂", "CO", "O₂", "F₂"],
    ans: 2,
  },
  {
    q: "Derivative of sin(x²) at x = √(π/2) is:",
    opts: ["0", "1", "2√(π/2)", "−1"],
    ans: 0,
  },
  {
    q: "Find the next term in sequence: 2, 6, 12, 20, 30, ?",
    opts: ["38", "40", "42", "44"],
    ans: 2,
  },
];

export const PlanCommunityPlayView: React.FC<PlanCommunityPlayViewProps> = ({
  route,
  state,
  onNavigate,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onAddMistake,
  onDeleteMistake,
  onAddPost,
  onToggleLikePost,
  onSendChat,
  onAddXp,
  onResetAll,
  onOpenCustomize,
  onLogout,
}) => {
  const isHi = state.preferences.language === "hi";

  // Daily Plan state
  const [taskText, setTaskText] = useState("");
  const [taskSub, setTaskSub] = useState<DailyTask["subject"]>("Physics");

  // Mistakes state
  const [mSub, setMSub] = useState<Subject>("Physics");
  const [mChap, setMChap] = useState("");
  const [mText, setMText] = useState("");
  const [mReason, setMReason] = useState<MistakeEntry["reasonTag"]>("Silly error");
  const [mSol, setMSol] = useState("");

  // Social Feed & Chat state
  const [postText, setPostText] = useState("");
  const [postSub, setPostSub] = useState<CommunityPost["subject"]>("Strategy");
  const [chatText, setChatText] = useState("");
  const [peerQuery, setPeerQuery] = useState("");

  // IQ Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  // Mind Arena quick sprint state
  const [arenaNums, setArenaNums] = useState(() => ({ a: 14, b: 17 }));
  const [arenaAns, setArenaAns] = useState("");
  const [arenaStreak, setArenaStreak] = useState(0);

  // --- DAILY PLAN / PLANNER MAKER ---
  if (route === "daily-plan" || route === "planner-maker") {
    const done = state.tasks.filter((t) => t.done).length;
    return (
      <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-5 sm:px-6 pb-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-accent uppercase">
              {route === "planner-maker" ? "CUSTOM STUDY PLANNER" : "TODAY'S EXECUTION"}
            </div>
            <h1 className="font-display text-3xl font-bold text-white mt-0.5">
              {route === "planner-maker" ? "Planner Maker" : "My Daily Plan"}
            </h1>
            <p className="text-xs text-slate-400 mt-1 tabular-nums">
              {done} of {state.tasks.length} tasks done · +10 XP per completed task
            </p>
          </div>
          {route === "planner-maker" && (
            <button
              onClick={() => {
                onAddTask("Revise 1 high-yield Physics chapter mind map", "Physics");
                onAddTask("Complete 50 Flashcards from weakest deck", "Chemistry");
                onAddTask("Solve 25 Maths PYQs under 60 mins", "Maths");
              }}
              className="rounded-xl border border-[rgba(var(--accent-primary-rgb),0.4)] bg-[rgba(var(--accent-primary-rgb),0.1)] px-4 py-2 text-xs font-bold text-accent"
            >
              + Load 3-Task Template
            </button>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!taskText.trim()) return;
            onAddTask(taskText, taskSub);
            setTaskText("");
          }}
          className="card-surface rounded-2xl p-4 flex flex-wrap sm:flex-nowrap gap-2.5"
        >
          <input
            type="text"
            value={taskText}
            onChange={(e) => setTaskText(e.target.value)}
            placeholder={isHi ? "नया स्टडी टास्क जोड़ें..." : "Add a focused task for today..."}
            className="flex-1 min-w-[180px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
          />
          <select
            value={taskSub}
            onChange={(e) => setTaskSub(e.target.value as DailyTask["subject"])}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white"
          >
            <option value="Physics">Physics</option>
            <option value="Chemistry">Chemistry</option>
            <option value="Maths">Maths</option>
            <option value="General">General</option>
          </select>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-xl btn-accent px-5 py-2.5 text-xs font-bold"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </form>

        {state.tasks.length === 0 ? (
          <div className="card-surface rounded-3xl p-10 text-center text-sm text-slate-400">
            0 tasks right now. Add your first task above to start earning XP!
          </div>
        ) : (
          <div className="space-y-2.5">
            {state.tasks.map((task) => (
              <div
                key={task.id}
                className="card-surface flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5"
              >
                <button
                  onClick={() => onToggleTask(task.id)}
                  className="flex items-center gap-3 flex-1 min-w-0 text-left"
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
                    className={`text-sm truncate ${
                      task.done ? "line-through text-slate-500" : "text-white"
                    }`}
                  >
                    {task.text}
                  </span>
                </button>
                <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
                  {task.subject}
                </span>
                <button
                  onClick={() => onDeleteTask(task.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // --- MISTAKES JOURNAL ---
  if (route === "mistakes-journal" || route === "self-test-analysis") {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-5 sm:px-6 pb-20">
        <div>
          <div className="text-xs font-bold text-rose-400 uppercase">ERROR TRACKING</div>
          <h1 className="font-display text-3xl font-bold text-white mt-0.5">
            {route === "self-test-analysis" ? "Self Test Analysis" : "Mistakes Journal"}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Wrong answers from mock tests are auto-saved here. Currently{" "}
            <span className="font-mono-num text-white">{state.mistakes.length}</span> logged.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!mText.trim()) return;
            onAddMistake({
              questionId: `manual-${Date.now()}`,
              subject: mSub,
              chapterName: mChap.trim() || "General",
              questionText: mText.trim(),
              yourAnswer: "—",
              correctAnswer: "Review solution",
              reasonTag: mReason,
              note: "",
              solution: mSol.trim() || "Double-check concept & formula.",
            });
            setMText("");
            setMChap("");
            setMSol("");
          }}
          className="card-surface rounded-3xl p-5 space-y-3"
        >
          <div className="font-display text-base font-bold text-white flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            Log a Mistake Manually
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={mSub}
              onChange={(e) => setMSub(e.target.value as Subject)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
            >
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Maths">Maths</option>
            </select>
            <input
              type="text"
              value={mChap}
              onChange={(e) => setMChap(e.target.value)}
              placeholder="Chapter name"
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
            />
            <select
              value={mReason}
              onChange={(e) =>
                setMReason(e.target.value as MistakeEntry["reasonTag"])
              }
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
            >
              <option value="Silly error">Silly error</option>
              <option value="Conceptual">Conceptual</option>
              <option value="Formula forgot">Formula forgot</option>
              <option value="Time pressure">Time pressure</option>
            </select>
          </div>
          <input
            type="text"
            value={mText}
            onChange={(e) => setMText(e.target.value)}
            placeholder="What went wrong?"
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white"
          />
          <input
            type="text"
            value={mSol}
            onChange={(e) => setMSol(e.target.value)}
            placeholder="Correct approach / formula takeaway..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white"
          />
          <button
            type="submit"
            className="rounded-xl btn-accent px-5 py-2 text-xs font-bold"
          >
            Save to Journal
          </button>
        </form>

        {state.mistakes.length === 0 ? (
          <div className="card-surface rounded-3xl p-10 text-center text-sm text-slate-400">
            0 mistakes recorded yet. Attempt a test or log your first error above!
          </div>
        ) : (
          <div className="space-y-3">
            {state.mistakes.map((m) => (
              <div key={m.id} className="card-surface rounded-2xl p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sky-400">{m.subject}</span>
                    <span className="text-slate-400">· {m.chapterName}</span>
                    <span className="rounded-lg bg-rose-500/20 px-2 py-0.5 font-semibold text-rose-300">
                      {m.reasonTag}
                    </span>
                  </div>
                  <button
                    onClick={() => onDeleteMistake(m.id)}
                    className="text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-sm text-white">{m.questionText}</p>
                <p className="text-xs text-emerald-300">{m.solution}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // --- GLOBAL CHAT ---
  if (route === "global-chat") {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-5 sm:px-6 pb-20">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Global Chat</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Share daily focus targets, JEE strategies, and motivation.
          </p>
        </div>
        <div className="card-surface rounded-3xl p-4 flex flex-col h-[520px]">
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {state.chatMessages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3"
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-bold text-accent">{msg.sender}</span>
                  <span className="text-slate-500">{msg.time}</span>
                </div>
                <p className="text-sm text-slate-100">{msg.text}</p>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!chatText.trim()) return;
              onSendChat(chatText);
              setChatText("");
            }}
            className="flex gap-2 pt-3 border-t border-slate-800 mt-3"
          >
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Write a message..."
              className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white"
            />
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl btn-accent px-5 py-2.5 text-xs font-bold"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- SOCIAL FEED / COMMUNITIES / PEERS ---
  if (
    route === "social-feed" ||
    route === "exam-communities" ||
    route === "search-peers" ||
    route === "college-counselling"
  ) {
    const filteredPosts = peerQuery.trim()
      ? state.communityPosts.filter(
          (p) =>
            p.author.toLowerCase().includes(peerQuery.toLowerCase()) ||
            p.text.toLowerCase().includes(peerQuery.toLowerCase())
        )
      : state.communityPosts;
    return (
      <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-5 sm:px-6 pb-20">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            {route === "exam-communities"
              ? "Exam Communities"
              : route === "search-peers"
              ? "Search Peers"
              : route === "college-counselling"
              ? "College Counselling"
              : "Social Feed"}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Connect with fellow JEE {state.preferences.targetExamYear} aspirants.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!postText.trim()) return;
            onAddPost(postText, postSub);
            setPostText("");
          }}
          className="card-surface rounded-2xl p-4 space-y-3"
        >
          <textarea
            rows={2}
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            placeholder="Share your study update, tip, or doubt with peers..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white"
          />
          <div className="flex items-center justify-between gap-2">
            <select
              value={postSub}
              onChange={(e) =>
                setPostSub(e.target.value as CommunityPost["subject"])
              }
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
            >
              <option value="Strategy">Strategy</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Maths">Maths</option>
            </select>
            <button
              type="submit"
              className="rounded-xl btn-accent px-5 py-2 text-xs font-bold"
            >
              Post Update
            </button>
          </div>
        </form>

        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={peerQuery}
            onChange={(e) => setPeerQuery(e.target.value)}
            placeholder="Filter posts or peers..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-9 pr-3 py-2 text-sm text-white"
          />
        </div>

        <div className="space-y-3">
          {filteredPosts.map((post) => (
            <div key={post.id} className="card-surface rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-white">{post.author}</span>
                  <span className="text-slate-400 ml-2">{post.role}</span>
                </div>
                <span className="rounded-lg bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-accent">
                  {post.subject}
                </span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{post.text}</p>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{post.timestamp}</span>
                <button
                  onClick={() => onToggleLikePost(post.id)}
                  className={`flex items-center gap-1.5 font-semibold ${
                    post.likedByMe ? "text-rose-400" : "hover:text-white"
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${post.likedByMe ? "fill-current" : ""}`}
                  />
                  {post.likes}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- IQ CALCULATOR ---
  if (route === "iq-calculator") {
    const item = IQ_QUIZ[quizIdx];
    return (
      <div className="mx-auto w-full max-w-2xl space-y-5 px-4 py-6 sm:px-6 pb-20">
        <div className="text-center space-y-1">
          <Brain className="h-10 w-10 text-accent mx-auto" />
          <h1 className="font-display text-3xl font-bold text-white">IQ Calculator</h1>
          <p className="text-xs text-slate-400">
            5-question quick speed & logic sprint. Earn +25 XP on completion!
          </p>
        </div>

        {quizDone ? (
          <div className="card-glow-accent rounded-3xl p-8 text-center space-y-4">
            <div className="font-mono-num text-5xl font-bold text-accent">
              {quizScore}/{IQ_QUIZ.length}
            </div>
            <div className="font-display text-xl font-bold text-white">
              Sprint Index: {95 + quizScore * 11}
            </div>
            <button
              onClick={() => {
                setQuizIdx(0);
                setQuizScore(0);
                setQuizDone(false);
              }}
              className="rounded-xl btn-accent px-6 py-2.5 text-sm font-bold"
            >
              Play Again
            </button>
          </div>
        ) : (
          <div className="card-surface rounded-3xl p-6 space-y-4">
            <div className="text-xs font-mono-num text-slate-400">
              Question {quizIdx + 1} / {IQ_QUIZ.length}
            </div>
            <p className="font-display text-xl font-bold text-white">{item.q}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {item.opts.map((opt, idx) => (
                <button
                  key={opt}
                  onClick={() => {
                    const correct = idx === item.ans;
                    if (correct) setQuizScore((s) => s + 1);
                    if (quizIdx + 1 >= IQ_QUIZ.length) {
                      setQuizDone(true);
                      onAddXp(25);
                    } else {
                      setQuizIdx((i) => i + 1);
                    }
                  }}
                  className="rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-left text-sm font-semibold text-white hover:border-[var(--accent-primary)]"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- MIND ARENA ---
  if (route === "mind-arena" || route === "exam-contests" || route === "sunday-blitz") {
    const checkArena = (e: React.FormEvent) => {
      e.preventDefault();
      const target = arenaNums.a * arenaNums.b;
      if (Number(arenaAns) === target) {
        setArenaStreak((s) => s + 1);
        onAddXp(5);
      } else {
        setArenaStreak(0);
      }
      setArenaNums({
        a: Math.floor(Math.random() * 14) + 11,
        b: Math.floor(Math.random() * 14) + 11,
      });
      setArenaAns("");
    };
    return (
      <div className="mx-auto w-full max-w-2xl space-y-5 px-4 py-6 sm:px-6 pb-20 text-center">
        <Swords className="h-10 w-10 text-violet-400 mx-auto" />
        <h1 className="font-display text-3xl font-bold text-white">
          {route === "sunday-blitz"
            ? "Sunday Blitz Arena"
            : route === "exam-contests"
            ? "Exam Contests"
            : "Mind Arena"}
        </h1>
        <p className="text-sm text-slate-400">
          Sharpen exam calculation speed with rapid mental multiplication (+5 XP each).
        </p>

        <form onSubmit={checkArena} className="card-glow-purple rounded-3xl p-8 space-y-4">
          <div className="text-xs font-mono-num text-violet-300">
            STREAK: {arenaStreak}
          </div>
          <div className="font-mono-num text-4xl sm:text-5xl font-bold text-white">
            {arenaNums.a} × {arenaNums.b} = ?
          </div>
          <input
            type="number"
            value={arenaAns}
            onChange={(e) => setArenaAns(e.target.value)}
            placeholder="Type answer"
            className="w-40 mx-auto block rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-center font-mono-num text-lg text-white"
          />
          <button type="submit" className="rounded-xl btn-accent px-6 py-2.5 text-sm font-bold">
            Submit
          </button>
        </form>
      </div>
    );
  }

  // --- DAY CARD / SHAREABLE ZERO SUMMARY ---
  if (route === "day-card") {
    const doneTasks = state.tasks.filter((t) => t.done).length;
    return (
      <div className="mx-auto w-full max-w-md space-y-5 px-4 py-8 text-center">
        <div className="card-glow-accent rounded-3xl p-7 space-y-5 text-left">
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-bold text-white">padho Learn Pro</span>
            <span className="text-xs font-mono-num text-accent">
              {state.preferences.examGoal} {state.preferences.targetExamYear}
            </span>
          </div>
          <div>
            <div className="text-xs text-slate-400">DAY CARD</div>
            <div className="font-display text-2xl font-bold text-white">
              {state.preferences.studentName}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-slate-900/70 p-3">
              <div className="font-mono-num text-xl font-bold text-accent">
                {formatHMS(state.focusSecondsToday)}
              </div>
              <div className="text-[11px] text-slate-400">Focus Today</div>
            </div>
            <div className="rounded-2xl bg-slate-900/70 p-3">
              <div className="font-mono-num text-xl font-bold text-sky-400">
                {doneTasks}/{state.tasks.length}
              </div>
              <div className="text-[11px] text-slate-400">Tasks Done</div>
            </div>
            <div className="rounded-2xl bg-slate-900/70 p-3">
              <div className="font-mono-num text-xl font-bold text-amber-400">
                {state.dayStreak}
              </div>
              <div className="text-[11px] text-slate-400">Day Streak</div>
            </div>
            <div className="rounded-2xl bg-slate-900/70 p-3">
              <div className="font-mono-num text-xl font-bold text-fuchsia-400">
                {state.seasonXp}
              </div>
              <div className="text-[11px] text-slate-400">Season XP</div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <Share2 className="h-3.5 w-3.5" />
            Take a screenshot to share your daily grind!
          </div>
        </div>
      </div>
    );
  }

  // --- PROFILE / ABOUT / SEASON XP / RATINGS / LEADERBOARD ---
  if (route === "about") {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 sm:px-6 pb-20">
        <div className="flex items-center gap-3">
          <Info className="h-8 w-8 text-accent" />
          <h1 className="font-display text-3xl font-bold text-white">About padho Learn Pro</h1>
        </div>
        <div className="card-surface rounded-3xl p-6 space-y-3 text-sm text-slate-300 leading-relaxed">
          <p>
            <strong className="text-white">padho Learn Pro</strong> is a complete,
            distraction-free JEE Main & Advanced study workspace starting fresh from{" "}
            <strong className="text-accent">00:00</strong>.
          </p>
          <ul className="space-y-1.5 list-disc list-inside text-slate-200">
            <li>87 Class 11 & 12 Chapters with 1,044 tickable topics</li>
            <li>45,000+ indexed questions (JEE Main 75-Q papers & 40 JEE Advanced 54-Q papers)</li>
            <li>50–120 textbook flashcards per chapter (sized by chapter weight — Centre of Mass has 120!) + illustrated Theory Reader</li>
            <li>174 zoomable interactive Mind Maps with theory modals & Recall mode</li>
            <li>Full theme, accent color, font scale, language (EN/हिंदी) & timer customization</li>
          </ul>
          <div className="flex flex-wrap gap-3 pt-3">
            <button
              onClick={onOpenCustomize}
              className="rounded-xl btn-accent px-5 py-2.5 text-xs font-bold"
            >
              Open Customization
            </button>
            <button
              onClick={onResetAll}
              className="flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-2.5 text-xs font-bold text-rose-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All Stats to 00:00
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Default Profile / Season XP / Ratings / Leaderboard
  const doneCh = Object.values(state.chapterStatuses).filter((s) => s === "Done").length;
  const masteredFc = Object.values(state.flashcardRatings).filter((r) => r === "remembered").length;
  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-5 sm:px-6 pb-20">
      <div className="card-glow-accent rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl btn-accent">
            <User className="h-8 w-8" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {state.preferences.studentName}
            </h1>
            <div className="text-xs text-slate-300 mt-0.5">
              {state.preferences.examGoal} · Target {state.preferences.targetExamYear} · Class {state.preferences.studentClass} ({state.preferences.stream})
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {state.preferences.email ? `${state.preferences.email} · ` : ""}
              {formatHMShort(state.focusSecondsToday)} focused today
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onOpenCustomize}
            className="rounded-xl btn-accent px-4 py-2 text-xs font-bold"
          >
            Customize
          </button>
          <button
            onClick={() => onNavigate("day-card")}
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-200"
          >
            Day Card
          </button>
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            {isHi ? "लॉग आउट" : "Log Out"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Focus Today", val: formatHMS(state.focusSecondsToday), icon: Zap, color: "text-accent" },
          { label: "Day Streak", val: String(state.dayStreak), icon: Flame, color: "text-amber-400" },
          { label: "Season XP", val: String(state.seasonXp), icon: Trophy, color: "text-fuchsia-400" },
          { label: "Credits", val: String(state.credits), icon: Star, color: "text-sky-400" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="card-surface rounded-2xl p-4 space-y-1">
              <Icon className={`h-5 w-5 ${item.color}`} />
              <div className="font-mono-num text-xl font-bold text-white pt-1">{item.val}</div>
              <div className="text-xs text-slate-400">{item.label}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="card-surface rounded-2xl p-4">
          <Award className="h-5 w-5 text-emerald-400 mb-2" />
          <div className="font-mono-num text-2xl font-bold text-white">{doneCh}/87</div>
          <div className="text-xs text-slate-400">Chapters Completed</div>
        </div>
        <div className="card-surface rounded-2xl p-4">
          <Users className="h-5 w-5 text-sky-400 mb-2" />
          <div className="font-mono-num text-2xl font-bold text-white">{masteredFc}</div>
          <div className="text-xs text-slate-400">Flashcards Mastered</div>
        </div>
        <div className="card-surface rounded-2xl p-4">
          <MessageSquare className="h-5 w-5 text-violet-400 mb-2" />
          <div className="font-mono-num text-2xl font-bold text-white">{state.testAttempts.length}</div>
          <div className="text-xs text-slate-400">Tests Attempted</div>
        </div>
      </div>
    </div>
  );
};
