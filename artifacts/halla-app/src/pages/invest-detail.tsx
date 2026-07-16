import { useState } from "react";
import { useParams, Link } from "wouter";
import { ArrowRight, Shield, AlertTriangle, Check, X, ChevronDown, ChevronUp, ExternalLink, Heart, HelpCircle } from "lucide-react";
import { HallaMascot } from "@/components/HallaMascot";
import { investmentTypes } from "@/data/investmentTypes";
import { platforms } from "@/data/platforms";
import { ExternalLinkModal } from "@/components/ExternalLinkModal";

export default function InvestDetail() {
  const params = useParams<{ id: string }>();
  const type = investmentTypes.find(t => t.id === params.id);

  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [riskInfoOpen, setRiskInfoOpen] = useState(false);
  const [externalLink, setExternalLink] = useState<{ url: string; name: string } | null>(null);
  const [saved, setSaved] = useState(false);

  if (!type) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6" dir="rtl">
        <div className="text-center">
          <p className="text-4xl mb-4">❓</p>
          <p className="text-foreground font-bold mb-4">لم يُعثر على نوع الاستثمار</p>
          <Link href="/investments"><button className="bg-primary text-primary-foreground px-6 py-3 rounded-2xl font-bold">عودة</button></Link>
        </div>
      </div>
    );
  }

  const typePlatforms = platforms.filter(p => p.isActive && type.platformIds.includes(p.id));
  const isCorrect = quizAnswer === type.quizQuestion.correctIndex;

  return (
    <div className="min-h-screen bg-background" dir="rtl">

      {/* External Link Modal */}
      {externalLink && (
        <ExternalLinkModal url={externalLink.url} platformName={externalLink.name} onClose={() => setExternalLink(null)} />
      )}

      {/* Risk Info Modal */}
      {riskInfoOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" dir="rtl">
          <div className="absolute inset-0 bg-black/50" onClick={() => setRiskInfoOpen(false)} />
          <div className="relative w-full max-w-md bg-card rounded-t-3xl p-6 shadow-2xl">
            <button onClick={() => setRiskInfoOpen(false)} className="absolute top-4 left-4 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-bold text-lg text-foreground mb-4">ماذا يعني مستوى المخاطرة؟</h3>
            <div className="space-y-3">
              {[
                { level: "منخفض", dots: 1, color: "text-green-700 bg-green-50 border-green-200", desc: "تقلبات أقل عادةً، لكن العائد المحتمل قد يكون أقل." },
                { level: "متوسط", dots: 2, color: "text-amber-700 bg-amber-50 border-amber-200", desc: "توازن نسبي بين المخاطرة والعائد." },
                { level: "مرتفع", dots: 3, color: "text-red-700 bg-red-50 border-red-200", desc: "تقلبات وخسائر محتملة أكبر مقابل فرص نمو أعلى." },
              ].map(r => (
                <div key={r.level} className={`rounded-2xl border p-4 ${r.color}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex gap-1">
                      {[1,2,3].map(i => <div key={i} className={`w-3 h-3 rounded-full ${i <= r.dots ? (r.dots===3?"bg-red-400":r.dots===2?"bg-amber-400":"bg-green-400"):"bg-black/10"}`}/>)}
                    </div>
                    <span className="font-bold text-sm">{r.level}</span>
                  </div>
                  <p className="text-xs leading-relaxed">{r.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <div className={`${type.bg} border-b ${type.accent} px-5 pt-14 pb-6`}>
        <div className="flex items-center justify-between mb-2">
          <Link href="/investments">
            <button className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              <ArrowRight className="w-4 h-4" /> عودة
            </button>
          </Link>
          <button onClick={() => setSaved(v => !v)} className="flex items-center gap-1 text-sm text-muted-foreground">
            <Heart className={`w-5 h-5 ${saved ? "fill-red-500 text-red-500" : ""}`} />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="text-4xl mb-2">{type.emoji}</div>
            <h1 className={`text-2xl font-bold mb-1 ${type.color}`}>{type.name}</h1>
            <p className="text-sm text-muted-foreground">{type.tagline}</p>
          </div>
          <HallaMascot size="w-24 h-24" />
        </div>

        {/* Risk badge */}
        <div className="flex items-center gap-2 mt-3">
          <div className="flex gap-1">
            {[1,2,3].map(i => {
              const filled = type.risk.includes("مرتفع") ? 3 : type.risk.includes("متوسط") ? 2 : 1;
              return <div key={i} className={`w-3 h-3 rounded-full ${i <= filled ? (filled===3?"bg-red-400":filled===2?"bg-amber-400":"bg-green-400"):"bg-black/10"}`}/>;
            })}
          </div>
          <span className="text-sm font-bold text-foreground">{type.risk}</span>
          <button onClick={() => setRiskInfoOpen(true)} className="flex items-center gap-1 text-xs text-primary">
            <HelpCircle className="w-3.5 h-3.5" /> ماذا يعني؟
          </button>
        </div>
      </div>

      <div className="px-4 py-5 space-y-5">

        {/* ── Halla Message ──────────────────────────────────────────────── */}
        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4">
          <p className="text-xs text-primary font-bold mb-1">💬 تقول هللة:</p>
          <p className="text-sm text-foreground leading-relaxed italic">{type.hallaMessage}</p>
        </div>

        {/* ── Info grid ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "المدة المناسبة", value: type.duration, icon: "⏱️" },
            { label: "الحد الأدنى", value: type.minInvestment, icon: "💰" },
            { label: "السيولة", value: type.liquidity, icon: "💧" },
            { label: "مناسب لمستوى", value: type.experience, icon: "🎓" },
          ].map(item => (
            <div key={item.label} className="bg-card border border-card-border rounded-2xl p-3.5">
              <p className="text-lg mb-1">{item.icon}</p>
              <p className="text-[10px] text-muted-foreground mb-0.5">{item.label}</p>
              <p className="text-xs font-bold text-foreground">{item.value}</p>
            </div>
          ))}
        </div>

        {/* ── How It Works ───────────────────────────────────────────────── */}
        <div className="bg-card border border-card-border rounded-2xl p-4">
          <h2 className="font-bold text-sm text-foreground mb-2 flex items-center gap-2">⚙️ كيف يعمل؟</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">{type.howItWorks}</p>
        </div>

        {/* ── Advantages ─────────────────────────────────────────────────── */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
          <h2 className="font-bold text-sm text-emerald-800 mb-3 flex items-center gap-2">
            <Check className="w-4 h-4" /> المميزات
          </h2>
          <div className="space-y-2">
            {type.advantages.map((adv, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="w-4 h-4 rounded-full bg-emerald-200 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-2.5 h-2.5 text-emerald-700" />
                </div>
                <p className="text-xs text-emerald-800">{adv}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Risks ──────────────────────────────────────────────────────── */}
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
          <h2 className="font-bold text-sm text-red-800 mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> المخاطر
          </h2>
          <div className="space-y-2">
            {type.risks.map((risk, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="w-4 h-4 rounded-full bg-red-200 flex items-center justify-center shrink-0 mt-0.5">
                  <AlertTriangle className="w-2.5 h-2.5 text-red-700" />
                </div>
                <p className="text-xs text-red-800">{risk}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Fees ───────────────────────────────────────────────────────── */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <h2 className="font-bold text-sm text-amber-800 mb-2">💸 الرسوم المحتملة</h2>
          <p className="text-xs text-amber-700 leading-relaxed">{type.fees}</p>
        </div>

        {/* ── Suitable for ───────────────────────────────────────────────── */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
          <h2 className="font-bold text-sm text-blue-800 mb-2">👤 لمن يناسب؟</h2>
          <p className="text-xs text-blue-700 leading-relaxed">{type.suitableFor}</p>
        </div>

        {/* ── Example ────────────────────────────────────────────────────── */}
        <div className="bg-card border border-card-border rounded-2xl p-4">
          <h2 className="font-bold text-sm text-foreground mb-2">📖 مثال تعليمي</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">{type.example}</p>
          <p className="text-[10px] text-muted-foreground/70 mt-2 italic">⚠️ الأمثلة افتراضية ولا تمثّل وعداً بالأرباح.</p>
        </div>

        {/* ── Glossary ───────────────────────────────────────────────────── */}
        <div className="bg-card border border-card-border rounded-2xl overflow-hidden">
          <button className="w-full flex items-center justify-between px-4 py-4" onClick={() => setGlossaryOpen(v => !v)}>
            <div className="flex items-center gap-2">
              <span className="text-base">📚</span>
              <span className="font-bold text-sm text-foreground">المصطلحات المهمة</span>
            </div>
            {glossaryOpen ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
          </button>
          {glossaryOpen && (
            <div className="px-4 pb-4 border-t border-card-border/50 pt-3 space-y-3">
              {type.glossary.map(item => (
                <div key={item.term}>
                  <span className={`font-bold text-xs ${type.color}`}>{item.term}: </span>
                  <span className="text-xs text-muted-foreground">{item.definition}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Quiz ───────────────────────────────────────────────────────── */}
        <div className="bg-card border border-card-border rounded-2xl p-4">
          <h2 className="font-bold text-sm text-foreground mb-3 flex items-center gap-2">
            🧠 سؤال للتأكد من الفهم
          </h2>
          <p className="text-sm text-foreground mb-4 leading-snug">{type.quizQuestion.question}</p>
          <div className="space-y-2">
            {type.quizQuestion.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => setQuizAnswer(i)}
                className={`w-full text-right text-xs font-medium py-3 px-4 rounded-xl border transition-all ${
                  quizAnswer === null ? "bg-muted/50 border-card-border hover:border-primary hover:bg-primary/5"
                  : quizAnswer === i
                    ? i === type.quizQuestion.correctIndex
                      ? "bg-emerald-100 border-emerald-400 text-emerald-800"
                      : "bg-red-100 border-red-400 text-red-800"
                    : i === type.quizQuestion.correctIndex && quizAnswer !== null
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                      : "bg-muted/30 border-card-border text-muted-foreground"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {quizAnswer !== null && (
            <div className={`mt-3 rounded-xl p-3 ${isCorrect ? "bg-emerald-50 border border-emerald-200" : "bg-red-50 border border-red-200"}`}>
              <p className={`text-xs font-bold mb-1 ${isCorrect ? "text-emerald-700" : "text-red-700"}`}>
                {isCorrect ? "✅ إجابة صحيحة!" : "❌ ليست الإجابة الصحيحة"}
              </p>
              <p className={`text-xs leading-relaxed ${isCorrect ? "text-emerald-700" : "text-red-700"}`}>
                {type.quizQuestion.explanation}
              </p>
            </div>
          )}
        </div>

        {/* ── Platforms ──────────────────────────────────────────────────── */}
        {typePlatforms.length > 0 && (
          <section>
            <h2 className="font-bold text-sm text-foreground mb-3 flex items-center gap-2">
              🏦 منصات يمكن استكشافها
            </h2>
            <div className="space-y-3">
              {typePlatforms.map(p => (
                <div key={p.id} className="bg-card border border-card-border rounded-2xl p-4 shadow-sm">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-11 h-11 bg-muted rounded-xl flex items-center justify-center text-2xl shrink-0">{p.logo}</div>
                    <div className="flex-1">
                      <h3 className="font-bold text-sm text-foreground">{p.platformName}</h3>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Shield className="w-3 h-3 text-green-600" />
                        <span className="text-[10px] text-green-700">{p.regulatedStatus}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2 leading-relaxed">{p.description}</p>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {p.investmentTypes.map(it => (
                      <span key={it} className="text-[10px] bg-muted px-2 py-0.5 rounded-full text-muted-foreground">{it}</span>
                    ))}
                  </div>
                  <p className="text-[10px] text-amber-700 mb-3">⚠️ تحقق من الرسوم والشروط</p>
                  <button
                    onClick={() => setExternalLink({ url: p.officialUrl, name: p.platformName })}
                    className="w-full flex items-center justify-center gap-2 bg-primary/10 text-primary border border-primary/30 font-bold py-2.5 rounded-xl text-xs hover:bg-primary/20 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    الانتقال إلى المنصة الرسمية
                  </button>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground text-center mt-3 px-2 leading-relaxed">
              يعرض تطبيق هللة هذه المنصات لأغراض التعريف فقط، ولا يعني ظهورها توصية باستخدامها أو ضماناً لأدائها.
            </p>
          </section>
        )}

        {/* ── Legal ──────────────────────────────────────────────────────── */}
        <div className="bg-muted/60 rounded-2xl p-4">
          <div className="flex items-start gap-2">
            <Shield className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              الاستثمار قد يساعد أموالك على النمو، لكنه لا يضمن الربح، وقد ترتفع قيمة الاستثمار أو تنخفض.
              المحتوى المعروض تعليمي وتوعوي فقط.
            </p>
          </div>
        </div>

        <div className="pb-6" />
      </div>
    </div>
  );
}
