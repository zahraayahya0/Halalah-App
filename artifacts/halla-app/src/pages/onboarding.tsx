import { useState } from "react";
import { HallaMascot } from "@/components/HallaMascot";
import { CheckCircle, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

const AGE_GROUPS = ["أقل من 18", "18 – 25", "26 – 35", "36 – 45", "46+"];
const FINANCIAL_GOALS = [
  "بناء صندوق طوارئ 🛡️",
  "ادخار لهدف محدد 🎯",
  "التخلص من الديون 💪",
  "البدء في الاستثمار 📈",
  "تحسين إدارة المصروفات 📊",
];
const LEARNING_LEVELS = [
  { value: "مبتدئ",  label: "مبتدئ",  desc: "أبدأ من الأساسيات" },
  { value: "متوسط",  label: "متوسط",  desc: "لديّ معرفة بسيطة" },
  { value: "متقدم",  label: "متقدم",  desc: "أريد تعمّق أكثر" },
];

interface FormData {
  name: string;
  ageGroup: string;
  monthlyIncome: string;
  financialGoal: string;
  learningLevel: string;
}

interface AuthUser {
  id: number;
  name: string;
  ageGroup: string;
  monthlyIncome: number;
  financialGoal: string;
  learningLevel: string;
}

interface Props {
  onSuccess: (user: AuthUser) => void;
}

export default function Onboarding({ onSuccess }: Props) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>({
    name: "", ageGroup: "", monthlyIncome: "", financialGoal: "", learningLevel: "",
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);

  const totalSteps = 4;

  const validateStep = (): boolean => {
    const errs: Partial<FormData> = {};
    if (step === 0 && !form.name.trim())            errs.name = "الاسم الكريم مطلوب";
    if (step === 1 && !form.ageGroup)               errs.ageGroup = "اختر فئتك العمرية";
    if (step === 2) {
      if (!form.monthlyIncome || isNaN(Number(form.monthlyIncome)) || Number(form.monthlyIncome) < 0)
        errs.monthlyIncome = "أدخل مبلغاً صحيحاً";
      if (!form.financialGoal) errs.financialGoal = "اختر هدفك المالي";
    }
    if (step === 3 && !form.learningLevel)          errs.learningLevel = "اختر مستواك";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const next = () => {
    if (!validateStep()) return;
    setStep(s => s + 1);
  };

  const prev = () => setStep(s => Math.max(0, s - 1));

  const submit = async () => {
    if (!validateStep()) return;
    setLoading(true);
    setServerError("");
    try {
      const res = await fetch("/api/auth/register", {
        method:      "POST",
        credentials: "include",
        headers:     { "Content-Type": "application/json" },
        body: JSON.stringify({
          name:          form.name.trim(),
          ageGroup:      form.ageGroup,
          monthlyIncome: Number(form.monthlyIncome),
          financialGoal: form.financialGoal,
          learningLevel: form.learningLevel,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setServerError(
          Array.isArray(data.errors) ? data.errors.join(" | ") : (data.error ?? "حدث خطأ غير متوقع")
        );
        return;
      }

      setSuccess(true);
      setTimeout(() => onSuccess(data.user as AuthUser), 1600);
    } catch {
      setServerError("تعذّر الاتصال بالخادم. تحقق من اتصالك وأعد المحاولة.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-primary flex flex-col items-center justify-center p-8 gap-6" dir="rtl">
        <CheckCircle className="w-20 h-20 text-white" />
        <h2 className="text-2xl font-bold text-white text-center">مرحبًا بك في هللة!</h2>
        <p className="text-primary-foreground/80 text-center">تم إنشاء ملفك بنجاح ✨</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-bl from-primary to-emerald-700 px-6 pt-14 pb-8 rounded-b-[2.5rem] text-primary-foreground shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">أهلاً بك في هللة 👋</h1>
            <p className="text-primary-foreground/75 text-sm mt-1">أخبرنا عنك لنبدأ رحلتك المالية</p>
          </div>
          <HallaMascot size="w-24 h-24" />
        </div>

        {/* Progress dots */}
        <div className="flex gap-2 mt-2">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full flex-1 transition-all duration-300 ${
                i <= step ? "bg-white" : "bg-white/30"
              }`}
            />
          ))}
        </div>
        <p className="text-primary-foreground/60 text-xs mt-2">خطوة {step + 1} من {totalSteps}</p>
      </div>

      <div className="flex-1 px-5 py-7 space-y-5">

        {/* ── Step 0: Name ─────────────────────────────────────────────── */}
        {step === 0 && (
          <div className="space-y-4">
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4">
              <p className="text-sm text-primary font-bold mb-1">💬 تقول هللة:</p>
              <p className="text-sm text-foreground">كيف أناديك؟ سأستخدم اسمك في كل رحلتنا المالية معاً!</p>
            </div>
            <div>
              <label className="text-sm font-bold text-foreground block mb-2">الاسم الكريم</label>
              <input
                type="text"
                placeholder="مثل: محمد أو سارة"
                value={form.name}
                autoFocus
                onChange={e => { setForm({ ...form, name: e.target.value }); setErrors({ ...errors, name: undefined }); }}
                className={`w-full bg-card border rounded-2xl px-4 py-3.5 text-sm outline-none transition-colors ${
                  errors.name ? "border-red-400 focus:border-red-500" : "border-card-border focus:border-primary"
                }`}
              />
              {errors.name && <p className="text-xs text-red-500 mt-1.5">{errors.name}</p>}
            </div>
          </div>
        )}

        {/* ── Step 1: Age Group ─────────────────────────────────────────── */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-foreground">كم عمرك؟ 🎂</h2>
            <div className="grid grid-cols-2 gap-3">
              {AGE_GROUPS.map(ag => (
                <button
                  key={ag}
                  onClick={() => { setForm({ ...form, ageGroup: ag }); setErrors({ ...errors, ageGroup: undefined }); }}
                  className={`py-4 rounded-2xl border font-bold text-sm transition-all ${
                    form.ageGroup === ag
                      ? "bg-primary text-primary-foreground border-primary shadow-md"
                      : "bg-card border-card-border text-foreground hover:border-primary/50"
                  }`}
                >
                  {ag}
                </button>
              ))}
            </div>
            {errors.ageGroup && <p className="text-xs text-red-500">{errors.ageGroup}</p>}
          </div>
        )}

        {/* ── Step 2: Income + Goal ─────────────────────────────────────── */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <label className="text-sm font-bold text-foreground block mb-2">
                💰 ما دخلك أو مصروفك الشهري؟ (ريال)
              </label>
              <input
                type="number"
                inputMode="numeric"
                placeholder="مثل: 3000"
                value={form.monthlyIncome}
                onChange={e => { setForm({ ...form, monthlyIncome: e.target.value }); setErrors({ ...errors, monthlyIncome: undefined }); }}
                className={`w-full bg-card border rounded-2xl px-4 py-3.5 text-sm outline-none transition-colors ${
                  errors.monthlyIncome ? "border-red-400 focus:border-red-500" : "border-card-border focus:border-primary"
                }`}
              />
              {errors.monthlyIncome && <p className="text-xs text-red-500 mt-1.5">{errors.monthlyIncome}</p>}
            </div>

            <div>
              <label className="text-sm font-bold text-foreground block mb-2">🎯 ما هدفك المالي الأول؟</label>
              <div className="space-y-2">
                {FINANCIAL_GOALS.map(goal => (
                  <button
                    key={goal}
                    onClick={() => { setForm({ ...form, financialGoal: goal }); setErrors({ ...errors, financialGoal: undefined }); }}
                    className={`w-full text-right py-3.5 px-4 rounded-2xl border text-sm font-medium transition-all ${
                      form.financialGoal === goal
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card border-card-border text-foreground hover:border-primary/50"
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
              {errors.financialGoal && <p className="text-xs text-red-500 mt-1">{errors.financialGoal}</p>}
            </div>
          </div>
        )}

        {/* ── Step 3: Learning Level ────────────────────────────────────── */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4">
              <p className="text-sm text-primary font-bold mb-1">💬 تقول هللة:</p>
              <p className="text-sm text-foreground">سأخصّص محتواك بناءً على مستواك لتحصل على أفضل تجربة تعليمية!</p>
            </div>
            <h2 className="text-lg font-bold text-foreground">ما مستواك في الوعي المالي؟ 📚</h2>
            <div className="space-y-3">
              {LEARNING_LEVELS.map(level => (
                <button
                  key={level.value}
                  onClick={() => { setForm({ ...form, learningLevel: level.value }); setErrors({ ...errors, learningLevel: undefined }); }}
                  className={`w-full text-right flex items-center gap-4 py-4 px-5 rounded-2xl border transition-all ${
                    form.learningLevel === level.value
                      ? "bg-primary text-primary-foreground border-primary shadow-md"
                      : "bg-card border-card-border text-foreground hover:border-primary/50"
                  }`}
                >
                  <div>
                    <p className="font-bold">{level.label}</p>
                    <p className={`text-xs mt-0.5 ${form.learningLevel === level.value ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                      {level.desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            {errors.learningLevel && <p className="text-xs text-red-500">{errors.learningLevel}</p>}

            {/* Server error */}
            {serverError && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
                <p className="text-xs text-red-700 font-medium">❌ {serverError}</p>
              </div>
            )}
          </div>
        )}

        {/* ── Navigation ───────────────────────────────────────────────── */}
        <div className="flex gap-3 pt-2">
          {step > 0 && (
            <button
              onClick={prev}
              className="flex items-center gap-1 px-5 py-3.5 rounded-2xl border border-card-border text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
              رجوع
            </button>
          )}

          {step < totalSteps - 1 ? (
            <button
              onClick={next}
              className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold py-3.5 rounded-2xl text-sm hover:opacity-90 transition-opacity"
            >
              التالي
              <ChevronLeft className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={submit}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold py-3.5 rounded-2xl text-sm hover:opacity-90 transition-opacity disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  جارٍ إنشاء ملفك...
                </>
              ) : (
                "🚀 ابدأ رحلتي"
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
