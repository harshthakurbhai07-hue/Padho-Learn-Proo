import React, { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Bot,
  Calendar,
  Eye,
  EyeOff,
  GraduationCap,
  Layers,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Target,
  User,
} from "lucide-react";
import type {
  AppLanguage,
  AuthUserProfile,
  ExamGoal,
  StudentClass,
  StudyStream,
  TargetExamYear,
} from "../types";

interface AuthScreenProps {
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  onAuthenticated: (token: string, user: AuthUserProfile, isNewSignup: boolean) => void;
  defaultEmail?: string;
}

const CLASSES: { value: StudentClass; labelEn: string; labelHi: string }[] = [
  { value: "9th", labelEn: "Class 9th", labelHi: "कक्षा 9" },
  { value: "10th", labelEn: "Class 10th", labelHi: "कक्षा 10" },
  { value: "11th", labelEn: "Class 11th", labelHi: "कक्षा 11" },
  { value: "12th", labelEn: "Class 12th", labelHi: "कक्षा 12" },
  { value: "Dropper", labelEn: "Dropper / 12th Pass", labelHi: "ड्रॉपर / 12वीं पास" },
];

const YEARS: TargetExamYear[] = [2027, 2028, 2029, 2030];

const GOALS: { value: ExamGoal; labelEn: string; labelHi: string }[] = [
  {
    value: "JEE Main + Advanced",
    labelEn: "JEE Main + Advanced",
    labelHi: "JEE मेन + एडवांस्ड",
  },
  { value: "JEE Main", labelEn: "JEE Main Only", labelHi: "केवल JEE मेन" },
  { value: "JEE Advanced", labelEn: "JEE Advanced Focus", labelHi: "JEE एडवांस्ड फोकस" },
  { value: "NEET UG", labelEn: "NEET UG (Medical)", labelHi: "NEET UG (मेडिकल)" },
  { value: "CUET", labelEn: "CUET", labelHi: "CUET" },
  {
    value: "Class 11 / 12 Boards",
    labelEn: "Class 11 / 12 Boards",
    labelHi: "कक्षा 11 / 12 बोर्ड",
  },
  {
    value: "Class 10th Boards",
    labelEn: "Class 10th Boards",
    labelHi: "कक्षा 10 बोर्ड",
  },
  {
    value: "Foundation (Olympiad / NTSE)",
    labelEn: "Foundation (Olympiad / NTSE)",
    labelHi: "फाउंडेशन (ओलंपियाड / NTSE)",
  },
];

const STREAMS: StudyStream[] = ["PCM", "PCB", "PCMB", "Foundation"];

export const AuthScreen: React.FC<AuthScreenProps> = ({
  language,
  onLanguageChange,
  onAuthenticated,
  defaultEmail = "",
}) => {
  const isHi = language === "hi";
  const [mode, setMode] = useState<"signup" | "login">("signup");

  // Form fields
  const [name, setName] = useState("");
  const [studentClass, setStudentClass] = useState<StudentClass>("11th");
  const [targetExamYear, setTargetExamYear] = useState<TargetExamYear>(2028);
  const [examGoal, setExamGoal] = useState<ExamGoal>("JEE Main + Advanced");
  const [stream, setStream] = useState<StudyStream>("PCM");
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleClassChange = (nextClass: StudentClass) => {
    setStudentClass(nextClass);
    if (nextClass === "9th") {
      setTargetExamYear(2030);
      setStream("Foundation");
      setExamGoal("Foundation (Olympiad / NTSE)");
    } else if (nextClass === "10th") {
      setTargetExamYear(2029);
      setStream("Foundation");
      setExamGoal("Class 10th Boards");
    } else if (nextClass === "11th") {
      setTargetExamYear(2028);
      if (stream === "Foundation") setStream("PCM");
      if (examGoal === "Class 10th Boards" || examGoal === "Foundation (Olympiad / NTSE)") {
        setExamGoal("JEE Main + Advanced");
      }
    } else {
      setTargetExamYear(2027);
      if (stream === "Foundation") setStream("PCM");
      if (examGoal === "Class 10th Boards" || examGoal === "Foundation (Olympiad / NTSE)") {
        setExamGoal("JEE Main + Advanced");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError(
        isHi
          ? "कृपया सही ईमेल आईडी दर्ज करें।"
          : "Please enter a valid email address."
      );
      return;
    }

    if (password.length < 6) {
      setError(
        isHi
          ? "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।"
          : "Password must be at least 6 characters."
      );
      return;
    }

    if (mode === "signup") {
      if (name.trim().length < 2) {
        setError(
          isHi ? "कृपया अपना पूरा नाम लिखें।" : "Please enter your full name."
        );
        return;
      }
      if (password !== confirmPassword) {
        setError(
          isHi
            ? "दोनों पासवर्ड एक जैसे नहीं हैं।"
            : "Passwords do not match."
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const endpoint =
        mode === "signup" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "signup"
          ? {
              name: name.trim(),
              email: cleanEmail,
              password,
              studentClass,
              targetExamYear,
              examGoal,
              stream,
            }
          : { email: cleanEmail, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: AuthUserProfile;
        error?: string;
      };

      if (!res.ok || !data.token || !data.user) {
        setError(
          data.error ||
            (isHi
              ? "लॉगिन पूरा नहीं हो सका। कृपया फिर प्रयास करें।"
              : "Could not complete authentication. Please try again.")
        );
        return;
      }

      onAuthenticated(data.token, data.user, mode === "signup");
    } catch {
      setError(
        isHi
          ? "सर्वर से संपर्क नहीं हो पाया। कृपया फिर प्रयास करें।"
          : "Network error. Please try again in a moment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-study-grid min-h-screen flex flex-col justify-center px-4 py-6 sm:px-6 text-slate-100">
      {/* Top Bar */}
      <div className="mx-auto w-full max-w-5xl flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <img
            src="/icon-192x192.png"
            alt="padho Learn Pro logo"
            className="h-10 w-10 shrink-0 rounded-xl object-cover shadow-lg shadow-blue-900/40"
          />
          <div>
            <div className="font-display text-lg sm:text-xl font-bold tracking-tight text-white leading-none">
              padho Learn Pro
            </div>
            <div className="text-[11px] font-medium text-slate-400 mt-1 text-right">
              {isHi ? "बाय हर्ष ठाकुर" : "by Harsh Thakur"}
            </div>
          </div>
        </div>

        <div className="flex items-center rounded-xl border border-slate-700/80 bg-slate-900/85 p-0.5">
          <button
            type="button"
            onClick={() => onLanguageChange("en")}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
              language === "en"
                ? "bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange("hi")}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
              language === "hi"
                ? "bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            हिंदी
          </button>
        </div>
      </div>

      {/* Main Auth Container */}
      <div className="mx-auto w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Feature Showcase */}
        <div className="hidden lg:flex lg:col-span-5 card-glow-accent rounded-3xl p-7 flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-xl border border-[rgba(var(--accent-primary-rgb),0.45)] bg-[rgba(var(--accent-primary-rgb),0.1)] px-3 py-1.5 text-xs font-semibold text-accent">
              <Bot className="h-4 w-4" />
              {isHi ? "नया AI साथी: HT" : "Includes HT AI Assistant"}
            </div>
            <h1 className="font-display text-3xl font-bold leading-tight text-white">
              {isHi
                ? "अपनी तैयारी को 00:00 से टॉप रैंक तक ले जाएँ"
                : "Start fresh at 00:00 and build your top rank"}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {isHi
                ? "अपना नाम, क्लास, टारगेट ईयर (2027–2030) और एग्जाम गोल चुनकर लॉगिन करें। सब कुछ आपके लक्ष्य के अनुसार सेट हो जाएगा।"
                : "Sign in with your class, target year (2027–2030), and exam goal. Your entire study workspace adapts around your mission."}
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                icon: Layers,
                title: isHi ? "50–120 टेक्स्टबुक फ्लैशकार्ड्स" : "50–120 Textbook Flashcards",
                desc: isHi ? "हर चैप्टर के वजन के अनुसार कार्ड्स व साफ़ फ़ॉर्मूले" : "Sized by chapter weight with stacked equations",
              },
              {
                icon: Target,
                title: isHi ? "45,000+ प्रश्न और 40 एडवांस्ड पेपर्स" : "45,000+ Questions & 40 Adv Papers",
                desc: isHi ? "मल्टी-चैप्टर कस्टम टेस्ट बिल्डर सहित" : "With unlimited multi-chapter custom test builder",
              },
              {
                icon: BookOpen,
                title: isHi ? "HT रोबोटिक AI मोड" : "HT Robotic AI Mode",
                desc: isHi ? "कुछ भी पूछें, बोलकर बात करें और ऐप कंट्रोल करें" : "Ask anything, speak by voice, and control the app",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-2xl border border-slate-800/80 bg-[#0a101b]/70 p-3.5"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800/90 text-accent">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{item.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{item.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>
              {isHi
                ? "आपका पासवर्ड सुरक्षित तरीके से सर्वर पर हैश किया जाता है।"
                : "Your password is securely hashed on the server."}
            </span>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-7 card-surface rounded-3xl p-5 sm:p-7 border border-slate-700/80 shadow-2xl">
          {/* Mode Tabs */}
          <div className="flex rounded-2xl border border-slate-800 bg-[#090e17] p-1 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
              }}
              className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all ${
                mode === "signup"
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {isHi ? "नया अकाउंट बनाएँ" : "Create Account"}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all ${
                mode === "login"
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {isHi ? "लॉगिन करें" : "Log In"}
            </button>
          </div>

          <div className="mb-5">
            <h2 className="font-display text-2xl font-bold text-white">
              {mode === "signup"
                ? isHi
                  ? "छात्र पंजीकरण (Sign Up)"
                  : "Student Profile & Sign Up"
                : isHi
                ? "वापस स्वागत है!"
                : "Welcome back!"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {mode === "signup"
                ? isHi
                  ? "अपनी पूरी जानकारी भरें और padho Learn Pro शुरू करें।"
                  : "Fill in your study details to unlock padho Learn Pro."
                : isHi
                ? "अपनी ईमेल आईडी और पासवर्ड डालकर ऐप खोलें।"
                : "Enter your email and password to continue studying."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <>
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {isHi ? "पूरा नाम *" : "Full Name *"}
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={
                        isHi ? "जैसे: राहुल शर्मा" : "e.g., Rahul Sharma"
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-900/90 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Class + Stream */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      {isHi ? "आप किस क्लास में हो? *" : "Current Class *"}
                    </label>
                    <select
                      value={studentClass}
                      onChange={(e) =>
                        handleClassChange(e.target.value as StudentClass)
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
                    >
                      {CLASSES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {isHi ? c.labelHi : c.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      {isHi ? "स्ट्रीम / विषय *" : "Stream *"}
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {STREAMS.map((st) => {
                        const active = stream === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setStream(st)}
                            className={`rounded-xl border py-2.5 text-[11px] font-bold transition-colors ${
                              active
                                ? "border-[var(--accent-primary)] bg-[rgba(var(--accent-primary-rgb),0.16)] text-accent"
                                : "border-slate-700 bg-slate-900/80 text-slate-300 hover:border-slate-500"
                            }`}
                          >
                            {st === "Foundation" ? (isHi ? "फाउंड." : "Fnd") : st}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Target Year 2027 - 2030 */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-1.5">
                    <Calendar className="h-3.5 w-3.5 text-accent" />
                    {isHi
                      ? "किस ईयर को टारगेट कर रहे हो? (2027 – 2030) *"
                      : "Which Year Are You Targeting? *"}
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {YEARS.map((yr) => {
                      const active = targetExamYear === yr;
                      return (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setTargetExamYear(yr)}
                          className={`rounded-xl border py-2.5 text-sm font-mono-num font-bold transition-all ${
                            active
                              ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] shadow-lg"
                              : "border-slate-700 bg-slate-900/85 text-slate-200 hover:border-slate-500"
                          }`}
                        >
                          {yr}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Exam Goal */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-1.5">
                    <Target className="h-3.5 w-3.5 text-accent" />
                    {isHi
                      ? "किस चीज़ की तैयारी कर रहे हो? *"
                      : "What Are You Preparing For? *"}
                  </label>
                  <select
                    value={examGoal}
                    onChange={(e) => setExamGoal(e.target.value as ExamGoal)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
                  >
                    {GOALS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {isHi ? g.labelHi : g.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {isHi ? "ईमेल आईडी *" : "Email ID *"}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
            </div>

            {/* Password + Confirm */}
            <div
              className={`grid grid-cols-1 gap-3.5 ${
                mode === "signup" ? "sm:grid-cols-2" : ""
              }`}
            >
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {isHi ? "पासवर्ड *" : "Password *"}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isHi ? "कम से कम 6 अक्षर" : "Min 6 characters"}
                    autoComplete={
                      mode === "signup" ? "new-password" : "current-password"
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-900/90 py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {mode === "signup" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {isHi ? "पासवर्ड कन्फ़र्म करें *" : "Confirm Password *"}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={
                        isHi ? "दोबारा पासवर्ड डालें" : "Re-enter password"
                      }
                      autoComplete="new-password"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900/90 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/45 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-2xl btn-accent py-3 text-sm font-bold shadow-lg disabled:opacity-60 transition-transform active:scale-[0.99]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {isHi ? "कृपया प्रतीक्षा करें..." : "Signing you in..."}
                </>
              ) : (
                <>
                  {mode === "signup"
                    ? isHi
                      ? "अकाउंट बनाएँ और ऐप खोलें"
                      : "Create Account & Open App"
                    : isHi
                    ? "लॉगिन करें और ऐप खोलें"
                    : "Log In & Open App"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-4 text-center text-xs text-slate-400">
            {mode === "signup" ? (
              <>
                {isHi ? "पहले से अकाउंट है? " : "Already have an account? "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError("");
                  }}
                  className="font-semibold text-accent hover:underline"
                >
                  {isHi ? "लॉगिन करें" : "Log In"}
                </button>
              </>
            ) : (
              <>
                {isHi ? "नए छात्र हो? " : "New to padho Learn Pro? "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setError("");
                  }}
                  className="font-semibold text-accent hover:underline"
                >
                  {isHi ? "नया अकाउंट बनाएँ" : "Create Account"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
