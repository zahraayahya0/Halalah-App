import { useState } from 'react';
import { useListAccounts, useListTransactions } from '@workspace/api-client-react';
import { Card, CardContent } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Wallet as WalletIcon, ArrowDownRight, ArrowUpRight, Filter, Receipt } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default function Wallet() {
  const { data: accounts, isLoading: accountsLoading } = useListAccounts();
  const { data: transactions, isLoading: txLoading } = useListTransactions({ limit: 50 });
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');

  const filteredTransactions = transactions?.filter(tx => {
    if (filter === 'all') return true;
    return tx.type === filter;
  });

  const totalBalance = accounts?.reduce((acc, account) => acc + account.balance, 0) || 0;

  if (accountsLoading || txLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <div className="bg-primary/5 p-6 border-b border-border">
        <h1 className="text-2xl font-bold text-foreground mb-6">المحفظة</h1>
        
        {/* Total Accounts Balance */}
        <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm mb-6 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-secondary/10 rounded-full -ml-8 -mb-8 blur-xl"></div>
          
          <WalletIcon className="w-8 h-8 text-primary mb-3" />
          <p className="text-sm text-muted-foreground mb-1">إجمالي الأرصدة</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold tracking-tight text-foreground">
              {totalBalance.toLocaleString('ar-SA')}
            </span>
            <span className="text-sm text-muted-foreground">ريال</span>
          </div>
        </div>

        {/* Accounts List (Horizontal Scroll) */}
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar -mx-6 px-6">
          {accounts?.map((account) => (
            <div 
              key={account.id} 
              className="snap-center shrink-0 w-[240px] bg-card border border-card-border rounded-xl p-4 shadow-sm hover-elevate transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                  style={{ backgroundColor: account.color || 'hsl(var(--primary))' }}
                >
                  <Receipt className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium px-2 py-1 bg-muted rounded-full">
                  {account.type === 'savings' ? 'ادخار' : account.type === 'checking' ? 'جاري' : account.type}
                </span>
              </div>
              <h3 className="font-bold text-foreground mb-1">{account.name}</h3>
              <p className="text-xl font-bold text-foreground">
                {account.balance.toLocaleString('ar-SA')} <span className="text-xs font-normal text-muted-foreground">ريال</span>
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Transactions Section */}
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-foreground">العمليات الأخيرة</h2>
          
          <div className="flex bg-muted p-1 rounded-lg">
            <button 
              onClick={() => setFilter('all')}
              className={cn("text-xs px-3 py-1.5 rounded-md transition-colors", filter === 'all' ? "bg-background shadow-sm font-medium" : "text-muted-foreground")}
            >
              الكل
            </button>
            <button 
              onClick={() => setFilter('income')}
              className={cn("text-xs px-3 py-1.5 rounded-md transition-colors", filter === 'income' ? "bg-background shadow-sm font-medium" : "text-muted-foreground")}
            >
              دخل
            </button>
            <button 
              onClick={() => setFilter('expense')}
              className={cn("text-xs px-3 py-1.5 rounded-md transition-colors", filter === 'expense' ? "bg-background shadow-sm font-medium" : "text-muted-foreground")}
            >
              صرف
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {filteredTransactions?.length === 0 ? (
            <div className="text-center py-10 bg-card rounded-xl border border-card-border">
              <Receipt className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-20" />
              <p className="text-sm text-muted-foreground">لا توجد عمليات تطابق الفلتر</p>
            </div>
          ) : (
            filteredTransactions?.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-4 bg-card border border-card-border rounded-xl shadow-sm hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center",
                    tx.type === 'income' ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"
                  )}>
                    {tx.type === 'income' ? <ArrowDownRight className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-foreground mb-0.5">{tx.description || tx.category}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(tx.date).toLocaleDateString('ar-SA', { day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                </div>
                <div className={cn(
                  "font-bold text-sm",
                  tx.type === 'income' ? "text-emerald-600" : "text-foreground"
                )}>
                  {tx.type === 'income' ? '+' : '-'} {tx.amount.toLocaleString('ar-SA')}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
