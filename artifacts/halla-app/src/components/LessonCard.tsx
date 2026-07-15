import { Link } from 'wouter';
import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Lesson } from '@workspace/api-client-react';

interface LessonCardProps {
  lesson: Lesson;
  delay?: number;
}

export function LessonCard({ lesson, delay = 0 }: LessonCardProps) {
  return (
    <Card
      className="group transition-all duration-300 hover:shadow-md hover:border-primary/50"
      style={{ animationDelay: `${delay}ms` }}
      data-testid={`card-lesson-${lesson.id}`}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <CardTitle className="text-lg font-semibold text-foreground flex-1">
            {lesson.title}
          </CardTitle>
          <Badge variant="secondary" className="gap-1 shrink-0">
            <Clock className="h-3 w-3" />
            {lesson.duration} د
          </Badge>
        </div>
      </CardHeader>

      <CardFooter className="flex items-center justify-between pt-0">
        <div className="flex items-center gap-2">
          {lesson.hasQuiz && (
            <Badge variant="outline" className="gap-1">
              <CheckCircle2 className="h-3 w-3" />
              اختبار
            </Badge>
          )}
        </div>
        
        <Link href={`/lessons/${lesson.id}`}>
          <Button variant="ghost" size="sm" className="gap-1 group-hover:text-primary" data-testid={`button-view-lesson-${lesson.id}`}>
            ابدأ
            <ArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-1" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
