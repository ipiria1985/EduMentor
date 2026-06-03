import { Router } from "express";
import { getAuth } from "@clerk/express";
import { requireUser } from "../middlewares/requireUser";
import { db, quizAttemptsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateQuizAttemptBody } from "@workspace/api-zod";

const router = Router();

router.get("/quizzes", requireUser(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const attempts = await db
    .select()
    .from(quizAttemptsTable)
    .where(eq(quizAttemptsTable.clerkUserId, userId))
    .orderBy(desc(quizAttemptsTable.completedAt))
    .limit(50);

  return res.json(attempts);
});

router.post("/quizzes", requireUser(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const parsed = CreateQuizAttemptBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

  const [attempt] = await db
    .insert(quizAttemptsTable)
    .values({
      clerkUserId: userId,
      subject: parsed.data.subject,
      grade: parsed.data.grade,
      lesson: parsed.data.lesson,
      totalQuestions: parsed.data.totalQuestions,
      correctAnswers: parsed.data.correctAnswers,
      score: parsed.data.score,
    })
    .returning();

  return res.status(201).json(attempt);
});

router.get("/quizzes/stats", requireUser(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const attempts = await db
    .select()
    .from(quizAttemptsTable)
    .where(eq(quizAttemptsTable.clerkUserId, userId));

  if (attempts.length === 0) {
    return res.json({ totalAttempts: 0, avgScore: 0, bestScore: 0, subjectBreakdown: [] });
  }

  const avgScore = attempts.reduce((s, a) => s + a.score, 0) / attempts.length;
  const bestScore = Math.max(...attempts.map((a) => a.score));

  const subjectMap: Record<string, { attempts: number; totalScore: number }> = {};
  for (const a of attempts) {
    if (!subjectMap[a.subject]) subjectMap[a.subject] = { attempts: 0, totalScore: 0 };
    subjectMap[a.subject].attempts++;
    subjectMap[a.subject].totalScore += a.score;
  }

  const subjectBreakdown = Object.entries(subjectMap).map(([subject, data]) => ({
    subject,
    attempts: data.attempts,
    avgScore: Math.round((data.totalScore / data.attempts) * 10) / 10,
  }));

  return res.json({
    totalAttempts: attempts.length,
    avgScore: Math.round(avgScore * 10) / 10,
    bestScore: Math.round(bestScore * 10) / 10,
    subjectBreakdown,
  });
});

export default router;
