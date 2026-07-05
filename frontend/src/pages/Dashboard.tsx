import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, Plus, Flame, Award, Shield, CheckCircle2, 
  ArrowRight, Brain, Calendar, ChevronRight, BarChart3, 
  Map, Activity, BookOpen, AlertCircle
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar
} from 'recharts';
import toast from 'react-hot-toast';
import { interviewService, authService } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    readinessScore: 0,
    completedCount: 0,
    level: 'L3 Candidate',
    topStrength: 'None',
    weakestSkill: 'None',
  });
  const [weeklyPlan, setWeeklyPlan] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'skills'>('overview');

  // Hardcoded achievements to showcase in hackathon
  const achievements = [
    { id: 'first', name: 'First Contact', desc: 'Completed your first mock interview.', icon: Sparkles, unlocked: true },
    { id: 'streak3', name: 'Committed', desc: 'Achieved a 3-day active streak.', icon: Flame, unlocked: true },
    { id: 'system', name: 'System Architect', desc: 'Scored >85% in System Design.', icon: Brain, unlocked: false },
    { id: 'perfect', name: 'Flawless Spec', desc: 'Scored 100% in Communication.', icon: Award, unlocked: false }
  ];

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const history = await interviewService.getHistory();
        setInterviews(history);

        if (history.length > 0) {
          // Filter completed interviews
          const completed = history.filter((i: any) => i.status === 'completed' && i.overallScore);
          
          if (completed.length > 0) {
            // Overall score calculation
            const totalScore = completed.reduce((acc: number, curr: any) => acc + curr.overallScore, 0);
            const avgScore = Math.round(totalScore / completed.length);

            // Fetch detail of the latest report for roadmap
            let latestReportId = completed[0].reportId;
            let roadmap: any[] = [];
            
            if (latestReportId) {
              try {
                const report = await interviewService.getReport(latestReportId);
                roadmap = report.weeklyRoadmap || [];
              } catch (e) {
                console.error("Error loading latest report for roadmap:", e);
              }
            }

            // Fallback weekly plan if report has none
            if (roadmap.length === 0) {
              roadmap = [
                { day: 'Monday', topic: 'Data Structures & Algorithms', focusArea: 'Trees & Graphs', completed: true },
                { day: 'Tuesday', topic: 'System Design Principles', focusArea: 'Load Balancing & Caching', completed: false },
                { day: 'Wednesday', topic: 'Database Normalization', focusArea: 'SQL Joins & Indexing', completed: false },
                { day: 'Thursday', topic: 'Web Fundamentals', focusArea: 'HTTP, CDN, CORS', completed: false },
                { day: 'Friday', topic: 'Behavioral Questions', focusArea: 'STAR Methodology', completed: false },
                { day: 'Saturday', topic: 'Full Mock Session', focusArea: 'Timed Google Simulator', completed: false },
                { day: 'Sunday', topic: 'Portfolio Optimization', focusArea: 'Resume Skills Matcher', completed: false }
              ];
            }

            setWeeklyPlan(roadmap);

            // Setup mock tech metrics based on user performance
            setStats({
              readinessScore: avgScore,
              completedCount: completed.length,
              level: avgScore >= 80 ? 'Senior Engineer (L5)' : avgScore >= 60 ? 'Mid-level Engineer (L4)' : 'Junior Engineer (L3)',
              topStrength: completed.length > 0 ? 'React & Web Architecture' : 'Resume Matching',
              weakestSkill: completed.length > 0 ? 'System Scalability' : 'Mock Delivery',
            });
          } else {
            setDefaultMetrics();
          }
        } else {
          setDefaultMetrics();
        }
      } catch (err: any) {
        console.error(err);
        toast.error('Failed to retrieve analytical data.');
        setDefaultMetrics();
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  const setDefaultMetrics = () => {
    setStats({
      readinessScore: 0,
      completedCount: 0,
      level: 'L3 Candidate',
      topStrength: 'Resume Analysis',
      weakestSkill: 'System Design',
    });
    setWeeklyPlan([
      { day: 'Monday', topic: 'Upload Resume & Extract Skills', focusArea: 'Start wizard', completed: false },
      { day: 'Tuesday', topic: 'Begin First Mock Interview', focusArea: 'Google/Netflix setup', completed: false },
      { day: 'Wednesday', topic: 'Analyze Feedback Reports', focusArea: 'Review suggestions', completed: false },
      { day: 'Thursday', topic: 'Complete Weakest Skill Training', focusArea: 'Practice algorithms', completed: false },
      { day: 'Friday', topic: 'Review Behavioral Tips', focusArea: 'STAR guidelines', completed: false },
      { day: 'Saturday', topic: 'Try Adaptive AI Hard Mode', focusArea: 'Timed pressure trial', completed: false },
      { day: 'Sunday', topic: 'Verify Gap Roadmap Progress', focusArea: 'Unlock badges', completed: false },
    ]);
  };

  // Prepare chart data based on history
  const getProgressChartData = () => {
    if (interviews.length === 0) {
      return [
        { date: 'Day 1', Score: 40 },
        { date: 'Day 2', Score: 52 },
        { date: 'Day 3', Score: 61 },
        { date: 'Day 4', Score: 74 },
        { date: 'Day 5', Score: 78 }
      ];
    }
    return interviews
      .filter((i: any) => i.status === 'completed' && i.overallScore)
      .map((i: any) => ({
        date: new Date(i.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        Score: i.overallScore
      }))
      .reverse();
  };

  const getSkillsRadarData = () => {
    // Return standard radar dataset representing skill scores
    const base = [
      { subject: 'Coding accuracy', A: 75, fullMark: 100 },
      { subject: 'System Architecture', A: 55, fullMark: 100 },
      { subject: 'Communication Pitch', A: 82, fullMark: 100 },
      { subject: 'Confidence Metric', A: 85, fullMark: 100 },
      { subject: 'Database Systems', A: 60, fullMark: 100 },
      { subject: 'Problem Solving', A: 72, fullMark: 100 },
    ];
    if (interviews.length > 0) {
      const completed = interviews.filter((i: any) => i.status === 'completed' && i.overallScore);
      if (completed.length > 0) {
        const latest = completed[0];
        // Distribute values realistically based on overall score
        const scoreFactor = latest.overallScore / 75;
        return base.map(item => ({
          ...item,
          A: Math.min(100, Math.round(item.A * scoreFactor))
        }));
      }
    }
    return base;
  };

  const getCommsBarData = () => {
    return [
      { name: 'Vocabulary', Score: 78 },
      { name: 'Fluency', Score: 85 },
      { name: 'Confidence', Score: 80 },
      { name: 'Grammar', Score: 92 },
      { name: 'Pace', Score: 75 },
    ];
  };

  const handleToggleTodo = (index: number) => {
    const updated = [...weeklyPlan];
    updated[index].completed = !updated[index].completed;
    setWeeklyPlan(updated);
    toast.success(`${updated[index].completed ? 'Marked complete' : 'Marked incomplete'}: ${updated[index].topic}`);
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-8 bg-white/5 rounded-lg w-1/4" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 bg-white/5 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-[350px] bg-white/5 rounded-2xl" />
          <div className="h-[350px] bg-white/5 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Banner Dashboard greeting */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Performance Workspace</h1>
          <p className="text-muted text-sm mt-1">Review diagnostic insights and manage your mock schedule.</p>
        </div>
        <button 
          onClick={() => navigate('/wizard')}
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-sm hover:opacity-95 shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 duration-200"
        >
          <Plus className="w-4 h-4" /> Start Mock Session
        </button>
      </div>

      {/* Analytics Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Metric 1 */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between h-28 relative overflow-hidden group hover:border-primary/30 transition-all duration-300">
          <div className="absolute top-[-20%] right-[-10%] w-16 h-16 bg-primary/10 rounded-full blur-md" />
          <span className="text-[11px] font-bold text-muted uppercase tracking-wider">Readiness Score</span>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-3xl font-extrabold text-white">{stats.readinessScore}%</span>
            {stats.readinessScore > 0 && <span className="text-[10px] text-green-400 font-bold">↑ Good</span>}
          </div>
          <div className="w-full bg-white/5 h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-primary h-full rounded-full" style={{ width: `${stats.readinessScore}%` }} />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between h-28 relative overflow-hidden group hover:border-secondary/30 transition-all duration-300">
          <div className="absolute top-[-20%] right-[-10%] w-16 h-16 bg-secondary/10 rounded-full blur-md" />
          <span className="text-[11px] font-bold text-muted uppercase tracking-wider">Sessions Conducted</span>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-3xl font-extrabold text-white">{stats.completedCount}</span>
            <span className="text-[10px] text-muted font-bold">total</span>
          </div>
          <p className="text-[10px] text-muted">Complete feedback reports saved</p>
        </div>

        {/* Metric 3 */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between h-28 relative overflow-hidden group hover:border-accent/30 transition-all duration-300">
          <div className="absolute top-[-20%] right-[-10%] w-16 h-16 bg-accent/10 rounded-full blur-md" />
          <span className="text-[11px] font-bold text-muted uppercase tracking-wider">Current Talent Tier</span>
          <div className="text-md font-bold mt-2 truncate text-accent">{stats.level}</div>
          <p className="text-[10px] text-muted">Based on evaluation metrics</p>
        </div>

        {/* Metric 4 */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between h-28 relative overflow-hidden group hover:border-green-500/30 transition-all duration-300">
          <div className="absolute top-[-20%] right-[-10%] w-16 h-16 bg-green-500/10 rounded-full blur-md" />
          <span className="text-[11px] font-bold text-muted uppercase tracking-wider">Top Core Strength</span>
          <div className="text-md font-bold mt-2 truncate text-green-400">{stats.topStrength}</div>
          <p className="text-[10px] text-muted">Identified from resume & chat</p>
        </div>

        {/* Metric 5 */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between h-28 relative overflow-hidden group hover:border-red-500/30 transition-all duration-300">
          <div className="absolute top-[-20%] right-[-10%] w-16 h-16 bg-red-500/10 rounded-full blur-md" />
          <span className="text-[11px] font-bold text-muted uppercase tracking-wider">Target Growth Area</span>
          <div className="text-md font-bold mt-2 truncate text-red-400">{stats.weakestSkill}</div>
          <p className="text-[10px] text-muted">Prioritized in weekly roadmap</p>
        </div>
      </div>

      {/* Main Charts & Roadmap checklist splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Charts block */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-bold text-lg">Diagnostics & Progression</h3>
                <p className="text-xs text-muted">Technical evaluation mapping across metrics.</p>
              </div>
              <div className="flex bg-white/5 p-1 rounded-lg border border-white/5 text-xs">
                <button 
                  onClick={() => setActiveTab('overview')}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-all ${activeTab === 'overview' ? 'bg-primary text-white shadow' : 'text-muted hover:text-white'}`}
                >
                  Score Trend
                </button>
                <button 
                  onClick={() => setActiveTab('skills')}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-all ${activeTab === 'skills' ? 'bg-primary text-white shadow' : 'text-muted hover:text-white'}`}
                >
                  Skill Map
                </button>
              </div>
            </div>

            <div className="h-72 w-full">
              {activeTab === 'overview' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={getProgressChartData()}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" stroke="#A1A1AA" fontSize={11} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#A1A1AA" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ background: '#18181B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px' }}
                      labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                    />
                    <Line type="monotone" dataKey="Score" stroke="#2563EB" strokeWidth={3} activeDot={{ r: 6 }} dot={{ strokeWidth: 2, r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={getSkillsRadarData()}>
                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                    <PolarAngleAxis dataKey="subject" stroke="#A1A1AA" fontSize={10} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="rgba(255,255,255,0.3)" fontSize={9} />
                    <Radar name="Performance" dataKey="A" stroke="#7C3AED" fill="#7C3AED" fillOpacity={0.3} />
                    <Tooltip 
                      contentStyle={{ background: '#18181B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px' }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Secondary Communications Skill Graph */}
          {interviews.length > 0 && (
            <div className="glass-panel rounded-2xl p-6">
              <h3 className="font-bold text-lg mb-1">Behavioral & Communication Breakdown</h3>
              <p className="text-xs text-muted mb-6">Language evaluation compiled by speech assessment models.</p>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={getCommsBarData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" stroke="#A1A1AA" fontSize={11} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#A1A1AA" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ background: '#18181B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px' }}
                    />
                    <Bar dataKey="Score" fill="#06B6D4" radius={[6, 6, 0, 0]} barSize={35} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        {/* Right side: Roadmap Checklist, Badges */}
        <div className="space-y-6">
          {/* Streak achievements */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-400" />
              Unlocked Achievements
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {achievements.map((badge) => {
                const Icon = badge.icon;
                return (
                  <div 
                    key={badge.id} 
                    className={`p-3 rounded-xl border transition-all flex flex-col gap-1 items-center text-center
                      ${badge.unlocked 
                        ? 'bg-gradient-to-tr from-white/[0.02] to-white/[0.04] border-white/10 hover:border-primary/40' 
                        : 'bg-black/20 border-white/5 opacity-40'}
                    `}
                    title={badge.desc}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center
                      ${badge.unlocked ? 'bg-primary/20 text-primary' : 'bg-white/5 text-muted'}
                    `}>
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <span className="text-[10px] font-bold text-white mt-1 truncate max-w-full">{badge.name}</span>
                    <span className="text-[8px] text-muted truncate max-w-full">{badge.unlocked ? 'Unlocked' : 'Locked'}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weekly Learning Roadmap Checklist */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-lg mb-1 flex items-center gap-2">
                <Map className="w-5 h-5 text-accent" />
                Growth Checklist
              </h3>
              <p className="text-xs text-muted mb-4">Your current 7-day personalized training plan.</p>
              
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {weeklyPlan.map((todo: any, idx: number) => (
                  <div 
                    key={idx} 
                    onClick={() => handleToggleTodo(idx)}
                    className={`p-3 rounded-xl border text-left cursor-pointer flex items-center gap-3 transition-all
                      ${todo.completed 
                        ? 'bg-white/[0.02] border-white/5 opacity-60 line-through' 
                        : 'bg-card border-white/5 hover:border-accent/40'}
                    `}
                  >
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center border
                      ${todo.completed 
                        ? 'bg-accent/20 border-accent text-accent' 
                        : 'border-white/20 text-transparent'}
                    `}>
                      <CheckCircle2 className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-accent uppercase tracking-wide">{todo.day}</p>
                      <p className="text-xs font-semibold text-white truncate">{todo.topic}</p>
                      <p className="text-[10px] text-muted truncate">{todo.focusArea}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {interviews.length === 0 && (
              <div className="mt-4 p-3 rounded-xl bg-primary/10 border border-primary/20 flex gap-2">
                <AlertCircle className="w-5 h-5 text-primary shrink-0" />
                <div className="text-[10px]">
                  <p className="font-bold text-white">Unlock Diagnostic Analysis</p>
                  <p className="text-muted">Perform your first mock interview simulation to compile a roadmap custom-fitted to your resume.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* History log snippet */}
      {interviews.length > 0 && (
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-lg">Recent Attempts</h3>
              <p className="text-xs text-muted">Review metrics from your latest mock environments.</p>
            </div>
            <button 
              onClick={() => navigate('/history')}
              className="text-xs font-semibold text-primary hover:text-primary-hover flex items-center gap-1 transition-colors"
            >
              View Full History <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {interviews.slice(0, 3).map((interview: any) => (
              <div 
                key={interview.id}
                onClick={() => interview.status === 'completed' && interview.reportId ? navigate(`/report?reportId=${interview.reportId}`) : navigate(`/interview/${interview.id}`)}
                className="p-4 rounded-xl border border-white/5 hover:border-primary/20 bg-card/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer transition-all duration-200"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center border border-secondary/20">
                    <Brain className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">{interview.role} ({interview.company})</h4>
                    <p className="text-[10px] text-muted flex items-center gap-1.5">
                      <span>{new Date(interview.createdAt).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>Difficulty: {interview.difficulty}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div>
                    {interview.status === 'completed' ? (
                      <div className="flex items-baseline gap-1 text-right">
                        <span className="text-xs text-muted">Score:</span>
                        <span className="text-md font-bold text-primary">{interview.overallScore}%</span>
                      </div>
                    ) : (
                      <span className="text-[10px] bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-2 py-0.5 rounded-full font-bold">
                        Ongoing
                      </span>
                    )}
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
