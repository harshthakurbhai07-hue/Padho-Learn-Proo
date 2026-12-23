import { useCallback, useEffect, useState } from "react";
import type {
  AppState,
  ChapterStatus,
  CommunityPost,
  CustomSubject,
  DailyTask,
  Flashcard,
  FlashcardRating,
  MistakeEntry,
  TestAttempt,
  UserPreferences,
} from "../types";

const STORAGE_KEY = "padho_learn_pro_state_v1";

const DEFAULT_PREFERENCES: UserPreferences = {
  studentName: "Student",
  email: "",
  studentClass: "11th",
  examGoal: "JEE Main + Advanced",
  stream: "PCM",
  targetExamYear: 2028,
  accentTheme: "lime",
  viewStyle: "modern",
  liteMode: false,
  lowPowerFocus: false,
  language: "en",
  dailyGoalHours: 8,
  pomodoroFocusMin: 25,
  pomodoroBreakMin: 5,
  grindFocusMin: 50,
  grindBreakMin: 10,
  ambientSound: "off",
  ambientVolume: 0.45,
  examDates: {
    mainJan: "2028-01-22",
    mainApr: "2028-04-04",
    advanced: "2028-05-24",
  },
  fontScale: "md",
};

const DAYS = ["Wed", "Thu", "Fri", "Sat", "Sun", "Mon", "Today"];

export function createZeroedState(preservePrefs?: UserPreferences): AppState {
  return {
    preferences: preservePrefs ?? DEFAULT_PREFERENCES,
    credits: 0,
    seasonXp: 0,
    dayStreak: 0,
    focusSecondsToday: 0,
    focusBySubject: {
      Physics: 0,
      Chemistry: 0,
      Maths: 0,
    },
    customSubjects: [],
    last7DaysSeconds: DAYS.map((day) => ({ day, seconds: 0 })),
    heatmap91: Array.from({ length: 91 }, () => 0),
    tasks: [],
    chapterStatuses: {},
    tickedTopics: {},
    flashcardRatings: {},
    customFlashcards: [],
    mindMapRevised: {},
    mindMapNotes: {},
    testAttempts: [],
    mistakes: [],
    bookmarks: {},
    customNotes: {},
    communityPosts: [
      {
        id: "post-1",
        author: "Aarav Verma",
        role: "JEE 2027 Aspirant",
        subject: "Strategy",
        text: "Starting from 00:00 today! Target: finish Rotational Motion mind map + 50 flashcards before dinner.",
        likes: 14,
        timestamp: "2h ago",
      },
      {
        id: "post-2",
        author: "Diya Nair",
        role: "Top 1% Mock Solver",
        subject: "Chemistry",
        text: "Quick tip: Make a 1-pager just for d-block color anomalies & oxyacid basicities — free +12 marks in Mains.",
        likes: 27,
        timestamp: "5h ago",
      },
    ],
    chatMessages: [
      {
        id: "chat-1",
        sender: "Mentor Desk",
        text: "Welcome to padho Learn Pro Global Chat! Share your daily focus goal or ask a JEE strategy question.",
        time: "Now",
      },
    ],
    unlockedConqueror: true, // Free access inside user's personal Learn Pro app!
  };
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createZeroedState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const base = createZeroedState();
    return {
      ...base,
      ...parsed,
      preferences: {
        ...base.preferences,
        ...(parsed.preferences ?? {}),
        examDates: {
          ...base.preferences.examDates,
          ...(parsed.preferences?.examDates ?? {}),
        },
      },
      focusBySubject: {
        Physics: 0,
        Chemistry: 0,
        Maths: 0,
        ...(parsed.focusBySubject ?? {}),
      },
    };
  } catch {
    return createZeroedState();
  }
}

export function useAppStore() {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota
    }
  }, [state]);

  // Apply theme attributes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-accent", state.preferences.accentTheme);
    root.setAttribute("data-theme", state.preferences.viewStyle);
    root.classList.toggle("lite-mode", state.preferences.liteMode);
    root.style.fontSize =
      state.preferences.fontScale === "sm"
        ? "14.5px"
        : state.preferences.fontScale === "lg"
        ? "16.5px"
        : "15.5px";
  }, [
    state.preferences.accentTheme,
    state.preferences.viewStyle,
    state.preferences.liteMode,
    state.preferences.fontScale,
  ]);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const addFocusTick = useCallback((subjectName: string, deltaSeconds = 1) => {
    setState((prev) => {
      const nextTotal = prev.focusSecondsToday + deltaSeconds;
      const nextSub = {
        ...prev.focusBySubject,
        [subjectName]: (prev.focusBySubject[subjectName] ?? 0) + deltaSeconds,
      };
      const nextLast7 = prev.last7DaysSeconds.map((item, idx) =>
        idx === prev.last7DaysSeconds.length - 1
          ? { ...item, seconds: nextTotal }
          : item
      );
      const nextHeat = [...prev.heatmap91];
      nextHeat[nextHeat.length - 1] = nextTotal;
      return {
        ...prev,
        focusSecondsToday: nextTotal,
        focusBySubject: nextSub,
        last7DaysSeconds: nextLast7,
        heatmap91: nextHeat,
        dayStreak: nextTotal >= 60 && prev.dayStreak === 0 ? 1 : prev.dayStreak,
        seasonXp:
          nextTotal > 0 && nextTotal % 60 === 0 ? prev.seasonXp + 5 : prev.seasonXp,
      };
    });
  }, []);

  const addCustomSubject = useCallback((name: string, color: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const item: CustomSubject = {
      id: `sub-${Date.now()}`,
      name: trimmed,
      color,
      secondsToday: 0,
    };
    setState((prev) => ({
      ...prev,
      customSubjects: [...prev.customSubjects, item],
      focusBySubject: { ...prev.focusBySubject, [trimmed]: 0 },
    }));
  }, []);

  const removeCustomSubject = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customSubjects: prev.customSubjects.filter((s) => s.id !== id),
    }));
  }, []);

  const addTask = useCallback(
    (text: string, subject: DailyTask["subject"] = "General", target?: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const task: DailyTask = {
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: trimmed,
        subject,
        target,
        done: false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
    },
    []
  );

  const toggleTask = useCallback((id: string) => {
    setState((prev) => {
      const next = prev.tasks.map((t) =>
        t.id === id ? { ...t, done: !t.done } : t
      );
      const changed = prev.tasks.find((t) => t.id === id);
      const xpDelta = changed ? (changed.done ? -10 : 10) : 0;
      return {
        ...prev,
        tasks: next,
        seasonXp: Math.max(0, prev.seasonXp + xpDelta),
      };
    });
  }, []);

  const deleteTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }, []);

  const setChapterStatus = useCallback(
    (chapterId: string, status: ChapterStatus) => {
      setState((prev) => ({
        ...prev,
        chapterStatuses: { ...prev.chapterStatuses, [chapterId]: status },
      }));
    },
    []
  );

  const toggleTopic = useCallback((topicId: string) => {
    setState((prev) => ({
      ...prev,
      tickedTopics: {
        ...prev.tickedTopics,
        [topicId]: !prev.tickedTopics[topicId],
      },
    }));
  }, []);

  const rateFlashcard = useCallback(
    (cardId: string, rating: FlashcardRating) => {
      setState((prev) => {
        const wasRemembered = prev.flashcardRatings[cardId] === "remembered";
        const xpAdd = !wasRemembered && rating === "remembered" ? 2 : 0;
        return {
          ...prev,
          flashcardRatings: { ...prev.flashcardRatings, [cardId]: rating },
          seasonXp: prev.seasonXp + xpAdd,
        };
      });
    },
    []
  );

  const addCustomFlashcard = useCallback((card: Omit<Flashcard, "id" | "index">) => {
    const newCard: Flashcard = {
      ...card,
      id: `custom-fc-${Date.now()}`,
      index: 999,
      isCustom: true,
    };
    setState((prev) => ({
      ...prev,
      customFlashcards: [newCard, ...prev.customFlashcards],
    }));
  }, []);

  const toggleMindMapRevised = useCallback((nodeId: string) => {
    setState((prev) => {
      const next = !prev.mindMapRevised[nodeId];
      return {
        ...prev,
        mindMapRevised: { ...prev.mindMapRevised, [nodeId]: next },
        seasonXp: Math.max(0, prev.seasonXp + (next ? 3 : -3)),
      };
    });
  }, []);

  const saveMindMapNote = useCallback((nodeId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      mindMapNotes: { ...prev.mindMapNotes, [nodeId]: note },
    }));
  }, []);

  const saveCustomNote = useCallback((key: string, note: string) => {
    setState((prev) => ({
      ...prev,
      customNotes: { ...prev.customNotes, [key]: note },
    }));
  }, []);

  const toggleBookmark = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      bookmarks: { ...prev.bookmarks, [id]: !prev.bookmarks[id] },
    }));
  }, []);

  const recordTestAttempt = useCallback(
    (attempt: TestAttempt, newMistakes: MistakeEntry[]) => {
      setState((prev) => ({
        ...prev,
        testAttempts: [attempt, ...prev.testAttempts],
        mistakes: [...newMistakes, ...prev.mistakes],
        seasonXp: prev.seasonXp + Math.max(15, Math.round(attempt.score * 0.5)),
      }));
    },
    []
  );

  const addMistake = useCallback((entry: Omit<MistakeEntry, "id" | "createdAt">) => {
    setState((prev) => ({
      ...prev,
      mistakes: [
        {
          ...entry,
          id: `mist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          createdAt: new Date().toISOString(),
        },
        ...prev.mistakes,
      ],
    }));
  }, []);

  const deleteMistake = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.filter((m) => m.id !== id),
    }));
  }, []);

  const addCredits = useCallback((amount: number) => {
    setState((prev) => ({ ...prev, credits: Math.max(0, prev.credits + amount) }));
  }, []);

  const addCommunityPost = useCallback(
    (text: string, subject: CommunityPost["subject"]) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const post: CommunityPost = {
        id: `post-${Date.now()}`,
        author: state.preferences.studentName || "Student",
        role: `JEE ${state.preferences.targetExamYear} Aspirant`,
        subject,
        text: trimmed,
        likes: 0,
        likedByMe: false,
        timestamp: "Just now",
      };
      setState((prev) => ({
        ...prev,
        communityPosts: [post, ...prev.communityPosts],
      }));
    },
    [state.preferences.studentName, state.preferences.targetExamYear]
  );

  const toggleLikePost = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) =>
        p.id === id
          ? {
              ...p,
              likes: p.likedByMe ? p.likes - 1 : p.likes + 1,
              likedByMe: !p.likedByMe,
            }
          : p
      ),
    }));
  }, []);

  const sendChatMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const now = new Date();
      const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setState((prev) => ({
        ...prev,
        chatMessages: [
          ...prev.chatMessages,
          {
            id: `msg-${Date.now()}`,
            sender: prev.preferences.studentName || "Student",
            text: trimmed,
            time,
          },
        ],
      }));
    },
    []
  );

  const addXp = useCallback((amount: number) => {
    setState((prev) => ({ ...prev, seasonXp: Math.max(0, prev.seasonXp + amount) }));
  }, []);

  const resetAllStatsToZero = useCallback(() => {
    setState((prev) => createZeroedState(prev.preferences));
  }, []);

  const importStateJson = useCallback((raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw) as AppState;
      if (!parsed || typeof parsed !== "object" || !parsed.preferences) {
        return false;
      }
      setState({ ...createZeroedState(), ...parsed });
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    state,
    updatePreferences,
    addFocusTick,
    addCustomSubject,
    removeCustomSubject,
    addTask,
    toggleTask,
    deleteTask,
    setChapterStatus,
    toggleTopic,
    rateFlashcard,
    addCustomFlashcard,
    toggleMindMapRevised,
    saveMindMapNote,
    saveCustomNote,
    toggleBookmark,
    recordTestAttempt,
    addMistake,
    deleteMistake,
    addCredits,
    addCommunityPost,
    toggleLikePost,
    sendChatMessage,
    addXp,
    resetAllStatsToZero,
    importStateJson,
  };
}

export function formatHMS(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatHMShort(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  if (hrs === 0) return `${mins}m`;
  return `${hrs}h ${mins}m`;
}
