import { useState } from "react";
import { Link } from "wouter";
import { TrendingUp, ChevronLeft, BookOpen, Shield, AlertTriangle, Heart, Scale, BarChart3, Lightbulb, X, Check, ChevronDown, ChevronUp } from "lucide-react";
import { HallaMascot } from "@/components/HallaMascot";
import { investmentTypes, type InvestmentType } from "@/data/investmentTypes";
import { useGetDashboard } from "@workspace/api-client-react";

/* ── Quiz data ─────────────────────────────────────────────────────────── */
type QuizAnswer = number | null;

const QUIZ_STEPS = [
  {
    q: "هل لديك صندوق طوارئ يغطي مصروفات ثلاثة أشهر على الأقل؟",
    options: ["نعم، لدي صندوق طوارئ كافٍ", "لا، أو لديّ مبلغ بسيط فقط"],
    scores: [2, 0],
  },
  {
    q: "هل لديك ديون أو التزامات شهرية مرتفعة؟",
    options: ["لا، التزاماتي خفيفة", "نعم، لديّ التزامات كبيرة"],
    scores: [2, 0],
  },
  {
    q: "ما المدة التي تستطيع ترك المال خلالها دون سحبه؟",
    options: ["أقل من سنة", "من سنة إلى 3 سنوات", "أكثر من 3 سنوات"],
    scores: [0, 1, 2],
  },
  {
    q: "ما شعورك إذا انخفض استثمارك بنسبة 10٪ مؤقتاً؟",
    options: ["سأنتظر وأبقى هادئاً", "سأقلق لكن لن أبيع", "سأسحب فوراً"],
    scores: [2, 1, 0],
  },
  {
    q: "ما هدفك من الاستثمار؟",
    options: ["حفظ القيمة فقط", "نمو متوسط على المدى البعيد", "تحقيق عوائد مرتفعة حتى مع مخاطر أعلى"],
    scores: [0, 1, 2],
  },
  {
    q: "ما المبلغ الذي يمكنك استثماره دون التأثير على احتياجاتك الأساسية؟",
    options: ["أقل من 500 ريال", "من 500 إلى 3,000 ريال", "أكثر من 3,000 ريال"],
    scores: [0, 1, 2],
  },
];

const FRAUD_TIPS = [
  "لا تحوّل أموالك إلى حساب شخصي مجهول",
  "لا تثق بوعود الربح المضمون",
  "تحقّق من ترخيص الجهة في موقع هيئة السوق المالية",
  "اقرأ الرسوم والشروط قبل التوقيع",
  "لا تشارك كلمة المرور أو رمز التحقق",
  "احذر من الضغط لاتخاذ قرار سريع",
  "لا تستثمر مبلغاً لا تستطيع تحمّل خسارته",
];

const MINI_LESSONS = [
  { title: "الفرق بين الادخار والاستثمار", emoji: "🏦", desc: "الادخار يحفظ أموالك في أمان. الاستثمار يسعى لتنميتها مع قبول قدر من المخاطرة." },
  { title: "ما معنى المخاطرة؟", emoji: "⚖️", desc: "المخاطرة هي احتمال خسارة جزء من أموالك. كل استثمار يحمل مخاطرة — حتى المنخفض منها." },
  { title: "لماذا ننوّع الاستثمارات؟", emoji: "🌈", desc: "التنويع يوزّع المخاطر. إذا خسر أصل واحد، قد يعوّض الآخرون الخسارة." },
  { title: "ما معنى العائد؟", emoji: "📈", desc: "العائد هو ما تكسبه من استثمارك — سواء كان زيادة في القيمة أو دخلاً دورياً." },
  { title: "الربح المحقق وغير المحقق", emoji: "💡", desc: "الربح غير المحقق هو الارتفاع في سعر الاستثمار دون بيعه. يصبح محققاً فقط عند البيع." },
  { title: "كيف تؤثر الرسوم على الاستثمار؟", emoji: "💸", desc: "رسوم 1% سنوياً تبدو بسيطة، لكنها على 20 عاماً قد تأكل ثلث أرباحك." },
  { title: "كيف أتحقق من ترخيص المنصة؟", emoji: "✅", desc: "ابحث عن اسم المنصة في موقع هيئة السوق المالية cma.org.sa أو موقع ساما." },
  { title: "لماذا لا أستثمر بأموال الطوارئ؟", emoji: "🚨", desc: "أموال الطوارئ يجب أن تبقى سائلة وآمنة. الاستثمار قد يجعلها غير متاحة عند الحاجة." },
];

/* ── Compare feature ───────────────────────────────────────────────────── */
const COMPARE_FIELDS = [
  { label: "المخاطرة", key: "risk" },
  { label: "المدة", key: "duration" },
  { label: "السيولة", key: "liquidity" },
  { label: "الحد الأدنى", key: "minInvestment" },
  { label: "الرسوم", key: "fees" },
  { label: "مناسب لـ", key: "experience" },
];

/* ─────────────────────────────────────────────────────────────────────── */
export default function Investments() {
  const { data: dashboard } = useGetDashboard();
  const savings = (dashboard as any)?.monthlySavings ?? 0;

  // Quiz state
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>(Array(QUIZ_STEPS.length).fill(null));
  const [quizDone, setQuizDone] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Compare state
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareSelected, setCompareSelected] = useState<string[]>([]);

  // My Plan state
  const [planOpen, setPlanOpen] = useState(false);
  const [plan, setPlan] = useState({ goal: "", amount: "", duration: "", risk: "", emergency: "", debts: "" });
  const [planResult, setPlanResult] = useState<string | null>(null);

  // Savings nudge dismissed
  const [savingsNudgeDismissed, setSavingsNudgeDismissed] = useState(false);

  // Fraud section toggle
  const [fraudOpen, setFraudOpen] = useState(false);

  // Saved items
  const [saved, setSaved] = useState<string[]>([]);
  const [savedOpen, setSavedOpen] = useState(false);

  const handleQuizAnswer = (scoreVal: number) => {
    const newAnswers = [...answers];
    newAnswers[quizStep] = scoreVal;
    setAnswers(newAnswers);
    if (quizStep < QUIZ_STEPS.length - 1) {
      setQuizStep(quizStep + 1);
    } else {
      const total = newAnswers.reduce((s, v) => s + (v ?? 0), 0);
      setQuizScore(total);
      setQuizDone(true);
    }
  };

  const quizResult = quizScore <= 4
    ? { label: "مبتدئ وحذر 🌱", desc: "يناسبك البدء بالصناديق المتنوعة أو المحافظ الذكية بمبالغ صغيرة.", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" }
    : quizScore <= 8
    ? { label: "متوازن ⚖️", desc: "يمكنك استكشاف مزيج من الصناديق والأسهم مع التنويع المناسب.", color: "text-blue-700", bg: "bg-blue-50 border-blue-200" }
    : { label: "مستعد لمخاطر أعلى 🚀", desc: "قد تكون مناسباً للأسهم والاستثمار العالمي مع إدراكك للمخاطر.", color: "text-violet-700", bg: "bg-violet-50 border-violet-200" };

  const handlePlanSubmit = () => {
    const hasEmergency = plan.emergency === "yes";
    const hasDebts = plan.debts === "yes";
    if (!hasEmergency) setPlanResult("قبل الاستثمار، يُنصح ببناء صندوق طوارئ يغطي مصروفات 3 أشهر. هذا يحميك من الاضطرار لبيع استثماراتك في وقت غير مناسب.");
    else if (hasDebts) setPlanResult("مرتفعة التكلفة؟ يُنصح بسداد الديون أولاً قبل التفكير في الاستثمار. عائد الدين المحتمل قد يكون أفضل من الاستثمار.");
    else setPlanResult("يمكنك التعرف أولاً على الصناديق المتنوعة والمحافظ الذكية، ثم مقارنة الرسوم والمخاطر قبل اتخاذ القرار.");
  };

  const toggleSave = (id: string) => {
    setSaved(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleCompare = (id: string) => {
    setCompareSelected(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const compareItems = investmentTypes.filter(t => compareSelected.includes(t.id));

  return (
    <div className="min-h-screen bg-background" dir="rtl">

      {/* ── Hero Header ──────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-bl from-primary to-emerald-700 px-6 pt-12 pb-8 rounded-b-[2.5rem] text-primary-foreground shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1">
            <h1 className="text-2xl font-bold mb-1">ابدأ الاستثمار 📊</h1>
            <p className="text-primary-foreground/80 text-sm font-medium">دع أموالك تنمو بوعي</p>
            <p className="text-primary-foreground/65 text-xs mt-1 leading-relaxed max-w-[200px]">
              تعرّف على أنواع الاستثمار، وافهم المخاطر، ثم اختر ما يناسب أهدافك.
            </p>
          </div>
          <HallaMascot size="w-28 h-28" />
        </div>

        <button
          onClick={() => { setQuizOpen(true); setQuizStep(0); setAnswers(Array(QUIZ_STEPS.length).fill(null)); setQuizDone(false); }}
          className="w-full bg-white/20 backdrop-blur-sm border border-white/30 text-primary-foreground font-bold py-3 rounded-2xl text-sm hover:bg-white/30 transition-colors"
        >
          🎯 اكتشف مستواي الاستثماري
        </button>
      </div>

      <div className="px-4 py-5 space-y-5">

        {/* ── Savings nudge ──────────────────────────────────────────────── */}
        {savings > 0 && !savingsNudgeDismissed && (
          <div className="relative bg-amber-50 border border-amber-200 rounded-2xl p-4">
            <button onClick={() => setSavingsNudgeDismissed(true)} className="absolute top-3 left-3 w-6 h-6 rounded-full bg-white/60 flex items-center justify-center">
              <X className="w-3 h-3 text-muted-foreground" />
            </button>
            <p className="text-sm font-bold text-amber-800 mb-1">💰 أحسنت! وفّرت {savings.toLocaleString('ar-SA')} ريال هذا الشهر</p>
            <p className="text-xs text-amber-700 mb-3">هل ترغب في التعرف على طرق الاستفادة من مدخراتك؟</p>
            <div className="grid grid-cols-3 gap-2">
              {["تعزيز صندوق الطوارئ 🛡️", "مواصلة الادخار 💼", "التعرف على الاستثمار 📊"].map(opt => (
                <button key={opt} className="text-[10px] font-medium bg-white border border-amber-200 rounded-xl p-2 text-amber-800 text-center leading-tight hover:bg-amber-100 transition-colors">
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Quiz Modal ──────────────────────────────────────────────────── */}
        {quizOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center" dir="rtl">
            <div className="absolute inset-0 bg-black/50" onClick={() => setQuizOpen(false)} />
            <div className="relative w-full max-w-md bg-card rounded-t-3xl p-6 shadow-2xl max-h-[85vh] overflow-y-auto">
              <button onClick={() => setQuizOpen(false)} className="absolute top-4 left-4 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>

              {!quizDone ? (
                <>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-muted-foreground">{quizStep + 1} / {QUIZ_STEPS.length}</span>
                    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${((quizStep + 1) / QUIZ_STEPS.length) * 100}%` }} />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-foreground mb-5 mt-3 leading-snug">{QUIZ_STEPS[quizStep].q}</h3>
                  <div className="space-y-3">
                    {QUIZ_STEPS[quizStep].options.map((opt, i) => (
                      <button
                        key={opt}
                        onClick={() => handleQuizAnswer(QUIZ_STEPS[quizStep].scores[i])}
                        className="w-full text-right bg-muted/60 hover:bg-primary/10 border border-card-border hover:border-primary text-sm font-medium text-foreground py-3.5 px-4 rounded-2xl transition-all"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-2">
                  <div className="text-5xl mb-3">🎯</div>
                  <h3 className="text-xl font-bold text-foreground mb-2">نتيجتك</h3>
                  <div className={`rounded-2xl border p-4 mb-4 text-right ${quizResult.bg}`}>
                    <p className={`font-bold text-base mb-1 ${quizResult.color}`}>{quizResult.label}</p>
                    <p className="text-sm text-foreground/80 leading-relaxed">{quizResult.desc}</p>
                  </div>
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 mb-5 text-right">
                    <p className="text-xs text-amber-800 leading-relaxed">
                      ⚠️ <strong>هذه النتيجة تعليمية فقط</strong>، وتهدف إلى مساعدتك على فهم علاقتك بالمخاطر. لا تمثّل توصية مالية ملزمة.
                    </p>
                  </div>
                  <button onClick={() => setQuizOpen(false)} className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-2xl">
                    استكشف أنواع الاستثمار
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Investment Type Cards ─────────────────────────────────────── */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-foreground">أنواع الاستثمار</h2>
            <button
              onClick={() => setCompareOpen(v => !v)}
              className="flex items-center gap-1 text-xs text-primary font-medium bg-primary/10 px-3 py-1.5 rounded-full"
            >
              <Scale className="w-3.5 h-3.5" />
              قارن
            </button>
          </div>

          {compareOpen && (
            <div className="mb-3 bg-primary/5 border border-primary/20 rounded-2xl p-3">
              <p className="text-xs text-muted-foreground mb-2">اختر حتى 3 أنواع للمقارنة</p>
              <div className="flex flex-wrap gap-2">
                {investmentTypes.map(t => (
                  <button
                    key={t.id}
                    onClick={() => toggleCompare(t.id)}
                    className={`text-xs px-3 py-1.5 rounded-full font-medium border transition-all ${
                      compareSelected.includes(t.id)
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card border-card-border text-muted-foreground"
                    } ${!compareSelected.includes(t.id) && compareSelected.length >= 3 ? "opacity-40" : ""}`}
                  >
                    {t.emoji} {t.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {investmentTypes.map(type => (
              <div key={type.id} className={`relative rounded-2xl border p-3.5 ${type.bg} ${type.accent} shadow-sm`}>
                {/* Save button */}
                <button
                  onClick={() => toggleSave(type.id)}
                  className="absolute top-2.5 left-2.5 w-6 h-6 flex items-center justify-center"
                >
                  <Heart className={`w-4 h-4 ${saved.includes(type.id) ? "fill-red-500 text-red-500" : "text-muted-foreground"}`} />
                </button>

                <div className="text-3xl mb-2">{type.emoji}</div>
                <h3 className={`font-bold text-xs mb-1 ${type.color} leading-tight`}>{type.name}</h3>
                <p className="text-[10px] text-muted-foreground mb-2 leading-snug line-clamp-2">{type.shortDesc}</p>

                {/* Risk badge */}
                <div className="flex items-center gap-1 mb-3">
                  <RiskDots risk={type.risk} />
                  <span className="text-[10px] text-muted-foreground">{type.risk}</span>
                </div>

                <Link href={`/invest/${type.id}`}>
                  <button className={`w-full text-xs font-bold py-2 rounded-xl bg-white/70 border border-white/80 ${type.color} hover:bg-white transition-colors`}>
                    اعرف أكثر ←
                  </button>
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* ── Compare Table ─────────────────────────────────────────────── */}
        {compareSelected.length >= 2 && (
          <section className="bg-card border border-card-border rounded-2xl overflow-hidden shadow-sm">
            <div className="bg-primary/5 px-4 py-3 border-b border-card-border">
              <h2 className="font-bold text-sm text-foreground flex items-center gap-2">
                <Scale className="w-4 h-4 text-primary" /> قارن قبل أن تبدأ
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-card-border">
                    <th className="text-right p-3 text-muted-foreground font-medium w-24">المحور</th>
                    {compareItems.map(t => (
                      <th key={t.id} className="p-3 text-center">
                        <div className="text-lg">{t.emoji}</div>
                        <div className={`font-bold text-[10px] ${t.color}`}>{t.name}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_FIELDS.map(field => (
                    <tr key={field.key} className="border-b border-card-border/50 last:border-0">
                      <td className="p-3 text-muted-foreground font-medium">{field.label}</td>
                      {compareItems.map(t => (
                        <td key={t.id} className="p-3 text-center text-foreground">
                          {(t as any)[field.key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[10px] text-muted-foreground p-3 text-center border-t border-card-border/50">
              المعلومات تعليمية — لا تمثّل توصية استثمارية
            </p>
          </section>
        )}

        {/* ── My First Plan ─────────────────────────────────────────────── */}
        <section className="bg-card border border-card-border rounded-2xl overflow-hidden shadow-sm">
          <button
            className="w-full flex items-center justify-between px-4 py-4"
            onClick={() => setPlanOpen(v => !v)}
          >
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <span className="font-bold text-sm text-foreground">خطتي الأولى</span>
            </div>
            {planOpen ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
          </button>

          {planOpen && (
            <div className="px-4 pb-4 space-y-3 border-t border-card-border/50 pt-3">
              {[
                { label: "ما هدفك من الاستثمار؟", key: "goal", placeholder: "مثل: بناء ثروة، شراء سيارة..." },
                { label: "المبلغ المتاح (ريال)", key: "amount", placeholder: "مثل: 1000" },
                { label: "المدة الزمنية", key: "duration", placeholder: "مثل: 3 سنوات" },
              ].map(field => (
                <div key={field.key}>
                  <label className="text-xs text-muted-foreground block mb-1">{field.label}</label>
                  <input
                    type="text"
                    placeholder={field.placeholder}
                    value={(plan as any)[field.key]}
                    onChange={e => setPlan({ ...plan, [field.key]: e.target.value })}
                    className="w-full text-sm bg-muted/50 border border-card-border rounded-xl px-3 py-2.5 outline-none focus:border-primary"
                  />
                </div>
              ))}

              <div>
                <label className="text-xs text-muted-foreground block mb-1">هل لديك صندوق طوارئ؟</label>
                <div className="grid grid-cols-2 gap-2">
                  {[{ label: "نعم ✅", val: "yes" }, { label: "لا ❌", val: "no" }].map(opt => (
                    <button key={opt.val} onClick={() => setPlan({ ...plan, emergency: opt.val })}
                      className={`text-sm font-medium py-2.5 rounded-xl border transition-all ${plan.emergency === opt.val ? "bg-primary text-primary-foreground border-primary" : "bg-muted/50 border-card-border text-foreground"}`}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-muted-foreground block mb-1">هل عليك ديون مرتفعة؟</label>
                <div className="grid grid-cols-2 gap-2">
                  {[{ label: "نعم", val: "yes" }, { label: "لا", val: "no" }].map(opt => (
                    <button key={opt.val} onClick={() => setPlan({ ...plan, debts: opt.val })}
                      className={`text-sm font-medium py-2.5 rounded-xl border transition-all ${plan.debts === opt.val ? "bg-primary text-primary-foreground border-primary" : "bg-muted/50 border-card-border text-foreground"}`}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {planResult && (
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
                  <p className="text-xs text-blue-800 leading-relaxed">💡 {planResult}</p>
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    <Link href="/invest/stocks"><button className="text-[10px] font-medium bg-white border border-blue-200 rounded-xl p-2 text-blue-800">تعلم أكثر</button></Link>
                    <button onClick={() => setCompareOpen(true)} className="text-[10px] font-medium bg-white border border-blue-200 rounded-xl p-2 text-blue-800">قارن الخيارات</button>
                    <a href="https://aseel.com.sa" target="_blank" rel="noopener noreferrer" className="text-[10px] font-medium bg-white border border-blue-200 rounded-xl p-2 text-blue-800 text-center">الموقع الرسمي</a>
                  </div>
                </div>
              )}

              <button onClick={handlePlanSubmit} className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-2xl text-sm">
                اعرض التوجيه التعليمي
              </button>
            </div>
          )}
        </section>

        {/* ── Mini Lessons ─────────────────────────────────────────────── */}
        <section>
          <h2 className="text-base font-bold text-foreground mb-3 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" />
            تعلم قبل أن تستثمر
          </h2>
          <div className="space-y-2">
            {MINI_LESSONS.map((lesson, i) => (
              <div key={i} className="bg-card border border-card-border rounded-2xl p-4 flex items-start gap-3">
                <span className="text-xl shrink-0">{lesson.emoji}</span>
                <div>
                  <p className="font-bold text-xs text-foreground mb-1">{lesson.title}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{lesson.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Fraud Warning ─────────────────────────────────────────────── */}
        <section className="bg-red-50 border border-red-200 rounded-2xl overflow-hidden">
          <button className="w-full flex items-center justify-between px-4 py-4" onClick={() => setFraudOpen(v => !v)}>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span className="font-bold text-sm text-red-800">انتبه قبل أن تستثمر</span>
            </div>
            {fraudOpen ? <ChevronUp className="w-4 h-4 text-red-600" /> : <ChevronDown className="w-4 h-4 text-red-600" />}
          </button>
          {fraudOpen && (
            <div className="px-4 pb-4 border-t border-red-200 pt-3 space-y-2.5">
              {FRAUD_TIPS.map((tip, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-red-500 shrink-0 mt-0.5">⚠️</span>
                  <p className="text-xs text-red-800">{tip}</p>
                </div>
              ))}
              <div className="bg-white/60 border border-red-200 rounded-xl p-3 mt-2">
                <p className="text-xs text-red-800 font-medium">💬 تقول هللة:</p>
                <p className="text-xs text-red-700 mt-1 leading-relaxed">
                  "الفرصة الحقيقية لا تحتاج إلى وعود خيالية أو ضغط واستعجال."
                </p>
              </div>
            </div>
          )}
        </section>

        {/* ── Saved List ───────────────────────────────────────────────── */}
        {saved.length > 0 && (
          <section className="bg-card border border-card-border rounded-2xl overflow-hidden">
            <button className="w-full flex items-center justify-between px-4 py-4" onClick={() => setSavedOpen(v => !v)}>
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                <span className="font-bold text-sm text-foreground">قائمتي الاستثمارية ({saved.length})</span>
              </div>
              {savedOpen ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
            </button>
            {savedOpen && (
              <div className="px-4 pb-4 border-t border-card-border/50 pt-3 space-y-2">
                <p className="text-xs text-muted-foreground mb-2">الحفظ للاطلاع والمقارنة فقط — ولا يعني تنفيذ استثمار.</p>
                {investmentTypes.filter(t => saved.includes(t.id)).map(t => (
                  <div key={t.id} className={`flex items-center gap-3 rounded-xl p-3 ${t.bg} border ${t.accent}`}>
                    <span className="text-xl">{t.emoji}</span>
                    <div className="flex-1">
                      <p className={`font-bold text-xs ${t.color}`}>{t.name}</p>
                      <p className="text-[10px] text-muted-foreground">{t.risk}</p>
                    </div>
                    <Link href={`/invest/${t.id}`}>
                      <ChevronLeft className="w-4 h-4 text-muted-foreground" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ── Closing Halla Message ─────────────────────────────────────── */}
        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5 text-center">
          <div className="text-2xl mb-2">💬</div>
          <p className="text-sm font-bold text-primary mb-1">تقول هللة:</p>
          <p className="text-sm text-foreground leading-relaxed italic">
            "لا تبدأ بالسؤال: كم سأربح؟<br />
            ابدأ بالسؤال: هل فهمت المخاطر، والرسوم، والمدة؟"
          </p>
          <button
            onClick={() => { setQuizOpen(true); setQuizStep(0); setAnswers(Array(QUIZ_STEPS.length).fill(null)); setQuizDone(false); }}
            className="mt-4 w-full bg-primary text-primary-foreground font-bold py-3 rounded-2xl text-sm"
          >
            🚀 ابدأ رحلتي التعليمية
          </button>
        </div>

        {/* ── Legal Disclaimer ─────────────────────────────────────────── */}
        <div className="bg-muted/60 rounded-2xl p-4">
          <div className="flex items-start gap-2">
            <Shield className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              المحتوى المعروض في تطبيق هللة تعليمي وتوعوي فقط، ولا يمثّل توصية استثمارية أو استشارة مالية.
              الاستثمار يتضمن مخاطر، وقد تنخفض قيمة الاستثمار أو تُفقد بعض الأموال.
              تحقّق من ترخيص الجهة واقرأ الشروط والرسوم قبل اتخاذ أي قرار.
            </p>
          </div>
        </div>

        <div className="pb-4" />
      </div>
    </div>
  );
}

/* ── Risk dots indicator ─────────────────────────────────────────────── */
function RiskDots({ risk }: { risk: string }) {
  const filled = risk.includes("مرتفع") ? 3 : risk.includes("متوسط") ? 2 : 1;
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3].map(i => (
        <div key={i} className={`w-2 h-2 rounded-full ${i <= filled ? (filled === 3 ? "bg-red-400" : filled === 2 ? "bg-amber-400" : "bg-green-400") : "bg-muted-foreground/20"}`} />
      ))}
    </div>
  );
}
