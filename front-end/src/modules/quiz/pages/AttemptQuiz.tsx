import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getQuizById, submitQuiz, getAIExplanation } from "../api/quiz-api";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { z } from "zod";
import { toast } from "sonner";
import Header from "@/shared/components/Header";
import { Clock, AlertCircle, ArrowLeft, Trophy, Sparkles, RefreshCw, Bot, Lightbulb, CheckCircle2, XCircle, Loader2 } from "lucide-react";

const createAnswerSchema = (length: number) =>
  z.object({
    answers: z.array(z.string().min(1, "Select an answer")).length(length),
  });

const AttemptQuiz = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<any>(null);
  const [result, setResult] = useState<any>(null);
  const [answerSchema, setAnswerSchema] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiExplanations, setAiExplanations] = useState<Record<number, { loading: boolean; error?: string; data?: any }>>({});

  const QUIZ_TIME_MINUTES = 10;

  const form = useForm({
    resolver: answerSchema ? zodResolver(answerSchema) : undefined,
    defaultValues: { answers: [] },
  });

  const { handleSubmit, setValue, watch } = form;

  const handleAskAI = async (index: number, question: string, userAnswer: string, correctAnswer: string) => {
    setAiExplanations((prev) => ({
      ...prev,
      [index]: { loading: true },
    }));

    try {
      const res = await getAIExplanation({
        question,
        userAnswer: userAnswer || "None selected",
        correctAnswer,
        quizTitle: quiz?.title || "Assessment",
      });

      if (res.data?.data) {
        setAiExplanations((prev) => ({
          ...prev,
          [index]: { loading: false, data: res.data.data },
        }));
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err: any) {
      console.error("AI Tutor request failed:", err);
      setAiExplanations((prev) => ({
        ...prev,
        [index]: { loading: false, error: err.response?.data?.message || "Failed to generate AI tutor explanation" },
      }));
      toast.error("AI Tutor could not process explanation at this time.");
    }
  };

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await getQuizById(id!);
        const q = res.data?.quiz || res.data;

        if (!q) {
          throw new Error("No quiz data received");
        }

        setQuiz(q);
        setAnswerSchema(createAnswerSchema(q.questions.length));
        form.reset({
          answers: new Array(q.questions.length).fill(""),
        });
        setTimeLeft(QUIZ_TIME_MINUTES * 60);
      } catch (error) {
        console.error("Failed to fetch quiz:", error);
        setError("Failed to load quiz");
        toast.error("Failed to load quiz");
        navigate("/dashboard");
      }
    };

    fetchQuiz();
  }, [id]);

  useEffect(() => {
    if (timeLeft <= 0 || !quiz || result) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, quiz, result]);

  const saveStatsToLocalStorage = (scorePercentage: number) => {
    try {
      const existingStr = localStorage.getItem("testengine_user_stats");
      let stats = existingStr
        ? JSON.parse(existingStr)
        : { quizzesTaken: 0, averageScore: 0, highestScore: 0, totalTimeMinutes: 0 };

      const newTaken = stats.quizzesTaken + 1;
      const newAvg = (stats.averageScore * stats.quizzesTaken + scorePercentage) / newTaken;
      const newHighest = Math.max(stats.highestScore || 0, scorePercentage);
      const timeSpentMin = Math.ceil((QUIZ_TIME_MINUTES * 60 - timeLeft) / 60) || 1;
      const newTime = (stats.totalTimeMinutes || 0) + timeSpentMin;

      const updated = {
        quizzesTaken: newTaken,
        averageScore: newAvg,
        highestScore: newHighest,
        totalTimeMinutes: newTime,
      };

      localStorage.setItem("testengine_user_stats", JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save stats", e);
    }
  };

  const answers = watch("answers") || [];
  const answeredCount = answers.filter((answer: string) => answer && answer.trim() !== "").length;
  const progress = quiz && quiz.questions?.length ? (answeredCount / quiz.questions.length) * 100 : 0;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleAutoSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    toast.info("Time's up! Submitting quiz automatically...");

    const timeTakenSeconds = QUIZ_TIME_MINUTES * 60 - timeLeft;

    try {
      const res = await submitQuiz(id!, answers, timeTakenSeconds);
      const resultData = res.data?.result || res.data;
      setResult(resultData);
      saveStatsToLocalStorage(resultData.scorePercentage || 0);
      toast.success("Quiz submitted successfully!");
    } catch (error) {
      console.error("Auto-submit failed:", error);
      toast.error("Failed to submit quiz");
      setError("Failed to submit quiz");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmit = async (data: any) => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const timeTakenSeconds = QUIZ_TIME_MINUTES * 60 - timeLeft;

    try {
      const res = await submitQuiz(id!, data.answers, timeTakenSeconds);
      const resultData = res.data?.result || res.data;
      setResult(resultData);
      saveStatsToLocalStorage(resultData.scorePercentage || 0);
      toast.success("Quiz submitted successfully!");
    } catch (error) {
      console.error("Quiz submission failed:", error);
      toast.error("Failed to submit quiz");
      setError("Failed to submit quiz");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-[#f8fafc] text-slate-900">
        <Header />
        <div className="container mx-auto px-4 py-16">
          <div className="glass-panel p-8 rounded-2xl max-w-md mx-auto text-center border border-slate-200 bg-white shadow-md">
            <AlertCircle className="w-12 h-12 text-rose-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">Something Went Wrong</h2>
            <p className="text-slate-600 text-xs mb-6">{error}</p>
            <Button onClick={() => navigate("/dashboard")} className="glow-button text-white font-semibold rounded-xl text-xs">
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen bg-[#f8fafc] text-slate-900">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="relative inline-flex mb-4">
            <div className="w-12 h-12 rounded-full border-2 border-indigo-200 border-t-indigo-600 animate-spin"></div>
            <Sparkles className="w-5 h-5 text-indigo-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          </div>
          <p className="text-slate-600 font-medium text-xs">Preparing quiz assessment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 pb-16 transition-colors duration-300">
      <Header />

      <div className="container mx-auto px-4 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Quiz Header Hero Panel */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 shadow-sm relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-cyan-500/10 rounded-full blur-2xl pointer-events-none"></div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
              <div>
                <button
                  onClick={() => navigate("/dashboard")}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 mb-2 transition-colors font-semibold"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
                </button>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">{quiz.title}</h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                    Quiz Assessment
                  </span>
                </div>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">{quiz.description || "Complete all questions to evaluate your knowledge."}</p>
              </div>

              {!result && (
                <div className="flex items-center gap-3 self-start md:self-auto bg-slate-100/80 dark:bg-slate-800/80 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-inner">
                  <Clock className={`w-5 h-5 ${timeLeft <= 60 ? "text-rose-600 animate-pulse" : "text-indigo-600 dark:text-indigo-400"}`} />
                  <div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-400 uppercase font-extrabold tracking-wider">Time Remaining</div>
                    <div className={`text-lg font-black tracking-tight ${timeLeft <= 60 ? "text-rose-600" : "text-slate-900 dark:text-white"}`}>
                      {formatTime(timeLeft)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {!result && (
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <span>Progress</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {answeredCount} of {quiz.questions.length} Questions ({Math.round(progress)}%)
                  </span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-slate-700">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 rounded-full transition-all duration-300 shadow-sm"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>

          {!result ? (
            /* ACTIVE QUIZ QUESTION FORM */
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {quiz.questions.map((q: any, index: number) => (
                <div
                  key={index}
                  className="glass-panel p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 shadow-sm space-y-5"
                >
                  <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                      Question {index + 1} of {quiz.questions.length}
                    </span>
                    <span
                      className={`text-[11px] px-3 py-1 rounded-full font-bold transition-all ${answers[index]
                          ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
                        }`}
                    >
                      {answers[index] ? "✓ Answered" : "Unanswered"}
                    </span>
                  </div>

                  <p className="text-slate-900 dark:text-white font-bold text-base md:text-lg leading-snug">{q.question}</p>

                  <RadioGroup
                    value={answers[index]}
                    onValueChange={(val) => {
                      const updated = [...answers];
                      updated[index] = val;
                      setValue("answers", updated, { shouldValidate: true });
                    }}
                    className="space-y-3 pt-1"
                  >
                    {q.options.map((opt: string, optIdx: number) => {
                      const isSelected = answers[index] === opt;
                      return (
                        <label
                          key={optIdx}
                          htmlFor={`q${index}-opt${optIdx}`}
                          className={`flex items-center space-x-3 p-4 rounded-2xl border transition-all cursor-pointer ${isSelected
                              ? "bg-indigo-50/90 dark:bg-indigo-950/60 border-indigo-500 text-indigo-950 dark:text-indigo-100 shadow-sm ring-1 ring-indigo-500/20"
                              : "bg-slate-50/50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70"
                            }`}
                        >
                          <RadioGroupItem value={opt} id={`q${index}-opt${optIdx}`} className="border-indigo-500 text-indigo-600" />
                          <span className="text-sm font-medium leading-relaxed">{opt}</span>
                        </label>
                      );
                    })}
                  </RadioGroup>
                </div>
              ))}

              <div className="glass-panel p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between shadow-sm">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/dashboard")}
                  className="border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  disabled={isSubmitting || answeredCount === 0}
                  className="glow-button text-white font-bold text-xs px-7 py-3 rounded-xl shadow-md"
                >
                  {isSubmitting ? "Submitting..." : "Submit Quiz"}
                </Button>
              </div>
            </form>
          ) : (
            /* COMPLETED QUIZ RESULTS & BREAKDOWN PANEL */
            <div className="glass-panel p-6 md:p-10 rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 shadow-xl text-center space-y-8 animate-in zoom-in-95 duration-300">
              
              {/* Top Banner Badge */}
              <div className="space-y-4">
                <div className="relative inline-flex items-center justify-center">
                  <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-indigo-500 via-blue-500 to-cyan-400 p-[2px] shadow-lg shadow-indigo-500/20">
                    <div className="w-full h-full bg-white dark:bg-slate-900 rounded-[22px] flex items-center justify-center">
                      <Trophy className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">Quiz Completed!</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm mt-1">Here is a comprehensive breakdown of your quiz assessment performance.</p>
                </div>
              </div>

              {/* Performance Score Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
                <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/60 dark:to-blue-950/60 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-900/60 shadow-sm">
                  <span className="text-[11px] font-extrabold uppercase text-indigo-600 dark:text-indigo-400 tracking-wider">Total Score</span>
                  <div className="text-3xl font-black gradient-text mt-1">
                    {result.scorePercentage?.toFixed(1)}%
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Percentage Accuracy</span>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-700/60 shadow-sm">
                  <span className="text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-400 tracking-wider">Correct Answers</span>
                  <div className="text-3xl font-black text-slate-900 dark:text-white mt-1">
                    {result.correct} <span className="text-base text-slate-400 font-medium">/ {result.total}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Questions Passed</span>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-700/60 shadow-sm">
                  <span className="text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-400 tracking-wider">Performance Tier</span>
                  <div className="mt-2.5">
                    {result.scorePercentage >= 80 ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        🌟 Mastery Unlocked
                      </span>
                    ) : result.scorePercentage >= 50 ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                        👍 Good Effort
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                        📚 Needs Practice
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Detailed Breakdown */}
              {result.results && result.results.length > 0 && (
                <div className="text-left space-y-5 pt-6 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Detailed Question Breakdown</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Click <strong className="text-indigo-600 dark:text-indigo-400 font-semibold">"Ask AI Tutor"</strong> on incorrect answers for instant LangGraph concept remediation.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {result.results.map((item: any, index: number) => {
                      const expState = aiExplanations[index];

                      return (
                        <div
                          key={index}
                          className={`p-5 rounded-2xl border transition-all ${
                            item.isCorrect
                              ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-900/40 text-slate-800 dark:text-slate-200"
                              : "bg-rose-50/50 dark:bg-rose-950/20 border-rose-200/80 dark:border-rose-900/40 text-slate-800 dark:text-slate-200"
                          }`}
                        >
                          <div className="flex justify-between items-start gap-3 mb-2">
                            <p className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                              Question {index + 1}: {item.question}
                            </p>
                            <span
                              className={`text-[10px] font-extrabold uppercase px-3 py-1 rounded-full shrink-0 ${
                                item.isCorrect
                                  ? "bg-emerald-100 dark:bg-emerald-900/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700"
                                  : "bg-rose-100 dark:bg-rose-900/80 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-700"
                              }`}
                            >
                              {item.isCorrect ? "Correct" : "Incorrect"}
                            </span>
                          </div>

                          {!item.isCorrect && (
                            <div className="mt-3 space-y-3.5">
                              {/* Choice Comparison Box */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-white/80 dark:bg-slate-900/80 p-3.5 rounded-xl border border-rose-200/60 dark:border-rose-900/40">
                                <div className="flex items-start gap-2">
                                  <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                                  <div>
                                    <span className="text-[10px] uppercase font-bold text-rose-500 block">Your Answer</span>
                                    <span className="font-semibold text-rose-700 dark:text-rose-400">{item.userAnswer || "None selected"}</span>
                                  </div>
                                </div>

                                <div className="flex items-start gap-2 border-t sm:border-t-0 sm:border-l border-slate-100 dark:border-slate-800 pt-2 sm:pt-0 sm:pl-3">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                  <div>
                                    <span className="text-[10px] uppercase font-bold text-emerald-600 block">Correct Answer</span>
                                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">{item.correctAnswer}</span>
                                  </div>
                                </div>
                              </div>

                              {/* AI Tutor Remediation Section */}
                              <div>
                                {!expState && (
                                  <Button
                                    type="button"
                                    onClick={() => handleAskAI(index, item.question, item.userAnswer, item.correctAnswer)}
                                    size="sm"
                                    className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 hover:from-indigo-700 hover:to-cyan-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-md shadow-indigo-500/20 hover:scale-[1.02] transition-all flex items-center gap-2"
                                  >
                                    <Bot className="w-4 h-4" /> Ask AI Tutor Why
                                  </Button>
                                )}

                                {expState?.loading && (
                                  <div className="flex items-center gap-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50/90 dark:bg-indigo-950/70 p-3.5 rounded-xl border border-indigo-200 dark:border-indigo-800 animate-pulse">
                                    <Loader2 className="w-4 h-4 animate-spin text-indigo-600 dark:text-indigo-400" />
                                    <span>LangGraph AI Agent is analyzing why your choice was incorrect...</span>
                                  </div>
                                )}

                                {expState?.data && (
                                  <div className="bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/60 rounded-2xl p-4.5 space-y-3.5 shadow-lg animate-in fade-in-50 duration-300">
                                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                                      <div className="flex items-center gap-2">
                                        <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 p-[1px]">
                                          <div className="w-full h-full bg-white dark:bg-slate-900 rounded-[11px] flex items-center justify-center">
                                            <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                                          </div>
                                        </div>
                                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                                          {expState.data.conceptTitle || "Concept Clarification"}
                                        </span>
                                      </div>
                                      <span className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/80 px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                                        LangGraph AI Agent
                                      </span>
                                    </div>

                                    <div className="text-xs space-y-2.5 text-slate-700 dark:text-slate-300">
                                      <div className="bg-rose-50/50 dark:bg-rose-950/30 p-2.5 rounded-xl border border-rose-200/50 dark:border-rose-900/40">
                                        <span className="font-bold text-rose-600 dark:text-rose-400 block mb-0.5">Why your answer was incorrect:</span>
                                        <p className="leading-relaxed">{expState.data.whyWrong}</p>
                                      </div>

                                      <div className="bg-emerald-50/50 dark:bg-emerald-950/30 p-2.5 rounded-xl border border-emerald-200/50 dark:border-emerald-900/40">
                                        <span className="font-bold text-emerald-600 dark:text-emerald-400 block mb-0.5">Why the correct answer holds:</span>
                                        <p className="leading-relaxed">{expState.data.whyCorrect}</p>
                                      </div>
                                    </div>

                                    <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 p-3 rounded-xl text-xs flex items-start gap-2.5 text-amber-900 dark:text-amber-200">
                                      <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                      <div>
                                        <span className="font-bold">Key Takeaway: </span>
                                        <span>{expState.data.keyTakeaway}</span>
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {expState?.error && (
                                  <div className="text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/50 p-3 rounded-xl border border-rose-200 dark:border-rose-900/50">
                                    {expState.error}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap justify-center gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button
                  onClick={() => navigate("/dashboard")}
                  className="glow-button text-white font-bold text-xs px-7 py-3 rounded-xl shadow-md"
                >
                  Back to Dashboard
                </Button>
                <Button
                  variant="outline"
                  onClick={() => window.location.reload()}
                  className="border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold rounded-xl flex items-center gap-2"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Retake Quiz
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttemptQuiz;