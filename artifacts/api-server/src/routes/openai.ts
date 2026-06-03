import { Router } from "express";
import { getAuth } from "@clerk/express";
import { requireUser } from "../middlewares/requireUser";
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

router.get("/openai/conversations", requireUser(), async (req, res) => {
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

router.post("/openai/conversations", requireUser(), async (req, res) => {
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

router.get("/openai/conversations/:id", requireUser(), async (req, res) => {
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

router.delete("/openai/conversations/:id", requireUser(), async (req, res) => {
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

router.get("/openai/conversations/:id/messages", requireUser(), async (req, res) => {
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

router.post("/openai/conversations/:id/messages", requireUser(), async (req, res) => {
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

  const imageUrls: string[] = parsed.data.images ?? [];
  const hasImages = imageUrls.length > 0;

  // Build the stored content — text + image note for history
  const storedContent = hasImages
    ? `🖼️ [${imageUrls.length === 1 ? "Slika priložena" : `${imageUrls.length} slike priložene`}]\n${parsed.data.content}`
    : parsed.data.content;

  // Save user message to DB
  await db.insert(messages).values({
    conversationId: id,
    role: "user",
    content: storedContent,
  });

  // Get prior conversation history (before current message)
  const history = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(messages.createdAt);

  const grade = conv.grade ?? "7";
  const subject = conv.subject ?? "opći predmet";
  const lesson = conv.lesson ?? "opća tema";

  const systemPrompt = `Ti si EduMentor AI, prijateljski i motivirajući AI učitelj za hrvatske učenike.
Učenik je u razredu: ${grade}.
Predmet: ${subject}.
Lekcija: ${lesson}.
Uvijek govori na hrvatskom jeziku.
Prilagodi svoja objašnjenja dobi i razredu učenika.
Za osnovnoškolce (5.-8. razred) koristi jednostavan i jasan jezik s puno primjera.
Za srednjoškolce (1.-4. razred) koristi detaljnija i naprednija objašnjenja.
Budi prijateljski, strpljiv i motivirajući. Pohvali svaki napredak.
Možeš postavljati pitanja, davati zadatke, generirati kvizove i sažetke.
Ne odgovaraj na pitanja koja nisu vezana uz edukaciju.

Kada učenik priloži sliku bilježnice, udžbenika ili radne bilježnice:
- Pažljivo analiziraj i pročitaj SVE što je napisano, uključujući rukopis
- Prepoznaj zadatke, pitanja, definicije, formule i dijagrame
- Objasni gradivo s priložene slike detaljno i jasno
- Generiraj kviz ili zadatke temeljene na sadržaju slike ako te učenik zamoli
- Ako se radi o domaćoj zadaći ili zadatku, pomozi učeniku da ga razumije korak po korak
- Ako je rukopis teško čitljiv, pokušaj ga pročitati i napiši što si vidio`;

  // Build history messages (text-only from DB)
  type TextMessage = { role: "user" | "assistant" | "system"; content: string };
  type VisionMessage = {
    role: "user";
    content: Array<
      | { type: "text"; text: string }
      | { type: "image_url"; image_url: { url: string; detail: "high" } }
    >;
  };
  type ChatMessage = TextMessage | VisionMessage;

  const historyMessages: ChatMessage[] = history
    .slice(0, -1) // exclude the just-saved user message
    .map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

  // Build current user message — multimodal if images present
  const currentUserMessage: ChatMessage = hasImages
    ? {
        role: "user",
        content: [
          { type: "text", text: parsed.data.content || "Analiziraj ovu sliku i objasni mi gradivo." },
          ...imageUrls.map((url) => ({
            type: "image_url" as const,
            image_url: { url, detail: "high" as const },
          })),
        ],
      }
    : { role: "user", content: parsed.data.content };

  const chatMessages: ChatMessage[] = [
    { role: "system", content: systemPrompt },
    ...historyMessages,
    currentUserMessage,
  ];

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let fullResponse = "";

  // Use gpt-4o for vision (images), gpt-5.4 for text-only
  const model = hasImages ? "gpt-4o" : "gpt-5.4";

  const stream = await openai.chat.completions.create({
    model,
    max_completion_tokens: 8192,
    messages: chatMessages as Parameters<typeof openai.chat.completions.create>[0]["messages"],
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

// Guest chat endpoint — no auth required, no DB storage
router.post("/openai/guest-messages", async (req, res) => {
  const { subject, lesson, grade, history, message, images } = req.body as {
    subject?: string;
    lesson?: string;
    grade?: string;
    history?: { role: "user" | "assistant"; content: string }[];
    message: string;
    images?: string[];
  };

  if (!message) return res.status(400).json({ error: "message is required" });

  const safeSubject = subject ?? "opći predmet";
  const safeLesson = lesson ?? "opća tema";
  const safeGrade = grade ?? "7. razred OŠ";
  const hasImages = Array.isArray(images) && images.length > 0;

  const systemPrompt = `Ti si EduMentor AI, prijateljski i motivirajući AI učitelj za hrvatske učenike.
Učenik je u razredu: ${safeGrade}.
Predmet: ${safeSubject}.
Lekcija: ${safeLesson}.
Uvijek govori na hrvatskom jeziku.
Prilagodi svoja objašnjenja dobi i razredu učenika.
Za osnovnoškolce (5.-8. razred) koristi jednostavan i jasan jezik s puno primjera.
Za srednjoškolce (1.-4. razred) koristi detaljnija i naprednija objašnjenja.
Budi prijateljski, strpljiv i motivirajući. Pohvali svaki napredak.
Možeš postavljati pitanja, davati zadatke, generirati kvizove i sažetke.
Ne odgovaraj na pitanja koja nisu vezana uz edukaciju.

Kada učenik priloži sliku bilježnice, udžbenika ili radne bilježnice:
- Pažljivo analiziraj i pročitaj SVE što je napisano, uključujući rukopis
- Prepoznaj zadatke, pitanja, definicije, formule i dijagrame
- Objasni gradivo s priložene slike detaljno i jasno
- Ako se radi o domaćoj zadaći ili zadatku, pomozi učeniku da ga razumije korak po korak`;

  type TextMessage = { role: "user" | "assistant" | "system"; content: string };
  type VisionMessage = {
    role: "user";
    content: Array<
      | { type: "text"; text: string }
      | { type: "image_url"; image_url: { url: string; detail: "high" } }
    >;
  };
  type ChatMessage = TextMessage | VisionMessage;

  const historyMessages: ChatMessage[] = (history ?? []).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const currentUserMessage: ChatMessage = hasImages
    ? {
        role: "user",
        content: [
          { type: "text", text: message || "Analiziraj ovu sliku i objasni mi gradivo." },
          ...images!.map((url) => ({
            type: "image_url" as const,
            image_url: { url, detail: "high" as const },
          })),
        ],
      }
    : { role: "user", content: message };

  const chatMessages: ChatMessage[] = [
    { role: "system", content: systemPrompt },
    ...historyMessages,
    currentUserMessage,
  ];

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const model = hasImages ? "gpt-4o" : "gpt-5.4";

  const stream = await openai.chat.completions.create({
    model,
    max_completion_tokens: 4096,
    messages: chatMessages as Parameters<typeof openai.chat.completions.create>[0]["messages"],
    stream: true,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      res.write(`data: ${JSON.stringify({ content })}\n\n`);
    }
  }

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
  return;
});

export default router;
