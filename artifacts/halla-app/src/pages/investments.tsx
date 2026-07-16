import { ExternalLink, TrendingUp, Shield, Coins, Building2, ChevronLeft } from "lucide-react";

type RiskLevel = "منخفض" | "متوسط" | "مرتفع";
type Category = "صكوك" | "أسهم" | "ذهب" | "عقار" | "صناديق" | "تمويل";

interface Platform {
  name: string;
  nameEn: string;
  tagline: string;
  description: string;
  category: Category;
  risk: RiskLevel;
  minInvestment: string;
  color: string;
  bg: string;
  emoji: string;
  url: string;
  features: string[];
  regulated: boolean;
}

const platforms: Platform[] = [
  {
    name: "أصيل",
    nameEn: "Aseel",
    tagline: "استثمر في صناديق برسوم صفرية",
    description: "منصة استثمار آلي سعودية تديرها شركة رياض كابيتال، تتيح الاستثمار في صناديق متنوعة بأقل من 100 ريال.",
    category: "صناديق",
    risk: "متوسط",
    minInvestment: "100 ريال",
    color: "text-emerald-700",
    bg: "bg-emerald-50 border-emerald-200",
    emoji: "🌱",
    url: "https://aseel.com.sa",
    features: ["بدون رسوم إدارة", "تنويع تلقائي", "سحب مرن"],
    regulated: true,
  },
  {
    name: "دينار",
    nameEn: "Dinar",
    tagline: "استثمر في الذهب بالريال",
    description: "منصة سعودية لشراء الذهب الحقيقي رقمياً وتخزينه بأمان، مرخّصة من ساما.",
    category: "ذهب",
    risk: "متوسط",
    minInvestment: "50 ريال",
    color: "text-amber-700",
    bg: "bg-amber-50 border-amber-200",
    emoji: "🥇",
    url: "https://dinar.com.sa",
    features: ["ذهب حقيقي مُخزّن", "مرخّصة من ساما", "بيع وشراء لحظي"],
    regulated: true,
  },
  {
    name: "صكوك",
    nameEn: "Sukuk",
    tagline: "استثمار إسلامي بعوائد ثابتة",
    description: "منصة لتداول الصكوك الحكومية والشركات السعودية، وسيلة دخل ثابت متوافقة مع الشريعة الإسلامية.",
    category: "صكوك",
    risk: "منخفض",
    minInvestment: "1,000 ريال",
    color: "text-teal-700",
    bg: "bg-teal-50 border-teal-200",
    emoji: "📜",
    url: "https://www.sca.gov.sa",
    features: ["عوائد شبه ثابتة", "متوافق مع الشريعة", "مضمون جزئياً"],
    regulated: true,
  },
  {
    name: "تمرة",
    nameEn: "Tamara",
    tagline: "تمويل ذكي بلا فوائد",
    description: "منصة تمويل شراء سعودية تتيح التقسيط بلا فوائد على آلاف المتاجر، مرخّصة من ساما.",
    category: "تمويل",
    risk: "منخفض",
    minInvestment: "مجاناً",
    color: "text-purple-700",
    bg: "bg-purple-50 border-purple-200",
    emoji: "🛍️",
    url: "https://tamara.co",
    features: ["بلا فوائد", "+2000 متجر", "تقسيط 3 أشهر"],
    regulated: true,
  },
  {
    name: "منصة تداول",
    nameEn: "Tadawul",
    tagline: "البورصة السعودية الرسمية",
    description: "تطبيق تداول الرسمي لبورصة الأوراق المالية السعودية (تداول). شراء وبيع أسهم شركات مدرجة في سوق المال.",
    category: "أسهم",
    risk: "مرتفع",
    minInvestment: "حسب السهم",
    color: "text-blue-700",
    bg: "bg-blue-50 border-blue-200",
    emoji: "📈",
    url: "https://www.saudiexchange.sa",
    features: ["أسهم محلية وعالمية", "اكتتابات مباشرة", "بيانات لحظية"],
    regulated: true,
  },
  {
    name: "منصة إتقان",
    nameEn: "Itqan",
    tagline: "استثمار عقاري جماعي",
    description: "منصة تمويل جماعي عقاري سعودية تتيح المشاركة في المشاريع العقارية بمبالغ صغيرة.",
    category: "عقار",
    risk: "متوسط",
    minInvestment: "500 ريال",
    color: "text-rose-700",
    bg: "bg-rose-50 border-rose-200",
    emoji: "🏢",
    url: "https://itqan.com.sa",
    features: ["عقارات سعودية", "تمويل جماعي", "عوائد إيجارية"],
    regulated: true,
  },
];

const riskColor: Record<RiskLevel, string> = {
  "منخفض":  "bg-green-100 text-green-700",
  "متوسط":  "bg-amber-100 text-amber-700",
  "مرتفع":  "bg-red-100 text-red-700",
};

const categoryIcon: Record<Category, typeof TrendingUp> = {
  صكوك:   Shield,
  أسهم:   TrendingUp,
  ذهب:    Coins,
  عقار:   Building2,
  صناديق: TrendingUp,
  تمويل:  Coins,
};

export default function Investments() {
  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <div className="bg-primary px-6 pt-12 pb-8 rounded-b-[2rem] text-primary-foreground shadow-sm">
        <h1 className="text-2xl font-bold mb-1">المنصات الاستثمارية 📊</h1>
        <p className="text-primary-foreground/80 text-sm">منصات موثوقة ومرخّصة في السعودية</p>
      </div>

      <div className="px-4 py-6 space-y-4">

        {/* Disclaimer */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 items-start">
          <span className="text-xl shrink-0">⚠️</span>
          <p className="text-xs text-amber-800 leading-relaxed">
            هذه المنصات للتوعية فقط. الاستثمار ينطوي على مخاطر — تحقّق دائماً من ترخيص المنصة قبل الاستثمار.
          </p>
        </div>

        {/* Platform Cards */}
        {platforms.map((p) => {
          const Icon = categoryIcon[p.category];
          return (
            <div
              key={p.nameEn}
              className={`rounded-2xl border p-5 shadow-sm ${p.bg}`}
            >
              {/* Top row */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-2xl border border-white/60">
                    {p.emoji}
                  </div>
                  <div>
                    <h3 className={`font-bold text-base ${p.color}`}>{p.name}</h3>
                    <span className="text-xs text-muted-foreground">{p.nameEn}</span>
                  </div>
                </div>
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${riskColor[p.risk]}`}>
                  {p.risk}
                </span>
              </div>

              {/* Tagline */}
              <p className="text-xs font-semibold text-foreground mb-1">{p.tagline}</p>
              <p className="text-xs text-muted-foreground leading-relaxed mb-4">{p.description}</p>

              {/* Info row */}
              <div className="flex items-center gap-4 mb-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Icon className="w-3.5 h-3.5" />
                  <span>{p.category}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span>الحد الأدنى:</span>
                  <span className={`font-bold ${p.color}`}>{p.minInvestment}</span>
                </div>
                {p.regulated && (
                  <div className="flex items-center gap-1 text-green-700">
                    <Shield className="w-3.5 h-3.5" />
                    <span>مرخّصة</span>
                  </div>
                )}
              </div>

              {/* Features */}
              <div className="flex flex-wrap gap-2 mb-4">
                {p.features.map((f) => (
                  <span key={f} className="text-[11px] bg-white/70 border border-white/80 px-2.5 py-1 rounded-full text-muted-foreground">
                    {f}
                  </span>
                ))}
              </div>

              {/* CTA */}
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-white/70 border border-white/80 text-sm font-bold ${p.color} hover:bg-white transition-colors`}
              >
                <ExternalLink className="w-4 h-4" />
                زيارة المنصة
              </a>
            </div>
          );
        })}

        <div className="text-center pt-2 pb-4">
          <p className="text-[11px] text-muted-foreground">
            جميع المنصات مرخّصة من هيئة السوق المالية (CMA) أو ساما
          </p>
        </div>
      </div>
    </div>
  );
}
