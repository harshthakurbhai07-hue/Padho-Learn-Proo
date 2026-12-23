import type {
  ChapterData,
  ExamGoal,
  QuestionItem,
  Subject,
  TestPaperMeta,
} from "../types";
import { ALL_CHAPTERS, CHAPTER_BY_ID } from "./syllabusData";
import {
  ALL_EXTRA_CHAPTERS,
  BIOLOGY_CHAPTERS,
  CLASS10_MATH_CHAPTERS,
  CLASS10_SCI_CHAPTERS,
  CLASS10_SST_CHAPTERS,
  ENGLISH_CHAPTERS,
  FOUNDATION_CHAPTERS,
  GENERAL_TEST_CHAPTERS,
} from "./examChapters";
import { generatePaperQuestions } from "./questionEngine";

export const EVERY_CHAPTER: ChapterData[] = [
  ...ALL_CHAPTERS,
  ...ALL_EXTRA_CHAPTERS,
];

export const EVERY_CHAPTER_BY_ID: Record<string, ChapterData> = {
  ...CHAPTER_BY_ID,
  ...Object.fromEntries(ALL_EXTRA_CHAPTERS.map((c) => [c.id, c])),
};

export interface ExamTrackConfig {
  goal: ExamGoal;
  shortLabel: string;
  labelHi: string;
  tagline: string;
  taglineHi: string;
  subjects: Subject[];
  mockQuestions: number;
  mockMarks: number;
  mockDurationMin: number;
  markingCorrect: number;
  markingWrong: number;
  markingLabel: string;
  totalIndexedQuestions: number;
  pyqYears: string;
  badgeColor: string;
  isJeeTrack: boolean;
}

export const EXAM_TRACKS: Record<ExamGoal, ExamTrackConfig> = {
  "JEE Main + Advanced": {
    goal: "JEE Main + Advanced",
    shortLabel: "JEE Main + Adv",
    labelHi: "JEE मेन + एडवांस्ड",
    tagline: "Physics, Chemistry & Maths · 75-Q Main & 40 Advanced Papers",
    taglineHi: "फिज़िक्स, केमिस्ट्री, मैथ्स · 75-प्रश्न मेन व 40 एडवांस्ड पेपर्स",
    subjects: ["Physics", "Chemistry", "Maths"],
    mockQuestions: 75,
    mockMarks: 300,
    mockDurationMin: 180,
    markingCorrect: 4,
    markingWrong: -1,
    markingLabel: "+4 / −1",
    totalIndexedQuestions: 45840,
    pyqYears: "2019–2026",
    badgeColor: "text-accent",
    isJeeTrack: true,
  },
  "JEE Main": {
    goal: "JEE Main",
    shortLabel: "JEE Main",
    labelHi: "JEE मेन",
    tagline: "75 Qs (20 MCQ + 5 Num per subject) · 300 Marks · 3 Hrs",
    taglineHi: "75 प्रश्न (हर विषय 20 MCQ + 5 न्यूमेरिकल) · 300 अंक",
    subjects: ["Physics", "Chemistry", "Maths"],
    mockQuestions: 75,
    mockMarks: 300,
    mockDurationMin: 180,
    markingCorrect: 4,
    markingWrong: -1,
    markingLabel: "+4 / −1",
    totalIndexedQuestions: 32400,
    pyqYears: "2019–2026",
    badgeColor: "text-sky-300",
    isJeeTrack: true,
  },
  "JEE Advanced": {
    goal: "JEE Advanced",
    shortLabel: "JEE Advanced",
    labelHi: "JEE एडवांस्ड",
    tagline: "40 Full Papers · 54 Qs (Single, Multi-Correct & Numerical)",
    taglineHi: "40 फुल पेपर्स · 54 प्रश्न (सिंगल, मल्टी-करेक्ट व न्यूमेरिकल)",
    subjects: ["Physics", "Chemistry", "Maths"],
    mockQuestions: 54,
    mockMarks: 198,
    mockDurationMin: 180,
    markingCorrect: 4,
    markingWrong: -1,
    markingLabel: "+4 / −1 (Partial)",
    totalIndexedQuestions: 13440,
    pyqYears: "2007–2026",
    badgeColor: "text-amber-300",
    isJeeTrack: true,
  },
  "NEET UG": {
    goal: "NEET UG",
    shortLabel: "NEET UG",
    labelHi: "NEET UG (मेडिकल)",
    tagline: "Physics, Chemistry & Biology · 180 Qs · 720 Marks · 200 Min",
    taglineHi: "फिज़िक्स, केमिस्ट्री व बायोलॉजी · 180 प्रश्न · 720 अंक",
    subjects: ["Physics", "Chemistry", "Biology"],
    mockQuestions: 180,
    mockMarks: 720,
    mockDurationMin: 200,
    markingCorrect: 4,
    markingWrong: -1,
    markingLabel: "+4 / −1",
    totalIndexedQuestions: 28500,
    pyqYears: "2016–2026",
    badgeColor: "text-emerald-300",
    isJeeTrack: false,
  },
  CUET: {
    goal: "CUET",
    shortLabel: "CUET",
    labelHi: "CUET UG",
    tagline: "Domains + English + General Test · 40 Qs · 200 Marks · 60 Min",
    taglineHi: "डोमेन विषय + इंग्लिश + जनरल टेस्ट · 40 प्रश्न · 200 अंक",
    subjects: ["Physics", "Chemistry", "Maths", "Biology", "English", "General Test"],
    mockQuestions: 40,
    mockMarks: 200,
    mockDurationMin: 60,
    markingCorrect: 5,
    markingWrong: -1,
    markingLabel: "+5 / −1",
    totalIndexedQuestions: 16200,
    pyqYears: "2022–2026",
    badgeColor: "text-violet-300",
    isJeeTrack: false,
  },
  "Class 11 / 12 Boards": {
    goal: "Class 11 / 12 Boards",
    shortLabel: "11/12 Boards",
    labelHi: "कक्षा 11/12 बोर्ड",
    tagline: "CBSE / State Board Pattern · No Negative Marking · 70–80 Marks",
    taglineHi: "CBSE/राज्य बोर्ड पैटर्न · कोई नेगेटिव मार्किंग नहीं",
    subjects: ["Physics", "Chemistry", "Maths", "Biology", "English"],
    mockQuestions: 35,
    mockMarks: 70,
    mockDurationMin: 180,
    markingCorrect: 2,
    markingWrong: 0,
    markingLabel: "+2 / 0",
    totalIndexedQuestions: 14800,
    pyqYears: "2018–2026",
    badgeColor: "text-cyan-300",
    isJeeTrack: false,
  },
  "Class 10th Boards": {
    goal: "Class 10th Boards",
    shortLabel: "Class 10th",
    labelHi: "कक्षा 10 बोर्ड",
    tagline: "Maths, Science, Social Science & English · 40 Qs · 80 Marks",
    taglineHi: "गणित, विज्ञान, सामाजिक विज्ञान व इंग्लिश · 40 प्रश्न · 80 अंक",
    subjects: ["Maths", "Science", "Social Science", "English"],
    mockQuestions: 40,
    mockMarks: 80,
    mockDurationMin: 180,
    markingCorrect: 2,
    markingWrong: 0,
    markingLabel: "+2 / 0",
    totalIndexedQuestions: 12400,
    pyqYears: "2018–2026",
    badgeColor: "text-pink-300",
    isJeeTrack: false,
  },
  "Foundation (Olympiad / NTSE)": {
    goal: "Foundation (Olympiad / NTSE)",
    shortLabel: "Foundation",
    labelHi: "फाउंडेशन / NTSE",
    tagline: "Class 9–10 · Mental Ability, Maths & Science · 60 Qs · 120 Marks",
    taglineHi: "कक्षा 9–10 · मेंटल एबिलिटी, गणित व विज्ञान · 60 प्रश्न · 120 अंक",
    subjects: ["Mental Ability", "Maths", "Science"],
    mockQuestions: 60,
    mockMarks: 120,
    mockDurationMin: 90,
    markingCorrect: 2,
    markingWrong: 0,
    markingLabel: "+2 / 0",
    totalIndexedQuestions: 9800,
    pyqYears: "2017–2026",
    badgeColor: "text-amber-200",
    isJeeTrack: false,
  },
};

export function getExamConfig(goal?: ExamGoal): ExamTrackConfig {
  return EXAM_TRACKS[goal ?? "JEE Main + Advanced"] ?? EXAM_TRACKS["JEE Main + Advanced"];
}

export function getChaptersForExam(goal?: ExamGoal): ChapterData[] {
  switch (goal) {
    case "NEET UG": {
      const phyChem = ALL_CHAPTERS.filter(
        (c) => c.subject === "Physics" || c.subject === "Chemistry"
      );
      return [...BIOLOGY_CHAPTERS, ...phyChem];
    }
    case "CUET":
      return [
        ...GENERAL_TEST_CHAPTERS,
        ...ENGLISH_CHAPTERS,
        ...BIOLOGY_CHAPTERS.filter((c) => c.classLevel === 12),
        ...ALL_CHAPTERS.filter((c) => c.classLevel === 12),
      ];
    case "Class 11 / 12 Boards":
      return [
        ...ALL_CHAPTERS,
        ...BIOLOGY_CHAPTERS,
        ...ENGLISH_CHAPTERS,
      ];
    case "Class 10th Boards":
      return [
        ...CLASS10_MATH_CHAPTERS,
        ...CLASS10_SCI_CHAPTERS,
        ...CLASS10_SST_CHAPTERS,
        ...ENGLISH_CHAPTERS.filter((c) => c.classLevel === 10 || c.id === "eng-rc"),
      ];
    case "Foundation (Olympiad / NTSE)":
      return [
        ...FOUNDATION_CHAPTERS,
        ...CLASS10_MATH_CHAPTERS.slice(0, 8),
        ...CLASS10_SCI_CHAPTERS.slice(0, 6),
      ];
    case "JEE Main":
    case "JEE Advanced":
    case "JEE Main + Advanced":
    default:
      return ALL_CHAPTERS;
  }
}

export function getExamTestCatalog(goal: ExamGoal): {
  fullMocks: TestPaperMeta[];
  pyqPapers: TestPaperMeta[];
  unitTests: TestPaperMeta[];
  chapterTests: TestPaperMeta[];
} {
  const cfg = getExamConfig(goal);
  const chapters = getChaptersForExam(goal);

  const chapterTests: TestPaperMeta[] = chapters.map((ch) => {
    const qCount = goal === "NEET UG" ? 30 : 20;
    const dur = goal === "NEET UG" ? 35 : 30;
    return {
      id: `ct-${goal.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${ch.id}`,
      title: ch.name,
      subtitle: `${ch.subject} · Class ${ch.classLevel} · ${qCount} Qs`,
      exam: "main",
      category: "chapter",
      totalQuestions: qCount,
      durationMinutes: dur,
      totalMarks: qCount * cfg.markingCorrect,
      chapterId: ch.id,
      subject: ch.subject,
      examGoal: goal,
      markingCorrect: cfg.markingCorrect,
      markingWrong: cfg.markingWrong,
    };
  });

  const slug = goal.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  const fullMocks: TestPaperMeta[] = Array.from({ length: 12 }, (_, i) => ({
    id: `mock-${slug}-${i + 1}`,
    title: `${cfg.shortLabel} Full Mock Test #${i + 1}`,
    subtitle: `${cfg.subjects.slice(0, 3).join(", ")}${cfg.subjects.length > 3 ? " +" : ""} · ${cfg.markingLabel}`,
    exam: "main",
    category: "full-mock",
    totalQuestions: cfg.mockQuestions,
    durationMinutes: cfg.mockDurationMin,
    totalMarks: cfg.mockMarks,
    examGoal: goal,
    markingCorrect: cfg.markingCorrect,
    markingWrong: cfg.markingWrong,
  }));

  const years =
    goal === "CUET"
      ? [2026, 2025, 2024, 2023, 2022]
      : goal === "NEET UG"
      ? [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018]
      : [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019];

  const pyqPapers: TestPaperMeta[] = years.flatMap((yr) => [
    {
      id: `pyq-${slug}-${yr}-set1`,
      title: `${cfg.shortLabel} ${yr} Official Paper (Set A)`,
      subtitle: `PYQ Memory/Official · ${cfg.mockQuestions} Qs · ${cfg.markingLabel}`,
      exam: "main",
      category: "pyq-shift",
      year: yr,
      totalQuestions: cfg.mockQuestions,
      durationMinutes: cfg.mockDurationMin,
      totalMarks: cfg.mockMarks,
      examGoal: goal,
      markingCorrect: cfg.markingCorrect,
      markingWrong: cfg.markingWrong,
    },
    ...(goal === "NEET UG" || goal === "CUET"
      ? [
          {
            id: `pyq-${slug}-${yr}-set2`,
            title: `${cfg.shortLabel} ${yr} Shift / Set B`,
            subtitle: `PYQ Shift · ${cfg.mockQuestions} Qs · ${cfg.markingLabel}`,
            exam: "main" as const,
            category: "pyq-shift" as const,
            year: yr,
            totalQuestions: cfg.mockQuestions,
            durationMinutes: cfg.mockDurationMin,
            totalMarks: cfg.mockMarks,
            examGoal: goal,
            markingCorrect: cfg.markingCorrect,
            markingWrong: cfg.markingWrong,
          },
        ]
      : []),
  ]);

  const unitTests: TestPaperMeta[] = cfg.subjects.map((sub) => {
    const qCount = Math.min(cfg.mockQuestions, 30);
    return {
      id: `unit-${slug}-${sub.toLowerCase().replace(/\s+/g, "-")}`,
      title: `${cfg.shortLabel} — ${sub} Full Subject Test`,
      subtitle: `Complete ${sub} drill · ${qCount} Qs · ${cfg.markingLabel}`,
      exam: "main",
      category: "unit",
      subject: sub,
      totalQuestions: qCount,
      durationMinutes: goal === "NEET UG" ? 40 : 45,
      totalMarks: qCount * cfg.markingCorrect,
      examGoal: goal,
      markingCorrect: cfg.markingCorrect,
      markingWrong: cfg.markingWrong,
    };
  });

  return { fullMocks, pyqPapers, unitTests, chapterTests };
}

// Deterministic hash for extra-subject question generation
function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildExtraQuestion(
  paper: TestPaperMeta,
  ch: ChapterData,
  index: number,
  rand: () => number
): QuestionItem {
  const topic = ch.topics[index % ch.topics.length];
  const formulaPair = ch.keyFormulas[index % ch.keyFormulas.length];
  const trap = ch.examTraps[index % ch.examTraps.length];
  const exc = ch.exceptions[index % ch.exceptions.length];
  const variant = index % 4;
  const markC = paper.markingCorrect ?? 4;
  const markW = paper.markingWrong ?? -1;

  // Build crisp, subject-authentic multiple choice questions
  const distractorPool = [
    ch.keyFormulas[(index + 1) % ch.keyFormulas.length]?.expr || "Independent of parameter",
    "Remains completely unchanged in all cases",
    "Only valid in ideal vacuum conditions",
    "Inversely proportional to the square of total mass",
    "Always produces a negative sign correction",
    "Occurs only during anaerobic conditions",
  ];

  let text = "";
  let correct = "";
  let distractors: string[] = [];

  if (variant === 0) {
    text = `[${ch.subject} · ${ch.ncertRef}] In "${ch.name}", which rule or formula accurately describes "${formulaPair.name}"?`;
    correct = formulaPair.expr;
    distractors = [
      distractorPool[0] === correct ? "Does not follow NCERT standard relation" : distractorPool[0],
      `Inverse of ${formulaPair.expr.split("=")[0].trim()}`,
      "Always equals zero at standard conditions",
    ];
  } else if (variant === 1) {
    text = `[${topic.name}] Which of the following statements is TRUE regarding ${ch.name}?`;
    correct = exc;
    distractors = [
      trap,
      "This concept is skipped in standard NCERT exams.",
      "It always violates the primary textbook definition.",
    ];
  } else if (variant === 2) {
    text = `[${paper.examGoal || ch.subject} Pattern] While solving a question on "${topic.name}" (${ch.name}), which common error should you strictly avoid?`;
    correct = trap;
    distractors = [
      "Reading the NCERT diagram and labels carefully",
      "Checking units and signs before choosing the option",
      "Verifying the key rule: " + formulaPair.name,
    ];
  } else {
    text = `[Concept Check · ${ch.name}] Which takeaway best matches "${formulaPair.name}"?`;
    correct = formulaPair.note;
    distractors = [
      trap,
      "Applicable only to completely unrelated chapters",
      "Yields no numerical or conceptual distinction",
    ];
  }

  // Deterministic option shuffle
  const pool = [correct, ...distractors];
  const order = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const options = order.map((idx) => pool[idx]);
  const correctIdx = order.indexOf(0);

  return {
    id: `${paper.id}-q${index + 1}`,
    paperId: paper.id,
    index: index + 1,
    subject: ch.subject,
    chapterId: ch.id,
    chapterName: ch.name,
    topicName: topic.name,
    exam: paper.exam,
    difficulty: index % 3 === 0 ? "Easy" : index % 3 === 1 ? "Medium" : "Hard",
    type: "mcq",
    text,
    options,
    correctAnswer: String(correctIdx),
    solution: `${formulaPair.name}: ${formulaPair.expr}. ${formulaPair.note} Also remember: ${exc}`,
    formula: formulaPair.expr,
    examTrap: trap,
    yearTag: paper.year ? `${paper.examGoal || "PYQ"} ${paper.year}` : `${paper.examGoal || ch.subject} Mock`,
    marksCorrect: markC,
    marksWrong: markW,
  };
}

export function generateExamPaperQuestions(paper: TestPaperMeta): QuestionItem[] {
  const goal = paper.examGoal;
  const isJee =
    !goal ||
    goal === "JEE Main + Advanced" ||
    goal === "JEE Main" ||
    goal === "JEE Advanced";

  // Check if all chosen chapterIds belong to JEE PCM chapters
  const hasExtraChapters =
    (paper.chapterId && Boolean(ALL_EXTRA_CHAPTERS.find((c) => c.id === paper.chapterId))) ||
    (paper.chapterIds &&
      paper.chapterIds.some((id) => Boolean(ALL_EXTRA_CHAPTERS.find((c) => c.id === id))));

  if (isJee && !hasExtraChapters) {
    return generatePaperQuestions(paper);
  }

  const rand = makeRng(hashSeed(paper.id));
  const targetGoal = goal ?? "NEET UG";
  const allGoalChapters = getChaptersForExam(targetGoal);

  let pool: ChapterData[];
  if (paper.chapterIds && paper.chapterIds.length > 0) {
    pool = paper.chapterIds
      .map((id) => EVERY_CHAPTER_BY_ID[id])
      .filter((c): c is ChapterData => Boolean(c));
  } else if (paper.chapterId && EVERY_CHAPTER_BY_ID[paper.chapterId]) {
    pool = [EVERY_CHAPTER_BY_ID[paper.chapterId]];
  } else if (paper.subject) {
    pool = allGoalChapters.filter((c) => c.subject === paper.subject);
  } else {
    pool = allGoalChapters;
  }

  if (pool.length === 0) pool = allGoalChapters;

  const out: QuestionItem[] = [];
  for (let i = 0; i < paper.totalQuestions; i++) {
    const ch = pool[i % pool.length];
    out.push(buildExtraQuestion(paper, ch, i, rand));
  }
  return out;
}
