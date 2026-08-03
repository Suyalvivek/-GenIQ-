import mongoose from "mongoose";

const AttemptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quiz",
      required: [true, "Quiz ID is required"],
    },
    score: {
      type: Number,
      required: [true, "Score is required"],
      min: 0,
    },
    scorePercentage: {
      type: Number,
      required: [true, "Score percentage is required"],
      min: 0,
      max: 100,
    },
    totalQuestions: {
      type: Number,
      required: [true, "Total questions count is required"],
      min: 1,
    },
    correctAnswers: {
      type: Number,
      required: [true, "Correct answers count is required"],
      min: 0,
    },
    timeTakenSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const AttemptModel = mongoose.model("Attempt", AttemptSchema);
