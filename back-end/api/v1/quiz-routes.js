import express from "express";
import { create, getAll, getById, submit } from "../../controllers/quiz-controller.js";
import { auth } from "../../utils/middlewares/auth.js";
import { optionalAuth } from "../../utils/middlewares/optional-auth.js";

const router = express.Router();

router.get('/all', getAll); // fetch quiz on dashboard
router.get('/attempt/:id', getById);
router.post('/submit/:id', optionalAuth, submit); // Submit answers with optional user tracking
router.post('/create', auth, create); // for admin - protected

export default router;