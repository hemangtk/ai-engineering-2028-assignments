import { Router } from "express";
import { chat, removeConversation } from "../controllers/tutor.js";
const router = Router();
router.post("/chat", chat);
router.delete("/conversations/:id", removeConversation);
export default router;
