import { Router } from "express";
import { createSubmission, listSubmissions, generateReview, listReviews } from "../controllers/submissions.js";
const router = Router();
router.route("/").get(listSubmissions).post(createSubmission);
router.route("/:id/reviews").get(listReviews).post(generateReview);
export default router;
