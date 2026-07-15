import { Link } from 'wouter';
import { BookOpen, Lightbulb, Target, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatCard } from '@/components/StatCard';
import { TipCard } from '@/components/TipCard';
import { ModuleCard } from '@/components/ModuleCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ErrorState } from '@/components/ErrorState';
import { useListModules, useGetDailyTip, useGetPlatformStats } from '@workspace/api-client-react';
import hallaImage from '@assets/IMG_7314_1784129196734.PNG';

export default function Home() {
  const { data: modules, isLoading: modulesLoading, error: modulesError, refetch: refetchModules } = useListModules();
  const { data: tip, isLoading: tipLoading, error: tipError } = useGetDailyTip();
  const { data: stats, isLoading: statsLoading } = useGetPlatformStats();

  if (modulesError) {
    return <ErrorState message="فشل تحميل الوحدات التعليمية" onRetry={() => refetchModules()} />;
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-bl from-primary/10 via-secondary/5 to-background py-16 px-4">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 fade-in-up">
              <h1 className="text-5xl md:text-6xl font-bold text-foreground leading-tight">
                تعلّم المال<br />
                <span className="text-primary">بطريقة ممتعة</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed max-w-xl">
                انضم إلى هللة في رحلة تعليمية شيّقة لاكتشاف عالم المال والادخار والاستثمار. تعلم المهارات المالية الأساسية بأسلوب تفاعلي وجذاب!
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/modules">
                  <Button size="lg" className="text-lg px-8 shadow-lg hover:shadow-xl transition-shadow" data-testid="button-start-learning">
                    ابدأ التعلم الآن
                    <BookOpen className="mr-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="flex justify-center lg:justify-end">
              <img
                src={hallaImage}
                alt="شخصية هللة"
                className="w-full max-w-md h-auto bounce-gentle"
                data-testid="img-halla-character"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      {stats && !statsLoading && (
        <section className="py-12 px-4 border-b border-border">
          <div className="container mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={BookOpen} label="وحدة تعليمية" value={stats.totalModules} delay={0} />
              <StatCard icon={Target} label="درس تفاعلي" value={stats.totalLessons} delay={100} />
              <StatCard icon={Trophy} label="اختبار" value={stats.totalQuizzes} delay={200} />
              <StatCard icon={Lightbulb} label="نصيحة مالية" value={stats.totalTips} delay={300} />
            </div>
          </div>
        </section>
      )}

      {/* Daily Tip Section */}
      {tip && !tipLoading && !tipError && (
        <section className="py-12 px-4 bg-muted/30">
          <div className="container mx-auto max-w-4xl">
            <TipCard tip={tip} />
          </div>
        </section>
      )}

      {/* Featured Modules Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-foreground mb-4">الوحدات التعليمية</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              اختر الوحدة التي تريد تعلمها وابدأ رحلتك في عالم الوعي المالي
            </p>
          </div>

          {modulesLoading ? (
            <LoadingSpinner />
          ) : modules && modules.length > 0 ? (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {modules.slice(0, 3).map((module, index) => (
                  <ModuleCard key={module.id} module={module} delay={index * 100} />
                ))}
              </div>
              
              {modules.length > 3 && (
                <div className="text-center">
                  <Link href="/modules">
                    <Button variant="outline" size="lg" className="gap-2" data-testid="button-view-all-modules">
                      عرض جميع الوحدات ({modules.length})
                      <BookOpen className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">لا توجد وحدات تعليمية متاحة حالياً</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
