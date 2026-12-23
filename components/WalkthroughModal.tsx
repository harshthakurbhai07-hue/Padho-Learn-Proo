import React, { useState } from "react";
import { ArrowRight, CheckCircle2, X } from "lucide-react";
import type { AppLanguage, RouteId } from "../types";

interface WalkthroughModalProps {
  open: boolean;
  onClose: () => void;
  language: AppLanguage;
  onNavigate: (route: RouteId) => void;
}

const STEPS: {
  title: string;
  titleHi: string;
  desc: string;
  descHi: string;
  route: RouteId;
}[] = [
  {
    title: "Fresh Start Dashboard (All Zeroed)",
    titleHi: "शुरुआत से डैशबोर्ड (सब कुछ 00:00)",
    desc: "Every timer, streak, XP, task, and test count starts cleanly at 0 so you track your real journey from day one.",
    descHi: "हर टाइमर, स्ट्रीक, XP, टास्क और टेस्ट बिल्कुल 0 से शुरू होता है ताकि आप पहले दिन से असली प्रगति ट्रैक करें।",
    route: "home",
  },
  {
    title: "Test Series Hub (Mains 75 Qs & Adv 40 Papers)",
    titleHi: "टेस्ट सीरीज़ हब (मेन 75 Qs व एडवांस्ड 40 पेपर्स)",
    desc: "Open Test Series to choose between JEE Main (162 shifts, 435 chapter tests, full mocks) and JEE Advanced (40 papers × 54 Qs). Total 45,000+ indexed questions.",
    descHi: "टेस्ट सीरीज़ पर क्लिक करें और JEE Main (75 प्रश्न) या JEE Advanced (40 पेपर्स × 54 प्रश्न) चुनें। कुल 45,000+ प्रश्न उपलब्ध हैं।",
    route: "test-series",
  },
  {
    title: "Flash Cards & Theory (50–120 Cards / Chapter)",
    titleHi: "फ्लैश कार्ड्स व थ्योरी (50–120 कार्ड्स / चैप्टर)",
    desc: "Sized by chapter weight (Centre of Mass: 120 cards, Rotational Motion: 110, etc.) with cream textbook formula cards and an illustrated Theory Reader.",
    descHi: "चैप्टर के साइज़ के अनुसार 50 से 120 कार्ड्स (Centre of Mass: 120 कार्ड्स), टेक्स्टबुक पार्चमेंट कार्ड्स और चित्र-सहित थ्योरी रीडर।",
    route: "flash-cards",
  },
  {
    title: "Interactive Mind Maps (174 Maps)",
    titleHi: "इंटरैक्टिव माइंड मैप्स (174 मैप्स)",
    desc: "Zoomable branching maps across all 87 Class 11 & 12 chapters and 1,044 topics with 2027 Chance gauge, Hot tags, Recall blur mode, and detailed theory modals.",
    descHi: "87 चैप्टर्स और 1,044 टॉपिक्स के इंटरैक्टिव ज़ूम माइंड मैप्स, 2027 चांस मीटर, रिकॉल मोड और पूरी थ्योरी के साथ।",
    route: "mind-maps",
  },
  {
    title: "Focus Mode & Ambient Sounds",
    titleHi: "फोकस मोड और बैकग्राउंड साउंड",
    desc: "Use Stopwatch, Pomodoro, or Grind mode with Soft Piano, Calm Pad, Wind Chimes, Gentle Rain, or Ocean Waves synthesized right in your browser.",
    descHi: "स्टॉपवॉच, पोमोडोरो या ग्राइंड मोड में पढ़ाई करें शांत संगीत, बारिश या समुद्र की लहरों के साथ।",
    route: "focus-mode",
  },
];

export const WalkthroughModal: React.FC<WalkthroughModalProps> = ({
  open,
  onClose,
  language,
  onNavigate,
}) => {
  const [step, setStep] = useState(0);
  if (!open) return null;
  const current = STEPS[step];
  const isHi = language === "hi";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#0d1420] p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between">
          <div className="text-xs font-semibold text-accent">
            {step + 1} / {STEPS.length} · padho Learn Pro Tour
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white"
            aria-label="Close walkthrough"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-2">
          <h3 className="font-display text-xl font-bold text-white">
            {isHi ? current.titleHi : current.title}
          </h3>
          <p className="text-sm leading-relaxed text-slate-300">
            {isHi ? current.descHi : current.desc}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {STEPS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setStep(idx)}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                idx === step ? "bg-[var(--accent-primary)]" : "bg-slate-800"
              }`}
              aria-label={`Go to step ${idx + 1}`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            onClick={() => {
              onNavigate(current.route);
              onClose();
            }}
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500"
          >
            {isHi ? "यह सेक्शन खोलें" : "Open Section"}
          </button>
          <div className="flex gap-2">
            {step > 0 && (
              <button
                onClick={() => setStep((s) => s - 1)}
                className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200"
              >
                {isHi ? "पीछे" : "Back"}
              </button>
            )}
            {step < STEPS.length - 1 ? (
              <button
                onClick={() => setStep((s) => s + 1)}
                className="flex items-center gap-1.5 rounded-xl btn-accent px-4 py-2 text-xs font-bold"
              >
                {isHi ? "आगे" : "Next"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                onClick={onClose}
                className="flex items-center gap-1.5 rounded-xl btn-accent px-4 py-2 text-xs font-bold"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isHi ? "शुरू करें" : "Start Studying"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
