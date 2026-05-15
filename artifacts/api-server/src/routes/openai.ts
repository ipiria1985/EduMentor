import { Router } from "express";
import { requireAuth, getAuth } from "@clerk/express";
import { db, conversations, messages } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  CreateOpenaiConversationBody,
  SendOpenaiMessageBody,
  GetOpenaiConversationParams,
  DeleteOpenaiConversationParams,
  ListOpenaiMessagesParams,
  SendOpenaiMessageParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/openai/conversations", requireAuth(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const convs = await db
    .select()
    .from(conversations)
    .where(eq(conversations.userId, userId))
    .orderBy(desc(conversations.createdAt))
    .limit(50);

  return res.json(convs.map((c) => ({
    id: c.id,
    title: c.title,
    subject: c.subject ?? null,
    grade: c.grade ?? null,
    lesson: c.lesson ?? null,
    createdAt: c.createdAt.toISOString(),
  })));
});

router.post("/openai/conversations", requireAuth(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const parsed = CreateOpenaiConversationBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

  const [conv] = await db
    .insert(conversations)
    .values({
      userId,
      title: parsed.data.title,
      subject: parsed.data.subject ?? null,
      grade: parsed.data.grade ?? null,
      lesson: parsed.data.lesson ?? null,
    })
    .returning();

  return res.status(201).json({
    id: conv.id,
    title: conv.title,
    subject: conv.subject ?? null,
    grade: conv.grade ?? null,
    lesson: conv.lesson ?? null,
    createdAt: conv.createdAt.toISOString(),
  });
});

router.get("/openai/conversations/:id", requireAuth(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { id } = GetOpenaiConversationParams.parse({ id: parseInt(String(req.params.id)) });

  const [conv] = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, id));

  if (!conv || conv.userId !== userId) {
    return res.status(404).json({ error: "Conversation not found" });
  }

  const msgs = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(messages.createdAt);

  return res.json({
    id: conv.id,
    title: conv.title,
    subject: conv.subject ?? null,
    grade: conv.grade ?? null,
    lesson: conv.lesson ?? null,
    createdAt: conv.createdAt.toISOString(),
    messages: msgs.map((m) => ({
      id: m.id,
      conversationId: m.conversationId,
      role: m.role,
      content: m.content,
      createdAt: m.createdAt.toISOString(),
    })),
  });
});

router.delete("/openai/conversations/:id", requireAuth(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { id } = DeleteOpenaiConversationParams.parse({ id: parseInt(String(req.params.id)) });

  const [conv] = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, id));

  if (!conv || conv.userId !== userId) {
    return res.status(404).json({ error: "Conversation not found" });
  }

  await db.delete(messages).where(eq(messages.conversationId, id));
  await db.delete(conversations).where(eq(conversations.id, id));

  return res.status(204).send();
});

router.get("/openai/conversations/:id/messages", requireAuth(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { id } = ListOpenaiMessagesParams.parse({ id: parseInt(String(req.params.id)) });

  const [conv] = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, id));

  if (!conv || conv.userId !== userId) {
    return res.status(404).json({ error: "Conversation not found" });
  }

  const msgs = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(messages.createdAt);

  return res.json(msgs.map((m) => ({
    id: m.id,
    conversationId: m.conversationId,
    role: m.role,
    content: m.content,
    createdAt: m.createdAt.toISOString(),
  })));
});

router.post("/openai/conversations/:id/messages", requireAuth(), async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { id } = SendOpenaiMessageParams.parse({ id: parseInt(String(req.params.id)) });
  const parsed = SendOpenaiMessageBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

  const [conv] = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, id));

  if (!conv || conv.userId !== userId) {
    return res.status(404).json({ error: "Conversation not found" });
  }

  // Save user message
  await db.insert(messages).values({
    conversationId: id,
    role: "user",
    content: parsed.data.content,
  });

  // Get conversation history
  const history = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(messages.createdAt);

  const grade = conv.grade ?? "7";
  const subject = conv.subject ?? "opći predmet";
  const lesson = conv.lesson ?? "opća tema";

  const systemPrompt = `Ti si Pametni Učitelj AI, prijateljski i motivirajući AI učitelj za hrvatske učenike.
Učenik je u razredu: ${grade}.
Predmet: ${subject}.
Lekcija: ${lesson}.
Uvijek govori na hrvatskom jeziku.
Prilagodi svoja objašnjenja dobi i razredu učenika.
Za osnovnoškolce (5.-8. razred) koristi jednostavan i jasan jezik s puno primjera.
Za srednjoškolce (1.-4. razred) koristi detaljnija i naprednija objašnjenja.
Budi prijateljski, strpljiv i motivirajući. Pohvali svaki napredak.
Možeš postavljati pitanja, davati zadatke, generirati kvizove i sažetke.
Ne odgovaraj na pitanja koja nisu vezana uz edukaciju.`;

  const chatMessages = [
    { role: "system" as const, content: systemPrompt },
    ...history.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  ];

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let fullResponse = "";

  const stream = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 8192,
    messages: chatMessages,
    stream: true,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      fullResponse += content;
      res.write(`data: ${JSON.stringify({ content })}\n\n`);
    }
  }

  // Save assistant response
  await db.insert(messages).values({
    conversationId: id,
    role: "assistant",
    content: fullResponse,
  });

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
  return;
});

export default router;
