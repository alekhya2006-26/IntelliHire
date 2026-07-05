import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Brain, User, Mail, Lock, Eye, EyeOff, Loader2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService } from '../services/api';

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters long'),
  email: z.string().email('Please enter a valid email address'),
  title: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
});

type SignupFormValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupFormValues) => {
    setIsLoading(true);
    try {
      const res = await authService.signup(data);
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res.user));
      toast.success(`Account created successfully! Welcome, ${res.user.name}.`);
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.detail || 'Registration failed. Email might already exist.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = () => {
    toast.success('Simulating Google Registration...');
    setTimeout(() => {
      const mockUser = {
        id: "google-mock-id",
        email: "candidate@gmail.com",
        name: "Google Candidate",
        streakCount: 1,
        badges: []
      };
      localStorage.setItem('token', 'google-mock-jwt-token');
      localStorage.setItem('user', JSON.stringify(mockUser));
      toast.success('Account created via Google Workspace successfully!');
      navigate('/dashboard');
    }, 1200);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-background text-white relative">
      {/* Background radial orbs */}
      <div className="absolute top-[-10%] left-[30%] w-[400px] h-[400px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[10%] w-[400px] h-[400px] rounded-full bg-secondary/10 blur-[120px] pointer-events-none" />

      {/* Left Panel: Information & Branding */}
      <div className="hidden lg:flex lg:col-span-5 bg-card/20 border-r border-white/5 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-secondary/5 pointer-events-none" />
        
        {/* Brand */}
        <div className="flex items-center gap-2 cursor-pointer relative z-10" onClick={() => navigate('/')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-lg">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <span className="font-extrabold text-xl tracking-tight">InterviewIQ</span>
        </div>

        {/* Feature Display */}
        <div className="space-y-8 relative z-10 my-auto">
          <div className="space-y-4">
            <h2 className="text-4xl font-extrabold leading-tight">
              Scale your skillset. <span className="text-gradient-cyan">Track progress live.</span>
            </h2>
            <p className="text-muted text-sm font-light">
              Create an account to upload resumes, configure custom difficulty mock interview wizard modules, and generate your 7-day studying checklists.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                <Sparkles className="w-4.5 h-4.5 text-accent" />
              </div>
              <p className="text-xs text-muted">
                Immediate PDF feedback reports including gap analysis.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                <Brain className="w-4.5 h-4.5 text-secondary" />
              </div>
              <p className="text-xs text-muted">
                Unlock achievements and badges as you study.
              </p>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-xs text-muted relative z-10">
          © 2026 InterviewIQ AI Inc.
        </div>
      </div>

      {/* Right Panel: Signup Form */}
      <div className="lg:col-span-7 flex flex-col justify-center px-6 py-12 sm:px-16 lg:px-20 xl:px-24 z-10">
        <div className="mx-auto w-full max-w-md">
          {/* Logo on Mobile */}
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight">InterviewIQ</span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-extrabold">Create your account</h1>
            <p className="text-muted text-sm mt-2">
              Start practicing with our adaptive AI simulator.
            </p>
          </div>

          {/* Social Sign In */}
          <button 
            type="button"
            onClick={handleGoogleSignup}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-white/10 bg-white/5 rounded-xl text-sm font-semibold hover:bg-white/10 transition-all duration-200"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.579-7.859-8s3.529-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.258-3.133C18.317 1.954 15.534 1 12.24 1 6.133 1 1.2 5.933 1.2 12s4.933 11 11.04 11c6.376 0 10.608-4.488 10.608-10.792 0-.726-.077-1.282-.175-1.923H12.24z"/>
            </svg>
            Sign up with Google
          </button>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/5" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-3 text-muted">Or register via email</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                Full Name
              </label>
              <div className="relative">
                <input 
                  type="text"
                  {...register('name')}
                  className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                  placeholder="John Doe"
                />
                <User className="absolute left-4 top-3.5 w-4 h-4 text-muted" />
              </div>
              {errors.name && (
                <p className="mt-1.5 text-xs text-red-400">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <input 
                  type="email"
                  {...register('email')}
                  className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                  placeholder="name@company.com"
                />
                <Mail className="absolute left-4 top-3.5 w-4 h-4 text-muted" />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                Job Title (Optional)
              </label>
              <div className="relative">
                <input 
                  type="text"
                  {...register('title')}
                  className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                  placeholder="Software Engineer"
                />
                <Brain className="absolute left-4 top-3.5 w-4.5 h-4.5 text-muted" />
              </div>
              {errors.title && (
                <p className="mt-1.5 text-xs text-red-400">{errors.title.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  className="w-full pl-11 pr-12 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                  placeholder="Min. 6 characters"
                />
                <Lock className="absolute left-4 top-3.5 w-4 h-4 text-muted" />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3.5 text-muted hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-red-400">{errors.password.message}</p>
              )}
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all flex items-center justify-center gap-2 mt-6 text-sm"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <p className="text-center text-sm text-muted mt-8">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:text-primary-hover font-semibold transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
