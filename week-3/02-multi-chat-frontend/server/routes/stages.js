import { Router } from "express";
import { statelessChat, arrayChat, resetArray } from "../controllers/stages.js";
// Teaching-only milestones. The real API is /api/tutor.
const router = Router();
router.post("/stateless/chat", statelessChat);
router.post("/array/chat", arrayChat);
router.delete("/array/history", resetArray);
export default router;
