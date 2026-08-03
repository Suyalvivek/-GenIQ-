import { Target, CheckCircle, Zap, TrendingUp, Award } from 'lucide-react';

const About = () => {
  return (
    <section id="about" className="py-20 sm:py-28 bg-[#f8fafc] text-slate-900 border-b border-slate-200/80">
      <div className="container mx-auto px-4 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-semibold border border-indigo-200 shadow-sm">
            <Target className="w-3.5 h-3.5" />
            Empowering Learning
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
            Built for Students, Educators & <br />
            <span className="gradient-text">Developer Communities</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            TestEngine provides an accessible, rapid platform to build interactive multiple-choice tests, track stats, and evaluate subject-matter mastery.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-6">
            <h3 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Why TestEngine?
            </h3>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Designed with glassmorphism aesthetics and lightweight reactive components, TestEngine ensures creating and taking quizzes is fast, intuitive, and modern.
            </p>

            <div className="space-y-4 pt-2">
              <div className="glass-panel p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Simple & Clean Controls</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Focus on answering questions with clear timers, auto-scroll choice lists, and score summary breakdown.</p>
                </div>
              </div>

              <div className="glass-panel p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Instant AI Quiz Generation</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Leverage Google Gemini integration on the backend to automatically construct quizzes for any topic in seconds.</p>
                </div>
              </div>

              <div className="glass-panel p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0 border border-cyan-100">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Continuous Growth</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Track your quizzes completed, average score percentages, and total time spent right on your dashboard.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel p-8 rounded-3xl border border-slate-200 bg-white shadow-lg space-y-6">
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Platform Statistics</h4>
                <p className="text-xs text-slate-500">TestEngine Metrics</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center">
                <div className="text-2xl font-black gradient-text">500+</div>
                <div className="text-[11px] text-slate-500 font-medium">Quizzes Created</div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center">
                <div className="text-2xl font-black text-cyan-600">2.5k+</div>
                <div className="text-[11px] text-slate-500 font-medium">Active Learners</div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center">
                <div className="text-2xl font-black text-emerald-600">98%</div>
                <div className="text-[11px] text-slate-500 font-medium">Satisfaction Rate</div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center">
                <div className="text-2xl font-black text-amber-600">24/7</div>
                <div className="text-[11px] text-slate-500 font-medium">Uptime Ready</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
 