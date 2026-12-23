export type Subject =
  | "Physics"
  | "Chemistry"
  | "Maths"
  | "Biology"
  | "Science"
  | "Social Science"
  | "English"
  | "General Test"
  | "Mental Ability";

export type ExamType = "main" | "advanced";

export type PriorityTier =
  | "Must-do"
  | "High-value"
  | "Solid scorer"
  | "Backup"
  | "Can wait";

export type ChapterStatus = "Not Done" | "Ongoing" | "Done" | "Revise";

export type Trend = "Rising" | "Steady" | "Falling";

export type AccentTheme = "lime" | "blue" | "amber" | "purple" | "emerald";

export type ViewStyle = "modern" | "classic" | "aurora";

export type AppLanguage = "en" | "hi";

export type TimerMode = "stopwatch" | "pomodoro" | "grind";

export type AmbientSoundId =
  | "off"
  | "piano"
  | "pad"
  | "chimes"
  | "rain"
  | "waves";

export type FlashcardRating = "forgot" | "unsure" | "remembered";

export type FlashcardKind =
  | "Definition"
  | "Concept"
  | "Using a formula"
  | "Exception"
  | "Exam trap";

export type RouteId =
  | "home"
  | "profile"
  | "doubt-solver"
  | "recharge"
  | "priority-map"
  | "topic-lists"
  | "class-12-boards"
  | "flash-cards"
  | "formula-sheets"
  | "mind-maps"
  | "ncert-mapping"
  | "notes-library"
  | "pyq-xray"
  | "one-pager"
  | "short-notes"
  | "pyq-analysis"
  | "pyq-papers"
  | "chapter-pyqs"
  | "rank-booster"
  | "elimination-lab"
  | "test-series"
  | "test-series-main"
  | "test-series-advanced"
  | "test-analysis"
  | "leaderboard"
  | "test-iq"
  | "unique-pyqs"
  | "question-bank"
  | "focus-mode"
  | "mistakes-journal"
  | "self-test-analysis"
  | "daily-plan"
  | "planner-maker"
  | "season-xp"
  | "sunday-blitz"
  | "season-leaderboard"
  | "college-counselling"
  | "exam-communities"
  | "global-chat"
  | "search-peers"
  | "social-feed"
  | "exam-contests"
  | "iq-calculator"
  | "mind-arena"
  | "ratings"
  | "one-shots"
  | "manzil-planner"
  | "one-shot-planner"
  | "cutoffs-ranks"
  | "distraction-free"
  | "free-material"
  | "readiness-check"
  | "ncert-solutions"
  | "customization"
  | "day-card"
  | "about";

export interface TopicInfo {
  id: string;
  name: string;
  formula: string;
  theory: string;
  example: string;
  trap: string;
  frequency: number;
  chance2027: number;
  isHot: boolean;
}

export interface ChapterData {
  id: string;
  order: number;
  name: string;
  subject: Subject;
  classLevel: 9 | 10 | 11 | 12;
  priority: PriorityTier;
  qsPerPaper: number;
  chance2027: number;
  pyqCountMain: number;
  pyqCountAdv: number;
  trend: Trend;
  easyPct: number;
  ncertRef: string;
  summary: string;
  keyFormulas: { name: string; expr: string; note: string }[];
  exceptions: string[];
  examTraps: string[];
  topics: TopicInfo[];
}

export interface Flashcard {
  id: string;
  chapterId: string;
  index: number; // 1..120+
  kind: FlashcardKind;
  category: "concept" | "formula";
  sectionTitle?: string;
  front: string;
  back: string;
  explanation?: string;
  formula?: string;
  variables?: string;
  trap?: string;
  isCustom?: boolean;
}

export interface MindMapBranch {
  id: string;
  title: string;
  pyqHits: number;
  chance2027: number;
  nodes: {
    id: string;
    title: string;
    shortTitle: string;
    hits: number;
    isHot: boolean;
    theory: string;
    formula: string;
    example: string;
    trap: string;
  }[];
}

export interface ChapterMindMap {
  chapterId: string;
  exam: ExamType;
  totalPyqs: number;
  totalConcepts: number;
  hotCount: number;
  repeatedCount: number;
  onceCount: number;
  chance2027: number;
  reviseFirstCount: number;
  top10CoveragePct: number;
  branches: MindMapBranch[];
  reviseFirstList: {
    nodeId: string;
    branchId: string;
    title: string;
    hits: number;
  }[];
}

export type QuestionType = "mcq" | "multi" | "numerical";

export interface QuestionItem {
  id: string;
  paperId: string;
  index: number;
  subject: Subject;
  chapterId: string;
  chapterName: string;
  topicName: string;
  exam: ExamType;
  difficulty: "Easy" | "Medium" | "Hard";
  type: QuestionType;
  text: string;
  options?: string[];
  correctAnswer: string; // "0".."3" for mcq, "0,2" for multi, numeric string for numerical
  solution: string;
  formula: string;
  examTrap: string;
  yearTag: string;
  marksCorrect: number;
  marksWrong: number;
}

export interface TestPaperMeta {
  id: string;
  title: string;
  subtitle: string;
  exam: ExamType;
  category:
    | "chapter"
    | "unit"
    | "full-mock"
    | "pyq-shift"
    | "chapter-pyq"
    | "booster"
    | "custom";
  totalQuestions: number;
  durationMinutes: number;
  totalMarks: number;
  year?: number;
  chapterId?: string;
  chapterIds?: string[];
  subject?: Subject;
  examGoal?: ExamGoal;
  markingCorrect?: number;
  markingWrong?: number;
}

export interface TestAttempt {
  id: string;
  paperId: string;
  paperTitle: string;
  exam: ExamType;
  completedAt: string;
  durationUsedSec: number;
  score: number;
  totalMarks: number;
  correct: number;
  wrong: number;
  unattempted: number;
  accuracy: number;
  subjectBreakdown: Partial<
    Record<
      Subject,
      { correct: number; wrong: number; unattempted: number; score: number }
    >
  >;
}

export interface MistakeEntry {
  id: string;
  questionId: string;
  subject: Subject;
  chapterName: string;
  questionText: string;
  yourAnswer: string;
  correctAnswer: string;
  reasonTag: "Conceptual" | "Silly error" | "Formula forgot" | "Time pressure";
  note: string;
  solution: string;
  createdAt: string;
}

export interface DailyTask {
  id: string;
  text: string;
  subject: Subject | "General";
  target?: string;
  done: boolean;
  createdAt: string;
}

export interface CustomSubject {
  id: string;
  name: string;
  color: string;
  secondsToday: number;
}

export type StudentClass =
  | "9th"
  | "10th"
  | "11th"
  | "12th"
  | "Dropper";

export type ExamGoal =
  | "JEE Main + Advanced"
  | "JEE Main"
  | "JEE Advanced"
  | "NEET UG"
  | "CUET"
  | "Class 11 / 12 Boards"
  | "Class 10th Boards"
  | "Foundation (Olympiad / NTSE)";

export type StudyStream = "PCM" | "PCB" | "PCMB" | "Foundation";

export type TargetExamYear = 2027 | 2028 | 2029 | 2030;

export interface AuthUserProfile {
  id: string;
  name: string;
  email: string;
  studentClass: StudentClass;
  targetExamYear: TargetExamYear;
  examGoal: ExamGoal;
  stream: StudyStream;
  createdAt: string;
}

export interface UserPreferences {
  studentName: string;
  email: string;
  studentClass: StudentClass;
  examGoal: ExamGoal;
  stream: StudyStream;
  targetExamYear: TargetExamYear;
  accentTheme: AccentTheme;
  viewStyle: ViewStyle;
  liteMode: boolean;
  lowPowerFocus: boolean;
  language: AppLanguage;
  dailyGoalHours: number;
  pomodoroFocusMin: number;
  pomodoroBreakMin: number;
  grindFocusMin: number;
  grindBreakMin: number;
  ambientSound: AmbientSoundId;
  ambientVolume: number;
  examDates: {
    mainJan: string;
    mainApr: string;
    advanced: string;
  };
  fontScale: "sm" | "md" | "lg";
}

export interface CommunityPost {
  id: string;
  author: string;
  role: string;
  subject: Subject | "Strategy";
  text: string;
  likes: number;
  likedByMe?: boolean;
  timestamp: string;
}

export interface AppState {
  preferences: UserPreferences;
  credits: number;
  seasonXp: number;
  dayStreak: number;
  focusSecondsToday: number;
  focusBySubject: Record<string, number>;
  customSubjects: CustomSubject[];
  last7DaysSeconds: { day: string; seconds: number }[];
  heatmap91: number[]; // 91 days, all initialized to 0
  tasks: DailyTask[];
  chapterStatuses: Record<string, ChapterStatus>;
  tickedTopics: Record<string, boolean>;
  flashcardRatings: Record<string, FlashcardRating>;
  customFlashcards: Flashcard[];
  mindMapRevised: Record<string, boolean>;
  mindMapNotes: Record<string, string>;
  testAttempts: TestAttempt[];
  mistakes: MistakeEntry[];
  bookmarks: Record<string, boolean>;
  customNotes: Record<string, string>;
  communityPosts: CommunityPost[];
  chatMessages: { id: string; sender: string; text: string; time: string }[];
  unlockedConqueror: boolean;
}
