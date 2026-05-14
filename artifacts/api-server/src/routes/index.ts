import { Router, type IRouter } from "express";
import healthRouter from "./health";
import openaiRouter from "./openai";
import profilesRouter from "./profiles";
import progressRouter from "./progress";
import quizzesRouter from "./quizzes";
import achievementsRouter from "./achievements";
import dailyRouter from "./daily";

const router: IRouter = Router();

router.use(healthRouter);
router.use(openaiRouter);
router.use(profilesRouter);
router.use(progressRouter);
router.use(quizzesRouter);
router.use(achievementsRouter);
router.use(dailyRouter);

export default router;
