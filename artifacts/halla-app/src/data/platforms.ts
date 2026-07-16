export interface Platform {
  id: string;
  platformName: string;
  logo: string; // emoji used as logo placeholder
  description: string;
  investmentTypes: string[];
  officialUrl: string;
  regulatedStatus: "مرخّصة من هيئة السوق المالية" | "مرخّصة من ساما" | "مرخّصة من هيئة السوق المالية وساما";
  regulator: string;
  lastVerifiedDate: string;
  isActive: boolean;
  minInvestment: string;
  features: string[];
}

export const platforms: Platform[] = [
  {
    id: "tadawul",
    platformName: "تداول (Tadawul)",
    logo: "📊",
    description: "البورصة السعودية الرسمية. تتيح شراء وبيع الأسهم السعودية والصكوك والاكتتابات.",
    investmentTypes: ["أسهم سعودية", "صكوك", "صناديق"],
    officialUrl: "https://www.saudiexchange.sa",
    regulatedStatus: "مرخّصة من هيئة السوق المالية",
    regulator: "هيئة السوق المالية (CMA)",
    lastVerifiedDate: "2025-01-01",
    isActive: true,
    minInvestment: "حسب سعر السهم",
    features: ["بيانات لحظية", "اكتتابات مباشرة", "محفظة الأوراق المالية"],
  },
  {
    id: "aseel",
    platformName: "أصيل (Aseel)",
    logo: "🌱",
    description: "منصة استثمار آلي سعودية تديرها رياض كابيتال. تتيح الاستثمار في صناديق متنوعة بمبالغ صغيرة.",
    investmentTypes: ["صناديق استثمارية", "محافظ ذكية"],
    officialUrl: "https://aseel.com.sa",
    regulatedStatus: "مرخّصة من هيئة السوق المالية",
    regulator: "هيئة السوق المالية (CMA)",
    lastVerifiedDate: "2025-01-01",
    isActive: true,
    minInvestment: "100 ريال",
    features: ["بدون رسوم إدارة", "سحب مرن", "واجهة بسيطة"],
  },
  {
    id: "aljazira",
    platformName: "بنك الجزيرة كابيتال",
    logo: "🏦",
    description: "منصة تداول الأسهم والصناديق الاستثمارية من بنك الجزيرة.",
    investmentTypes: ["أسهم", "صناديق", "صكوك"],
    officialUrl: "https://www.aljazira.com",
    regulatedStatus: "مرخّصة من هيئة السوق المالية",
    regulator: "هيئة السوق المالية (CMA)",
    lastVerifiedDate: "2025-01-01",
    isActive: true,
    minInvestment: "يختلف حسب الخدمة",
    features: ["تداول الأسهم", "الاكتتابات", "صناديق متنوعة"],
  },
  {
    id: "riyad_capital",
    platformName: "رياض كابيتال",
    logo: "💼",
    description: "منصة متكاملة لتداول الأسهم المحلية والعالمية والصكوك والصناديق الاستثمارية.",
    investmentTypes: ["أسهم محلية وعالمية", "صكوك", "صناديق", "محافظ ذكية"],
    officialUrl: "https://riyadcapital.com",
    regulatedStatus: "مرخّصة من هيئة السوق المالية",
    regulator: "هيئة السوق المالية (CMA)",
    lastVerifiedDate: "2025-01-01",
    isActive: true,
    minInvestment: "يختلف حسب الخدمة",
    features: ["محفظة استثمارية متكاملة", "تقارير تحليلية", "استثمار عالمي"],
  },
  {
    id: "manafa",
    platformName: "منافع (Manafa)",
    logo: "🤝",
    description: "منصة تمويل جماعي قائم على الدين مرخّصة من هيئة السوق المالية.",
    investmentTypes: ["تمويل جماعي"],
    officialUrl: "https://www.manafa.com.sa",
    regulatedStatus: "مرخّصة من هيئة السوق المالية",
    regulator: "هيئة السوق المالية (CMA)",
    lastVerifiedDate: "2025-01-01",
    isActive: true,
    minInvestment: "يختلف حسب الفرصة",
    features: ["فرص تمويل جماعي", "متنوعة القطاعات", "تقارير دورية"],
  },
  {
    id: "scopeer",
    platformName: "سكوبير (Scopeer)",
    logo: "🔭",
    description: "منصة تمويل جماعي لحقوق الملكية مرخّصة من هيئة السوق المالية للاستثمار في الشركات الناشئة.",
    investmentTypes: ["تمويل جماعي", "شركات ناشئة"],
    officialUrl: "https://scopeer.com",
    regulatedStatus: "مرخّصة من هيئة السوق المالية",
    regulator: "هيئة السوق المالية (CMA)",
    lastVerifiedDate: "2025-01-01",
    isActive: true,
    minInvestment: "يختلف حسب الفرصة",
    features: ["شركات ناشئة سعودية", "تقارير شفافة", "فريق مرخّص"],
  },
  {
    id: "stashaway",
    platformName: "ستاشاواي (StashAway)",
    logo: "🌐",
    description: "منصة محافظ ذكية تقدم استثماراً آلياً في الأسواق العالمية.",
    investmentTypes: ["محافظ ذكية", "استثمار عالمي"],
    officialUrl: "https://www.stashaway.com.sa",
    regulatedStatus: "مرخّصة من هيئة السوق المالية",
    regulator: "هيئة السوق المالية (CMA)",
    lastVerifiedDate: "2025-01-01",
    isActive: true,
    minInvestment: "يختلف",
    features: ["محافظ متنوعة عالمياً", "إعادة موازنة تلقائية", "واجهة عربية"],
  },
];
