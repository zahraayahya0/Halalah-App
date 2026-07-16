import { db } from "@workspace/db";
import { episodesTable } from "@workspace/db";

const episodes = [
  {
    title: "أين يذهب مصروفي اليومي؟",
    description: "اكتشف كيف تتراكم المصروفات الصغيرة يوميًا وتأثيرها على ميزانيتك الشهرية.",
    duration: 5,
    level: "مبتدئ",
    points: 50,
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    thumbnailUrl: null,
    color: "#3B8C6E",
    icon: "💸",
    order: 1,
    quizQuestion: "ما هي أفضل طريقة لفهم مصروفاتك اليومية؟",
    quizOptions: JSON.stringify(["تسجيل كل مصروف في دفتر أو تطبيق", "الادخار بدون متابعة المصروف", "تجنب الإنفاق تمامًا"]),
    quizCorrectIndex: 0,
    quizExplanation: "تسجيل المصروفات يعطيك وضوحًا تامًا عن أين تذهب أموالك ويساعدك على اتخاذ قرارات أفضل.",
    quizSuccessMessage: "ممتاز! تتبع مصروفاتك هو المفتاح الأول للوعي المالي 🔑",
  },
  {
    title: "الفرق بين الحاجة والرغبة",
    description: "تعلّم كيف تميز بين ما تحتاجه فعلًا وما تريده، وأثر ذلك على قراراتك المالية.",
    duration: 4,
    level: "مبتدئ",
    points: 50,
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    thumbnailUrl: null,
    color: "#F59E0B",
    icon: "🧠",
    order: 2,
    quizQuestion: "الطعام والمسكن والدواء تُصنَّف كـ...؟",
    quizOptions: JSON.stringify(["رغبات يمكن الاستغناء عنها", "حاجات أساسية لا غنى عنها", "كماليات للرفاهية"]),
    quizCorrectIndex: 1,
    quizExplanation: "الحاجات هي الأساسيات الضرورية للمعيشة، بينما الرغبات هي ما يضيف راحة أو متعة.",
    quizSuccessMessage: "رائع! هذا التمييز سيساعدك على ترتيب أولوياتك المالية بشكل صحيح 🎯",
  },
  {
    title: "كيف أوفر 10 ريالات يوميًا؟",
    description: "اكتشف قوة التوفير اليومي الصغير وكيف يتحول إلى ثروة حقيقية مع مرور الوقت.",
    duration: 6,
    level: "مبتدئ",
    points: 75,
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    thumbnailUrl: null,
    color: "#10B981",
    icon: "🪙",
    order: 3,
    quizQuestion: "كم ريالًا ستوفر في سنة كاملة إذا وفّرت 10 ريالات يوميًا؟",
    quizOptions: JSON.stringify(["1,000 ريال", "3,650 ريال", "5,000 ريال"]),
    quizCorrectIndex: 1,
    quizExplanation: "10 ريال × 365 يوم = 3,650 ريال. القوة تكمن في الاستمرارية وليس في الكميات الكبيرة!",
    quizSuccessMessage: "حسبتها صح! التوفير الصغير المنتظم يصنع فرقًا كبيرًا 💰",
  },
  {
    title: "الفرق بين الادخار والاستثمار",
    description: "اعرف متى تدخر ومتى تستثمر، وكيف تختار الأنسب لوضعك المالي.",
    duration: 7,
    level: "متوسط",
    points: 100,
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    thumbnailUrl: null,
    color: "#6366F1",
    icon: "📈",
    order: 4,
    quizQuestion: "ما الفرق الأساسي بين الادخار والاستثمار؟",
    quizOptions: JSON.stringify(["لا يوجد فرق بينهما", "الادخار أأمن وأقل عائدًا، الاستثمار أعلى مخاطرة وأعلى عائدًا", "الاستثمار دائمًا أفضل من الادخار"]),
    quizCorrectIndex: 1,
    quizExplanation: "الادخار يحفظ أموالك بأمان مع عائد محدود، بينما الاستثمار يزيد أموالك مع درجة من المخاطرة.",
    quizSuccessMessage: "ممتاز! الآن تعرف متى تدخر ومتى تستثمر 🧩",
  },
  {
    title: "خطوات البداية في الاستثمار",
    description: "دليل عملي للمبتدئين: كيف تبدأ رحلة الاستثمار بخطوات آمنة وواضحة.",
    duration: 8,
    level: "متوسط",
    points: 150,
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
    thumbnailUrl: null,
    color: "#EF4444",
    icon: "🚀",
    order: 5,
    quizQuestion: "ما أول خطوة يجب القيام بها قبل البدء في الاستثمار؟",
    quizOptions: JSON.stringify(["شراء الأسهم فورًا للاستفادة من السوق", "بناء صندوق طوارئ يكفي 3-6 أشهر", "الاقتراض لزيادة رأس المال"]),
    quizCorrectIndex: 1,
    quizExplanation: "صندوق الطوارئ يحميك من الاضطرار لبيع استثماراتك في وقت خسارة عند الحاجة للسيولة.",
    quizSuccessMessage: "بداية صحيحة! صندوق الطوارئ هو أساس الاستثمار الآمن 🛡️",
  },
];

async function main() {
  console.log("🎬 Seeding episodes...");
  
  // Clear existing episodes
  await db.delete(episodesTable);
  
  for (const ep of episodes) {
    await db.insert(episodesTable).values(ep);
    console.log(`  ✓ ${ep.title}`);
  }
  
  console.log("✅ Episodes seeded successfully!");
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
