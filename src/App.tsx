import { useCallback, useEffect, useState } from "react";
import type {
  AuthUserProfile,
  RouteId,
  TimerMode,
  UserPreferences,
  ViewStyle,
} from "./types";
import { useAppStore } from "./store/useAppStore";
import { ambientAudio } from "./utils/ambientAudio";
import { AuthScreen } from "./components/AuthScreen";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { CustomizationModal } from "./components/CustomizationModal";
import { WalkthroughModal } from "./components/WalkthroughModal";
import { HTAssistant } from "./components/HTAssistant";
import { HomeDashboard } from "./components/HomeDashboard";
import { FocusModeView } from "./components/FocusModeView";
import { TestSeriesHub } from "./components/TestSeriesHub";
import { FlashCardsView } from "./components/FlashCardsView";
import { MindMapsView } from "./components/MindMapsView";
import { PriorityMapView } from "./components/PriorityMapView";
import { DoubtSolverView } from "./components/DoubtSolverView";
import { NotesAndResourcesView } from "./components/NotesAndResourcesView";
import { PlanCommunityPlayView } from "./components/PlanCommunityPlayView";

const RESOURCE_ROUTES = new Set<RouteId>([
  "formula-sheets",
  "notes-library",
  "pyq-xray",
  "one-pager",
  "short-notes",
  "ncert-mapping",
  "class-12-boards",
  "pyq-analysis",
  "pyq-papers",
  "chapter-pyqs",
  "rank-booster",
  "elimination-lab",
  "unique-pyqs",
  "question-bank",
  "one-shots",
  "manzil-planner",
  "one-shot-planner",
  "cutoffs-ranks",
  "distraction-free",
  "free-material",
  "readiness-check",
  "ncert-solutions",
]);

const VIEW_STYLE_CYCLE: ViewStyle[] = ["modern", "classic", "aurora"];

export default function App() {
  const {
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
  } = useAppStore();

  const [activeRoute, setActiveRoute] = useState<RouteId>("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);
  const [htOpen, setHtOpen] = useState(false);

  // Server-verified session token held strictly in React memory (never localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);

  // Global persistent Focus Timer state
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusSubject, setFocusSubject] = useState<string>("Physics");
  const [timerMode, setTimerMode] = useState<TimerMode>("stopwatch");
  const [isBreak, setIsBreak] = useState(false);
  const [remainingCountdownSec, setRemainingCountdownSec] = useState(
    state.preferences.pomodoroFocusMin * 60
  );

  const handleNavigate = useCallback((route: RouteId) => {
    if (route === "customization") {
      setCustomizeOpen(true);
      return;
    }
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleChangeTimerMode = useCallback(
    (mode: TimerMode) => {
      setTimerMode(mode);
      setIsBreak(false);
      if (mode === "pomodoro") {
        setRemainingCountdownSec(state.preferences.pomodoroFocusMin * 60);
      } else if (mode === "grind") {
        setRemainingCountdownSec(state.preferences.grindFocusMin * 60);
      } else {
        setRemainingCountdownSec(0);
      }
    },
    [state.preferences.pomodoroFocusMin, state.preferences.grindFocusMin]
  );

  // Sync timer countdown durations when user customizes Pomodoro / Grind lengths while paused
  useEffect(() => {
    if (focusRunning) return;
    if (timerMode === "pomodoro") {
      setRemainingCountdownSec(
        (isBreak
          ? state.preferences.pomodoroBreakMin
          : state.preferences.pomodoroFocusMin) * 60
      );
    } else if (timerMode === "grind") {
      setRemainingCountdownSec(
        (isBreak
          ? state.preferences.grindBreakMin
          : state.preferences.grindFocusMin) * 60
      );
    }
  }, [
    focusRunning,
    timerMode,
    isBreak,
    state.preferences.pomodoroFocusMin,
    state.preferences.pomodoroBreakMin,
    state.preferences.grindFocusMin,
    state.preferences.grindBreakMin,
  ]);

  // Persistent timer ticking
  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      if (timerMode === "stopwatch") {
        addFocusTick(focusSubject, 1);
      } else {
        if (!isBreak) {
          addFocusTick(focusSubject, 1);
        }
        setRemainingCountdownSec((prev) => {
          if (prev > 1) return prev - 1;
          const nextIsBreak = !isBreak;
          setIsBreak(nextIsBreak);
          if (timerMode === "pomodoro") {
            return (
              (nextIsBreak
                ? state.preferences.pomodoroBreakMin
                : state.preferences.pomodoroFocusMin) * 60
            );
          }
          return (
            (nextIsBreak
              ? state.preferences.grindBreakMin
              : state.preferences.grindFocusMin) * 60
          );
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [
    focusRunning,
    timerMode,
    focusSubject,
    isBreak,
    addFocusTick,
    state.preferences.pomodoroFocusMin,
    state.preferences.pomodoroBreakMin,
    state.preferences.grindFocusMin,
    state.preferences.grindBreakMin,
  ]);

  // Ambient Audio sync
  useEffect(() => {
    const sound = state.preferences.ambientSound;
    if (sound === "off") {
      ambientAudio.stop();
    } else {
      ambientAudio.play(sound, state.preferences.ambientVolume);
    }
    return () => {
      if (sound === "off") ambientAudio.stop();
    };
  }, [state.preferences.ambientSound]);

  useEffect(() => {
    ambientAudio.setVolume(state.preferences.ambientVolume);
  }, [state.preferences.ambientVolume]);

  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  const handleToggleViewStyle = useCallback(() => {
    const idx = VIEW_STYLE_CYCLE.indexOf(state.preferences.viewStyle);
    const next = VIEW_STYLE_CYCLE[(idx + 1) % VIEW_STYLE_CYCLE.length];
    updatePreferences({ viewStyle: next });
  }, [state.preferences.viewStyle, updatePreferences]);

  const handleUpdatePrefsSynced = useCallback(
    (patch: Partial<UserPreferences>) => {
      updatePreferences(patch);
      if (
        authToken &&
        (patch.studentName !== undefined ||
          patch.studentClass !== undefined ||
          patch.targetExamYear !== undefined ||
          patch.examGoal !== undefined ||
          patch.stream !== undefined)
      ) {
        fetch("/api/auth/profile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            name: patch.studentName,
            studentClass: patch.studentClass,
            targetExamYear: patch.targetExamYear,
            examGoal: patch.examGoal,
            stream: patch.stream,
          }),
        }).catch(() => {
          // keep local state responsive if transient error
        });
      }
    },
    [authToken, updatePreferences]
  );

  const handleAuthenticated = useCallback(
    (token: string, user: AuthUserProfile, isNewSignup: boolean) => {
      setAuthToken(token);
      if (isNewSignup) {
        resetAllStatsToZero();
      }
      updatePreferences({
        studentName: user.name,
        email: user.email,
        studentClass: user.studentClass,
        targetExamYear: user.targetExamYear,
        examGoal: user.examGoal,
        stream: user.stream,
      });
      setActiveRoute("home");
    },
    [resetAllStatsToZero, updatePreferences]
  );

  const handleLogout = useCallback(() => {
    setFocusRunning(false);
    setHtOpen(false);
    setCustomizeOpen(false);
    setSidebarOpen(false);
    if (authToken) {
      fetch("/api/auth/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    setAuthToken(null);
  }, [authToken]);

  const handleResetAll = useCallback(() => {
    setFocusRunning(false);
    setIsBreak(false);
    resetAllStatsToZero();
    if (timerMode === "pomodoro") {
      setRemainingCountdownSec(state.preferences.pomodoroFocusMin * 60);
    } else if (timerMode === "grind") {
      setRemainingCountdownSec(state.preferences.grindFocusMin * 60);
    }
  }, [
    resetAllStatsToZero,
    timerMode,
    state.preferences.pomodoroFocusMin,
    state.preferences.grindFocusMin,
  ]);

  const renderView = () => {
    if (activeRoute === "home") {
      return (
        <HomeDashboard
          state={state}
          focusRunning={focusRunning}
          focusSubject={focusSubject}
          onSetFocusSubject={setFocusSubject}
          onToggleFocus={() => setFocusRunning((r) => !r)}
          onNavigate={handleNavigate}
          onAddTask={addTask}
          onToggleTask={toggleTask}
          onDeleteTask={deleteTask}
          onResetAll={handleResetAll}
        />
      );
    }

    if (activeRoute === "focus-mode") {
      return (
        <FocusModeView
          state={state}
          running={focusRunning}
          activeSubject={focusSubject}
          timerMode={timerMode}
          onChangeMode={handleChangeTimerMode}
          onSelectSubject={setFocusSubject}
          onToggleRun={() => setFocusRunning((r) => !r)}
          onUpdatePrefs={updatePreferences}
          onAddSubject={addCustomSubject}
          onRemoveSubject={removeCustomSubject}
          remainingCountdownSec={remainingCountdownSec}
          isBreak={isBreak}
        />
      );
    }

    if (
      activeRoute === "test-series" ||
      activeRoute === "test-series-main" ||
      activeRoute === "test-series-advanced" ||
      activeRoute === "test-analysis" ||
      activeRoute === "leaderboard" ||
      activeRoute === "test-iq"
    ) {
      const initialMode =
        activeRoute === "test-series-main"
          ? "main"
          : activeRoute === "test-series-advanced"
          ? "advanced"
          : activeRoute === "test-analysis"
          ? "analysis"
          : activeRoute === "leaderboard"
          ? "leaderboard"
          : activeRoute === "test-iq"
          ? "iq"
          : "hub";
      return (
        <TestSeriesHub
          key={activeRoute}
          state={state}
          initialMode={initialMode}
          onNavigate={handleNavigate}
          onRecordAttempt={recordTestAttempt}
        />
      );
    }

    if (activeRoute === "flash-cards") {
      return (
        <FlashCardsView
          state={state}
          onRateCard={rateFlashcard}
          onAddCustomCard={addCustomFlashcard}
          onToggleBookmark={toggleBookmark}
          onToggleLanguage={(language) => updatePreferences({ language })}
        />
      );
    }

    if (activeRoute === "mind-maps") {
      return (
        <MindMapsView
          state={state}
          onToggleRevised={toggleMindMapRevised}
          onSaveNote={saveMindMapNote}
        />
      );
    }

    if (activeRoute === "priority-map" || activeRoute === "topic-lists") {
      return (
        <PriorityMapView
          key={activeRoute}
          state={state}
          initialTab={activeRoute === "topic-lists" ? "topics" : "hub"}
          onSetChapterStatus={setChapterStatus}
          onToggleTopic={toggleTopic}
        />
      );
    }

    if (activeRoute === "doubt-solver" || activeRoute === "recharge") {
      return (
        <DoubtSolverView
          key={activeRoute}
          state={state}
          mode={activeRoute === "recharge" ? "recharge" : "solver"}
          onAddCredits={addCredits}
        />
      );
    }

    if (RESOURCE_ROUTES.has(activeRoute)) {
      return (
        <NotesAndResourcesView
          route={activeRoute}
          state={state}
          onNavigate={handleNavigate}
          onToggleBookmark={toggleBookmark}
          onSaveCustomNote={saveCustomNote}
        />
      );
    }

    return (
      <PlanCommunityPlayView
        route={activeRoute}
        state={state}
        onNavigate={handleNavigate}
        onAddTask={addTask}
        onToggleTask={toggleTask}
        onDeleteTask={deleteTask}
        onAddMistake={addMistake}
        onDeleteMistake={deleteMistake}
        onAddPost={addCommunityPost}
        onToggleLikePost={toggleLikePost}
        onSendChat={sendChatMessage}
        onAddXp={addXp}
        onResetAll={handleResetAll}
        onOpenCustomize={() => setCustomizeOpen(true)}
        onLogout={handleLogout}
      />
    );
  };

  if (!authToken) {
    return (
      <AuthScreen
        language={state.preferences.language}
        onLanguageChange={(language) => updatePreferences({ language })}
        onAuthenticated={handleAuthenticated}
        defaultEmail={state.preferences.email}
      />
    );
  }

  return (
    <div className="bg-study-grid flex min-h-screen text-slate-100">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        language={state.preferences.language}
        onLanguageChange={(language) => handleUpdatePrefsSynced({ language })}
        liteMode={state.preferences.liteMode}
        onToggleLiteMode={() =>
          handleUpdatePrefsSynced({ liteMode: !state.preferences.liteMode })
        }
        viewStyle={state.preferences.viewStyle}
        onToggleViewStyle={handleToggleViewStyle}
        studentName={state.preferences.studentName}
        studentClass={state.preferences.studentClass}
        targetExamYear={state.preferences.targetExamYear}
        credits={state.credits}
        onOpenWalkthrough={() => setWalkthroughOpen(true)}
        onOpenCustomize={() => setCustomizeOpen(true)}
        onOpenHT={() => setHtOpen(true)}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onOpenMenu={() => setSidebarOpen(true)}
          onNavigate={handleNavigate}
          examGoal={state.preferences.examGoal}
          onChangeExamGoal={(examGoal) => handleUpdatePrefsSynced({ examGoal })}
          targetYear={state.preferences.targetExamYear}
          onChangeTargetYear={(targetExamYear) =>
            handleUpdatePrefsSynced({ targetExamYear })
          }
          viewStyle={state.preferences.viewStyle}
          onToggleViewStyle={handleToggleViewStyle}
          onOpenCustomize={() => setCustomizeOpen(true)}
          onOpenHT={() => setHtOpen(true)}
          language={state.preferences.language}
        />

        <main className="flex-1 overflow-x-hidden">{renderView()}</main>
      </div>

      <CustomizationModal
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        state={state}
        onUpdatePrefs={handleUpdatePrefsSynced}
        onResetAll={handleResetAll}
        onImportJson={importStateJson}
        onLogout={handleLogout}
      />

      <WalkthroughModal
        open={walkthroughOpen}
        onClose={() => setWalkthroughOpen(false)}
        language={state.preferences.language}
        onNavigate={handleNavigate}
      />

      <HTAssistant
        open={htOpen}
        onOpenChange={setHtOpen}
        state={state}
        activeRoute={activeRoute}
        focusRunning={focusRunning}
        onNavigate={handleNavigate}
        onOpenCustomize={() => setCustomizeOpen(true)}
        onSetFocusRunning={setFocusRunning}
        onAddTask={(text) => addTask(text, "General")}
        onChangeLanguage={(language) => handleUpdatePrefsSynced({ language })}
        onChangeAccent={(accentTheme) => handleUpdatePrefsSynced({ accentTheme })}
        onChangeTargetYear={(targetExamYear) =>
          handleUpdatePrefsSynced({ targetExamYear })
        }
      />
    </div>
  );
}
