import { Router } from "express";
import { getAuth } from "@clerk/express";
import { requireUser } from "../middlewares/requireUser";
import { db, learningProgressTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { RecordProgressBody } from "@workspace/api-zod";

const router = Router();

router.get("/progress", requireUser(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const records = await db
    .select()
    .from(learningProgressTable)
    .where(eq(learningProgressTable.clerkUserId, userId))
    .orderBy(desc(learningProgressTable.completedAt))
    .limit(50);

  return res.json(records);
});

router.post("/progress", requireUser(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const parsed = RecordProgressBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

  const [record] = await db
    .insert(learningProgressTable)
    .values({
      clerkUserId: userId,
      subject: parsed.data.subject,
      grade: parsed.data.grade,
      lesson: parsed.data.lesson,
      activityType: parsed.data.activityType,
      score: parsed.data.score ?? null,
      durationMinutes: parsed.data.durationMinutes ?? null,
    })
    .returning();

  return res.status(201).json(record);
});

router.get("/progress/stats", requireUser(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const allRecords = await db
    .select()
    .from(learningProgressTable)
    .where(eq(learningProgressTable.clerkUserId, userId));

  const subjects = new Set(allRecords.map((r) => r.subject));
  const totalMinutes = allRecords.reduce((sum, r) => sum + (r.durationMinutes ?? 0), 0);
  const scored = allRecords.filter((r) => r.score !== null);
  const avgScore = scored.length > 0 ? scored.reduce((sum, r) => sum + (r.score ?? 0), 0) / scored.length : 0;
  const quizzes = allRecords.filter((r) => r.activityType === "quiz").length;

  const subjectCounts: Record<string, number> = {};
  for (const r of allRecords) {
    subjectCounts[r.subject] = (subjectCounts[r.subject] ?? 0) + 1;
  }
  const topSubject = Object.entries(subjectCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  const weeklyActivity = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(sevenDaysAgo);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];
    const cnt = allRecords.filter((r) => r.completedAt.toISOString().split("T")[0] === dateStr).length;
    weeklyActivity.push({ date: dateStr, count: cnt });
  }

  return res.json({
    totalSessions: allRecords.length,
    totalMinutes,
    subjectsStudied: subjects.size,
    avgScore: Math.round(avgScore * 10) / 10,
    quizzesCompleted: quizzes,
    topSubject,
    weeklyActivity,
  });
});

router.get("/progress/streak", requireUser(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const records = await db
    .select()
    .from(learningProgressTable)
    .where(eq(learningProgressTable.clerkUserId, userId))
    .orderBy(desc(learningProgressTable.completedAt));

  if (records.length === 0) {
    return res.json({ currentStreak: 0, longestStreak: 0, lastActivityDate: null });
  }

  const dates = [...new Set(records.map((r) => r.completedAt.toISOString().split("T")[0]))].sort().reverse();
  const lastActivityDate = dates[0];

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  const today = new Date().toISOString().split("T")[0];

  for (let i = 0; i < dates.length; i++) {
    const expected = new Date();
    expected.setDate(expected.getDate() - i);
    const expectedStr = expected.toISOString().split("T")[0];
    if (dates[i] === expectedStr) {
      tempStreak++;
      if (i === 0 || dates[0] === today) currentStreak = tempStreak;
    } else {
      longestStreak = Math.max(longestStreak, tempStreak);
      tempStreak = 1;
    }
  }
  longestStreak = Math.max(longestStreak, tempStreak, currentStreak);

  return res.json({ currentStreak, longestStreak, lastActivityDate });
});

router.get("/progress/recent", requireUser(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const records = await db
    .select()
    .from(learningProgressTable)
    .where(eq(learningProgressTable.clerkUserId, userId))
    .orderBy(desc(learningProgressTable.completedAt))
    .limit(10);

  return res.json(records);
});

export default router;
