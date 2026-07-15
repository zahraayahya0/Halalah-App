import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { quizzesTable, quizQuestionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  GetLessonQuizParams,
  GetLessonQuizResponse,
  SubmitQuizAttemptBody,
  SubmitQuizAttemptResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/lessons/:id/quiz", async (req, res) => {
  const { id } = GetLessonQuizParams.parse({ id: Number(req.params.id) });
  const [quiz] = await db.select().from(quizzesTable).where(eq(quizzesTable.lessonId, id));
  if (!quiz) {
    res.status(404).json({ error: "No quiz for this lesson" });
    return;
  }
  const questions = await db
    .select()
    .from(quizQuestionsTable)
    .where(eq(quizQuestionsTable.quizId, quiz.id));
  res.json(
    GetLessonQuizResponse.parse({
      id: quiz.id,
      lessonId: quiz.lessonId,
      questions: questions.map((q) => ({
        id: q.id,
        question: q.question,
        options: JSON.parse(q.options),
        correctIndex: q.correctIndex,
        explanation: q.explanation ?? null,
      })),
    }),
  );
});

router.post("/quiz-attempts", async (req, res) => {
  const body = SubmitQuizAttemptBody.parse(req.body);
  const questions = await db
    .select()
    .from(quizQuestionsTable)
    .where(eq(quizQuestionsTable.quizId, body.quizId));

  let score = 0;
  const correctAnswers: number[] = [];
  questions.forEach((q, i) => {
    const answer = body.answers[i];
    if (answer === q.correctIndex) score++;
    correctAnswers.push(q.correctIndex);
  });

  const total = questions.length;
  const passed = total > 0 && score / total >= 0.6;
  const feedback = passed
    ? `أحسنت! حصلت على ${score} من ${total}. عمل رائع!`
    : `حصلت على ${score} من ${total}. حاول مرة أخرى لتحسين نتيجتك!`;

  res.json(
    SubmitQuizAttemptResponse.parse({
      score,
      total,
      passed,
      feedback,
      correctAnswers,
    }),
  );
});

export default router;
