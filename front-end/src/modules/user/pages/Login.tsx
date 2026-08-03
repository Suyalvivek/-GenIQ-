import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { loginSchema } from "../validations/login-validation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { doLogin } from "../api/user-api";
import { useState } from "react";
import { Sparkles, Mail, Lock, AlertCircle, ArrowLeft, LogIn } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const from = location.state?.from?.pathname || "/dashboard";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const loginSubmit = async (userData: any) => {
    setIsLoading(true);
    setError("");

    try {
      const result = await doLogin(userData);

      if (result.data && result.data.success && result.data.data && result.data.data.token) {
        localStorage.setItem("token", result.data.data.token);
        localStorage.setItem("role", result.data.data.user.role);
        localStorage.setItem("user", JSON.stringify(result.data.data.user));

        navigate(from, { replace: true });
      } else {
        setError(result.data?.message || "Login failed. Please check your credentials.");
      }
    } catch (error: any) {
      console.error("Login error:", error);
      if (error.response) {
        setError(error.response.data?.message || "Invalid credentials");
      } else if (error.request) {
        setError("Network error. Please check your connection.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      <Link
        to="/"
        className="absolute top-6 left-6 inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-600 transition-colors font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      <div className="w-full max-w-md">
        <div className="glass-panel p-8 rounded-3xl border border-slate-200 bg-white shadow-xl space-y-6">
          {/* Logo & Header */}
          <div className="text-center space-y-3">
            <Link to="/" className="inline-flex items-center justify-center">
              <img
                src="/logo_light.png"
                alt="TestEngine Logo"
                className="h-24 w-auto dark:hidden object-contain"
              />
              <img
                src="/logo_dark.png"
                alt="TestEngine Dark Logo"
                className="h-24 w-auto hidden dark:block object-contain"
              />
            </Link>

            <div>
              <h2 className="text-2xl font-black text-slate-900">Welcome Back</h2>
              <p className="text-slate-500 text-xs mt-1">Sign in to your TestEngine account</p>
            </div>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit(loginSubmit)}>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-medium text-slate-700">Email Address</Label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  {...register("email")}
                  type="email"
                  id="email"
                  placeholder="alex@example.com"
                  disabled={isLoading}
                  className="glass-input pl-10 h-11 rounded-xl text-xs"
                />
              </div>
              {errors.email?.message && (
                <p className="text-[11px] text-rose-600">{String(errors.email?.message)}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="text-xs font-medium text-slate-700">Password</Label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  {...register("password")}
                  type="password"
                  id="password"
                  placeholder="••••••••"
                  disabled={isLoading}
                  className="glass-input pl-10 h-11 rounded-xl text-xs"
                />
              </div>
              {errors.password?.message && (
                <p className="text-[11px] text-rose-600">{String(errors.password?.message)}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full glow-button text-white font-semibold text-xs h-11 rounded-xl shadow-md flex items-center justify-center gap-2 mt-2"
            >
              <LogIn className="w-4 h-4" />
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
            Don't have an account?{" "}
            <Link to="/register" className="text-indigo-600 font-semibold hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;