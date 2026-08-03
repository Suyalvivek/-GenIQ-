import { Zap, Bot, Trophy, CheckCircle, Smartphone, BookOpen } from 'lucide-react';

const FeatureSection = () => {
  const features = [
    {
      icon: <Bot className="w-6 h-6 text-indigo-600" />,
      title: "LangChain & Groq AI Generation",
      description: "Auto-generate full multiple choice quizzes from any topic string in under 3 seconds using LangChain & Groq LLM integration.",
      badge: "AI Powered"
    },
    {
      icon: <BookOpen className="w-6 h-6 text-indigo-600" />,
      title: "LangGraph AI Quiz Tutor",
      description: "Get instant step-by-step explanations for incorrect answers, missing concept breakdowns, and key takeaways powered by LangGraph.",
      badge: "AI Remediation"
    },
    {
      icon: <Trophy className="w-6 h-6 text-emerald-600" />,
      title: "Live Stats & Analytics",
      description: "Track your average score percentage, total quizzes completed, and time spent on your personalized user dashboard.",
      badge: "Analytics"
    },
    {
      icon: <CheckCircle className="w-6 h-6 text-cyan-600" />,
      title: "Instant Scoring & Feedback",
      description: "Get detailed question-by-question breakdowns immediately after completing a quiz with correct answer highlights.",
      badge: "Evaluation"
    },
    {
      icon: <Zap className="w-6 h-6 text-amber-600" />,
      title: "Timed Assessment Engine",
      description: "Countdown timer with automatic submission upon expiration to simulate real-world testing environments.",
      badge: "Real-time"
    },
    {
      icon: <Smartphone className="w-6 h-6 text-rose-600" />,
      title: "Fully Responsive Layout",
      description: "Seamless user experience across desktop monitors, tablets, and mobile devices with interactive drawers.",
      badge: "Cross-Platform"
    }
  ];

  return (
    <section id="features" className="py-20 sm:py-28 bg-[#f8fafc] text-slate-900 border-b border-slate-200/80">
      <div className="container mx-auto px-4 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-semibold border border-indigo-200 shadow-sm">
            <Zap className="w-3.5 h-3.5" />
            Core Capabilities
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
            Engineered for Fast, <br />
            <span className="gradient-text">Seamless Testing</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Everything you need to construct, deliver, and complete quizzes with maximum clarity and zero clutter.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="glass-panel glass-panel-hover p-8 rounded-3xl border border-slate-200 bg-white shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center border border-indigo-100">
                    {feature.icon}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                    {feature.badge}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900">{feature.title}</h3>
                <p className="text-slate-600 text-xs leading-relaxed">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureSection;