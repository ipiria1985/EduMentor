import { Router } from "express";
import { getAuth } from "@clerk/express";
import { requireUser } from "../middlewares/requireUser";
import { db, dailyChallengesTable, dailyChallengeCompletionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CompleteDailyChallengeBody } from "@workspace/api-zod";

const router = Router();

router.get("/daily-challenge", requireUser(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const today = new Date().toISOString().split("T")[0];
  const [challenge] = await db
    .select()
    .from(dailyChallengesTable)
    .where(eq(dailyChallengesTable.date, today));

  if (!challenge) {
    return res.status(404).json({ error: "No daily challenge for today" });
  }

  const [completion] = await db
    .select()
    .from(dailyChallengeCompletionsTable)
    .where(eq(dailyChallengeCompletionsTable.clerkUserId, userId));

  const completed = !!completion && completion.challengeDate === today;

  return res.json({ ...challenge, completed });
});

router.post("/daily-challenge", requireUser(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const parsed = CompleteDailyChallengeBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

  const today = new Date().toISOString().split("T")[0];
  const [challenge] = await db
    .select()
    .from(dailyChallengesTable)
    .where(eq(dailyChallengesTable.date, today));

  if (!challenge) return res.status(404).json({ error: "No daily challenge today" });

  await db
    .insert(dailyChallengeCompletionsTable)
    .values({ clerkUserId: userId, challengeDate: today })
    .onConflictDoNothing();

  return res.json({ ...challenge, completed: true });
});

export default router;
