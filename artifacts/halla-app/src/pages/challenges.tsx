import { useListChallenges, useUpdateChallengeProgress } from '@workspace/api-client-react';
import { Card, CardContent } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Trophy, Star, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';

export default function Challenges() {
  const { data: challenges, isLoading } = useListChallenges();
  const updateProgress = useUpdateChallengeProgress();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleUpdateProgress = (challengeId: number, currentDays: number, totalDays: number) => {
    if (currentDays >= totalDays) return;
    
    updateProgress.mutate({
      id: challengeId,
      data: {
        daysCompleted: currentDays + 1
      }
    }, {
      onSuccess: () => {
        toast({
          title: "تقدم رائع!",
          description: "تم تسجيل تقدمك في التحدي بنجاح",
        });
        queryClient.invalidateQueries({ queryKey: ['/api/challenges'] });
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

  const activeChallenges = challenges?.filter(c => c.status === 'active') || [];
  const completedChallenges = challenges?.filter(c => c.status === 'completed') || [];
  
  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <div className="bg-chart-4/10 p-6 rounded-b-[2rem] border-b border-chart-4/20">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 bg-chart-4 text-white rounded-xl flex items-center justify-center shadow-lg shadow-chart-4/30">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">تحديات هللة</h1>
            <p className="text-sm text-muted-foreground">تحدي نفسك واكسب النقاط</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Active Challenges */}
        <div>
          <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-secondary fill-secondary" /> 
            تحديات نشطة
          </h2>
          
          <div className="grid gap-4">
            {activeChallenges.length === 0 ? (
              <div className="text-center py-8 bg-card rounded-2xl border border-card-border">
                <p className="text-sm text-muted-foreground">لا توجد تحديات نشطة حالياً</p>
              </div>
            ) : (
              activeChallenges.map(challenge => (
                <Card key={challenge.id} className="border-chart-4/20 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-chart-4"></div>
                  <CardContent className="p-5">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-base">{challenge.name}</h3>
                        <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">{challenge.description}</p>
                      </div>
                      <div className="flex items-center gap-1 bg-secondary/20 text-secondary-foreground px-2 py-1 rounded-md text-xs font-bold">
                        <Star className="w-3 h-3 fill-secondary-foreground" />
                        {challenge.rewardPoints} نقطة
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <div className="flex justify-between text-xs mb-2">
                        <span className="font-medium text-foreground">التقدم</span>
                        <span className="text-muted-foreground">{challenge.daysCompleted} / {challenge.daysTotal} أيام</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
                        <div 
                          className="bg-chart-4 h-full rounded-full transition-all duration-500"
                          style={{ width: `${(challenge.daysCompleted / challenge.daysTotal) * 100}%` }}
                        />
                      </div>
                    </div>
                    
                    <Button 
                      className="w-full mt-4 bg-chart-4 hover:bg-chart-4/90 text-white"
                      onClick={() => handleUpdateProgress(challenge.id, challenge.daysCompleted, challenge.daysTotal)}
                      disabled={updateProgress.isPending}
                    >
                      {updateProgress.isPending ? 'جاري التسجيل...' : 'تسجيل تقدم اليوم'}
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Completed Challenges */}
        {completedChallenges.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" /> 
              تحديات مكتملة
            </h2>
            
            <div className="grid gap-3">
              {completedChallenges.map(challenge => (
                <div key={challenge.id} className="flex items-center justify-between p-4 bg-emerald-50 border border-emerald-100 rounded-xl opacity-70">
                  <div className="flex items-center gap-3">
                    <Trophy className="w-5 h-5 text-emerald-600" />
                    <span className="font-bold text-emerald-900 text-sm">{challenge.name}</span>
                  </div>
                  <div className="text-xs font-bold text-emerald-700 bg-emerald-200/50 px-2 py-1 rounded">
                    +{challenge.rewardPoints} نقطة
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
