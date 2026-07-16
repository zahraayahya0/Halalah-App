import { BottomNav } from "./BottomNav";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-[100dvh] bg-background">
      <div className="max-w-md mx-auto min-h-[100dvh] bg-background relative shadow-2xl pb-[80px]">
        {children}
        <BottomNav />
      </div>
    </div>
  );
}
