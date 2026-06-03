import { Router } from "express";
import { getAuth } from "@clerk/express";
import { requireUser } from "../middlewares/requireUser";
import { db, profilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateMyProfileBody } from "@workspace/api-zod";

const router = Router();

router.get("/profiles/me", requireUser(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const [profile] = await db
    .select()
    .from(profilesTable)
    .where(eq(profilesTable.clerkUserId, userId));

  if (!profile) return res.status(404).json({ error: "Profile not found" });
  return res.json(profile);
});

router.put("/profiles/me", requireUser(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const parsed = UpdateMyProfileBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

  const data = parsed.data;
  const existing = await db
    .select()
    .from(profilesTable)
    .where(eq(profilesTable.clerkUserId, userId));

  if (existing.length === 0) {
    const [created] = await db
      .insert(profilesTable)
      .values({
        clerkUserId: userId,
        displayName: data.displayName,
        grade: data.grade,
        schoolType: data.schoolType,
        avatarUrl: data.avatarUrl ?? null,
        language: data.language ?? null,
        country: data.country ?? null,
        gender: data.gender ?? null,
      })
      .returning();
    return res.json(created);
  }

  const [updated] = await db
    .update(profilesTable)
    .set({
      displayName: data.displayName,
      grade: data.grade,
      schoolType: data.schoolType,
      avatarUrl: data.avatarUrl ?? null,
      language: data.language ?? null,
      country: data.country ?? null,
      gender: data.gender ?? null,
      updatedAt: new Date(),
    })
    .where(eq(profilesTable.clerkUserId, userId))
    .returning();
  return res.json(updated);
});

export default router;
