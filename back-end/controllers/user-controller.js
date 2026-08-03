import { register as registerUser, login as loginUser, getUserById, toggleBookmark as toggleUserBookmark, getUserBookmarks } from '../services/user-service.js';
import { getUserStats as fetchUserStats, getUserAttempts as fetchUserAttempts, getLeaderboard as fetchLeaderboard } from '../services/attempt-service.js';
import { encryptPassword, compareHash } from '../utils/services/password-hash.js';
import { generateToken } from '../utils/services/token.js';

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const user = await loginUser({ email, password });

    const token = generateToken({
      userId: user._id,
      email: user.email,
      role: user.role
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          email: user.email,
          role: user.role
        },
        token: token
      }
    });
  } catch (error) {
    console.error('Login error:', error.message);
    if (error.message === 'Invalid credentials') {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const register = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, and name are required'
      });
    }

    const userData = {
      email,
      password,
      name,
      role: 'user'
    };

    await registerUser(userData);

    // For registration, we need to get the user to generate token
    const user = await loginUser({ email, password });

    const token = generateToken({
      userId: user._id,
      email: user.email,
      role: user.role
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user._id,
          email: user.email,
          role: user.role
        },
        token: token
      }
    });
  } catch (error) {
    console.error('Registration error:', error.message);
    if(error.message === 'User with this email already exists'){
      return res.status(401).json({
        success: false,
        message: 'User with this email already exists'
      });
    }
      
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const profile = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const user = await getUserById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          bookmarks: user.bookmarks || []
        }
      }
    });
  } catch (error) {
    console.error('Profile fetch error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getStats = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const stats = await fetchUserStats(userId);
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Fetch user stats error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user stats',
      error: error.message
    });
  }
};

export const getAttempts = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const attempts = await fetchUserAttempts(userId);
    res.status(200).json({
      success: true,
      count: attempts.length,
      data: attempts
    });
  } catch (error) {
    console.error('Fetch user attempts error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch attempt history',
      error: error.message
    });
  }
};

export const getLeaderboardData = async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 10;
    const leaderboard = await fetchLeaderboard(limit);
    res.status(200).json({
      success: true,
      data: leaderboard
    });
  } catch (error) {
    console.error('Fetch leaderboard error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leaderboard',
      error: error.message
    });
  }
};

export const handleToggleBookmark = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const quizId = req.params.quizId;

    if (!quizId) {
      return res.status(400).json({
        success: false,
        message: 'Quiz ID parameter is required'
      });
    }

    const result = await toggleUserBookmark(userId, quizId);
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Toggle bookmark error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle bookmark',
      error: error.message
    });
  }
};

export const getBookmarks = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const bookmarks = await getUserBookmarks(userId);
    res.status(200).json({
      success: true,
      data: bookmarks
    });
  } catch (error) {
    console.error('Get bookmarks error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookmarks',
      error: error.message
    });
  }
};
