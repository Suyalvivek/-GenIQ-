import { Play, Sparkles, Zap, Shield, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const HeroSection = () => {
  return (
    <section className="relative py-20 sm:py-28 bg-[#f8fafc] text-slate-900 overflow-hidden border-b border-slate-200/80">
      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-semibold border border-indigo-200 shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Next-Gen Interactive Quiz Platform</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15]">
            Create, Attempt & Master <br />
            <span className="gradient-text">Interactive Quizzes</span>
          </h1>

          {/* Subtitle */}
          <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            TestEngine provides modern glassmorphic test creation, real-time scoring, live statistics tracking, and AI-powered question generation.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              to="/quiz/list"
              className="w-full sm:w-auto glow-button text-white font-semibold text-xs h-12 px-8 rounded-xl flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <Play className="w-4 h-4 fill-current" /> Browse Quizzes
            </Link>
            <Link
              to="/dashboard"
              className="w-full sm:w-auto glass-panel text-slate-700 hover:text-indigo-600 font-semibold text-xs h-12 px-8 rounded-xl border border-slate-300 flex items-center justify-center gap-2 transition-all hover:bg-slate-100/80"
            >
              Open User Dashboard
            </Link>
          </div>

          {/* Trust Badges */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 font-medium">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-indigo-600" />
              <span>Instant AI Quiz Generation</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-600" />
              <span>Role-Based Access Control</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-600" />
              <span>Clean Glassmorphic UI</span>
            </div>
          </div>
        </div>

        {/* Hero Interactive Mockup Card */}
        <div className="mt-14 max-w-4xl mx-auto">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-xl bg-white/90">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-rose-400"></div>
                <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
              </div>
              <span className="text-[11px] font-semibold text-slate-400 font-mono">TestEngine Assessment Platform</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="text-xs text-slate-500 font-medium">Active Quizzes</div>
                <div className="text-2xl font-black text-slate-900">12+</div>
                <div className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                  <span>✓ Available Now</span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="text-xs text-slate-500 font-medium">Avg Completion</div>
                <div className="text-2xl font-black text-indigo-600">89.4%</div>
                <div className="text-[11px] text-indigo-600 font-medium flex items-center gap-1">
                  <span>⚡ Instant Evaluation</span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="text-xs text-slate-500 font-medium">AI Generation</div>
                <div className="text-2xl font-black text-cyan-600">&lt; 3 Sec</div>
                <div className="text-[11px] text-cyan-600 font-medium flex items-center gap-1">
                  <span>✨ Powered by Gemini</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;