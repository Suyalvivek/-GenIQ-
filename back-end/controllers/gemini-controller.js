import { generateAIQuiz } from "../services/ai-quiz-service.js";
import { explainIncorrectQuestion } from "../services/ai-tutor-service.js";

export const generateQuiz = async (req, res) => {
  try {
    const { topic, numQuestions } = req.body;

    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return res.status(400).json({
        success: false,
        message: "Topic parameter is required",
      });
    }

    const count = Number(numQuestions) || 5;

    console.log(`Generating AI quiz for topic: "${topic}" with ${count} questions via LangChain & Groq...`);

    const quiz = await generateAIQuiz(topic, count);

    return res.status(200).json({
      success: true,
      message: "AI Quiz generated successfully",
      quiz: quiz,
    });
  } catch (error) {
    console.error("AI Quiz generation controller error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to generate AI quiz",
      error: error.message,
    });
  }
};

export const explainQuestion = async (req, res) => {
  try {
    const { question, userAnswer, correctAnswer, quizTitle } = req.body;

    if (!question || !userAnswer || !correctAnswer) {
      return res.status(400).json({
        success: false,
        message: "question, userAnswer, and correctAnswer parameters are required",
      });
    }

    console.log(`Explaining incorrect answer via LangGraph AI Tutor for question: "${question.substring(0, 30)}..."`);

    const explanation = await explainIncorrectQuestion({
      question,
      userAnswer,
      correctAnswer,
      quizTitle,
    });

    return res.status(200).json({
      success: true,
      message: "AI Tutor explanation generated successfully",
      data: explanation,
    });
  } catch (error) {
    console.error("AI Tutor controller error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to generate AI explanation",
      error: error.message,
    });
  }
};