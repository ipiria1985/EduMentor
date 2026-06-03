import { Router } from "express";
import { getAuth } from "@clerk/express";
import { requireUser } from "../middlewares/requireUser";
import { db, achievementsTable, userAchievementsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/achievements", requireUser(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const all = await db.select().from(achievementsTable);
  const earned = await db
    .select()
    .from(userAchievementsTable)
    .where(eq(userAchievementsTable.clerkUserId, userId));

  const earnedKeys = new Set(earned.map((e) => e.achievementKey));

  const result = all.map((a) => {
    const ua = earned.find((e) => e.achievementKey === a.key);
    return {
      ...a,
      earned: earnedKeys.has(a.key),
      earnedAt: ua?.earnedAt?.toISOString() ?? null,
    };
  });

  return res.json(result);
});

router.get("/achievements/earned", requireUser(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const earned = await db
    .select()
    .from(userAchievementsTable)
    .where(eq(userAchievementsTable.clerkUserId, userId));

  const keys = earned.map((e) => e.achievementKey);
  if (keys.length === 0) return res.json([]);

  const all = await db.select().from(achievementsTable);
  const result = all
    .filter((a) => keys.includes(a.key))
    .map((a) => {
      const ua = earned.find((e) => e.achievementKey === a.key);
      return {
        ...a,
        earned: true,
        earnedAt: ua?.earnedAt?.toISOString() ?? null,
      };
    });

  return res.json(result);
});

export default router;
