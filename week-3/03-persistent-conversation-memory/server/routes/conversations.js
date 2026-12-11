import { Router } from "express";
import { list, messages } from "../controllers/conversations.js";
const router = Router();
router.get("/", list);
router.get("/:id/messages", messages);
export default router;
