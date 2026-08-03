import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterSchema } from "../validations/register-validation";
import { Link, useNavigate } from "react-router-dom";
import { doRegister } from "../api/user-api";
import { useState } from "react";
import { Sparkles, Mail, Lock, User, AlertCircle, ArrowLeft, UserPlus } from "lucide-react";

const Register = () => {
  const [status, setStatus] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      name: "",
      role: "user",
    },
  });

  const registerSubmit = async (userData: unknown) => {
    setIsLoading(true);
    setStatus(false);
    try {
      const result = await doRegister(userData);
      if (result.data.success || result.status === 201) {
        navigate("/login");
      } else {
        setStatus(true);
        setMessage(result.data.message || "Registration failed");
      }
    } catch (err: any) {
      setStatus(true);
      setMessage(err.response?.data?.message || "Registration failed");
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
              <h2 className="text-2xl font-black text-slate-900">Create Account</h2>
              <p className="text-slate-500 text-xs mt-1">Join TestEngine to build and attempt quizzes</p>
            </div>
          </div>

          {status && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit(registerSubmit)}>
            <input type="hidden" value="user" {...register("role")} />

            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-medium text-slate-700">Full Name</Label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  {...register("name")}
                  type="text"
                  id="name"
                  placeholder="Alex Morgan"
                  disabled={isLoading}
                  className="glass-input pl-10 h-11 rounded-xl text-xs"
                />
              </div>
              {errors.name?.message && (
                <p className="text-[11px] text-rose-600">{String(errors.name?.message)}</p>
              )}
            </div>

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
              <Label htmlFor="password" className="text-xs font-medium text-slate-700">Password</Label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  {...register("password")}
                  type="password"
                  id="password"
                  placeholder="Create a strong password"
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
              <UserPlus className="w-4 h-4" />
              {isLoading ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;