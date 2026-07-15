import { Link } from 'wouter';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Module } from '@workspace/api-client-react';

interface ModuleCardProps {
  module: Module;
  delay?: number;
}

export function ModuleCard({ module, delay = 0 }: ModuleCardProps) {
  return (
    <Card
      className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
      style={{
        animationDelay: `${delay}ms`,
        borderTopWidth: '4px',
        borderTopColor: module.color,
      }}
      data-testid={`card-module-${module.id}`}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-xl font-bold text-foreground mb-2 flex items-center gap-2">
              <span className="text-2xl">{module.icon}</span>
              {module.title}
            </CardTitle>
            <CardDescription className="text-base leading-relaxed">
              {module.description}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <BookOpen className="h-4 w-4" />
          <span>{module.lessonCount} دروس</span>
        </div>
      </CardContent>

      <CardFooter className="pt-0">
        <Link href={`/modules/${module.id}`} className="w-full">
          <Button className="w-full gap-2 group-hover:bg-primary/90" data-testid={`button-start-module-${module.id}`}>
            ابدأ التعلم
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
