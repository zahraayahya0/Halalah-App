import { useState } from 'react';
import { useListGoals, useCreateGoal } from '@workspace/api-client-react';
import { Card, CardContent } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Target, Plus, Plane, Car, Home, GraduationCap, Coins } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useQueryClient } from '@tanstack/react-query';

const ICONS: Record<string, any> = {
  travel: Plane,
  car: Car,
  home: Home,
  education: GraduationCap,
  savings: Coins,
  default: Target
};

export default function Goals() {
  const { data: goals, isLoading } = useListGoals();
  const createGoal = useCreateGoal();
  const queryClient = useQueryClient();
  
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createGoal.mutate({
      data: {
        name,
        targetAmount: Number(targetAmount),
        category: 'savings',
        color: '#f59e0b', // secondary gold
        deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365).toISOString() // 1 year default
      }
    }, {
      onSuccess: () => {
        setOpen(false);
        setName('');
        setTargetAmount('');
        queryClient.invalidateQueries({ queryKey: ['/api/goals'] });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <div className="p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-1">أهدافي المالية</h1>
            <p className="text-sm text-muted-foreground">كل خطوة تقربك من حلمك</p>
          </div>
          
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="icon" className="rounded-full w-12 h-12 shadow-lg shadow-primary/30">
                <Plus className="w-6 h-6" />
              </Button>
            </DialogTrigger>
            <DialogContent dir="rtl" className="sm:max-w-md rounded-2xl">
              <DialogHeader>
                <DialogTitle>هدف مالي جديد</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>اسم الهدف</Label>
                  <Input 
                    placeholder="مثال: سيارة جديدة، سفرة الصيف..." 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>المبلغ المستهدف (ريال)</Label>
                  <Input 
                    type="number" 
                    placeholder="50000" 
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    required
                    min="1"
                  />
                </div>
                <DialogFooter className="pt-4">
                  <Button type="submit" className="w-full" disabled={createGoal.isPending}>
                    {createGoal.isPending ? 'جاري الإضافة...' : 'أضف الهدف'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4">
          {goals?.length === 0 ? (
            <div className="text-center py-16 bg-card rounded-2xl border border-card-border border-dashed">
              <Target className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-bold text-foreground mb-1">لا توجد أهداف بعد</h3>
              <p className="text-sm text-muted-foreground mb-4">أضف أول أهدافك المالية للبدء بالادخار</p>
              <Button onClick={() => setOpen(true)} variant="outline">أضف هدف الآن</Button>
            </div>
          ) : (
            goals?.map((goal) => {
              const Icon = ICONS[goal.category?.toLowerCase() || ''] || ICONS.default;
              const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
              
              return (
                <Card key={goal.id} className="shadow-sm border-card-border overflow-hidden group">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4 mb-4">
                      <div 
                        className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-inner"
                        style={{ backgroundColor: goal.color || 'hsl(var(--primary))' }}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-base truncate">{goal.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          {goal.currentAmount.toLocaleString('ar-SA')} / {goal.targetAmount.toLocaleString('ar-SA')} ريال
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-bold text-lg" style={{ color: goal.color || 'hsl(var(--primary))' }}>
                          {Math.round(progress)}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${progress}%`, backgroundColor: goal.color || 'hsl(var(--primary))' }}
                      />
                    </div>
                    {goal.deadline && (
                      <p className="text-xs text-muted-foreground mt-3 text-left">
                        الهدف: {new Date(goal.deadline).toLocaleDateString('ar-SA', { month: 'long', year: 'numeric' })}
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
