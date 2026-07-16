import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useListEpisodes } from "@workspace/api-client-react";
import { useEpisodeProgress } from "@/hooks/useEpisodeProgress";
import hallaImage from "@assets/halla_transparent.png";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { BookOpen, Bookmark, CheckCircle2, ChevronLeft, Play, Star, X, Clock, Zap } from "lucide-react";

/* ─── Types ─────────────────────────────────────────────── */
interface EpisodeDetail {
  id: number;
  title: string;
  description: string;
  duration: number;
  level: string;
  points: number;
  videoUrl: string;
  thumbnailUrl?: string | null;
  color: string;
  icon: string;
  order: number;
  quizQuestion: string;
  quizOptions: string[];
  quizCorrectIndex: number;
  quizExplanation: string;
  quizSuccessMessage: string;
}

/* ─── Level badge colours ────────────────────────────────── */
const levelColors: Record<string, string> = {
  "مبتدئ": "bg-emerald-100 text-emerald-700",
  "متوسط": "bg-amber-100 text-amber-700",
  "متقدم": "bg-red-100 text-red-700",
};

/* ─── Thumbnail gradients per color ─────────────────────── */
function ThumbnailBg({ color, icon, completed }: { color: string; icon: string; completed: boolean }) {
  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden"
      style={{ background: `linear-gradient(135deg, ${color}cc, ${color}66)` }}
    >
      {/* Decorative circles */}
      <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-white/10" />
      <div className="absolute -bottom-4 -left-4 w-20 h-20 rounded-full bg-white/10" />
      <span className="text-4xl relative z-10">{icon}</span>
      {completed && (
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
          <CheckCircle2 className="w-10 h-10 text-white" strokeWidth={2.5} />
        </div>
      )}
      {!completed && (
        <div className="absolute bottom-2 right-2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow">
          <Play className="w-4 h-4 text-gray-800 ml-0.5" fill="currentColor" />
        </div>
      )}
    </div>
  );
}

/* ─── Episode Card ───────────────────────────────────────── */
function EpisodeCard({
  episode,
  completed,
  saved,
  animated = false,
  onWatch,
  onToggleSave,
}: {
  episode: EpisodeDetail;
  completed: boolean;
  saved: boolean;
  animated?: boolean;
  onWatch: () => void;
  onToggleSave: () => void;
}) {
  return (
    <div className={`bg-card border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow ${animated ? 'border-primary/40 ring-1 ring-primary/20' : 'border-card-border'}`}>
      {/* Thumbnail */}
      <div className="h-36 w-full relative cursor-pointer" onClick={onWatch}>
        {episode.thumbnailUrl ? (
          <img src={episode.thumbnailUrl} alt={episode.title} className="w-full h-full object-cover" />
        ) : (
          <ThumbnailBg color={episode.color} icon={episode.icon} completed={completed} />
        )}
        {/* Animated badge */}
        {animated && (
          <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 font-bold">
            🎬 متحركة
          </div>
        )}
        {/* Duration badge — only when no animated badge */}
        {!animated && (
          <div className="absolute top-2 left-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" />
            {episode.duration} دق
          </div>
        )}
        {/* Save button */}
        <button
          onClick={(e) => { e.stopPropagation(); onToggleSave(); }}
          className="absolute top-2 right-2 w-7 h-7 bg-black/50 rounded-full flex items-center justify-center"
        >
          <Bookmark className={`w-3.5 h-3.5 ${saved ? "text-secondary fill-secondary" : "text-white"}`} />
        </button>
      </div>

      {/* Content */}
      <div className="p-3">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-bold text-sm text-foreground leading-tight flex-1">{episode.title}</h3>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0 ${levelColors[episode.level] ?? "bg-muted text-muted-foreground"}`}
          >
            {episode.level}
          </span>
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed mb-3 line-clamp-2">{episode.description}</p>

        <div className="flex items-center justify-between">
          {/* Points */}
          <div className="flex items-center gap-1 text-secondary">
            <Zap className="w-3.5 h-3.5" fill="currentColor" />
            <span className="text-xs font-bold">{episode.points} نقطة</span>
          </div>

          {completed ? (
            <div className="flex items-center gap-1 text-emerald-600 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              مكتملة
            </div>
          ) : (
            <button
              onClick={onWatch}
              className="flex items-center gap-1 bg-primary text-primary-foreground text-xs font-bold px-3 py-1.5 rounded-xl"
            >
              <Play className="w-3 h-3" fill="currentColor" />
              شاهد الآن
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Player Modal ───────────────────────────────────────── */
type PlayerStep = "video" | "quiz" | "result";

function PlayerModal({
  episode,
  episodes,
  completed,
  onClose,
  onComplete,
  onNext,
}: {
  episode: EpisodeDetail;
  episodes: EpisodeDetail[];
  completed: boolean;
  onClose: () => void;
  onComplete: (points: number) => void;
  onNext: (ep: EpisodeDetail) => void;
}) {
  const [step, setStep] = useState<PlayerStep>(completed ? "result" : "video");
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const isCorrect = selectedOption === episode.quizCorrectIndex;

  const nextEpisode = episodes.find((e) => e.order === episode.order + 1);

  const handleFinishedWatching = () => {
    if (videoRef.current) videoRef.current.pause();
    setStep("quiz");
  };

  const handleAnswer = (idx: number) => {
    if (answered) return;
    setSelectedOption(idx);
    setAnswered(true);
    if (idx === episode.quizCorrectIndex && !completed) {
      onComplete(episode.points);
    }
  };

  const handleNext = () => {
    if (nextEpisode) {
      onNext(nextEpisode);
    } else {
      onClose();
    }
  };

  // Stop propagation to prevent close on inner clicks
  return (
    <div
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className="bg-background w-full max-w-md rounded-t-3xl overflow-hidden max-h-[95vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-card-border">
          <button onClick={onClose} className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
          <h2 className="font-bold text-sm text-center flex-1 mx-2 truncate">{episode.title}</h2>
          <div
            className="text-lg w-8 h-8 flex items-center justify-center rounded-full"
            style={{ background: `${episode.color}22` }}
          >
            {episode.icon}
          </div>
        </div>

        {/* Step: Video */}
        {step === "video" && (
          <div className="flex flex-col flex-1 overflow-y-auto">
            <div className="bg-black relative">
              <video
                ref={videoRef}
                src={episode.videoUrl}
                controls
                className="w-full"
                style={{ maxHeight: "240px" }}
                onEnded={() => setStep("quiz")}
              >
                متصفحك لا يدعم تشغيل الفيديو.
              </video>
              <div className="absolute top-2 left-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded-full">
                🎬 فيديو تجريبي
              </div>
            </div>
            <div className="p-4 space-y-3">
              <div className="bg-secondary/10 border border-secondary/20 rounded-xl p-3 flex gap-3 items-start">
                <img src={hallaImage} alt="هللة" className="w-8 h-8 object-contain shrink-0 halla-active" style={{ clipPath: 'inset(33% 0 0 0)' }} />
                <p className="text-xs text-foreground leading-relaxed">{episode.description}</p>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {episode.duration} دقائق</span>
                <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-secondary" fill="currentColor" /> {episode.points} نقطة</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${levelColors[episode.level] ?? "bg-muted text-muted-foreground"}`}>{episode.level}</span>
              </div>
              <button
                onClick={handleFinishedWatching}
                className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-2xl flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                انتهيت من المشاهدة ✓
              </button>
            </div>
          </div>
        )}

        {/* Step: Quiz */}
        {step === "quiz" && (
          <div className="flex flex-col gap-4 p-5 overflow-y-auto">
            <div className="text-center">
              <div className="text-3xl mb-2">🤔</div>
              <h3 className="font-bold text-base text-foreground mb-1">سؤال الحلقة</h3>
              <p className="text-sm text-muted-foreground">{episode.quizQuestion}</p>
            </div>

            <div className="space-y-2">
              {episode.quizOptions.map((opt, idx) => {
                let style = "bg-card border border-card-border text-foreground";
                if (answered) {
                  if (idx === episode.quizCorrectIndex) style = "bg-emerald-50 border-2 border-emerald-500 text-emerald-800";
                  else if (idx === selectedOption) style = "bg-red-50 border-2 border-red-400 text-red-700";
                  else style = "bg-muted border border-card-border text-muted-foreground opacity-60";
                }
                return (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(idx)}
                    disabled={answered}
                    className={`w-full text-right px-4 py-3 rounded-xl font-medium text-sm transition-all ${style}`}
                  >
                    <span className="text-xs text-muted-foreground ml-2">{idx + 1}.</span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {answered && (
              <div className={`rounded-xl p-4 border ${isCorrect ? "bg-emerald-50 border-emerald-200" : "bg-amber-50 border-amber-200"}`}>
                <p className="text-xs text-muted-foreground leading-relaxed">{episode.quizExplanation}</p>
              </div>
            )}

            {answered && (
              <button
                onClick={() => setStep("result")}
                className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-2xl"
              >
                {isCorrect ? "رائع! تابع →" : "أكمل →"}
              </button>
            )}
          </div>
        )}

        {/* Step: Result */}
        {step === "result" && (
          <div className="flex flex-col items-center gap-4 p-6 text-center overflow-y-auto">
            {/* Halla celebration */}
            <div className="relative">
              <div className="absolute inset-0 bg-secondary/20 rounded-full blur-2xl scale-150" />
              <img src={hallaImage} alt="هللة" className="w-24 h-24 object-contain relative z-10 drop-shadow-lg halla-active" style={{ clipPath: 'inset(33% 0 0 0)' }} />
            </div>

            {!completed ? (
              <>
                <div>
                  <div className="flex items-center justify-center gap-2 mb-1">
                    {[...Array(3)].map((_, i) => (
                      <Star key={i} className="w-6 h-6 text-secondary" fill="currentColor" />
                    ))}
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-1">أحسنت! 🎉</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{episode.quizSuccessMessage}</p>
                </div>

                <div className="bg-secondary/10 border border-secondary/20 rounded-2xl px-8 py-4 flex flex-col items-center">
                  <div className="flex items-center gap-2 text-secondary mb-1">
                    <Zap className="w-5 h-5" fill="currentColor" />
                    <span className="text-2xl font-black">+{episode.points}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">نقطة مضافة إلى رصيدك</span>
                </div>
              </>
            ) : (
              <div>
                <h3 className="text-xl font-bold text-foreground mb-1">شاهدتها من قبل ✨</h3>
                <p className="text-sm text-muted-foreground">يمكنك مراجعة الحلقة دائمًا</p>
              </div>
            )}

            <div className="w-full space-y-2 mt-2">
              {nextEpisode && (
                <button
                  onClick={handleNext}
                  className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-2xl flex items-center justify-center gap-2"
                >
                  الحلقة التالية: {nextEpisode.title.slice(0, 20)}…
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={onClose}
                className="w-full bg-muted text-muted-foreground font-medium py-3 rounded-2xl"
              >
                العودة إلى الحلقات
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────── */
export default function Episodes() {
  const { data: episodes, isLoading } = useListEpisodes();
  const { progress, markCompleted, toggleSaved, isCompleted, isSaved } = useEpisodeProgress();

  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<"episodes" | "modules">("episodes");
  const [activeEpisode, setActiveEpisode] = useState<EpisodeDetail | null>(null);

  const handleWatch = (ep: EpisodeDetail) => {
    // Episode 1 has a full animated player
    if (ep.id === 1) { navigate(`/episode/${ep.id}/play`); return; }
    setActiveEpisode(ep);
  };

  const allEpisodes = (episodes ?? []) as EpisodeDetail[];
  const completedEpisodes = allEpisodes.filter((e) => isCompleted(e.id));
  const savedEpisodes = allEpisodes.filter((e) => isSaved(e.id) && !isCompleted(e.id));
  const progressPct = allEpisodes.length > 0 ? Math.round((completedEpisodes.length / allEpisodes.length) * 100) : 0;

  // Scroll to top when modal opens
  useEffect(() => {
    if (activeEpisode) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [activeEpisode]);

  if (isLoading) {
    return (
      <div className="flex h-full min-h-[80vh] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Hero Header */}
      <div className="bg-primary px-6 pt-10 pb-6 rounded-b-[2rem] text-primary-foreground shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-bold mb-0.5">حلقات هللة 🎬</h1>
            <p className="text-primary-foreground/80 text-sm">تعلّم المال خطوة بخطوة</p>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-secondary/20 rounded-full blur-xl" />
            <img src={hallaImage} alt="هللة" className="w-16 h-16 object-contain relative z-10 drop-shadow-lg halla-active" style={{ clipPath: 'inset(33% 0 0 0)' }} />
          </div>
        </div>

        {/* Progress bar */}
        <div className="bg-white/10 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-primary-foreground/80">تقدمك في المسار</span>
            <span className="text-xs font-bold">{completedEpisodes.length} / {allEpisodes.length} حلقات</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-secondary h-full rounded-full transition-all duration-700"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-1">
              <Zap className="w-4 h-4 text-secondary" fill="currentColor" />
              <span className="text-sm font-bold">{progress.totalPoints} نقطة</span>
            </div>
            <span className="text-xs text-primary-foreground/70">{progressPct}% مكتمل</span>
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex gap-2 px-5 pt-5 pb-1">
        <button
          onClick={() => setActiveTab("episodes")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-colors ${
            activeTab === "episodes"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-card border border-card-border text-muted-foreground"
          }`}
        >
          🎬 الحلقات
        </button>
        <button
          onClick={() => setActiveTab("modules")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-colors ${
            activeTab === "modules"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-card border border-card-border text-muted-foreground"
          }`}
        >
          📚 الوحدات
        </button>
      </div>

      {/* ── Tab: Episodes ── */}
      {activeTab === "episodes" && (
        <div className="px-4 pb-8 space-y-6 pt-4">
          {/* All Episodes Grid */}
          <section>
            <h2 className="font-bold text-sm text-foreground mb-3 flex items-center gap-2">
              <span className="w-1 h-4 bg-primary rounded-full inline-block" />
              جميع الحلقات
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {allEpisodes.map((ep) => (
                <EpisodeCard
                  key={ep.id}
                  episode={ep}
                  completed={isCompleted(ep.id)}
                  saved={isSaved(ep.id)}
                  animated={ep.id === 1}
                  onWatch={() => handleWatch(ep)}
                  onToggleSave={() => toggleSaved(ep.id)}
                />
              ))}
            </div>
          </section>

          {/* Saved Episodes */}
          {savedEpisodes.length > 0 && (
            <section>
              <h2 className="font-bold text-sm text-foreground mb-3 flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-secondary" fill="currentColor" />
                محفوظة للمشاهدة لاحقًا
              </h2>
              <div className="space-y-2">
                {savedEpisodes.map((ep) => (
                  <div key={ep.id} className="flex items-center gap-3 bg-card border border-card-border rounded-xl p-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                      style={{ background: `${ep.color}22` }}
                    >
                      {ep.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-foreground truncate">{ep.title}</p>
                      <p className="text-[10px] text-muted-foreground">{ep.duration} دق • {ep.points} نقطة</p>
                    </div>
                    <button
                      onClick={() => setActiveEpisode(ep)}
                      className="bg-primary/10 text-primary text-xs font-bold px-3 py-1.5 rounded-lg"
                    >
                      شاهد
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Completed Episodes */}
          {completedEpisodes.length > 0 && (
            <section>
              <h2 className="font-bold text-sm text-foreground mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                الحلقات المكتملة
              </h2>
              <div className="space-y-2">
                {completedEpisodes.map((ep) => (
                  <div key={ep.id} className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                      style={{ background: `${ep.color}22` }}
                    >
                      {ep.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-foreground truncate">{ep.title}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Zap className="w-2.5 h-2.5 text-secondary" fill="currentColor" />
                        <p className="text-[10px] text-emerald-700">+{ep.points} نقطة مكتسبة</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveEpisode(ep)}
                      className="bg-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-lg"
                    >
                      مراجعة
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Empty completed state */}
          {completedEpisodes.length === 0 && (
            <div className="text-center py-4 px-4">
              <p className="text-xs text-muted-foreground">شاهد الحلقات وأجب على الأسئلة لتحصل على نقاطك! 🌟</p>
            </div>
          )}
        </div>
      )}

      {/* ── Tab: Modules ── */}
      {activeTab === "modules" && (
        <div className="px-4 pb-8 pt-5 space-y-4">
          <p className="text-sm text-muted-foreground text-center">
            استكشف الوحدات الدراسية المفصّلة لتعمّق فهمك المالي
          </p>
          <Link href="/modules">
            <div className="bg-primary text-primary-foreground rounded-2xl p-5 flex items-center justify-between shadow-md">
              <div>
                <h3 className="font-bold text-base mb-1">الوحدات الدراسية 📚</h3>
                <p className="text-primary-foreground/80 text-xs">دروس مفصّلة واختبارات معرفية</p>
              </div>
              <ChevronLeft className="w-5 h-5" />
            </div>
          </Link>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: "💰", label: "أساسيات المال", color: "#3B8C6E" },
              { icon: "📊", label: "إدارة الميزانية", color: "#F59E0B" },
              { icon: "🏦", label: "الادخار والاستثمار", color: "#6366F1" },
              { icon: "🛡️", label: "صندوق الطوارئ", color: "#EF4444" },
            ].map((item) => (
              <Link href="/modules" key={item.label}>
                <div
                  className="rounded-2xl p-4 flex flex-col items-center gap-2 text-white shadow-sm"
                  style={{ background: `linear-gradient(135deg, ${item.color}dd, ${item.color}99)` }}
                >
                  <span className="text-3xl">{item.icon}</span>
                  <span className="text-xs font-bold text-center leading-tight">{item.label}</span>
                </div>
              </Link>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground mt-2">
            <Link href="/modules" className="text-primary font-bold underline">
              عرض جميع الوحدات
            </Link>
          </p>
        </div>
      )}

      {/* ── Player Modal ── */}
      {activeEpisode && (
        <PlayerModal
          episode={activeEpisode}
          episodes={allEpisodes}
          completed={isCompleted(activeEpisode.id)}
          onClose={() => setActiveEpisode(null)}
          onComplete={(pts) => markCompleted(activeEpisode.id, pts)}
          onNext={(ep) => setActiveEpisode(ep)}
        />
      )}
    </div>
  );
}
