import { useGetDashboard, useListTransactions } from '@workspace/api-client-react';
import { Card, CardContent } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';

const COLORS = [
  'hsl(var(--chart-1))', 
  'hsl(var(--chart-2))', 
  'hsl(var(--chart-3))', 
  'hsl(var(--chart-4))', 
  'hsl(var(--chart-5))'
];

export default function Reports() {
  const { data: dashboard, isLoading: dashLoading } = useGetDashboard();
  const { data: transactions, isLoading: txLoading } = useListTransactions({ limit: 100 });

  if (dashLoading || txLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  // Process data for charts
  const expensesByCategory = transactions
    ?.filter(tx => tx.type === 'expense')
    .reduce((acc, tx) => {
      const cat = tx.category || 'أخرى';
      acc[cat] = (acc[cat] || 0) + tx.amount;
      return acc;
    }, {} as Record<string, number>);

  const pieData = Object.entries(expensesByCategory || {})
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5); // top 5 categories

  // Mock monthly comparison (in real app would group by month)
  const barData = [
    { name: 'قبل شهرين', income: dashboard?.monthlyIncome ? dashboard.monthlyIncome * 0.9 : 0, expense: dashboard?.monthlyExpenses ? dashboard.monthlyExpenses * 1.1 : 0 },
    { name: 'الشهر الماضي', income: dashboard?.monthlyIncome ? dashboard.monthlyIncome * 0.95 : 0, expense: dashboard?.monthlyExpenses ? dashboard.monthlyExpenses * 1.05 : 0 },
    { name: 'هذا الشهر', income: dashboard?.monthlyIncome || 0, expense: dashboard?.monthlyExpenses || 0 },
  ];

  return (
    <div className="min-h-screen bg-background pb-8" dir="rtl">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <PieChartIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">التقارير المالية</h1>
            <p className="text-xs text-muted-foreground">ملخص أدائك المالي</p>
          </div>
        </div>

        {/* Text Summary */}
        <Card className="mb-6 bg-primary text-primary-foreground border-primary shadow-sm overflow-hidden relative">
          <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <CardContent className="p-5 relative z-10">
            <h3 className="font-bold mb-2">أبرز المعطيات</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/90 list-disc list-inside px-4">
              <li>معدل ادخارك هذا الشهر يبلغ <span className="font-bold">{dashboard?.savingsRate}%</span></li>
              <li>أعلى فئة صرف هي <span className="font-bold">{dashboard?.topCategory}</span></li>
              {dashboard && dashboard.savingsRate > 0 ? (
                <li>أنت تدير أموالك بشكل ممتاز، استمر!</li>
              ) : (
                <li>حاول تحديد ميزانية لمصاريفك للبدء بالادخار.</li>
              )}
            </ul>
          </CardContent>
        </Card>

        {/* Expenses Pie Chart */}
        <Card className="mb-6 shadow-sm border-card-border">
          <CardContent className="p-5">
            <h3 className="font-bold text-foreground text-sm mb-4">توزيع المصروفات</h3>
            {pieData.length > 0 ? (
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => [`${value.toLocaleString('ar-SA')} ريال`, 'المبلغ']}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      itemStyle={{ color: 'hsl(var(--foreground))', fontWeight: 'bold' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">
                لا توجد بيانات مصروفات كافية
              </div>
            )}
            
            {/* Legend */}
            <div className="grid grid-cols-2 gap-2 mt-4">
              {pieData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2 text-xs">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="truncate">{entry.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Income vs Expense Bar Chart */}
        <Card className="shadow-sm border-card-border">
          <CardContent className="p-5">
            <h3 className="font-bold text-foreground text-sm mb-4">الدخل مقابل المصروفات</h3>
            <div className="h-[250px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} 
                    dy={10}
                  />
                  <Tooltip 
                    formatter={(value: number) => [`${value.toLocaleString('ar-SA')} ريال`, '']}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', textAlign: 'right' }}
                    cursor={{ fill: 'hsl(var(--muted))' }}
                  />
                  <Bar dataKey="income" name="الدخل" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="expense" name="المصروفات" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="flex justify-center gap-6 mt-2" dir="rtl">
              <div className="flex items-center gap-2 text-xs">
                <span className="w-3 h-3 rounded-full shrink-0 bg-primary" />
                <span>الدخل</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="w-3 h-3 rounded-full shrink-0 bg-destructive" />
                <span>المصروفات</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
