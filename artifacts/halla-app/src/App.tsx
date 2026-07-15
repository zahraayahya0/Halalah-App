import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { Navbar } from '@/components/Navbar';
import Home from '@/pages/home';
import Modules from '@/pages/modules';
import ModuleDetail from '@/pages/module-detail';
import Lesson from '@/pages/lesson';
import Quiz from '@/pages/quiz';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();

function Router() {
  return (
    <>
      <Navbar />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/modules" component={Modules} />
        <Route path="/modules/:id" component={ModuleDetail} />
        <Route path="/lessons/:id" component={Lesson} />
        <Route path="/quiz/:lessonId" component={Quiz} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
