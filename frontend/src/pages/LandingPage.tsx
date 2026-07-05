import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Brain, Sparkles, Target, BarChart3, LineChart, 
  Map, FileText, Star, ShieldCheck, Users, 
  ArrowRight, Play, CheckCircle2, ChevronRight 
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const [showDemoVideo, setShowDemoVideo] = useState(false);
  const isAuthenticated = !!localStorage.getItem('token');

  return (
    <div className="min-h-screen bg-background text-white relative overflow-hidden bg-gradient-hero">
      {/* Decorative Blur Orbs */}
      <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] right-[-10%] w-[600px] h-[600px] rounded-full bg-secondary/800 blur-[150px] opacity-10 pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full bg-accent/10 blur-[100px] pointer-events-none" />

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Navbar */}
      <header className="sticky top-0 z-50 glass-panel border-b border-white/5 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/25">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              InterviewIQ<span className="text-accent font-medium">.AI</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#stats" className="hover:text-white transition-colors">Success Stories</a>
            <div className="relative group cursor-pointer">
              <span className="hover:text-white transition-colors flex items-center gap-1">
                Pricing <span className="text-[10px] bg-accent/20 text-accent px-1.5 py-0.5 rounded-full font-bold uppercase">Soon</span>
              </span>
            </div>
          </nav>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <button 
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-white/10 text-white hover:bg-white/15 transition-all flex items-center gap-1.5 border border-white/10"
              >
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button 
                  onClick={() => navigate('/login')}
                  className="hidden sm:block text-sm font-semibold text-muted hover:text-white transition-colors"
                >
                  Sign In
                </button>
                <button 
                  onClick={() => navigate('/signup')}
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all duration-200"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-24 md:pt-32 md:pb-36 flex flex-col items-center text-center relative z-10">
        {/* Banner Announcement */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel border border-white/10 text-xs font-medium text-accent mb-6 animate-pulse">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Powered by Gemini 2.5 Flash</span>
          <ChevronRight className="w-3 h-3 text-muted" />
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight max-w-4xl leading-tight">
          Your Personal <span className="text-gradient-primary">AI Interview Coach</span>
        </h1>

        {/* Subheadline */}
        <p className="mt-6 text-lg sm:text-xl text-muted max-w-2xl font-light">
          Practice smarter. Improve faster. Get hired confidently.
          Resume-aware adaptive questioning engineered for top tier tech firms.
        </p>

        {/* Hero CTAs */}
        <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
          <button 
            onClick={() => navigate(isAuthenticated ? '/wizard' : '/signup')}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold flex items-center justify-center gap-2 hover:opacity-95 shadow-xl shadow-primary/20 hover:shadow-primary/35 hover:-translate-y-0.5 transition-all duration-300 group"
          >
            Start Mock Interview 
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <button 
            onClick={() => setShowDemoVideo(true)}
            className="w-full sm:w-auto px-8 py-4 rounded-xl glass-panel border border-white/10 text-white font-semibold flex items-center justify-center gap-2 hover:bg-white/5 transition-all"
          >
            <Play className="w-5 h-5 text-accent fill-accent/10" />
            Watch Demo
          </button>
        </div>

        {/* Premium SVG Dashboard Graphic */}
        <div className="mt-16 w-full max-w-5xl rounded-2xl border border-white/10 bg-card/40 p-4 shadow-2xl shadow-primary/5 relative overflow-hidden animate-float">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
          {/* Mock App Window Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-4">
            <div className="flex gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/50" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/50" />
              <span className="w-3 h-3 rounded-full bg-green-500/50" />
            </div>
            <div className="text-xs text-muted font-mono bg-background/50 px-4 py-1 rounded-md border border-white/5">
              interviewiq.ai/session/live
            </div>
            <div className="w-8" />
          </div>
          {/* Mock Content */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left font-sans">
            {/* Sidebar info */}
            <div className="p-4 rounded-xl bg-background/40 border border-white/5 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center border border-accent/20">
                  <Brain className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold">Sophia (Lead AI)</h4>
                  <p className="text-[10px] text-muted">Interviewer Persona: Google</p>
                </div>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-muted">Target Role:</span>
                  <span>Software Engineer</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-muted">Difficulty:</span>
                  <span className="text-yellow-400 font-medium">Adaptive (Hard)</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted">Time Elapsed:</span>
                  <span className="font-mono text-cyan-400">14:22</span>
                </div>
              </div>
            </div>
            {/* Dialogue */}
            <div className="md:col-span-2 p-4 rounded-xl bg-background/50 border border-white/5 flex flex-col justify-between min-h-[220px]">
              <div className="space-y-4">
                <div className="p-3 rounded-lg bg-white/5 border border-white/5 text-xs max-w-[85%]">
                  <p className="text-accent font-semibold mb-1">Sophia</p>
                  Since you listed distributed caching under systems experience, how would you design a rate limiter for an API hitting 100k requests/min?
                </div>
                <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-xs max-w-[85%] ml-auto text-right">
                  <p className="text-primary font-semibold mb-1">You (Candidate)</p>
                  I'd implement a Token Bucket algorithm, utilizing Redis as our fast in-memory key-value cache, storing bucket capacity and timestamp...
                </div>
              </div>
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
                <div className="flex gap-2 items-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                  <span className="text-[10px] text-muted">Analyzing audio wave...</span>
                </div>
                <div className="flex gap-2">
                  <span className="px-2 py-1 bg-white/5 rounded text-[10px]">Speech Recognition Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-20 relative z-10 border-t border-white/5">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Engineered to Secure <span className="text-gradient-cyan">Elite Tech Offers</span>
          </h2>
          <p className="mt-4 text-muted font-light">
            An end-to-end framework mimicking professional talent evaluation practices.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="p-8 rounded-2xl bg-card border border-white/5 hover:border-primary/50 transition-all duration-300 flex flex-col gap-4 group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
              <Sparkles className="w-6 h-6 text-primary group-hover:text-white" />
            </div>
            <h3 className="text-xl font-bold">Adaptive Interview AI</h3>
            <p className="text-sm text-muted leading-relaxed">
              Dynamically scales question depth based on your live responses. Strong answers trigger deep dives, while struggles trigger foundation builders.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-8 rounded-2xl bg-card border border-white/5 hover:border-secondary/50 transition-all duration-300 flex flex-col gap-4 group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center border border-secondary/20 group-hover:bg-secondary group-hover:text-white transition-colors duration-300">
              <FileText className="w-6 h-6 text-secondary group-hover:text-white" />
            </div>
            <h3 className="text-xl font-bold">Resume-Aware Questions</h3>
            <p className="text-sm text-muted leading-relaxed">
              Upload your resume to extract concrete tech stacks, achievements, and gaps. Questions directly reference your projects and production failures.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-8 rounded-2xl bg-card border border-white/5 hover:border-accent/50 transition-all duration-300 flex flex-col gap-4 group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center border border-accent/20 group-hover:bg-accent group-hover:text-white transition-colors duration-300">
              <Target className="w-6 h-6 text-accent group-hover:text-white" />
            </div>
            <h3 className="text-xl font-bold">Company-Specific Interviews</h3>
            <p className="text-sm text-muted leading-relaxed">
              Simulate distinct behavioral and technical styles representing Google, Microsoft, Netflix, Apple, Amazon, or Accenture hiring guides.
            </p>
          </div>

          {/* Card 4 */}
          <div className="p-8 rounded-2xl bg-card border border-white/5 hover:border-primary/50 transition-all duration-300 flex flex-col gap-4 group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
              <BarChart3 className="w-6 h-6 text-primary group-hover:text-white" />
            </div>
            <h3 className="text-xl font-bold">Readiness Prediction</h3>
            <p className="text-sm text-muted leading-relaxed">
              Recruiter-aligned readiness modeling predicts your interview pass rate at FAANG and top consulting firms based on completed rubrics.
            </p>
          </div>

          {/* Card 5 */}
          <div className="p-8 rounded-2xl bg-card border border-white/5 hover:border-secondary/50 transition-all duration-300 flex flex-col gap-4 group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center border border-secondary/20 group-hover:bg-secondary group-hover:text-white transition-colors duration-300">
              <LineChart className="w-6 h-6 text-secondary group-hover:text-white" />
            </div>
            <h3 className="text-xl font-bold">Skill Gap Analysis</h3>
            <p className="text-sm text-muted leading-relaxed">
              Pinpoints exact domain vulnerabilities in your code styling, distributed designs, database knowledge, and communication tone.
            </p>
          </div>

          {/* Card 6 */}
          <div className="p-8 rounded-2xl bg-card border border-white/5 hover:border-accent/50 transition-all duration-300 flex flex-col gap-4 group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center border border-accent/20 group-hover:bg-accent group-hover:text-white transition-colors duration-300">
              <Map className="w-6 h-6 text-accent group-hover:text-white" />
            </div>
            <h3 className="text-xl font-bold">Personal Learning Roadmap</h3>
            <p className="text-sm text-muted leading-relaxed">
              Fills detected gaps instantly with an interactive 7-day checklist containing hand-selected books, courses, YouTube guides, and exercises.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20 relative z-10 border-t border-white/5">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            The 3-Step Success Loop
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          <div className="absolute top-[20%] left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-primary/30 via-secondary/30 to-accent/30 hidden md:block z-[-1]" />
          
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-lg font-bold shadow-lg shadow-primary/20 border border-white/10 mb-6">
              1
            </div>
            <h4 className="text-lg font-bold mb-2">Build Profile</h4>
            <p className="text-sm text-muted">Upload your resume. Select your target company, role, and difficulty mode.</p>
          </div>

          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center text-lg font-bold shadow-lg shadow-secondary/20 border border-white/10 mb-6">
              2
            </div>
            <h4 className="text-lg font-bold mb-2">Simulate Live Room</h4>
            <p className="text-sm text-muted">Engage with a speech-aware AI coach. Respond via voice or text under a countdown timer.</p>
          </div>

          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center text-lg font-bold shadow-lg shadow-accent/20 border border-white/10 mb-6">
              3
            </div>
            <h4 className="text-lg font-bold mb-2">Study Gap Roadmaps</h4>
            <p className="text-sm text-muted">Export diagnostic reports, view readiness matrix, and conquer a custom weekly study plan.</p>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section id="stats" className="max-w-7xl mx-auto px-6 py-16 relative z-10 border-y border-white/5 bg-white/[0.01]">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <h3 className="text-4xl sm:text-5xl font-extrabold text-gradient-primary">94.2%</h3>
            <p className="mt-2 text-xs uppercase tracking-wider text-muted">Placement Rate</p>
          </div>
          <div>
            <h3 className="text-4xl sm:text-5xl font-extrabold text-gradient-cyan">15k+</h3>
            <p className="mt-2 text-xs uppercase tracking-wider text-muted">Interviews Completed</p>
          </div>
          <div>
            <h3 className="text-4xl sm:text-5xl font-extrabold text-gradient-purple">120+</h3>
            <p className="mt-2 text-xs uppercase tracking-wider text-muted">Tech Partners</p>
          </div>
          <div>
            <h3 className="text-4xl sm:text-5xl font-extrabold text-gradient-primary">2.4x</h3>
            <p className="mt-2 text-xs uppercase tracking-wider text-muted">Salary Increase Avg</p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-6 py-20 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold">Loved by Engineers at FAANG</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-xl bg-card border border-white/5 flex flex-col justify-between">
            <p className="text-sm text-muted italic">
              "The adaptive AI model threw distributed systems follow-ups that matched my Apple systems round. Placed at Apple as L5 SWE. Highly recommend!"
            </p>
            <div className="flex items-center gap-3 mt-6">
              <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center font-bold text-purple-400">
                JL
              </div>
              <div>
                <h5 className="text-xs font-bold">Jason Liang</h5>
                <p className="text-[10px] text-muted">Ex-Lyft, Now Apple SWE</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-card border border-white/5 flex flex-col justify-between">
            <p className="text-sm text-muted italic">
              "The company-specific interviewer personalities are incredibly spot on. The Amazon interviewer questioned my Leadership Principles recursively."
            </p>
            <div className="flex items-center gap-3 mt-6">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center font-bold text-blue-400">
                SK
              </div>
              <div>
                <h5 className="text-xs font-bold">Siddharth Kumar</h5>
                <p className="text-[10px] text-muted">Now Amazon AI Engineer</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-card border border-white/5 flex flex-col justify-between">
            <p className="text-sm text-muted italic">
              "The skill gap roadmap compiled the exact Youtube videos and chapters I needed for systems design. Hired at Microsoft after a month of study."
            </p>
            <div className="flex items-center gap-3 mt-6">
              <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center font-bold text-cyan-400">
                AM
              </div>
              <div>
                <h5 className="text-xs font-bold">Avery Martinez</h5>
                <p className="text-[10px] text-muted">Frontend Lead, Microsoft</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="max-w-5xl mx-auto px-6 py-20 text-center relative z-10">
        <div className="p-12 rounded-3xl bg-gradient-to-tr from-card to-background border border-white/10 relative overflow-hidden">
          <div className="absolute top-[-10%] right-[-10%] w-[300px] h-[300px] bg-primary/10 blur-[100px] pointer-events-none" />
          <h2 className="text-3xl sm:text-5xl font-extrabold mb-4">Ready to Master Your Next Round?</h2>
          <p className="text-muted max-w-xl mx-auto mb-8 font-light">
            Unlock your full interview capabilities. Signup and run your first evaluation loop in under 5 minutes.
          </p>
          <button 
            onClick={() => navigate('/signup')}
            className="px-8 py-4 bg-white text-black font-semibold rounded-xl hover:bg-gray-150 transition-all flex items-center gap-2 mx-auto"
          >
            Start Free Trial <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 text-sm text-muted">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-secondary flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white">InterviewIQ.AI</span>
          </div>
          <p>© 2026 InterviewIQ AI Inc. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white">Privacy Policy</a>
            <a href="#" className="hover:text-white">Terms of Use</a>
          </div>
        </div>
      </footer>

      {/* Watch Demo Modal */}
      {showDemoVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-3xl glass-panel-glow rounded-2xl overflow-hidden relative">
            <div className="flex justify-between items-center px-6 py-4 border-b border-white/10">
              <h4 className="font-bold">InterviewIQ AI Walkthrough Demo</h4>
              <button 
                onClick={() => setShowDemoVideo(false)}
                className="text-muted hover:text-white font-bold"
              >
                ✕
              </button>
            </div>
            <div className="aspect-video bg-black flex items-center justify-center p-8 text-center text-muted">
              <div>
                <Play className="w-16 h-16 mx-auto mb-4 text-primary fill-primary/10" />
                <p className="text-sm">Video demo would load here. In a hackathon presentation, this runs a screen capture walkthrough.</p>
                <button 
                  onClick={() => {
                    setShowDemoVideo(false);
                    navigate('/signup');
                  }}
                  className="mt-6 px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg"
                >
                  Skip and Register Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
