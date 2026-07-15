import { useState } from 'react';
import { useParams, Link, useLocation } from 'wouter';
import { ArrowRight, CheckCircle2, XCircle, Trophy, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ErrorState } from '@/components/ErrorState';
import { useGetLessonQuiz, useSubmitQuizAttempt, getGetLessonQuizQueryKey } from '@workspace/api-client-react';
import type { QuizAttemptResult } from '@workspace/api-client-react';

export default function Quiz() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const lessonId = params.lessonId ? Number(params.lessonId) : 0;

  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<QuizAttemptResult | null>(null);

  const { 
    data: quiz, 
    isLoading, 
    error,
    refetch 
  } = useGetLessonQuiz(lessonId, {
    query: { 
      enabled: !!lessonId,
      queryKey: getGetLessonQuizQueryKey(lessonId)
    }
  });

  const submitQuiz = useSubmitQuizAttempt();

  const handleAnswerChange = (questionIndex: number, answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    if (!quiz) return;
    
    submitQuiz.mutate(
      { data: { quizId: quiz.id, answers } },
      {
        onSuccess: (data) => {
          setResult(data);
        }
      }
    );
  };

  const handleRetry = () => {
    setAnswers([]);
    setResult(null);
  };

  if (error) {
    return <ErrorState message="فشل تحميل الاختبار" onRetry={() => refetch()} />;
  }

  if (isLoading || !quiz) {
    return <LoadingSpinner />;
  }

  const progress = (answers.filter(a => a !== undefined).length / quiz.questions.length) * 100;
  const allAnswered = answers.length === quiz.questions.length && answers.every(a => a !== undefined);

  // Results View
  if (result) {
    return (
      <div className="min-h-screen bg-background py-12 px-4" dir="rtl">
        <div className="container mx-auto max-w-3xl">
          <Link href={`/lessons/${lessonId}`}>
            <Button variant="ghost" className="mb-6 gap-2" data-testid="button-back-to-lesson">
              <ArrowRight className="h-4 w-4" />
              العودة إلى الدرس
            </Button>
          </Link>

          <Card className={`mb-8 border-4 ${result.passed ? 'border-primary' : 'border-secondary'}`}>
            <CardContent className="p-8 text-center">
              <div className="flex justify-center mb-6">
                {result.passed ? (
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/20">
                    <Trophy className="h-10 w-10 text-primary" />
                  </div>
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary/20">
                    <RotateCcw className="h-10 w-10 text-secondary" />
                  </div>
                )}
              </div>

              <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-result-title">
                {result.passed ? 'أحسنت! لقد نجحت' : 'حاول مرة أخرى'}
              </h2>

              <div className="text-5xl font-bold text-primary mb-4" data-testid="text-score">
                {result.score} / {result.total}
              </div>

              <p className="text-lg text-muted-foreground mb-6" data-testid="text-feedback">
                {result.feedback}
              </p>

              <div className="flex flex-wrap gap-4 justify-center">
                <Button onClick={handleRetry} variant="outline" className="gap-2" data-testid="button-retry-quiz">
                  <RotateCcw className="h-4 w-4" />
                  إعادة الاختبار
                </Button>
                <Button onClick={() => setLocation(`/lessons/${lessonId}`)} className="gap-2" data-testid="button-back-to-lesson-final">
                  العودة إلى الدرس
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Show correct answers */}
          {result.correctAnswers && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-foreground mb-4">الإجابات الصحيحة:</h3>
              {quiz.questions.map((question, index) => {
                const userAnswer = answers[index];
                const correctAnswer = result.correctAnswers?.[index];
                const isCorrect = userAnswer === correctAnswer;

                return (
                  <Card key={question.id} className={`border-r-4 ${isCorrect ? 'border-r-primary' : 'border-r-secondary'}`}>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-start gap-2">
                        {isCorrect ? (
                          <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-1" />
                        ) : (
                          <XCircle className="h-5 w-5 text-secondary shrink-0 mt-1" />
                        )}
                        <span>{question.question}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {correctAnswer !== undefined && (
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-muted-foreground">الإجابة الصحيحة:</p>
                          <p className="text-primary font-semibold">{question.options[correctAnswer]}</p>
                          {question.explanation && (
                            <p className="text-sm text-muted-foreground mt-3">{question.explanation}</p>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Quiz Taking View
  return (
    <div className="min-h-screen bg-background py-12 px-4" dir="rtl">
      <div className="container mx-auto max-w-3xl">
        <Link href={`/lessons/${lessonId}`}>
          <Button variant="ghost" className="mb-6 gap-2" data-testid="button-back-to-lesson-quiz">
            <ArrowRight className="h-4 w-4" />
            العودة إلى الدرس
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-4">اختبار الدرس</h1>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>الأسئلة المجاب عليها: {answers.filter(a => a !== undefined).length} / {quiz.questions.length}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>

        <div className="space-y-6 mb-8">
          {quiz.questions.map((question, questionIndex) => (
            <Card key={question.id} data-testid={`card-question-${questionIndex}`}>
              <CardHeader>
                <CardTitle className="text-lg">
                  <span className="text-primary ml-2">السؤال {questionIndex + 1}</span>
                  {question.question}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={answers[questionIndex]?.toString()}
                  onValueChange={(value) => handleAnswerChange(questionIndex, Number(value))}
                >
                  {question.options.map((option, optionIndex) => (
                    <div key={optionIndex} className="flex items-center space-x-2 space-x-reverse mb-3">
                      <RadioGroupItem value={optionIndex.toString()} id={`q${questionIndex}-o${optionIndex}`} data-testid={`radio-q${questionIndex}-o${optionIndex}`} />
                      <Label htmlFor={`q${questionIndex}-o${optionIndex}`} className="flex-1 cursor-pointer text-base">
                        {option}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="bg-muted/30">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-foreground mb-1">جاهز لإرسال الاختبار؟</p>
                <p className="text-sm text-muted-foreground">
                  {allAnswered ? 'تم الإجابة على جميع الأسئلة' : `يجب الإجابة على جميع الأسئلة (${answers.filter(a => a !== undefined).length}/${quiz.questions.length})`}
                </p>
              </div>
              <Button
                size="lg"
                disabled={!allAnswered || submitQuiz.isPending}
                onClick={handleSubmit}
                className="gap-2"
                data-testid="button-submit-quiz"
              >
                {submitQuiz.isPending ? 'جاري الإرسال...' : 'إرسال الإجابات'}
                <CheckCircle2 className="h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
