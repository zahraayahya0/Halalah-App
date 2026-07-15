import { BookOpen } from 'lucide-react';
import { ModuleCard } from '@/components/ModuleCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ErrorState } from '@/components/ErrorState';
import { useListModules } from '@workspace/api-client-react';

export default function Modules() {
  const { data: modules, isLoading, error, refetch } = useListModules();

  if (error) {
    return <ErrorState message="فشل تحميل الوحدات التعليمية" onRetry={() => refetch()} />;
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4" dir="rtl">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <BookOpen className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">الوحدات التعليمية</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            استكشف جميع الوحدات التعليمية المتاحة وابدأ رحلتك نحو الوعي المالي
          </p>
        </div>

        {isLoading ? (
          <LoadingSpinner />
        ) : modules && modules.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((module, index) => (
              <ModuleCard key={module.id} module={module} delay={index * 100} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">لا توجد وحدات تعليمية متاحة حالياً</p>
          </div>
        )}
      </div>
    </div>
  );
}
