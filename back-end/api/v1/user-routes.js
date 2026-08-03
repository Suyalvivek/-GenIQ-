import express from "express";
import { login, profile, register, getStats, getAttempts, getLeaderboardData, handleToggleBookmark, getBookmarks } from "../../controllers/user-controller.js";
import { auth } from "../../utils/middlewares/auth.js";

const router = express.Router();

router.post('/login', login);
router.post('/register', register);

// Protected routes
router.get('/profile', auth, profile);
router.get('/stats', auth, getStats);
router.get('/attempts', auth, getAttempts);
router.get('/leaderboard', auth, getLeaderboardData);
router.post('/bookmark/:quizId', auth, handleToggleBookmark);
router.get('/bookmarks', auth, getBookmarks);

export default router;