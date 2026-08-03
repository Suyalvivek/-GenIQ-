import express from "express";
import { generateQuiz, explainQuestion } from "../../controllers/gemini-controller.js";

const router = express.Router();

router.post('/generate', generateQuiz); // AI Quiz Generation
router.post('/explain', explainQuestion);  // LangGraph AI Tutor Remediation

export default router;