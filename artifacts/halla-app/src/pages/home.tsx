import { useState, useRef } from 'react';
import { Link } from 'wouter';
import { useGetDashboard, useGetDailyTip, useListChallenges } from '@workspace/api-client-react';
import { useAuth } from '@/context/AuthContext';
import { HallaMascot } from '@/components/HallaMascot';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowUpRight, ArrowDownRight, Target, ChevronLeft, Wallet, BookOpen, Trophy, MessageCircle, Play, Pause, Volume2, VolumeX, TrendingUp, TrendingDown, Minus, X } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import promoVideo from '@assets/gemini_generated_video_11AE3678_1784217803527.MP4';

export default function Home() {
  const { user } = useAuth();
  const { data: dashboard, isLoading: dashLoading } = useGetDashboard();
  const { data: tip } = useGetDailyTip();
  const { data: challenges } = useListChallenges();

  const [showTipBubble, setShowTipBubble] = useState(true);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoPlaying) { videoRef.current.pause(); setVideoPlaying(false); }
    else { videoRef.current.play(); setVideoPlaying(true); }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !videoMuted;
    setVideoMuted(v => !v);
  };

  const activeChallenge = challenges?.find(c => c.status === 'active') || challenges?.[0];

  if (dashLoading) {
    return (
      <div className="flex h-full min-h-[80vh] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <div className="bg-primary px-6 pt-12 pb-6 rounded-b-[2rem] text-primary-foreground shadow-sm">
        <div className="flex items-center justify-between gap-3">
          {/* Greeting */}
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold mb-1">أهلاً{user?.name ? `، ${user.name.split(' ')[0]}` : ' بك'} 👋</h1>
            <p className="text-primary-foreground/80 text-sm">كيف حال أموالك اليوم؟</p>

            {/* Speech bubble tip */}
            {tip && showTipBubble && (
              <div className="halla-bubble mt-3 relative bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl rounded-tr-sm px-3 py-2 max-w-[200px]">
                <p className="text-[11px] text-primary-foreground leading-relaxed">{tip.content}</p>
              </div>
            )}

            {tip && (
              <button
                onClick={() => setShowTipBubble(v => !v)}
                className="mt-2 flex items-center gap-1 text-primary-foreground/60 text-[10px] hover:text-primary-foreground/90 transition-colors"
              >
                <MessageCircle className="w-2.5 h-2.5" />
                {showTipBubble ? 'أخفِ النصيحة' : 'نصيحة هللة'}
              </button>
            )}
          </div>

          {/* Mascot */}
          <div className="relative flex-shrink-0">
            <HallaMascot size="w-32 h-32" />
          </div>
        </div>

        {/* Total Balance Card */}
        <div className="mt-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 shadow-inner">
          <p className="text-primary-foreground/80 text-sm mb-2">الرصيد الكلي</p>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold tracking-tight">
              {dashboard?.totalBalance?.toLocaleString('ar-SA') || '0'}
            </span>
            <span className="text-lg opacity-80">ريال</span>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-white/20">
            <div className="flex flex-col">
              <div className="flex items-center gap-1 text-emerald-200 text-xs mb-1">
                <ArrowDownRight className="w-3 h-3" />
                <span>الدخل الشهري</span>
              </div>
              <span className="font-semibold text-sm">
                {dashboard?.monthlyIncome?.toLocaleString('ar-SA') || '0'} ريال
              </span>
            </div>
            <div className="flex flex-col border-r border-white/20 pr-4">
              <div className="flex items-center gap-1 text-red-200 text-xs mb-1">
                <ArrowUpRight className="w-3 h-3" />
                <span>المصروفات</span>
              </div>
              <span className="font-semibold text-sm">
                {dashboard?.monthlyExpenses?.toLocaleString('ar-SA') || '0'} ريال
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Quick Actions */}
        <div className="grid grid-cols-4 gap-4">
          <Link href="/wallet" className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 bg-card border border-card-border rounded-xl flex items-center justify-center text-primary shadow-sm hover-elevate">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-medium text-muted-foreground">تحويل</span>
          </Link>
          <Link href="/goals" className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 bg-card border border-card-border rounded-xl flex items-center justify-center text-secondary shadow-sm hover-elevate">
              <Target className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-medium text-muted-foreground">أهداف</span>
          </Link>
          <Link href="/episodes" className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 bg-card border border-card-border rounded-xl flex items-center justify-center text-chart-3 shadow-sm hover-elevate">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-medium text-muted-foreground">تعلم</span>
          </Link>
          <Link href="/challenges" className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 bg-card border border-card-border rounded-xl flex items-center justify-center text-chart-4 shadow-sm hover-elevate">
              <Trophy className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-medium text-muted-foreground">تحديات</span>
          </Link>
        </div>

        {/* ── Spending Alert ── */}
        <SpendingAlert
          status={(dashboard as any)?.expenseStatus}
          changePercent={(dashboard as any)?.expenseChangePercent ?? 0}
          currentExpenses={(dashboard as any)?.currentMonthExpenses ?? 0}
          prevExpenses={(dashboard as any)?.prevMonthExpenses ?? 0}
        />

        {/* ── Promo Video Card ── */}
        <div
          className="relative rounded-2xl overflow-hidden shadow-md cursor-pointer select-none"
          style={{ aspectRatio: '16/9' }}
          onClick={togglePlay}
        >
          <video
            ref={videoRef}
            src={promoVideo}
            className="w-full h-full object-cover"
            muted
            playsInline
            loop
            onEnded={() => setVideoPlaying(false)}
          />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20 pointer-events-none" />

          {/* Top label */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-primary/90 backdrop-blur-sm text-primary-foreground text-[11px] font-bold px-2.5 py-1 rounded-full">
            <span>✨</span> تعرّف على هللة
          </div>

          {/* Mute toggle */}
          <button
            onClick={toggleMute}
            className="absolute top-3 left-3 w-8 h-8 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center text-white"
          >
            {videoMuted
              ? <VolumeX className="w-3.5 h-3.5" />
              : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Centre play/pause */}
          {!videoPlaying && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/40 shadow-lg">
                <Play className="w-6 h-6 text-white ml-0.5" fill="white" />
              </div>
            </div>
          )}

          {/* Bottom caption */}
          <div className="absolute bottom-3 right-3 left-3" dir="rtl">
            <p className="text-white font-bold text-sm drop-shadow">هللة — رفيقك المالي الذكي</p>
            <p className="text-white/80 text-[11px] mt-0.5">اضغط لتشغيل الفيديو التعريفي</p>
          </div>
        </div>

        {/* Tip of the day – shown as a card if bubble is hidden */}
        {tip && !showTipBubble && (
          <Card className="bg-secondary/10 border-secondary/20 shadow-sm">
            <CardContent className="p-4 flex gap-4 items-start">
              <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center shrink-0 overflow-hidden">
                <img src="/halla_avatar.png" alt="هللة" className="w-6 h-6 object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display='none'; }} />
                <span className="text-base">💡</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground mb-1">نصيحة هللة اليوم</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{tip.content}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Savings Rate */}
        <div className="bg-card border border-card-border rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-sm">نسبة الادخار هذا الشهر</h3>
            <span className="text-primary font-bold">{dashboard?.savingsRate || 0}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
            <div
              className="bg-primary h-full rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${Math.min(dashboard?.savingsRate || 0, 100)}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-3 text-center">
            {dashboard?.savingsRate && dashboard.savingsRate >= 20
              ? 'أنت على الطريق الصحيح! استمر بهذا المعدل'
              : 'حاول تقليل مصاريفك غير الضرورية للوصول لـ 20%'}
          </p>
        </div>

        {/* Active Challenge */}
        {activeChallenge && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-foreground text-sm">التحدي النشط</h3>
              <Link href="/challenges" className="text-primary text-xs font-medium flex items-center">
                التفاصيل <ChevronLeft className="w-3 h-3 ml-1" />
              </Link>
            </div>
            <Card className="shadow-sm border-card-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-chart-4/10 text-chart-4 flex items-center justify-center">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{activeChallenge.name}</h4>
                    <p className="text-xs text-muted-foreground">
                      {activeChallenge.daysCompleted} من {activeChallenge.daysTotal} أيام
                    </p>
                  </div>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-chart-4 h-full rounded-full transition-all"
                    style={{ width: `${(activeChallenge.daysCompleted / activeChallenge.daysTotal) * 100}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Spending Alert Component ───────────────────────────────────────────── */
type AlertStatus = "increased" | "decreased" | "stable" | "no_data" | undefined;

const INCREASED_MESSAGES = [
  "مصاريفك ارتفعت هذا الشهر! راجع أين يذهب المال وحاول تقليص البنود غير الضرورية.",
  "تنبيه: زادت مصاريفك عن الشهر الماضي. خصّص 10 دقائق لمراجعة محفظتك الآن.",
  "لاحظنا ارتفاعاً في إنفاقك. ضع ميزانية للأسبوع القادم لتعود لمسارك!",
];

const DECREASED_MESSAGES = [
  "رائع! مصاريفك انخفضت هذا الشهر. استمر وضع الفرق في مدخراتك!",
  "أنت على الطريق الصحيح! تحكّمت في مصاريفك وهذا يعني مدخرات أكثر 🎉",
  "ممتاز! إنفاق أقل يعني حرية مالية أكبر. واصل هذا النهج الرائع!",
];

const STABLE_MESSAGES = [
  "مصاريفك مستقرة هذا الشهر. حاول تخفيضها بـ10% لتحقق هدفك بسرعة!",
  "ثبات جيد في الإنفاق! لكن هل يمكنك توفير 100 ريال إضافي هذا الشهر؟",
];

function SpendingAlert({
  status,
  changePercent,
  currentExpenses,
  prevExpenses,
}: {
  status: AlertStatus;
  changePercent: number;
  currentExpenses: number;
  prevExpenses: number;
}) {
  const [dismissed, setDismissed] = useState(false);

  if (!status || status === "no_data" || dismissed) return null;

  const isUp    = status === "increased";
  const isDown  = status === "decreased";
  const isStable = status === "stable";

  const messages = isUp ? INCREASED_MESSAGES : isDown ? DECREASED_MESSAGES : STABLE_MESSAGES;
  const msg = messages[new Date().getDate() % messages.length];

  const cfg = isUp
    ? { bg: "bg-red-50 border-red-200",    icon: "🚨", iconBg: "bg-red-100",    title: "تنبيه المصروفات",    titleColor: "text-red-700",    badge: `+${Math.abs(changePercent)}%`, badgeCls: "bg-red-100 text-red-700", TrendIcon: TrendingUp,   trendColor: "text-red-500" }
    : isDown
    ? { bg: "bg-green-50 border-green-200", icon: "🎉", iconBg: "bg-green-100",  title: "إنفاق رائع!",        titleColor: "text-green-700",  badge: `-${Math.abs(changePercent)}%`, badgeCls: "bg-green-100 text-green-700", TrendIcon: TrendingDown, trendColor: "text-green-500" }
    : { bg: "bg-blue-50 border-blue-200",   icon: "📊", iconBg: "bg-blue-100",   title: "مصاريفك مستقرة",    titleColor: "text-blue-700",   badge: `${changePercent}%`,  badgeCls: "bg-blue-100 text-blue-700", TrendIcon: Minus,        trendColor: "text-blue-500" };

  return (
    <div className={`rounded-2xl border p-4 ${cfg.bg} relative`}>
      {/* Dismiss */}
      <button
        onClick={() => setDismissed(true)}
        className="absolute top-3 left-3 w-6 h-6 rounded-full bg-white/60 flex items-center justify-center text-muted-foreground hover:bg-white transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      {/* Header */}
      <div className="flex items-center gap-3 mb-3 pr-1">
        <div className={`w-10 h-10 rounded-xl ${cfg.iconBg} flex items-center justify-center text-xl shrink-0`}>
          {cfg.icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className={`font-bold text-sm ${cfg.titleColor}`}>{cfg.title}</span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${cfg.badgeCls}`}>
              {cfg.badge}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">مقارنةً بالشهر الماضي</p>
        </div>
        <cfg.TrendIcon className={`w-5 h-5 shrink-0 ${cfg.trendColor}`} />
      </div>

      {/* Message */}
      <p className="text-xs text-foreground leading-relaxed mb-3 pr-1">{msg}</p>

      {/* Comparison bar */}
      {prevExpenses > 0 && currentExpenses > 0 && (
        <div className="space-y-1.5 bg-white/60 rounded-xl p-3">
          <div className="flex justify-between text-[11px] text-muted-foreground">
            <span>الشهر الحالي</span>
            <span className={`font-bold ${cfg.titleColor}`}>{currentExpenses.toLocaleString('ar-SA')} ر</span>
          </div>
          <div className="w-full bg-white/80 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${isUp ? 'bg-red-400' : isDown ? 'bg-green-400' : 'bg-blue-400'}`}
              style={{ width: `${Math.min((currentExpenses / Math.max(prevExpenses, currentExpenses)) * 100, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-muted-foreground">
            <span>الشهر الماضي</span>
            <span className="font-bold">{prevExpenses.toLocaleString('ar-SA')} ر</span>
          </div>
          <div className="w-full bg-white/80 rounded-full h-2 overflow-hidden">
            <div
              className="h-full rounded-full bg-muted-foreground/30 transition-all duration-700"
              style={{ width: `${Math.min((prevExpenses / Math.max(prevExpenses, currentExpenses)) * 100, 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
