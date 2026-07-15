import { useState } from 'react';
import { useParams, Link, useLocation } from 'wouter';
import { ArrowRight, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ErrorState } from '@/components/ErrorState';
import { useGetLesson, getGetLessonQueryKey } from '@workspace/api-client-react';
import hallaImage from '@assets/IMG_7314_1784129196734.PNG';

export default function Lesson() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const lessonId = params.id ? Number(params.id) : 0;

  const { 
    data: lesson, 
    isLoading, 
    error,
    refetch 
  } = useGetLesson(lessonId, {
    query: { 
      enabled: !!lessonId,
      queryKey: getGetLessonQueryKey(lessonId)
    }
  });

  if (error) {
    return <ErrorState message="فشل تحميل الدرس" onRetry={() => refetch()} />;
  }

  if (isLoading || !lesson) {
    return <LoadingSpinner />;
  }

  const handleStartQuiz = () => {
    setLocation(`/quiz/${lessonId}`);
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4" dir="rtl">
      <div className="container mx-auto max-w-4xl">
        {/* Back Button */}
        <Link href={`/modules/${lesson.moduleId}`}>
          <Button variant="ghost" className="mb-6 gap-2" data-testid="button-back-to-module">
            <ArrowRight className="h-4 w-4" />
            العودة إلى الوحدة
          </Button>
        </Link>

        {/* Lesson Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <Badge variant="secondary" className="gap-1">
              <Clock className="h-3 w-3" />
              {lesson.duration} دقائق
            </Badge>
            {lesson.hasQuiz && (
              <Badge variant="outline" className="gap-1">
                <CheckCircle2 className="h-3 w-3" />
                يحتوي على اختبار
              </Badge>
            )}
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            {lesson.title}
          </h1>
        </div>

        {/* Lesson Content */}
        <Card className="mb-8">
          <CardContent className="prose prose-lg max-w-none p-8" dir="rtl">
            <div className="text-foreground leading-relaxed whitespace-pre-wrap" data-testid="text-lesson-content">
              {lesson.content}
            </div>
          </CardContent>
        </Card>

        {/* Key Points */}
        {lesson.keyPoints && lesson.keyPoints.length > 0 && (
          <Card className="mb-8 border-r-4 border-r-primary">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Sparkles className="h-5 w-5 text-primary" />
                النقاط الرئيسية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3" data-testid="list-key-points">
                {lesson.keyPoints.map((point, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-foreground leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Halla Character Section */}
        <div className="flex items-center justify-center mb-8">
          <img
            src={hallaImage}
            alt="شخصية هللة"
            className="w-32 h-auto"
            data-testid="img-halla-mascot"
          />
        </div>

        {/* Quiz CTA */}
        {lesson.hasQuiz && (
          <Card className="bg-gradient-to-bl from-primary/5 to-secondary/5 border-2 border-primary/20">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold text-foreground mb-3">
                هل أنت مستعد للاختبار؟
              </h3>
              <p className="text-muted-foreground mb-6">
                اختبر معلوماتك واحصل على تقييم فوري لفهمك للدرس
              </p>
              <Button size="lg" onClick={handleStartQuiz} className="gap-2" data-testid="button-start-quiz">
                ابدأ الاختبار
                <CheckCircle2 className="h-5 w-5" />
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
