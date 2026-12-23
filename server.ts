import express, { type Request, type Response } from "express";
import crypto from "crypto";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "12mb" }));

// --- Secure Auth Store (scrypt hashed passwords + HMAC session tokens) ---
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString("hex");

const ALLOWED_CLASSES = new Set(["9th", "10th", "11th", "12th", "Dropper"]);
const ALLOWED_YEARS = new Set([2027, 2028, 2029, 2030]);
const ALLOWED_GOALS = new Set([
  "JEE Main + Advanced",
  "JEE Main",
  "JEE Advanced",
  "NEET UG",
  "CUET",
  "Class 11 / 12 Boards",
  "Class 10th Boards",
  "Foundation (Olympiad / NTSE)",
]);
const ALLOWED_STREAMS = new Set(["PCM", "PCB", "PCMB", "Foundation"]);
const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const ALLOWED_ROUTES = new Set([
  "home",
  "profile",
  "doubt-solver",
  "recharge",
  "priority-map",
  "topic-lists",
  "class-12-boards",
  "flash-cards",
  "formula-sheets",
  "mind-maps",
  "ncert-mapping",
  "notes-library",
  "pyq-xray",
  "one-pager",
  "short-notes",
  "pyq-analysis",
  "pyq-papers",
  "chapter-pyqs",
  "rank-booster",
  "elimination-lab",
  "test-series",
  "test-series-main",
  "test-series-advanced",
  "test-analysis",
  "leaderboard",
  "test-iq",
  "unique-pyqs",
  "question-bank",
  "focus-mode",
  "mistakes-journal",
  "self-test-analysis",
  "daily-plan",
  "planner-maker",
  "season-xp",
  "sunday-blitz",
  "season-leaderboard",
  "college-counselling",
  "exam-communities",
  "global-chat",
  "search-peers",
  "social-feed",
  "exam-contests",
  "iq-calculator",
  "mind-arena",
  "ratings",
  "one-shots",
  "manzil-planner",
  "one-shot-planner",
  "cutoffs-ranks",
  "distraction-free",
  "free-material",
  "readiness-check",
  "ncert-solutions",
  "day-card",
  "about",
]);

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  studentClass: string;
  targetExamYear: number;
  examGoal: string;
  stream: string;
  createdAt: string;
}

const usersByEmail = new Map<string, StoredUser>();

const hashPassword = (password: string): string => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
};

const verifyPassword = (password: string, stored: string): boolean => {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const expected = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(password, salt, 64);
  if (expected.length !== derived.length) return false;
  return crypto.timingSafeEqual(expected, derived);
};

const publicUser = (u: StoredUser) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  studentClass: u.studentClass,
  targetExamYear: u.targetExamYear,
  examGoal: u.examGoal,
  stream: u.stream,
  createdAt: u.createdAt,
});

const signSessionToken = (userId: string, email: string): string => {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, email, exp: Date.now() + 7 * 24 * 3600 * 1000 })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
};

const verifySessionToken = (authHeader?: string): StoredUser | null => {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid?: string;
      email?: string;
      exp?: number;
    };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) return null;
    const user = usersByEmail.get(parsed.email.toLowerCase());
    if (!user || user.id !== parsed.uid) return null;
    return user;
  } catch {
    return null;
  }
};

const isValidEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

app.post("/api/auth/register", (req: Request, res: Response) => {
  const { name, email, password, studentClass, targetExamYear, examGoal, stream } =
    req.body ?? {};
  const cleanName = typeof name === "string" ? name.trim().slice(0, 80) : "";
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const rawPassword = typeof password === "string" ? password : "";
  const cleanClass = typeof studentClass === "string" ? studentClass : "11th";
  const cleanYear = Number(targetExamYear);
  const cleanGoal = typeof examGoal === "string" ? examGoal : "JEE Main + Advanced";
  const cleanStream = typeof stream === "string" ? stream : "PCM";

  if (cleanName.length < 2) {
    return res.status(400).json({ error: "Please enter your full name." });
  }
  if (!isValidEmail(cleanEmail)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (rawPassword.length < 6) {
    return res
      .status(400)
      .json({ error: "Password must be at least 6 characters long." });
  }
  if (!ALLOWED_CLASSES.has(cleanClass)) {
    return res.status(400).json({ error: "Please select a valid class." });
  }
  if (!ALLOWED_YEARS.has(cleanYear)) {
    return res
      .status(400)
      .json({ error: "Please select target year between 2027 and 2030." });
  }
  if (!ALLOWED_GOALS.has(cleanGoal)) {
    return res.status(400).json({ error: "Please select a valid exam goal." });
  }
  if (!ALLOWED_STREAMS.has(cleanStream)) {
    return res.status(400).json({ error: "Please select a valid stream." });
  }
  if (usersByEmail.has(cleanEmail)) {
    return res
      .status(409)
      .json({ error: "An account with this email already exists. Please log in." });
  }

  const user: StoredUser = {
    id: `usr-${crypto.randomUUID()}`,
    name: cleanName,
    email: cleanEmail,
    passwordHash: hashPassword(rawPassword),
    studentClass: cleanClass,
    targetExamYear: cleanYear,
    examGoal: cleanGoal,
    stream: cleanStream,
    createdAt: new Date().toISOString(),
  };
  usersByEmail.set(cleanEmail, user);
  const token = signSessionToken(user.id, user.email);
  return res.status(201).json({ token, user: publicUser(user) });
});

app.post("/api/auth/login", (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const rawPassword = typeof password === "string" ? password : "";

  if (!isValidEmail(cleanEmail) || !rawPassword) {
    return res.status(400).json({ error: "Please enter your email and password." });
  }

  const user = usersByEmail.get(cleanEmail);
  if (!user || !verifyPassword(rawPassword, user.passwordHash)) {
    return res.status(401).json({
      error: "Invalid email or password. New here? Create your student account first.",
    });
  }

  const token = signSessionToken(user.id, user.email);
  return res.json({ token, user: publicUser(user) });
});

app.get("/api/auth/me", (req: Request, res: Response) => {
  const user = verifySessionToken(req.headers.authorization);
  if (!user) {
    return res.status(401).json({ error: "Session expired or invalid." });
  }
  return res.json({ user: publicUser(user) });
});

app.post("/api/auth/profile", (req: Request, res: Response) => {
  const user = verifySessionToken(req.headers.authorization);
  if (!user) {
    return res.status(401).json({ error: "Please sign in to update your profile." });
  }
  const { name, studentClass, targetExamYear, examGoal, stream } = req.body ?? {};
  if (typeof name === "string" && name.trim().length >= 2) {
    user.name = name.trim().slice(0, 80);
  }
  if (typeof studentClass === "string" && ALLOWED_CLASSES.has(studentClass)) {
    user.studentClass = studentClass;
  }
  if (ALLOWED_YEARS.has(Number(targetExamYear))) {
    user.targetExamYear = Number(targetExamYear);
  }
  if (typeof examGoal === "string" && ALLOWED_GOALS.has(examGoal)) {
    user.examGoal = examGoal;
  }
  if (typeof stream === "string" && ALLOWED_STREAMS.has(stream)) {
    user.stream = stream;
  }
  usersByEmail.set(user.email, user);
  return res.json({ user: publicUser(user) });
});

app.post("/api/auth/logout", (_req: Request, res: Response) => {
  return res.json({ ok: true });
});

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
};

app.post("/api/doubt", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured in server secrets.",
      });
    }

    const { question, subject, level, language, imageBase64, imageMimeType } = req.body ?? {};
    const trimmed = typeof question === "string" ? question.trim() : "";

    if (!trimmed && !imageBase64) {
      return res.status(400).json({
        error: "Please enter a question or attach an image.",
      });
    }

    const langInstruction =
      language === "hi"
        ? "Respond in clear, simple Hindi mixed with standard English math/science formulas and symbols."
        : "Respond in crisp, student-friendly English suitable for top JEE rankers.";

    const levelInstruction =
      level === "advanced"
        ? "Provide deep multi-concept JEE Advanced level reasoning, checking edge cases and multiple methods."
        : "Provide fast, accurate JEE Main level solving with calculator-checked arithmetic and shortcut tips.";

    const systemInstruction = `You are an expert IIT JEE mentor for padho Learn Pro. ${levelInstruction} ${langInstruction}
Always return a valid JSON object with keys:
- "concept": core concept and exact formula used
- "steps": array of clear step-by-step strings
- "finalAnswer": concise final answer
- "examTrap": the #1 mistake students make on this question
- "shortcut": fastest exam-hall trick or elimination method`;

    const safeMime =
      typeof imageMimeType === "string" && ALLOWED_IMAGE_MIMES.has(imageMimeType)
        ? imageMimeType
        : "image/jpeg";

    const inputContent = imageBase64
      ? [
          {
            type: "image" as const,
            mime_type: safeMime,
            data: imageBase64,
          },
          {
            type: "text" as const,
            text: `Subject: ${subject || "Physics"}. Question: ${trimmed || "Solve the question shown in the attached image."}`,
          },
        ]
      : `Subject: ${subject || "Physics"}. Question: ${trimmed}`;

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: inputContent,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            concept: { type: "string" },
            steps: { type: "array", items: { type: "string" } },
            finalAnswer: { type: "string" },
            examTrap: { type: "string" },
            shortcut: { type: "string" },
          },
          required: ["concept", "steps", "finalAnswer", "examTrap", "shortcut"],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || "{}";
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = {
        concept: `${subject || "JEE"} Problem Analysis`,
        steps: [rawText],
        finalAnswer: "See explanation above",
        examTrap: "Verify units and sign conventions carefully.",
        shortcut: "Check limiting cases or dimensions.",
      };
    }

    return res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to solve doubt.";
    console.error("Doubt solver error:", message);
    return res.status(500).json({ error: message });
  }
});

// --- HT AI Mode Assistant ("ask anything, say anything, do anything") ---
app.post("/api/ht", async (req: Request, res: Response) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured in server secrets.",
      });
    }

    const {
      message,
      history,
      language,
      context,
      imageBase64,
      imageMimeType,
    } = req.body ?? {};

    const trimmed = typeof message === "string" ? message.trim().slice(0, 3000) : "";
    if (!trimmed && !imageBase64) {
      return res.status(400).json({ error: "Please ask HT a question or attach an image." });
    }

    const safeHistory: { role: "user" | "assistant"; text: string }[] = Array.isArray(history)
      ? history
          .slice(-10)
          .filter(
            (m): m is { role: "user" | "assistant"; text: string } =>
              Boolean(m) &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.text === "string" &&
              m.text.trim().length > 0
          )
          .map((m) => ({ role: m.role, text: m.text.trim().slice(0, 1500) }))
      : [];

    const ctx = context && typeof context === "object" ? context : {};
    const studentName = typeof ctx.studentName === "string" ? ctx.studentName.slice(0, 60) : "Student";
    const studentClass = typeof ctx.studentClass === "string" ? ctx.studentClass.slice(0, 30) : "11th";
    const targetYear = ALLOWED_YEARS.has(Number(ctx.targetExamYear)) ? Number(ctx.targetExamYear) : 2028;
    const examGoal = typeof ctx.examGoal === "string" ? ctx.examGoal.slice(0, 60) : "JEE Main + Advanced";
    const activeRoute = typeof ctx.activeRoute === "string" ? ctx.activeRoute.slice(0, 40) : "home";
    const focusSeconds = Number.isFinite(Number(ctx.focusSecondsToday)) ? Number(ctx.focusSecondsToday) : 0;

    const systemInstruction = `You are "HT", a super-smart, friendly, futuristic robotic AI companion living inside the "padho Learn Pro" study app.
You can answer ANYTHING the student asks (JEE/NEET Physics, Chemistry, Maths, Boards, formulas, coding, general knowledge, study plans, motivation, casual chat, or questions in attached images) AND you can control the app directly!

Student profile:
- Name: ${studentName}
- Class: ${studentClass}
- Exam Goal: ${examGoal}
- Target Year: ${targetYear}
- Current Page: ${activeRoute}
- Study focus today: ${Math.floor(focusSeconds / 60)} minutes

Language rule:
${
  language === "hi"
    ? "Prefer simple, warm, natural Hindi (Devanagari or Hinglish matching how the user typed) while keeping math/science symbols clear."
    : "Match the user's language (English, Hindi, or Hinglish) warmly and concisely."
}

Always return a valid JSON object with:
- "reply": helpful, lively, crisp response from HT (use clean line breaks and clear math notation like F = m * a or |z+ z-| / r_0)
- "action": optional object ONLY when the user wants to DO something in the app:
  - { "type": "navigate", "target": "<routeId>", "label": "Short button text" }
    Valid routeIds: home, profile, doubt-solver, priority-map, topic-lists, class-12-boards, flash-cards, formula-sheets, mind-maps, ncert-mapping, notes-library, pyq-xray, one-pager, short-notes, pyq-analysis, pyq-papers, chapter-pyqs, rank-booster, elimination-lab, test-series, test-series-main, test-series-advanced, test-analysis, question-bank, focus-mode, mistakes-journal, daily-plan, planner-maker, mind-arena, day-card, about
  - { "type": "open_customize", "label": "Open Customize" }
  - { "type": "start_focus", "label": "Start Focus Timer" }
  - { "type": "pause_focus", "label": "Pause Focus Timer" }
  - { "type": "add_task", "value": "<concise task text>", "label": "Task Added" }
  - { "type": "set_language", "value": "hi" or "en", "label": "Switch Language" }
  - { "type": "set_accent", "value": "lime" | "blue" | "amber" | "purple" | "emerald", "label": "Change Theme" }
  - { "type": "set_target_year", "value": "2027" | "2028" | "2029" | "2030", "label": "Update Target Year" }
If no app action is requested, omit "action".`;

    const historyTranscript = safeHistory.length
      ? `Recent chat:\n${safeHistory
          .map((m) => `${m.role === "user" ? studentName : "HT"}: ${m.text}`)
          .join("\n")}\n\n`
      : "";

    const promptText = `${historyTranscript}${studentName}: ${
      trimmed || "Please analyze and explain the attached image."
    }`;

    const safeMime =
      typeof imageMimeType === "string" && ALLOWED_IMAGE_MIMES.has(imageMimeType)
        ? imageMimeType
        : "image/jpeg";

    const inputContent =
      typeof imageBase64 === "string" && imageBase64.length > 0
        ? [
            {
              type: "image" as const,
              mime_type: safeMime,
              data: imageBase64,
            },
            {
              type: "text" as const,
              text: promptText,
            },
          ]
        : promptText;

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: inputContent,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            reply: { type: "string" },
            action: {
              type: "object",
              properties: {
                type: { type: "string" },
                target: { type: "string" },
                value: { type: "string" },
                label: { type: "string" },
              },
              required: ["type"],
            },
          },
          required: ["reply"],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || "{}";
    let parsed: {
      reply?: string;
      action?: { type?: string; target?: string; value?: string; label?: string };
    } = {};
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { reply: rawText };
    }

    // Validate action before returning it to the client
    let safeAction: { type: string; target?: string; value?: string; label?: string } | undefined;
    if (parsed.action && typeof parsed.action.type === "string") {
      const t = parsed.action.type;
      if (t === "navigate" && parsed.action.target && ALLOWED_ROUTES.has(parsed.action.target)) {
        safeAction = {
          type: "navigate",
          target: parsed.action.target,
          label: parsed.action.label || "Open",
        };
      } else if (
        t === "open_customize" ||
        t === "start_focus" ||
        t === "pause_focus"
      ) {
        safeAction = { type: t, label: parsed.action.label };
      } else if (t === "add_task" && typeof parsed.action.value === "string" && parsed.action.value.trim()) {
        safeAction = {
          type: "add_task",
          value: parsed.action.value.trim().slice(0, 140),
          label: parsed.action.label || "Add Task",
        };
      } else if (t === "set_language" && (parsed.action.value === "hi" || parsed.action.value === "en")) {
        safeAction = { type: "set_language", value: parsed.action.value, label: parsed.action.label };
      } else if (
        t === "set_accent" &&
        ["lime", "blue", "amber", "purple", "emerald"].includes(String(parsed.action.value))
      ) {
        safeAction = { type: "set_accent", value: String(parsed.action.value), label: parsed.action.label };
      } else if (
        t === "set_target_year" &&
        ALLOWED_YEARS.has(Number(parsed.action.value))
      ) {
        safeAction = {
          type: "set_target_year",
          value: String(Number(parsed.action.value)),
          label: parsed.action.label,
        };
      }
    }

    return res.json({
      reply:
        typeof parsed.reply === "string" && parsed.reply.trim()
          ? parsed.reply.trim()
          : language === "hi"
          ? "नमस्ते! मैं HT हूँ — बताइए आज क्या पढ़ना या करना है?"
          : "Hey! I'm HT — tell me what you'd like to learn or do!",
      action: safeAction,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "HT could not respond right now.";
    console.error("HT AI Mode error:", message);
    return res.status(500).json({ error: message });
  }
});

app.post("/api/guide", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured in server secrets.",
      });
    }

    const { message, language } = req.body ?? {};
    const trimmed = typeof message === "string" ? message.trim() : "";
    if (!trimmed) {
      return res.status(400).json({ error: "Please enter a message." });
    }

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: trimmed,
      system_instruction: `You are HT, the friendly AI guide inside "padho Learn Pro", a JEE Main & Advanced preparation web app. Keep answers concise (2-5 sentences). Mention relevant features in the app when helpful: Home, Test Series & Mocks (JEE Main 75-Q papers, JEE Advanced 40 papers of 54-Q), Flash Cards (50-120 cards per chapter), Mind Maps (174 interactive maps covering 87 chapters & 1,000+ topics), Chapter Priority Map, Focus Mode (Stopwatch/Pomodoro/Grind with ambient sounds), AI Doubt Solver, Notes Library, Formula Sheets, Mistakes Journal, My Daily Plan, and Customization settings. ${
        language === "hi" ? "Reply in simple Hindi (Devanagari script)." : "Reply in clear, concise English."
      }`,
      store: false,
    });

    return res.json({ reply: interaction.output_text?.trim() || "How can I help with your JEE prep today?" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Guide request failed.";
    console.error("Guide error:", message);
    return res.status(500).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Padho Learn Pro running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
