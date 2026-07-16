import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import modulesRouter from "./modules";
import lessonsRouter from "./lessons";
import quizzesRouter from "./quizzes";
import tipsRouter from "./tips";
import statsRouter from "./stats";
import accountsRouter from "./accounts";
import transactionsRouter from "./transactions";
import goalsRouter from "./goals";
import challengesRouter from "./challenges";
import dashboardRouter from "./dashboard";
import episodesRouter from "./episodes";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(modulesRouter);
router.use(lessonsRouter);
router.use(quizzesRouter);
router.use(tipsRouter);
router.use(statsRouter);
router.use(accountsRouter);
router.use(transactionsRouter);
router.use(goalsRouter);
router.use(challengesRouter);
router.use(dashboardRouter);
router.use(episodesRouter);

export default router;
