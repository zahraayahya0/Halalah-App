import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { Layout } from '@/components/Layout';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import Onboarding from '@/pages/onboarding';

// Pages
import Home from '@/pages/home';
import Wallet from '@/pages/wallet';
import Goals from '@/pages/goals';
import Challenges from '@/pages/challenges';
import Reports from '@/pages/reports';
import More from '@/pages/more';
import Modules from '@/pages/modules';
import ModuleDetail from '@/pages/module-detail';
import Lesson from '@/pages/lesson';
import Quiz from '@/pages/quiz';
import Episodes from '@/pages/episodes';
import EpisodePlay from '@/pages/episode-play';
import Investments from '@/pages/investments';
import InvestDetail from '@/pages/invest-detail';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();

function Router() {
  const { status, user, login } = useAuth();

  // Show nothing while checking session
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin" />
          <p className="text-white/70 text-sm">جارٍ التحميل...</p>
        </div>
      </div>
    );
  }

  // Show onboarding for first-time visitors
  if (status === 'unauthenticated') {
    return <Onboarding onSuccess={(u) => login(u)} />;
  }

  // Authenticated — show the app
  return (
    <Switch>
      {/* Full-screen routes — no Layout/BottomNav */}
      <Route path="/episode/:id/play" component={EpisodePlay} />

      {/* Normal routes with Layout */}
      <Route>
        <Layout>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/wallet" component={Wallet} />
            <Route path="/goals" component={Goals} />
            <Route path="/challenges" component={Challenges} />
            <Route path="/reports" component={Reports} />
            <Route path="/more" component={More} />

            <Route path="/episodes" component={Episodes} />
            <Route path="/modules" component={Modules} />
            <Route path="/modules/:id" component={ModuleDetail} />
            <Route path="/lessons/:id" component={Lesson} />
            <Route path="/quiz/:lessonId" component={Quiz} />
            <Route path="/investments" component={Investments} />
            <Route path="/invest/:id" component={InvestDetail} />

            <Route component={NotFound} />
          </Switch>
        </Layout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
