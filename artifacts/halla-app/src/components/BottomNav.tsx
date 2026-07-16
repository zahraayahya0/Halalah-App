import { Link, useLocation } from "wouter";
import { Home, Wallet, Target, PlayCircle, Trophy, PieChart, TrendingUp, Menu } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/", label: "الرئيسية", icon: Home },
  { path: "/wallet", label: "المحفظة", icon: Wallet },
  { path: "/goals", label: "الأهداف", icon: Target },
  { path: "/episodes", label: "تعلّم", icon: PlayCircle },
  { path: "/investments", label: "استثمار", icon: TrendingUp },
  { path: "/reports", label: "التقارير", icon: PieChart },
  { path: "/more", label: "المزيد", icon: Menu },
];

export function BottomNav() {
  const [location] = useLocation();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-card-border pb-safe">
      <div className="max-w-md mx-auto flex items-center justify-between px-2 py-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path || (item.path !== "/" && (location.startsWith(item.path) || (item.path === "/episodes" && location.startsWith("/modules"))));
          
          return (
            <Link key={item.path} href={item.path} className="flex-1">
              <div
                className={cn(
                  "flex flex-col items-center justify-center gap-1 transition-colors relative",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className={cn("w-5 h-5", isActive ? "stroke-[2.5px]" : "stroke-2")} />
                <span className="text-[10px] font-medium">{item.label}</span>
                {isActive && (
                  <span className="absolute -top-3 w-1 h-1 rounded-full bg-primary" />
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
