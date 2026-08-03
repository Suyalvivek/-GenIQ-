import { AttemptModel } from '../models/attempt-model.js';
import { UserModel } from '../models/user-model.js';
import mongoose from 'mongoose';

export const recordAttempt = async ({
  userId,
  quizId,
  score,
  scorePercentage,
  totalQuestions,
  correctAnswers,
  timeTakenSeconds = 0,
}) => {
  if (!userId || !quizId) {
    throw new Error('User ID and Quiz ID are required to record an attempt');
  }

  const attempt = new AttemptModel({
    userId,
    quizId,
    score,
    scorePercentage,
    totalQuestions,
    correctAnswers,
    timeTakenSeconds,
  });

  return await attempt.save();
};

export const getUserAttempts = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error('Invalid user ID format');
  }

  const attempts = await AttemptModel.find({ userId })
    .populate('quizId', 'title description questions')
    .sort({ completedAt: -1 });

  return attempts;
};

export const getUserStats = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error('Invalid user ID format');
  }

  const userObjectId = new mongoose.Types.ObjectId(userId);

  const statsAggregation = await AttemptModel.aggregate([
    { $match: { userId: userObjectId } },
    {
      $group: {
        _id: '$userId',
        quizzesTaken: { $sum: 1 },
        totalPercentage: { $sum: '$scorePercentage' },
        highestScore: { $max: '$scorePercentage' },
        totalSeconds: { $sum: '$timeTakenSeconds' },
      },
    },
  ]);

  if (statsAggregation.length === 0) {
    return {
      quizzesTaken: 0,
      averageScore: 0,
      highestScore: 0,
      totalTimeMinutes: 0,
    };
  }

  const result = statsAggregation[0];
  const averageScore = Math.round((result.totalPercentage / result.quizzesTaken) * 10) / 10;
  const totalTimeMinutes = Math.ceil(result.totalSeconds / 60);

  return {
    quizzesTaken: result.quizzesTaken,
    averageScore,
    highestScore: Math.round(result.highestScore),
    totalTimeMinutes,
  };
};

export const getLeaderboard = async (limit = 10) => {
  const leaderboard = await AttemptModel.aggregate([
    {
      $group: {
        _id: '$userId',
        quizzesTaken: { $sum: 1 },
        totalScore: { $sum: '$scorePercentage' },
        averageScore: { $avg: '$scorePercentage' },
        highestScore: { $max: '$scorePercentage' },
      },
    },
    { $sort: { averageScore: -1, quizzesTaken: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        name: '$user.name',
        email: '$user.email',
        role: '$user.role',
        quizzesTaken: 1,
        averageScore: { $round: ['$averageScore', 1] },
        highestScore: { $round: ['$highestScore', 0] },
      },
    },
  ]);

  return leaderboard;
};
