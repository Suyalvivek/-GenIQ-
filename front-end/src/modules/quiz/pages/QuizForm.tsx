import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createQuiz, generateQuiz } from "@/modules/quiz/api/quiz-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { toast } from "sonner";
import Header from "@/shared/components/Header";
import { Plus, Trash2, Sparkles, BookOpen, Bot, ArrowLeft } from "lucide-react";

const quizSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  questions: z
    .array(
      z.object({
        question: z.string().min(5, "Question must be at least 5 characters"),
        options: z
          .array(z.string().min(1, "Option cannot be empty"))
          .length(4, "Each question must have exactly 4 options"),
        correctAnswer: z.string().min(1, "Correct answer is required"),
      })
    )
    .min(1, "At least one question is required"),
});

type QuizFormData = z.infer<typeof quizSchema>;

const QuizForm = () => {
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState<number>(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm<QuizFormData>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      title: "",
      description: "",
      questions: [
        {
          question: "",
          options: ["", "", "", ""],
          correctAnswer: "",
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "questions",
  });

  const handleGenerateQuiz = async () => {
    if (!topic.trim()) {
      toast.error("Please enter a topic for AI quiz generation");
      return;
    }

    setIsGenerating(true);
    try {
      const res = await generateQuiz(topic, numQuestions);
      const generatedData = res.data?.quiz || res.data;

      if (generatedData && generatedData.questions) {
        reset({
          title: generatedData.title || `Quiz on ${topic}`,
          description: generatedData.description || `AI generated assessment for ${topic}`,
          questions: generatedData.questions,
        });
        toast.success(`AI Quiz loaded into form (${generatedData.questions.length} questions)! Review and click Save.`);
      }
    } catch (error: any) {
      console.error("AI Generation failed:", error);
      toast.error(error.response?.data?.message || "Failed to generate quiz with AI");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateAndSaveQuiz = async () => {
    if (!topic.trim()) {
      toast.error("Please enter a topic for AI quiz generation");
      return;
    }

    setIsGenerating(true);
    try {
      const res = await generateQuiz(topic, numQuestions);
      const generatedData = res.data?.quiz || res.data;

      if (generatedData && generatedData.questions && generatedData.questions.length > 0) {
        const payload = {
          title: generatedData.title || `Quiz on ${topic}`,
          description: generatedData.description || `AI generated assessment for ${topic}`,
          questions: generatedData.questions,
        };
        await createQuiz(payload);
        toast.success("AI Quiz created & saved to database successfully!");
        navigate("/dashboard");
      } else {
        toast.error("Failed to parse valid AI quiz data");
      }
    } catch (error: any) {
      console.error("AI Generation & Save failed:", error);
      toast.error(error.response?.data?.message || "Failed to generate and save quiz");
    } finally {
      setIsGenerating(false);
    }
  };

  const onSubmit = async (data: QuizFormData) => {
    setIsSubmitting(true);
    try {
      await createQuiz(data);
      toast.success("Quiz created successfully!");
      navigate("/dashboard");
    } catch (error: any) {
      console.error("Quiz creation failed:", error);
      toast.error(error.response?.data?.message || "Failed to create quiz");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-16">
      <Header />

      <div className="container mx-auto px-4 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header section */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200 bg-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <button
                onClick={() => navigate("/dashboard")}
                className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-600 mb-2 transition-colors font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
              </button>
              <h1 className="text-2xl font-extrabold text-slate-900">Create New Quiz</h1>
              <p className="text-xs text-slate-500 mt-1">Build manual question sets or leverage LangChain / Groq AI auto-generation.</p>
            </div>
          </div>

          {/* AI Generator Box */}
          <div className="glass-panel p-6 rounded-3xl border border-indigo-200 bg-white shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Generate Quiz with LangChain / Groq AI</h3>
                <p className="text-[11px] text-slate-500">Specify the topic and number of questions to auto-generate structured assessments.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-5">
                <Input
                  placeholder="e.g., React Hooks, Node.js Async/Await, Data Structures"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="glass-input rounded-xl text-xs h-10 w-full"
                />
              </div>

              <div className="sm:col-span-3">
                <select
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Number(e.target.value))}
                  className="glass-input rounded-xl text-xs h-10 w-full bg-white border border-slate-200 px-3 text-slate-700 font-medium focus:outline-none focus:border-indigo-500"
                >
                  <option value={3}>3 Questions</option>
                  <option value={5}>5 Questions</option>
                  <option value={10}>10 Questions</option>
                  <option value={15}>15 Questions</option>
                  <option value={20}>20 Questions</option>
                </select>
              </div>

              <div className="sm:col-span-4 flex gap-2">
                <Button
                  type="button"
                  onClick={handleGenerateQuiz}
                  disabled={isGenerating}
                  variant="outline"
                  className="border-indigo-200 text-indigo-600 hover:bg-indigo-50 text-xs font-semibold px-3 h-10 rounded-xl flex items-center justify-center gap-1.5 flex-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isGenerating ? "Drafting..." : "Populate Form"}
                </Button>
                <Button
                  type="button"
                  onClick={handleGenerateAndSaveQuiz}
                  disabled={isGenerating}
                  className="glow-button text-white text-xs font-semibold px-3 h-10 rounded-xl flex items-center justify-center gap-1.5 flex-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {isGenerating ? "Creating..." : "Generate & Save"}
                </Button>
              </div>
            </div>
          </div>

          {/* Manual Quiz Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-200 bg-white shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <BookOpen className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Quiz Basic Information</h3>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-700">Quiz Title *</Label>
                <Input
                  {...register("title")}
                  placeholder="e.g. Master JavaScript Fundamentals"
                  className="glass-input rounded-xl text-xs h-10"
                />
                {errors.title && <p className="text-rose-600 text-[11px]">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-700">Description</Label>
                <Textarea
                  {...register("description")}
                  placeholder="Provide a short summary of what this quiz evaluates..."
                  className="glass-input rounded-xl text-xs p-3"
                  rows={3}
                />
              </div>
            </div>

            {/* Questions Builder */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-base">Questions List ({fields.length})</h3>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    append({
                      question: "",
                      options: ["", "", "", ""],
                      correctAnswer: "",
                    })
                  }
                  className="border-slate-200 text-slate-700 hover:bg-slate-100 text-xs rounded-xl flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5 text-indigo-600" /> Add Question
                </Button>
              </div>

              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4 relative"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                      Question {index + 1}
                    </span>
                    {fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-slate-700">Question Text *</Label>
                    <Input
                      {...register(`questions.${index}.question`)}
                      placeholder="Enter question text..."
                      className="glass-input rounded-xl text-xs h-10"
                    />
                    {errors.questions?.[index]?.question && (
                      <p className="text-rose-600 text-[11px]">{errors.questions[index]?.question?.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {[0, 1, 2, 3].map((optIndex) => (
                      <div key={optIndex} className="space-y-1">
                        <Label className="text-[11px] text-slate-500 font-medium">Option {optIndex + 1}</Label>
                        <Input
                          {...register(`questions.${index}.options.${optIndex}`)}
                          placeholder={`Option ${optIndex + 1}`}
                          className="glass-input rounded-xl text-xs h-9"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5 pt-2">
                    <Label className="text-xs font-medium text-slate-700">Correct Answer *</Label>
                    <select
                      {...register(`questions.${index}.correctAnswer`)}
                      className="w-full glass-input rounded-xl text-xs h-10 px-3 border border-slate-300"
                    >
                      <option value="">-- Select Correct Answer --</option>
                      {watch(`questions.${index}.options`)?.map((opt: string, optIdx: number) => (
                        <option key={optIdx} value={opt}>
                          {opt || `Option ${optIdx + 1}`}
                        </option>
                      ))}
                    </select>
                    {errors.questions?.[index]?.correctAnswer && (
                      <p className="text-rose-600 text-[11px]">{errors.questions[index]?.correctAnswer?.message}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="glass-panel p-4 rounded-2xl border border-slate-200 bg-white flex items-center justify-between shadow-sm">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/dashboard")}
                className="border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="glow-button text-white font-semibold text-xs px-6 py-2.5 rounded-xl shadow-md"
              >
                {isSubmitting ? "Publishing..." : "Publish Quiz"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default QuizForm;