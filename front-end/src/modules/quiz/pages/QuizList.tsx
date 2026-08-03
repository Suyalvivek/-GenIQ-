import { useEffect, useState } from "react";
import { getAllQuizzes } from "../api/quiz-api";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Clock, FileText, Sparkles, Play, CheckCircle2 } from "lucide-react";
import Header from "@/shared/components/Header";

type Quiz = {
  _id: string;
  title: string;
  description?: string;
  questions?: any[];
  createdAt?: string;
};

interface QuizListProps {
  showHeader?: boolean;
}

const QuizList = ({ showHeader = true }: QuizListProps) => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        setLoading(true);
        const res = await getAllQuizzes();
        const quizData = res.data?.quizzes || res.data || [];
        const data = Array.isArray(quizData) ? quizData : [];
        setQuizzes(data);
      } catch (err) {
        console.error("Failed to fetch quizzes:", err);
        setQuizzes([]);
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, []);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className={showHeader ? "min-h-screen bg-[#f8fafc]" : ""}>
        {showHeader && <Header />}
        <div className="container mx-auto px-4 py-12">
          <div className="text-center py-16">
            <div className="relative inline-flex">
              <div className="w-12 h-12 rounded-full border-2 border-indigo-200 border-t-indigo-600 animate-spin"></div>
              <Sparkles className="w-5 h-5 text-indigo-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
            </div>
            <p className="mt-4 text-slate-500 font-medium text-xs">Loading available quizzes...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={showHeader ? "min-h-screen bg-[#f8fafc] text-slate-900" : "text-slate-900"}>
      {showHeader && <Header />}

      <div className={showHeader ? "container mx-auto px-4 py-10" : ""}>
        {showHeader && (
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-600 border border-indigo-200 mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Interactive Knowledge Assessment
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3 text-slate-900">
              Available <span className="gradient-text">Quizzes</span>
            </h2>
            <p className="text-slate-600 text-sm md:text-base">
              Test your coding skills, earn scores, and track your performance with our interactive quizzes.
            </p>
          </div>
        )}

        {quizzes.length === 0 ? (
          <div className="text-center py-12">
            <div className="glass-panel p-8 rounded-2xl max-w-md mx-auto border border-slate-200 bg-white shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4 border border-indigo-100">
                <FileText className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">No Quizzes Available</h3>
              <p className="text-slate-500 text-xs mb-4">No active quizzes found right now. Please check back later!</p>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz) => (
              <div
                key={quiz._id}
                className="glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col justify-between border border-slate-200 bg-white group relative shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" /> Active
                    </span>
                    {quiz.createdAt && (
                      <span className="text-[11px] text-slate-400">
                        {formatDate(quiz.createdAt)}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors mb-2 line-clamp-1">
                    {quiz.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-2 mb-6 min-h-[36px]">
                    {quiz.description || "Challenge yourself and test your skills with this quiz assessment."}
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1 rounded-lg border border-slate-200 font-medium">
                      <FileText className="h-3.5 w-3.5 text-indigo-600" />
                      <span>{quiz.questions?.length || 0} Questions</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1 rounded-lg border border-slate-200 font-medium">
                      <Clock className="h-3.5 w-3.5 text-cyan-600" />
                      <span>10 Min</span>
                    </div>
                  </div>

                  <Button
                    onClick={() => navigate(`/quiz/attempt/${quiz._id}`)}
                    className="w-full glow-button text-white font-semibold text-xs py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" /> Start Quiz
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizList;