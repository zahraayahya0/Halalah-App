import { useState, useRef } from 'react';
import { Link } from 'wouter';
import { useGetDashboard, useGetDailyTip, useListChallenges } from '@workspace/api-client-react';
import { HallaMascot } from '@/components/HallaMascot';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowUpRight, ArrowDownRight, Target, ChevronLeft, Wallet, BookOpen, Trophy, MessageCircle, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import promoVideo from '@assets/gemini_generated_video_11AE3678_1784217803527.MP4';

export default function Home() {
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
        <div className="flex items-start justify-between gap-3">
          {/* Greeting */}
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold mb-1">أهلاً بك</h1>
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

          {/* Mascot – Duolingo-style prominent character */}
          <div className="relative flex-shrink-0 -mt-6 -mb-4 -mr-3">
            <HallaMascot size="w-40 h-40" />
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
