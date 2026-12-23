import React, { useEffect, useRef, useState } from "react";
import {
  ImagePlus,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import type {
  AccentTheme,
  AppLanguage,
  AppState,
  RouteId,
  TargetExamYear,
} from "../types";

export interface HTAction {
  type:
    | "navigate"
    | "open_customize"
    | "start_focus"
    | "pause_focus"
    | "add_task"
    | "set_language"
    | "set_accent"
    | "set_target_year";
  target?: string;
  value?: string;
  label?: string;
}

interface HTMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  imagePreview?: string;
  action?: HTAction;
  actionApplied?: boolean;
  time: string;
}

interface HTAssistantProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  state: AppState;
  activeRoute: RouteId;
  focusRunning: boolean;
  onNavigate: (route: RouteId) => void;
  onOpenCustomize: () => void;
  onSetFocusRunning: (running: boolean) => void;
  onAddTask: (text: string) => void;
  onChangeLanguage: (lang: AppLanguage) => void;
  onChangeAccent: (accent: AccentTheme) => void;
  onChangeTargetYear: (year: TargetExamYear) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  }
}

// Custom Robotic Mascot SVG for HT
export const HTRobotIcon: React.FC<{
  mood?: "idle" | "thinking" | "listening" | "speaking";
  className?: string;
}> = ({ mood = "idle", className = "h-8 w-8" }) => {
  const eyeColor =
    mood === "listening"
      ? "#34d399"
      : mood === "thinking"
      ? "#fbbf24"
      : mood === "speaking"
      ? "#38bdf8"
      : "#c8f52e";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Antenna */}
      <line x1="32" y1="6" x2="32" y2="15" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
      <circle
        cx="32"
        cy="6"
        r="4"
        fill={eyeColor}
        className={mood === "thinking" || mood === "listening" ? "animate-ping" : ""}
      />
      <circle cx="32" cy="6" r="3.5" fill={eyeColor} />

      {/* Side ear pods */}
      <rect x="4" y="27" width="7" height="16" rx="3.5" fill="#334155" stroke={eyeColor} strokeWidth="1.5" />
      <rect x="53" y="27" width="7" height="16" rx="3.5" fill="#334155" stroke={eyeColor} strokeWidth="1.5" />

      {/* Robot head chassis */}
      <rect
        x="11"
        y="16"
        width="42"
        height="36"
        rx="13"
        fill="#0f172a"
        stroke="#64748b"
        strokeWidth="2.5"
      />
      {/* Highlight rim */}
      <path
        d="M20 20H44"
        stroke="#cbd5e1"
        strokeOpacity="0.35"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Visor screen */}
      <rect x="17" y="24" width="30" height="18" rx="7" fill="#020617" stroke={eyeColor} strokeOpacity="0.45" strokeWidth="1.2" />

      {/* Expressive eyes */}
      {mood === "thinking" ? (
        <>
          <circle cx="25" cy="33" r="3" fill={eyeColor} className="animate-pulse" />
          <circle cx="32" cy="33" r="2.2" fill={eyeColor} fillOpacity="0.6" className="animate-pulse" />
          <circle cx="39" cy="33" r="3" fill={eyeColor} className="animate-pulse" />
        </>
      ) : mood === "listening" ? (
        <>
          <rect x="22" y="28" width="4" height="10" rx="2" fill={eyeColor} />
          <rect x="30" y="26" width="4" height="14" rx="2" fill={eyeColor} />
          <rect x="38" y="28" width="4" height="10" rx="2" fill={eyeColor} />
        </>
      ) : (
        <>
          <rect x="22" y="29" width="6" height="8" rx="3" fill={eyeColor} />
          <rect x="36" y="29" width="6" height="8" rx="3" fill={eyeColor} />
          <circle cx="24" cy="31" r="1.4" fill="#ffffff" fillOpacity="0.85" />
          <circle cx="38" cy="31" r="1.4" fill="#ffffff" fillOpacity="0.85" />
        </>
      )}

      {/* Friendly mouth bar */}
      <path
        d={
          mood === "speaking"
            ? "M25 46C28 49 36 49 39 46"
            : "M26 46H38"
        }
        stroke={eyeColor}
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Neck / base */}
      <rect x="23" y="52" width="18" height="5" rx="2.5" fill="#334155" />
    </svg>
  );
};

export const HTAssistant: React.FC<HTAssistantProps> = ({
  open,
  onOpenChange,
  state,
  activeRoute,
  focusRunning,
  onNavigate,
  onOpenCustomize,
  onSetFocusRunning,
  onAddTask,
  onChangeLanguage,
  onChangeAccent,
  onChangeTargetYear,
}) => {
  const { preferences } = state;
  const isHi = preferences.language === "hi";
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string>("");
  const [imageMimeType, setImageMimeType] = useState<string>("image/jpeg");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [messages, setMessages] = useState<HTMessage[]>(() => [
    {
      id: "ht-welcome",
      role: "assistant",
      text: isHi
        ? `नमस्ते ${preferences.studentName || "दोस्त"}! मैं HT हूँ — आपका AI रोबोट साथी। मुझसे कुछ भी पूछो (फ़ॉर्मूला, डाउट, स्टडी प्लान, मज़ाक, जनरल ज्ञान) या सीधे बोलकर ऐप कंट्रोल करो — जैसे "Test Series खोलो", "Focus शुरू करो", या "आज का Task जोड़ो"!`
        : `Hey ${preferences.studentName || "friend"}! I'm HT, your robotic AI companion inside padho Learn Pro. Ask me anything (doubts, formulas, study plans, motivation, coding, general questions) or ask me to control the app — like "Open Test Series", "Start Focus", or "Add a task for today"!`,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading, open]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const quickChips = isHi
    ? [
        { label: "Test Series खोलो", prompt: "Test Series खोलो" },
        { label: "Focus शुरू करो", prompt: "Focus timer शुरू करो" },
        { label: "फ़ॉर्मूला समझाओ", prompt: "Electrostatics के सबसे ज़रूरी फ़ॉर्मूले सरल भाषा में समझाओ" },
        { label: "स्टडी प्लान बनाओ", prompt: `${preferences.examGoal} ${preferences.targetExamYear} के लिए आज का 3-स्टेप स्टडी प्लान बनाओ` },
        { label: "Flashcards खोलो", prompt: "Flashcards खोलो" },
        { label: "Motivate करो", prompt: "मुझे पढ़ाई के लिए एक दमदार छोटा मोटिवेशन दो" },
      ]
    : [
        { label: "Open Test Series", prompt: "Open Test Series" },
        { label: "Start Focus", prompt: "Start focus timer" },
        { label: "Explain a Formula", prompt: "Explain the most important Electrostatics formulas simply" },
        { label: "Make Study Plan", prompt: `Make a crisp 3-step study plan for ${preferences.examGoal} ${preferences.targetExamYear} today` },
        { label: "Open Flashcards", prompt: "Open Flashcards" },
        { label: "Motivate Me", prompt: "Give me a punchy short motivation boost to study right now" },
      ];

  const executeAction = (action: HTAction): string => {
    switch (action.type) {
      case "navigate":
        if (action.target) {
          onNavigate(action.target as RouteId);
          return action.label || `Opened ${action.target}`;
        }
        return "";
      case "open_customize":
        onOpenCustomize();
        return action.label || "Opened Customization";
      case "start_focus":
        onSetFocusRunning(true);
        onNavigate("focus-mode");
        return action.label || "Focus Timer Started";
      case "pause_focus":
        onSetFocusRunning(false);
        return action.label || "Focus Timer Paused";
      case "add_task":
        if (action.value) {
          onAddTask(action.value);
          return action.label || `Added task: ${action.value}`;
        }
        return "";
      case "set_language":
        if (action.value === "hi" || action.value === "en") {
          onChangeLanguage(action.value);
          return action.value === "hi" ? "भाषा हिंदी हो गई" : "Switched to English";
        }
        return "";
      case "set_accent":
        if (
          action.value &&
          ["lime", "blue", "amber", "purple", "emerald"].includes(action.value)
        ) {
          onChangeAccent(action.value as AccentTheme);
          return `Theme: ${action.value}`;
        }
        return "";
      case "set_target_year":
        if (action.value && ["2027", "2028", "2029", "2030"].includes(action.value)) {
          onChangeTargetYear(Number(action.value) as TargetExamYear);
          return `Target: ${action.value}`;
        }
        return "";
      default:
        return "";
    }
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const commaIdx = dataUrl.indexOf(",");
      if (commaIdx > 0) {
        setImagePreview(dataUrl);
        setImageBase64(dataUrl.slice(commaIdx + 1));
        setImageMimeType(file.type || "image/jpeg");
      }
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImageBase64("");
    setImagePreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const toggleVoiceInput = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ht-no-mic-${Date.now()}`,
          role: "assistant",
          text: isHi
            ? "इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया टाइप करके पूछें।"
            : "Voice input is not supported in this browser. Please type your message to HT.",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const rec = new SR();
    rec.lang = isHi ? "hi-IN" : "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const toggleSpeak = (msg: HTMessage) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speakingId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(msg.text);
    utter.lang = isHi ? "hi-IN" : "en-IN";
    utter.rate = 1.02;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utter);
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if ((!trimmed && !imageBase64) || loading) return;

    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: HTMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed || (isHi ? "इस फ़ोटो को समझाओ" : "Explain this image"),
      imagePreview: imagePreview || undefined,
      time: nowTime,
    };

    const currentHistory = messages.slice(-10).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    const sendingImg = imageBase64;
    const sendingMime = imageMimeType;

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    clearImage();
    setLoading(true);

    try {
      const res = await fetch("/api/ht", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: currentHistory,
          language: preferences.language,
          imageBase64: sendingImg || undefined,
          imageMimeType: sendingMime,
          context: {
            studentName: preferences.studentName,
            studentClass: preferences.studentClass,
            targetExamYear: preferences.targetExamYear,
            examGoal: preferences.examGoal,
            activeRoute,
            focusSecondsToday: state.focusSecondsToday,
            focusRunning,
          },
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        action?: HTAction;
        error?: string;
      };

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "assistant",
            text:
              data.error ||
              (isHi
                ? "HT अभी जवाब नहीं दे पा रहा। कृपया थोड़ी देर बाद फिर पूछें।"
                : "HT couldn't reach the server right now. Please try again."),
            time: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
        ]);
        return;
      }

      let applied = false;
      if (data.action) {
        const resultLabel = executeAction(data.action);
        if (resultLabel) applied = true;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ht-${Date.now()}`,
          role: "assistant",
          text:
            data.reply ||
            (isHi ? "बोलो दोस्त, मैं तैयार हूँ!" : "Ready! What's next?"),
          action: data.action,
          actionApplied: applied,
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `net-${Date.now()}`,
          role: "assistant",
          text: isHi
            ? "नेटवर्क दिक्कत आई। कृपया दोबारा कोशिश करें।"
            : "Network hiccup! Please try asking HT again.",
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: `ht-reset-${Date.now()}`,
        role: "assistant",
        text: isHi
          ? "चैट साफ़ हो गई! बताओ, अब HT क्या करे?"
          : "Fresh start! Ask HT anything or give me a command.",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
  };

  const robotMood = listening
    ? "listening"
    : loading
    ? "thinking"
    : speakingId
    ? "speaking"
    : "idle";

  return (
    <>
      {open && (
        <div
          className={`fixed z-50 flex flex-col overflow-hidden rounded-3xl border border-[rgba(var(--accent-primary-rgb),0.45)] bg-[#090f1b]/98 shadow-[0_24px_80px_rgba(0,0,0,0.75)] backdrop-blur-xl transition-all duration-200 ${
            expanded
              ? "inset-3 sm:inset-6"
              : "bottom-22 right-4 w-[380px] max-w-[calc(100vw-1.5rem)] h-[560px] max-h-[calc(100vh-7rem)]"
          }`}
          role="dialog"
          aria-label="HT AI Mode Assistant"
        >
          {/* HT Header */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/90 bg-gradient-to-r from-[#0d1628] via-[#0b1322] to-[#0e1a2e] px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[rgba(var(--accent-primary-rgb),0.55)] bg-slate-950/90 shadow-inner">
                <HTRobotIcon mood={robotMood} className="h-9 w-9" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-base font-bold tracking-tight text-white">
                    HT
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-[rgba(var(--accent-primary-rgb),0.15)] px-1.5 py-0.5 text-[10px] font-bold text-accent">
                    <Sparkles className="h-2.5 w-2.5" />
                    AI MODE
                  </span>
                </div>
                <div className="truncate text-[11px] text-slate-400">
                  {listening
                    ? isHi
                      ? "सुन रहा हूँ..."
                      : "Listening..."
                    : loading
                    ? isHi
                      ? "सोच रहा हूँ..."
                      : "Thinking..."
                    : isHi
                    ? "कुछ भी पूछो, बोलो या ऐप कंट्रोल करो"
                    : "Ask anything, talk by voice, control app"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={resetChat}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
                title={isHi ? "नई चैट" : "Clear chat"}
                aria-label="Clear HT chat"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setExpanded((e) => !e)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
                title={expanded ? "Compact view" : "Expand HT"}
                aria-label={expanded ? "Collapse HT window" : "Expand HT window"}
              >
                {expanded ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close HT AI Mode"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {m.role === "assistant" && (
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-950">
                    <HTRobotIcon mood="idle" className="h-6 w-6" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] space-y-2 rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    m.role === "user"
                      ? "bg-[rgba(var(--accent-primary-rgb),0.16)] border border-[rgba(var(--accent-primary-rgb),0.35)] text-slate-50 rounded-tr-sm"
                      : "bg-slate-900/90 border border-slate-800 text-slate-200 rounded-tl-sm"
                  }`}
                >
                  {m.imagePreview && (
                    <img
                      src={m.imagePreview}
                      alt="Attached question"
                      className="max-h-44 rounded-xl border border-slate-700 object-contain"
                    />
                  )}
                  <div className="whitespace-pre-wrap break-words">{m.text}</div>

                  {m.action && (
                    <button
                      type="button"
                      onClick={() => executeAction(m.action!)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(var(--accent-primary-rgb),0.5)] bg-[rgba(var(--accent-primary-rgb),0.12)] px-2.5 py-1 text-[11px] font-semibold text-accent hover:bg-[rgba(var(--accent-primary-rgb),0.22)] transition-colors"
                    >
                      <Zap className="h-3 w-3" />
                      {m.action.label ||
                        (m.actionApplied
                          ? isHi
                            ? "कार्य पूरा हुआ"
                            : "Action Done"
                          : isHi
                          ? "चलाएँ"
                          : "Run")}
                    </button>
                  )}

                  <div className="flex items-center justify-between gap-3 pt-0.5 text-[10px] text-slate-500">
                    <span>{m.time}</span>
                    {m.role === "assistant" && (
                      <button
                        type="button"
                        onClick={() => toggleSpeak(m)}
                        className="inline-flex items-center gap-1 text-slate-400 hover:text-accent transition-colors"
                        title={isHi ? "बोलकर सुनाओ" : "Read aloud"}
                      >
                        {speakingId === m.id ? (
                          <VolumeX className="h-3.5 w-3.5 text-sky-400" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-slate-950">
                  <HTRobotIcon mood="thinking" className="h-6 w-6" />
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5 text-xs text-slate-300 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-bounce" />
                  <span
                    className="h-2 w-2 rounded-full bg-sky-400 animate-bounce"
                    style={{ animationDelay: "120ms" }}
                  />
                  <span
                    className="h-2 w-2 rounded-full bg-[var(--accent-primary)] animate-bounce"
                    style={{ animationDelay: "240ms" }}
                  />
                  <span className="ml-1 text-slate-400">
                    {isHi ? "HT सोच रहा है..." : "HT is thinking..."}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Chips */}
          <div className="flex gap-1.5 overflow-x-auto px-3.5 pb-2 pt-1 no-scrollbar border-t border-slate-800/60 bg-[#080d17]">
            {quickChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => sendMessage(chip.prompt)}
                className="shrink-0 rounded-xl border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:border-[var(--accent-primary)] hover:text-accent transition-colors whitespace-nowrap"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Image Attachment Preview */}
          {imagePreview && (
            <div className="flex items-center gap-2.5 border-t border-slate-800/70 bg-[#090f1b] px-3.5 py-2">
              <img
                src={imagePreview}
                alt="Upload preview"
                className="h-11 w-11 rounded-lg border border-slate-700 object-cover"
              />
              <span className="flex-1 truncate text-xs text-slate-300">
                {isHi ? "फ़ोटो जुड़ी है — सवाल लिखकर भेजें" : "Image attached — ask HT about it"}
              </span>
              <button
                type="button"
                onClick={clearImage}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-slate-800/90 bg-[#070b14] p-2.5"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImagePick}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900 text-slate-300 hover:border-[var(--accent-primary)] hover:text-accent transition-colors"
              title={isHi ? "सवाल की फ़ोटो लगाएँ" : "Attach question image"}
              aria-label="Attach image for HT"
            >
              <ImagePlus className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                listening
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-300 animate-pulse"
                  : "border-slate-700/80 bg-slate-900 text-slate-300 hover:border-[var(--accent-primary)] hover:text-accent"
              }`}
              title={isHi ? "बोलकर पूछें" : "Speak to HT"}
              aria-label={listening ? "Stop voice input" : "Start voice input"}
            >
              {listening ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isHi ? "HT से कुछ भी पूछो या बोलो..." : "Ask or tell HT anything..."
              }
              className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
            />

            <button
              type="submit"
              disabled={loading || (!input.trim() && !imageBase64)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl btn-accent disabled:opacity-40"
              aria-label="Send message to HT"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating HT AI Assistant Sticker Mascot */}
      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        className="group fixed bottom-4 right-4 z-50 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[rgba(var(--accent-primary-rgb),0.75)] bg-gradient-to-b from-[#13221c] via-[#0b1514] to-[#08100f] shadow-[0_0_26px_rgba(var(--accent-primary-rgb),0.32),0_12px_30px_rgba(0,0,0,0.65)] hover:scale-105 active:scale-95 transition-all"
        aria-label="Open HT AI Mode Assistant"
        title={open ? (isHi ? "HT AI बंद करें" : "Close HT AI") : isHi ? "HT AI असिस्टेंट" : "HT AI Assistant"}
      >
        {/* Subtle pulsing glow halo */}
        <span className="pointer-events-none absolute -inset-1 rounded-full border border-[rgba(var(--accent-primary-rgb),0.28)] group-hover:border-[rgba(var(--accent-primary-rgb),0.6)] transition-colors" />

        {/* Cute Sticker-Style Full Mascot SVG */}
        <svg
          viewBox="0 0 72 72"
          className="h-14 w-14 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Die-cut white sticker backing silhouette */}
          <g stroke="#f8fafc" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" fill="#f8fafc">
            <path d="M18 19 L36 11 L54 19 L36 27 Z" />
            <rect x="20" y="21" width="32" height="23" rx="11" />
            <rect x="24" y="43" width="24" height="16" rx="7" />
            <path d="M24 47 L15 41" />
            <path d="M48 48 L56 53" />
            <rect x="26" y="57" width="8" height="8" rx="4" />
            <rect x="38" y="57" width="8" height="8" rx="4" />
          </g>

          {/* Left waving arm */}
          <path d="M24 47 L15 41" stroke="#34d399" strokeWidth="5" strokeLinecap="round" />
          <circle cx="14" cy="40" r="3.4" fill="#c8f52e" />
          {/* Right arm */}
          <path d="M48 48 L56 53" stroke="#34d399" strokeWidth="5" strokeLinecap="round" />
          <circle cx="57" cy="54" r="3.2" fill="#c8f52e" />

          {/* Legs / boots */}
          <rect x="26" y="56" width="8" height="9" rx="4" fill="#1e293b" />
          <rect x="38" y="56" width="8" height="9" rx="4" fill="#1e293b" />
          <rect x="26" y="61" width="8" height="4" rx="2" fill="#c8f52e" />
          <rect x="38" y="61" width="8" height="4" rx="2" fill="#c8f52e" />

          {/* Body */}
          <rect x="24" y="43" width="24" height="15" rx="7" fill="#10b981" />
          <rect x="29" y="47" width="14" height="7" rx="3.5" fill="#064e3b" />
          <circle cx="33" cy="50.5" r="1.5" fill="#c8f52e" />
          <circle cx="39" cy="50.5" r="1.5" fill="#38bdf8" />

          {/* Head */}
          <rect x="20" y="21" width="32" height="23" rx="11" fill="#10b981" />
          {/* Ear pods */}
          <rect x="16" y="28" width="4.5" height="9" rx="2.2" fill="#065f46" />
          <rect x="51.5" y="28" width="4.5" height="9" rx="2.2" fill="#065f46" />
          {/* Visor screen */}
          <rect x="24" y="26" width="24" height="13" rx="6" fill="#020617" />

          {/* Cute expressive eyes */}
          <rect x="28.5" y="29.5" width="4.8" height="6" rx="2.4" fill={open ? "#38bdf8" : "#c8f52e"} />
          <rect x="38.7" y="29.5" width="4.8" height="6" rx="2.4" fill={open ? "#38bdf8" : "#c8f52e"} />
          <circle cx="30" cy="31" r="1.2" fill="#ffffff" />
          <circle cx="40.2" cy="31" r="1.2" fill="#ffffff" />
          {/* Smile */}
          <path d="M33.2 36.2 Q36 38.4 38.8 36.2" stroke={open ? "#38bdf8" : "#c8f52e"} strokeWidth="1.6" strokeLinecap="round" />

          {/* Academic Study Cap */}
          <path d="M18 19 L36 11 L54 19 L36 27 Z" fill="#0f172a" />
          <path d="M24 21.5 L36 26.5 L48 21.5 L46 25 C41 27.5 31 27.5 26 25 Z" fill="#1e293b" />
          <path d="M51 20.5 L53 29" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="53" cy="29.5" r="2" fill="#fbbf24" />
        </svg>

        {/* Crisp AI badge */}
        <span className="absolute -bottom-1 -right-0.5 flex items-center gap-0.5 rounded-full border border-[#08100f] bg-[var(--accent-primary)] px-1.5 py-0.5 text-[9px] font-extrabold tracking-tight text-[var(--accent-primary-ink)] shadow">
          <Sparkles className="h-2.5 w-2.5" />
          {open ? (isHi ? "बंद" : "×") : "AI"}
        </span>
      </button>
    </>
  );
};
