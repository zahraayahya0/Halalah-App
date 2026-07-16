import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Settings, Calculator, ExternalLink, ChevronLeft, Bell, User, Shield, CreditCard, Activity } from 'lucide-react';
import { useGetPlatformStats } from '@workspace/api-client-react';

const investmentPlatforms = [
  { name: 'Stc Pay', description: 'محفظة رقمية للمدفوعات اليومية والتحويلات', type: 'wallet' },
  { name: 'Alinma', description: 'منصة تداول واكتتابات من بنك الإنماء', type: 'bank' },
  { name: 'STC Invest', description: 'منصة استثمار مبسطة عبر تطبيق stc pay', type: 'invest' },
  { name: 'Wally', description: 'تطبيق لتتبع المصروفات وربط الحسابات البنكية', type: 'tracker' },
  { name: 'Sarwa', description: 'منصة استثمار آلي وصناديق مؤشرات متداولة', type: 'robo' },
  { name: 'Riyad Capital', description: 'منصة متكاملة لتداول الأسهم المحلية والعالمية', type: 'bank' }
];

export default function More() {
  const [saveAmount, setSaveAmount] = useState('1000');
  const [saveMonths, setSaveMonths] = useState('12');
  const { data: stats } = useGetPlatformStats();
  
  const totalSaved = Number(saveAmount) * Number(saveMonths);

  return (
    <div className="min-h-screen bg-background pb-8" dir="rtl">
      <div className="p-6 space-y-8">
        
        {/* Profile / Settings */}
        <section>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/50 text-primary">
              <User className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">سارة عبدالله</h2>
              <p className="text-sm text-muted-foreground">مستوى: خبيرة ادخار</p>
            </div>
          </div>
          
          <div className="bg-card rounded-2xl border border-card-border overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-card-border hover:bg-muted/50 cursor-pointer">
              <div className="flex items-center gap-3">
                <Settings className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm font-medium">إعدادات الحساب</span>
              </div>
              <ChevronLeft className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex items-center justify-between p-4 border-b border-card-border hover:bg-muted/50 cursor-pointer">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm font-medium">التنبيهات والإشعارات</span>
              </div>
              <ChevronLeft className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex items-center justify-between p-4 hover:bg-muted/50 cursor-pointer">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm font-medium">الخصوصية والأمان</span>
              </div>
              <ChevronLeft className="w-4 h-4 text-muted-foreground" />
            </div>
          </div>
        </section>

        {/* Savings Calculator */}
        <section>
          <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-primary" />
            حاسبة الادخار السريعة
          </h2>
          <Card className="shadow-sm border-card-border">
            <CardContent className="p-5 space-y-4 pt-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">الادخار الشهري (ريال)</Label>
                  <Input 
                    type="number" 
                    value={saveAmount} 
                    onChange={e => setSaveAmount(e.target.value)} 
                    className="bg-muted/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">المدة (أشهر)</Label>
                  <Input 
                    type="number" 
                    value={saveMonths} 
                    onChange={e => setSaveMonths(e.target.value)} 
                    className="bg-muted/50"
                  />
                </div>
              </div>
              
              <div className="mt-4 p-4 bg-secondary/10 rounded-xl flex items-center justify-between">
                <span className="text-sm font-bold text-secondary-foreground">إجمالي المبلغ المتوقع:</span>
                <span className="text-lg font-bold text-secondary-foreground">
                  {totalSaved.toLocaleString('ar-SA')} <span className="text-xs font-normal">ريال</span>
                </span>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Investment Platforms */}
        <section>
          <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" />
            منصات استثمارية في السعودية
          </h2>
          <div className="space-y-3">
            {investmentPlatforms.map((platform, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-card border border-card-border rounded-xl shadow-sm hover-elevate cursor-pointer">
                <div>
                  <h3 className="font-bold text-sm text-foreground mb-1">{platform.name}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed max-w-[220px]">
                    {platform.description}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                  <ExternalLink className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        </section>
        
        <div className="text-center pb-8">
          <p className="text-xs text-muted-foreground">الإصدار 1.0.0</p>
          <p className="text-[10px] text-muted-foreground mt-1">صُنع بحب في السعودية</p>
        </div>
      </div>
    </div>
  );
}
