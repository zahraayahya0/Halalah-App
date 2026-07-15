import { Card, CardContent } from '@/components/ui/card';
import { Lightbulb } from 'lucide-react';
import type { Tip } from '@workspace/api-client-react';

interface TipCardProps {
  tip: Tip;
}

export function TipCard({ tip }: TipCardProps) {
  return (
    <Card className="border-r-4 border-r-secondary bg-gradient-to-l from-secondary/5 to-card" data-testid="card-daily-tip">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary/20">
            <Lightbulb className="h-6 w-6 text-secondary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg text-foreground mb-2">نصيحة اليوم المالية</h3>
            <p className="text-base leading-relaxed text-foreground/90">{tip.text}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
