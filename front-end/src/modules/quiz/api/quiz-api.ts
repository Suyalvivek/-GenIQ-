import axios from 'axios';

const QUIZ_API = import.meta.env.VITE_API_QUIZ_BASE_URL?.replace(/[%#]$/, '') || 'http://localhost:5500/api/v1/quiz';

export const createQuiz = (quizData: unknown) => {
  console.log("Quiz API URL:", QUIZ_API);
  console.log("Full create URL:", `${QUIZ_API}/create`);
  console.log("Request data:", quizData);
  
  return axios.post(`${QUIZ_API}/create`, quizData, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
    },
  });
};

export const getAllQuizzes = () => {
  return axios.get(`${QUIZ_API}/all`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
    },
  });
};

export const getQuizById = (quizId: string) => {
  return axios.get(`${QUIZ_API}/attempt/${quizId}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
    },
  });
};

export const submitQuiz = (quizId: string, answers: string[], timeTakenSeconds = 0) => {
  return axios.post(
    `${QUIZ_API}/submit/${quizId}`,
    { answers, timeTakenSeconds },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
      },
    }
  );
};

export const generateQuiz = (topic: string, numQuestions: number = 5) => {
  const GEMINI_API = import.meta.env.VITE_API_QUIZ_BASE_URL?.replace(/\/quiz\/?$/, '/gemini') || 'http://localhost:5500/api/v1/gemini';
  return axios.post(`${GEMINI_API}/generate`, { topic, numQuestions }, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
    },
  });
};

export const getAIExplanation = (payload: {
  question: string;
  userAnswer: string;
  correctAnswer: string;
  quizTitle?: string;
}) => {
  const GEMINI_API = import.meta.env.VITE_API_QUIZ_BASE_URL?.replace(/\/quiz\/?$/, '/gemini') || 'http://localhost:5500/api/v1/gemini';
  return axios.post(`${GEMINI_API}/explain`, payload, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
    },
  });
};