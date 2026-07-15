import { useParams, Link } from 'wouter';
import { ArrowRight, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LessonCard } from '@/components/LessonCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ErrorState } from '@/components/ErrorState';
import { useGetModule, useListModuleLessons, getGetModuleQueryKey, getListModuleLessonsQueryKey } from '@workspace/api-client-react';

export default function ModuleDetail() {
  const params = useParams();
  const moduleId = params.id ? Number(params.id) : 0;

  const { 
    data: module, 
    isLoading: moduleLoading, 
    error: moduleError,
    refetch: refetchModule 
  } = useGetModule(moduleId, {
    query: { 
      enabled: !!moduleId,
      queryKey: getGetModuleQueryKey(moduleId)
    }
  });

  const { 
    data: lessons, 
    isLoading: lessonsLoading, 
    error: lessonsError,
    refetch: refetchLessons 
  } = useListModuleLessons(moduleId, {
    query: { 
      enabled: !!moduleId,
      queryKey: getListModuleLessonsQueryKey(moduleId)
    }
  });

  if (moduleError || lessonsError) {
    return <ErrorState message="فشل تحميل بيانات الوحدة" onRetry={() => { refetchModule(); refetchLessons(); }} />;
  }

  if (moduleLoading || !module) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4" dir="rtl">
      <div className="container mx-auto max-w-5xl">
        {/* Back Button */}
        <Link href="/modules">
          <Button variant="ghost" className="mb-6 gap-2" data-testid="button-back-to-modules">
            <ArrowRight className="h-4 w-4" />
            العودة إلى الوحدات
          </Button>
        </Link>

        {/* Module Header */}
        <div className="mb-12 space-y-6">
          <div
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl text-4xl"
            style={{ backgroundColor: `${module.color}20` }}
          >
            {module.icon}
          </div>
          
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              {module.title}
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl">
              {module.description}
            </p>
          </div>

          <div className="flex items-center gap-4 text-muted-foreground">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              <span className="font-medium">{module.lessonCount} دروس</span>
            </div>
          </div>
        </div>

        {/* Lessons List */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-6">الدروس</h2>
          
          {lessonsLoading ? (
            <LoadingSpinner />
          ) : lessons && lessons.length > 0 ? (
            <div className="space-y-4">
              {lessons.map((lesson, index) => (
                <LessonCard key={lesson.id} lesson={lesson} delay={index * 50} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-muted/30 rounded-lg">
              <p className="text-muted-foreground">لا توجد دروس متاحة في هذه الوحدة حالياً</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
