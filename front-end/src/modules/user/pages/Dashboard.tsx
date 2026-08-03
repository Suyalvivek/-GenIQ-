import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Clock,
  Bookmark,
  Trophy,
  Award,
  User,
  Settings,
  Sparkles,
  Search,
  PlusCircle,
  TrendingUp,
  Lock,
  Flame,
  LogOut,
  Target,
  FileText,
  Zap,
  Code2,
  Star,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import QuizList from "@/modules/quiz/pages/QuizList";
import { getUserRole, logout } from "@/shared/utils/auth";
import { getAllQuizzes } from "@/modules/quiz/api/quiz-api";
import {
  getUserStats,
  getUserAttempts,
  getLeaderboard,
  getBookmarks,
  toggleBookmark,
  getProfile
} from "@/modules/user/api/user-api";

interface UserStats {
  quizzesTaken: number;
  averageScore: number;
  highestScore: number;
  totalTimeMinutes: number;
}

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [role, setRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("User");
  const [userEmail, setUserEmail] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [backendQuizzes, setBackendQuizzes] = useState<any[]>([]);
  const [attemptsList, setAttemptsList] = useState<any[]>([]);
  const [leaderboardList, setLeaderboardList] = useState<any[]>([]);
  const [bookmarksList, setBookmarksList] = useState<any[]>([]);
  const [stats, setStats] = useState<UserStats>({
    quizzesTaken: 0,
    averageScore: 0,
    highestScore: 0,
    totalTimeMinutes: 0,
  });

  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    try {
      const userRole = getUserRole();
      setRole(userRole);

      // Fetch user profile
      try {
        const profRes = await getProfile();
        if (profRes.data?.data?.user) {
          const u = profRes.data.data.user;
          setUserName(u.name || "User");
          setUserEmail(u.email || "");
          localStorage.setItem("user", JSON.stringify(u));
        }
      } catch (err) {
        console.warn("Using local user info fallback", err);
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const u = JSON.parse(storedUser);
          if (u.name) setUserName(u.name);
          if (u.email) setUserEmail(u.email);
        }
      }

      // Fetch stats from backend
      try {
        const statsRes = await getUserStats();
        if (statsRes.data?.data) {
          setStats(statsRes.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch user stats:", err);
      }

      // Fetch attempts history
      try {
        const attemptsRes = await getUserAttempts();
        const attemptsData = attemptsRes.data?.data || [];
        setAttemptsList(attemptsData);
      } catch (err) {
        console.error("Failed to fetch attempts:", err);
      }

      // Fetch available quizzes
      try {
        const quizRes = await getAllQuizzes();
        const quizData = quizRes.data?.quizzes || quizRes.data || [];
        if (Array.isArray(quizData)) {
          setBackendQuizzes(quizData);
        }
      } catch (err) {
        console.error("Failed to fetch quizzes:", err);
      }

      // Fetch leaderboard
      try {
        const lbRes = await getLeaderboard();
        const lbData = lbRes.data?.data || [];
        setLeaderboardList(lbData);
      } catch (err) {
        console.error("Failed to fetch leaderboard:", err);
      }

      // Fetch bookmarks
      try {
        const bmRes = await getBookmarks();
        const bmData = bmRes.data?.data || [];
        setBookmarksList(bmData);
      } catch (err) {
        console.error("Failed to fetch bookmarks:", err);
      }
    } catch (err) {
      console.error("Error fetching dashboard data", err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleToggleBookmark = async (quizId: string) => {
    try {
      await toggleBookmark(quizId);
      const bmRes = await getBookmarks();
      setBookmarksList(bmRes.data?.data || []);
    } catch (err) {
      console.error("Failed to toggle bookmark:", err);
    }
  };

  const isBookmarked = (quizId: string) => {
    return bookmarksList.some((bm: any) => bm._id === quizId);
  };

  // Nav Items configuration
  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "quizzes", label: "My Quizzes", icon: BookOpen },
    { id: "attempts", label: "My Attempts", icon: Clock },
    { id: "bookmarks", label: "Bookmarks", icon: Bookmark },
    { id: "leaderboard", label: "Leaderboard", icon: Trophy },
    { id: "badges", label: "Badges", icon: Award },
    { id: "profile", label: "Profile", icon: User },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const badges = [
    { title: "First Attempt", desc: "Attempt your first quiz", icon: Award, color: "text-amber-500 bg-amber-50 border-amber-200", unlocked: stats.quizzesTaken >= 1 },
    { title: "High Scorer", desc: "Score 80% or above", icon: Star, color: "text-amber-500 bg-amber-50 border-amber-200", unlocked: stats.highestScore >= 80 },
    { title: "Quiz Master", desc: "Complete 10 quizzes", icon: Trophy, color: "text-indigo-500 bg-indigo-50 border-indigo-200", unlocked: stats.quizzesTaken >= 10 },
    { title: "Consistent Learner", desc: "Active attempt streak", icon: Flame, color: "text-emerald-500 bg-emerald-50 border-emerald-200", unlocked: stats.quizzesTaken >= 3 },
    { title: "Dedicated", desc: "Spend 1 hour testing", icon: Zap, color: "text-indigo-500 bg-indigo-50 border-indigo-200", unlocked: stats.totalTimeMinutes >= 60 },
    { title: "Pro Challenger", desc: "Unlock more badges", icon: Lock, color: "text-slate-400 bg-slate-100 border-slate-200", unlocked: false },
  ];

  const formatHoursMinutes = (totalMinutes: number) => {
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    if (hours === 0) return `${mins}m`;
    return `${hours}h ${mins}m`;
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const filteredQuizzes = backendQuizzes.filter((q) =>
    q.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    q.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col md:flex-row">
      {/* LEFT SIDEBAR */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-4 md:p-6 flex flex-col justify-between shrink-0 shadow-sm">
        <div className="space-y-6">
          {/* Brand Logo */}
          <div className="flex items-center px-2 cursor-pointer" onClick={() => navigate("/")}>
            <img
              src="/logo_light.png"
              alt="TestEngine Logo"
              className="h-14 md:h-18 w-auto dark:hidden object-contain"
            />
            <img
              src="/logo_dark.png"
              alt="TestEngine Dark Logo"
              className="h-14 md:h-18 w-auto hidden dark:block object-contain"
            />
          </div>

          {/* Nav Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${isActive
                      ? "bg-indigo-50/90 text-indigo-600 shadow-sm border border-indigo-100"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Footer / Logout */}
        <div className="mt-8 pt-3 border-t border-slate-100 flex items-center justify-between px-1">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-900 truncate">{userName}</p>
              <p className="text-[10px] text-slate-400 truncate">{userEmail || role || "Student"}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-4 md:p-8 space-y-8 overflow-y-auto">
        {/* Top Bar / Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              Welcome back, {userName}! 👋
            </h1>
            <p className="text-xs md:text-sm text-slate-500 font-medium mt-1">
              Ready to test your knowledge today?
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Bar */}
            <div className="relative flex-1 md:w-64">
              <input
                type="text"
                placeholder="Search quizzes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-900 text-xs rounded-xl pl-3.5 pr-9 py-2.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 shadow-sm"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            </div>

            {/* Admin Create Button */}
            {role === "admin" && (
              <Button
                onClick={() => navigate("/quiz/create")}
                className="glow-button text-white font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-sm shrink-0"
              >
                <PlusCircle className="w-4 h-4" /> Create Quiz
              </Button>
            )}
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* STAT CARDS GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
              {/* Card 1: Quizzes Attempted */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between space-y-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Quizzes Attempted</p>
                  <h3 className="text-2xl font-black text-slate-900 mt-1">{stats.quizzesTaken}</h3>
                  <div className="flex items-center gap-1 mt-2 text-[11px] font-bold text-emerald-600">
                    <TrendingUp className="w-3.5 h-3.5" /> Dynamic <span className="text-slate-400 font-normal">from Database</span>
                  </div>
                </div>
              </div>

              {/* Card 2: Average Score */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between space-y-4">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Average Score</p>
                  <h3 className="text-2xl font-black text-slate-900 mt-1">{stats.averageScore}%</h3>
                  <div className="flex items-center gap-1 mt-2 text-[11px] font-bold text-emerald-600">
                    <TrendingUp className="w-3.5 h-3.5" /> Overall <span className="text-slate-400 font-normal">Performance</span>
                  </div>
                </div>
              </div>

              {/* Card 3: Best Score */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between space-y-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Best Score</p>
                  <h3 className="text-2xl font-black text-slate-900 mt-1">{stats.highestScore}%</h3>
                  <p className="text-[11px] text-slate-400 font-medium mt-2">Highest Recorded</p>
                </div>
              </div>

              {/* Card 4: Time Spent */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between space-y-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Time Spent</p>
                  <h3 className="text-2xl font-black text-slate-900 mt-1">{formatHoursMinutes(stats.totalTimeMinutes)}</h3>
                  <div className="flex items-center gap-1 mt-2 text-[11px] font-bold text-emerald-600">
                    <TrendingUp className="w-3.5 h-3.5" /> Total <span className="text-slate-400 font-normal">Assessment Time</span>
                  </div>
                </div>
              </div>
            </div>

            {/* MIDDLE SECTION: 2 COLUMNS (Recent Attempts + Performance Overview Chart) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Recent Attempts */}
              <div className="lg:col-span-6 glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">Recent Attempts</h3>
                  {attemptsList.length > 0 && (
                    <button onClick={() => setActiveTab("attempts")} className="text-xs text-indigo-600 hover:underline font-semibold">
                      View All ({attemptsList.length})
                    </button>
                  )}
                </div>

                {attemptsList.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 space-y-3">
                    <Clock className="w-8 h-8 mx-auto text-slate-300" />
                    <p className="text-xs">No quiz attempts yet. Start a quiz to see your progress!</p>
                    <Button onClick={() => setActiveTab("quizzes")} size="sm" className="glow-button text-white text-xs rounded-xl">
                      Browse Quizzes
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {attemptsList.slice(0, 4).map((item, idx) => {
                      const quizTitle = item.quizId?.title || "Quiz Assessment";
                      const totalQ = item.totalQuestions || item.quizId?.questions?.length || 0;
                      return (
                        <div
                          key={idx}
                          onClick={() => item.quizId?._id && navigate(`/quiz/attempt/${item.quizId._id}`)}
                          className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-all cursor-pointer"
                        >
                          <div className="flex items-center space-x-3.5">
                            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                              <Code2 className="w-5 h-5" />
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-slate-900">{quizTitle}</h4>
                              <p className="text-[11px] text-slate-400 font-medium">
                                {totalQ} Questions • {formatDate(item.completedAt)}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`text-xs px-2.5 py-1 rounded-full font-bold ${item.scorePercentage >= 80
                                ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                                : item.scorePercentage >= 50
                                  ? "bg-amber-50 text-amber-600 border border-amber-200"
                                  : "bg-rose-50 text-rose-600 border border-rose-200"
                              }`}
                          >
                            {item.scorePercentage}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right: Performance Overview Line Chart */}
              <div className="lg:col-span-6 glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">Performance Overview</h3>
                  <span className="text-xs bg-indigo-50 border border-indigo-100 rounded-lg px-2.5 py-1 text-indigo-600 font-medium">
                    Live Metrics
                  </span>
                </div>

                {/* SVG Performance Chart */}
                <div className="relative pt-4">
                  <svg className="w-full h-44 overflow-visible" viewBox="0 0 400 140">
                    <defs>
                      <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    <line x1="30" y1="10" x2="390" y2="10" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="0" y="14" className="text-[9px] fill-slate-400 font-medium">100%</text>

                    <line x1="30" y1="40" x2="390" y2="40" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="0" y="44" className="text-[9px] fill-slate-400 font-medium">75%</text>

                    <line x1="30" y1="70" x2="390" y2="70" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="0" y="74" className="text-[9px] fill-slate-400 font-medium">50%</text>

                    <line x1="30" y1="100" x2="390" y2="100" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="0" y="104" className="text-[9px] fill-slate-400 font-medium">25%</text>

                    <line x1="30" y1="130" x2="390" y2="130" stroke="#e2e8f0" />
                    <text x="5" y="134" className="text-[9px] fill-slate-400 font-medium">0%</text>

                    <path
                      d="M 50 100 Q 80 80 110 70 T 170 50 T 230 40 T 290 60 T 350 20 L 350 130 L 50 130 Z"
                      fill="url(#chartGradient)"
                    />

                    <path
                      d="M 50 100 Q 80 80 110 70 T 170 50 T 230 40 T 290 60 T 350 20"
                      fill="none"
                      stroke="#4f46e5"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />

                    {[
                      { x: 50, y: 100 },
                      { x: 110, y: 70 },
                      { x: 170, y: 50 },
                      { x: 230, y: 40 },
                      { x: 290, y: 60 },
                      { x: 350, y: 20 },
                    ].map((pt, i) => (
                      <circle
                        key={i}
                        cx={pt.x}
                        cy={pt.y}
                        r="4"
                        fill="#ffffff"
                        stroke="#4f46e5"
                        strokeWidth="2.5"
                        className="hover:r-6 transition-all cursor-pointer"
                      />
                    ))}
                  </svg>
                </div>
              </div>
            </div>

            {/* AVAILABLE QUIZZES SECTION */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Explore Assessments</h3>
                <button onClick={() => setActiveTab("quizzes")} className="text-xs text-indigo-600 hover:underline font-semibold">
                  View All ({backendQuizzes.length})
                </button>
              </div>

              {backendQuizzes.length === 0 ? (
                <div className="text-center py-6 bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
                  No quizzes available yet. Create one or check back soon!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {filteredQuizzes.slice(0, 4).map((item, idx) => (
                    <div
                      key={item._id || idx}
                      className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4 flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-bold border border-indigo-100">
                            QUIZ
                          </div>
                          <button
                            onClick={() => handleToggleBookmark(item._id)}
                            className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                            title="Bookmark"
                          >
                            <Bookmark className={`w-4 h-4 ${isBookmarked(item._id) ? "fill-indigo-600 text-indigo-600" : ""}`} />
                          </button>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{item.title}</h4>
                          <p className="text-[11px] text-slate-400 mt-0.5">{item.questions?.length || 0} Questions</p>
                        </div>
                      </div>

                      <Button
                        onClick={() => navigate(`/quiz/attempt/${item._id}`)}
                        className="w-full glow-button text-white font-semibold text-xs py-2 rounded-xl shadow-sm"
                      >
                        Start Now
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* BOTTOM SECTION: 2 COLUMNS (Leaderboard Preview + Badges) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              {/* Left Column: Top Performers */}
              <div className="lg:col-span-6 glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">Leaderboard Preview</h3>
                  <button
                    onClick={() => setActiveTab("leaderboard")}
                    className="text-xs text-indigo-600 hover:underline font-semibold"
                  >
                    Full Rankings
                  </button>
                </div>

                {leaderboardList.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">No leaderboard data yet. Complete a quiz to rank!</p>
                ) : (
                  <div className="space-y-3">
                    {leaderboardList.slice(0, 3).map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/50"
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-xs ${idx === 0 ? "bg-amber-100 text-amber-700 border border-amber-300" :
                              idx === 1 ? "bg-slate-200 text-slate-700" : "bg-orange-100 text-orange-700"
                            }`}>
                            #{idx + 1}
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-900">{item.name}</h4>
                            <p className="text-[11px] text-slate-400">{item.quizzesTaken} Quizzes Taken</p>
                          </div>
                        </div>

                        <span className="text-xs font-black text-indigo-600">
                          {item.averageScore}% avg
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Badges */}
              <div className="lg:col-span-6 glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">Your Badges</h3>
                  <button
                    onClick={() => setActiveTab("badges")}
                    className="text-xs text-indigo-600 hover:underline font-semibold"
                  >
                    View All
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {badges.map((badge, idx) => {
                    const IconComp = badge.icon;
                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl border flex flex-col items-center text-center space-y-1.5 transition-all ${badge.unlocked ? "border-indigo-200 bg-indigo-50/40" : "border-slate-100 bg-slate-50/50 opacity-60"
                          }`}
                      >
                        <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${badge.color}`}>
                          <IconComp className="w-4 h-4" />
                        </div>
                        <h5 className="text-[11px] font-bold text-slate-900 leading-tight">{badge.title}</h5>
                        <p className="text-[9px] text-slate-400 leading-tight line-clamp-1">{badge.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MY QUIZZES */}
        {activeTab === "quizzes" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">My Quizzes & Assessments</h2>
                <p className="text-xs text-slate-500">Explore and take available test assessments</p>
              </div>
            </div>
            <QuizList showHeader={false} />
          </div>
        )}

        {/* TAB 3: MY ATTEMPTS */}
        {activeTab === "attempts" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">My Attempt History</h2>
              <p className="text-xs text-slate-500">Detailed records of all quizzes completed by your account</p>
            </div>

            {attemptsList.length === 0 ? (
              <div className="glass-panel p-8 rounded-2xl border border-slate-200 bg-white text-center space-y-3">
                <Clock className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-slate-900">No Attempts Recorded Yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Take your first quiz to record score statistics, correct answers, and completion duration!
                </p>
                <Button onClick={() => setActiveTab("quizzes")} className="glow-button text-white text-xs font-semibold px-4 py-2 rounded-xl">
                  Browse Quizzes
                </Button>
              </div>
            ) : (
              <div className="glass-panel rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="divide-y divide-slate-100">
                  {attemptsList.map((item, idx) => (
                    <div key={item._id || idx} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                      <div className="flex items-start space-x-4">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100 font-bold text-xs">
                          #{attemptsList.length - idx}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">{item.quizId?.title || "Quiz Assessment"}</h4>
                          <p className="text-xs text-slate-500 mt-0.5">{item.quizId?.description || "No description"}</p>
                          <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
                            <span>Score: {item.score} / {item.totalQuestions}</span>
                            <span>•</span>
                            <span>Time: {Math.ceil(item.timeTakenSeconds / 60)} min</span>
                            <span>•</span>
                            <span>Completed: {formatDate(item.completedAt)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`text-xs px-3 py-1.5 rounded-full font-bold border ${item.scorePercentage >= 80 ? "bg-emerald-50 text-emerald-600 border-emerald-200" :
                            item.scorePercentage >= 50 ? "bg-amber-50 text-amber-600 border-amber-200" :
                              "bg-rose-50 text-rose-600 border-rose-200"
                          }`}>
                          {item.scorePercentage}% Score
                        </span>
                        {item.quizId?._id && (
                          <Button
                            onClick={() => navigate(`/quiz/attempt/${item.quizId._id}`)}
                            size="sm"
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-xl"
                          >
                            Retake
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: BOOKMARKS */}
        {activeTab === "bookmarks" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Bookmarked Quizzes</h2>
              <p className="text-xs text-slate-500">Your saved assessments for quick access</p>
            </div>

            {bookmarksList.length === 0 ? (
              <div className="glass-panel p-8 rounded-2xl border border-slate-200 bg-white text-center space-y-3">
                <Bookmark className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-slate-900">No Bookmarks Saved</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Click the bookmark icon on any quiz card to save it here for later reference!
                </p>
                <Button onClick={() => setActiveTab("quizzes")} className="glow-button text-white text-xs font-semibold px-4 py-2 rounded-xl">
                  Browse Quizzes
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {bookmarksList.map((quiz) => (
                  <div key={quiz._id} className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
                          {quiz.questions?.length || 0} Questions
                        </span>
                        <button
                          onClick={() => handleToggleBookmark(quiz._id)}
                          className="text-rose-500 hover:text-rose-700 p-1"
                          title="Remove bookmark"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">{quiz.title}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2">{quiz.description || "No description"}</p>
                    </div>

                    <Button
                      onClick={() => navigate(`/quiz/attempt/${quiz._id}`)}
                      className="w-full glow-button text-white text-xs font-semibold rounded-xl"
                    >
                      Start Quiz
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: LEADERBOARD */}
        {activeTab === "leaderboard" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Global Leaderboard</h2>
              <p className="text-xs text-slate-500">Top performers ranked by overall average assessment score</p>
            </div>

            <div className="glass-panel rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              {leaderboardList.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No leaderboard data available yet. Be the first to take a quiz!
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  <div className="bg-slate-50/80 px-6 py-3 text-xs font-bold text-slate-500 grid grid-cols-12 gap-4">
                    <span className="col-span-2 sm:col-span-1">Rank</span>
                    <span className="col-span-5 sm:col-span-5">User</span>
                    <span className="col-span-3 sm:col-span-3 text-center">Quizzes Taken</span>
                    <span className="col-span-2 sm:col-span-3 text-right">Avg Score</span>
                  </div>
                  {leaderboardList.map((user, idx) => (
                    <div key={idx} className="px-6 py-4 grid grid-cols-12 gap-4 items-center hover:bg-slate-50/50 transition-colors text-xs">
                      <div className="col-span-2 sm:col-span-1">
                        <span className={`w-7 h-7 rounded-lg inline-flex items-center justify-center font-extrabold text-xs ${idx === 0 ? "bg-amber-100 text-amber-700 border border-amber-300" :
                            idx === 1 ? "bg-slate-200 text-slate-700" :
                              idx === 2 ? "bg-orange-100 text-orange-700" : "text-slate-500 font-semibold"
                          }`}>
                          #{idx + 1}
                        </span>
                      </div>
                      <div className="col-span-5 sm:col-span-5 flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                          {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{user.name}</p>
                          <p className="text-[10px] text-slate-400">{user.role || "Student"}</p>
                        </div>
                      </div>
                      <div className="col-span-3 sm:col-span-3 text-center font-medium text-slate-600">
                        {user.quizzesTaken}
                      </div>
                      <div className="col-span-2 sm:col-span-3 text-right font-black text-indigo-600 text-sm">
                        {user.averageScore}%
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 6: BADGES */}
        {activeTab === "badges" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Achievement Badges</h2>
              <p className="text-xs text-slate-500">Earn badges by participating and scoring high on assessments</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {badges.map((badge, idx) => {
                const IconComp = badge.icon;
                return (
                  <div
                    key={idx}
                    className={`glass-panel p-6 rounded-2xl border flex flex-col items-center text-center space-y-3 transition-all ${badge.unlocked ? "bg-white border-indigo-200 shadow-sm" : "bg-slate-50/50 border-slate-200 opacity-60"
                      }`}
                  >
                    <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center ${badge.color}`}>
                      <IconComp className="w-7 h-7" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{badge.title}</h4>
                      <p className="text-xs text-slate-500 mt-1">{badge.desc}</p>
                    </div>
                    <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold ${badge.unlocked ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
                      }`}>
                      {badge.unlocked ? "Unlocked" : "Locked"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 7: PROFILE */}
        {activeTab === "profile" && (
          <div className="space-y-6 max-w-3xl">
            <div>
              <h2 className="text-xl font-bold text-slate-900">User Profile</h2>
              <p className="text-xs text-slate-500">Account overview and performance credentials</p>
            </div>

            <div className="glass-panel p-6 md:p-8 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-6">
              <div className="flex items-center space-x-5 pb-6 border-b border-slate-100">
                <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-black text-2xl flex items-center justify-center shadow-md">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{userName}</h3>
                  <p className="text-xs text-slate-500">{userEmail}</p>
                  <span className="inline-block mt-2 text-[10px] uppercase font-extrabold bg-indigo-50 text-indigo-600 px-2.5 py-0.5 rounded-full border border-indigo-100">
                    Role: {role || "User"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 text-center">
                  <p className="text-xs text-slate-500">Total Attempts</p>
                  <p className="text-lg font-black text-slate-900 mt-1">{stats.quizzesTaken}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 text-center">
                  <p className="text-xs text-slate-500">Average Score</p>
                  <p className="text-lg font-black text-indigo-600 mt-1">{stats.averageScore}%</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 text-center">
                  <p className="text-xs text-slate-500">Highest Score</p>
                  <p className="text-lg font-black text-emerald-600 mt-1">{stats.highestScore}%</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 text-center">
                  <p className="text-xs text-slate-500">Total Time</p>
                  <p className="text-lg font-black text-slate-900 mt-1">{formatHoursMinutes(stats.totalTimeMinutes)}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: SETTINGS */}
        {activeTab === "settings" && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Account Settings</h2>
              <p className="text-xs text-slate-500">Manage preferences and account settings</p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Account Email</h4>
                  <p className="text-xs text-slate-500">{userEmail}</p>
                </div>
                <span className="text-xs text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  Verified
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Account Role</h4>
                  <p className="text-xs text-slate-500">{role || "user"}</p>
                </div>
                <span className="text-xs text-indigo-600 font-semibold bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200 capitalize">
                  {role || "user"}
                </span>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <Button onClick={handleLogout} className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-semibold px-4 py-2 rounded-xl">
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;