import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = 'حدث خطأ أثناء تحميل البيانات', onRetry }: ErrorStateProps) {
  return (
    <div className="flex min-h-[400px] w-full items-center justify-center p-4" data-testid="error-state">
      <Alert variant="destructive" className="max-w-md">
        <AlertCircle className="h-5 w-5" />
        <AlertTitle>خطأ</AlertTitle>
        <AlertDescription className="mt-2">
          {message}
        </AlertDescription>
        {onRetry && (
          <Button onClick={onRetry} variant="outline" className="mt-4" data-testid="button-retry">
            إعادة المحاولة
          </Button>
        )}
      </Alert>
    </div>
  );
}
