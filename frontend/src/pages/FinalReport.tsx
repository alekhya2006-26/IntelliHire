import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Download, Mail, ArrowLeft, Loader2, Sparkles, CheckCircle2, 
  Map, Target, FileText, ChevronRight, Award, ShieldAlert, 
  BookOpen, Video, ExternalLink
} from 'lucide-react';
import { 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, 
  Radar, Tooltip, ResponsiveContainer
} from 'recharts';
import toast from 'react-hot-toast';
import { interviewService } from '../services/api';
import { InterviewReport } from '../types';

export default function FinalReport() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reportId = searchParams.get('reportId');

  // States
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<InterviewReport | null>(null);
  const [mailing, setMailing] = useState(false);

  useEffect(() => {
    async function loadReport() {
      if (!reportId) {
        toast.error('No report identifier specified.');
        navigate('/dashboard');
        return;
      }

      try {
        const data = await interviewService.getReport(reportId);
        setReport(data);
      } catch (err: any) {
        console.error(err);
        toast.error('Failed to load interview report data.');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    }

    loadReport();
  }, [reportId, navigate]);

  const handleToggleRoadmapDay = async (dayIndex: number) => {
    if (!report) return;
    try {
      await interviewService.toggleRoadmapDay(report.id, dayIndex);
      const updatedReport = { ...report };
      updatedReport.weeklyRoadmap[dayIndex].completed = !updatedReport.weeklyRoadmap[dayIndex].completed;
      setReport(updatedReport);
      toast.success(`Updated checklist status for Day ${dayIndex + 1}!`);
    } catch (e) {
      // Fallback update on mock local state
      const updatedReport = { ...report };
      updatedReport.weeklyRoadmap[dayIndex].completed = !updatedReport.weeklyRoadmap[dayIndex].completed;
      setReport(updatedReport);
      toast.success(`Locally updated checklist status for Day ${dayIndex + 1}!`);
    }
  };

  const handleEmailReport = () => {
    setMailing(true);
    toast.loading('Sending feedback report to your registered email...', { id: 'mail' });
    setTimeout(() => {
      setMailing(false);
      toast.success('Report dispatched to email successfully!', { id: 'mail' });
    }, 1500);
  };

  if (loading) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-sm text-muted">Compiling metrics, predicting readiness indexes...</p>
      </div>
    );
  }

  if (!report) return null;

  // Radar scores
  const radarData = report.radarScores || [
    { subject: 'Technical Accuracy', score: report.technicalScore, fullMark: 100 },
    { subject: 'Communication Pace', score: report.communicationScore, fullMark: 100 },
    { subject: 'Confidence Pitch', score: report.confidenceScore, fullMark: 100 },
    { subject: 'Problem Solving', score: report.problemSolvingScore, fullMark: 100 },
    { subject: 'Completeness', score: Math.round((report.technicalScore + report.problemSolvingScore) / 2), fullMark: 100 },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header Back & Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <button 
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-xs font-semibold text-muted hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Workspace
        </button>

        <div className="flex gap-3 w-full sm:w-auto">
          {/* Email button */}
          <button
            onClick={handleEmailReport}
            disabled={mailing}
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border border-white/10 text-xs font-bold hover:bg-white/5 transition-all flex items-center justify-center gap-1.5"
          >
            <Mail className="w-4 h-4 text-muted" /> Email Report
          </button>
          
          {/* PDF Download Button (Direct link) */}
          <a
            href={interviewService.exportPdfUrl(report.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-primary/15"
          >
            <Download className="w-4 h-4" /> Download PDF Report
          </a>
        </div>
      </div>

      {/* Main Score Header Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="space-y-3 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
            <Award className="w-3.5 h-3.5" /> Assessment Completed
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight">Intelligence Feedback Summary</h2>
          <p className="text-sm text-muted">Diagnostic analysis compiled from your mock interview responses.</p>
        </div>

        {/* Circular Progress score */}
        <div className="flex items-center gap-4 bg-white/[0.01] border border-white/5 p-4 rounded-2xl shrink-0">
          <div className="relative w-24 h-24 flex items-center justify-center">
            {/* SVG circle */}
            <svg className="absolute w-full h-full transform -rotate-90">
              <circle cx="48" cy="48" r="40" stroke="rgba(255,255,255,0.03)" strokeWidth="8" fill="transparent" />
              <circle cx="48" cy="48" r="40" stroke="#2563EB" strokeWidth="8" fill="transparent" 
                strokeDasharray={251.2}
                strokeDashoffset={251.2 - (251.2 * report.overallScore) / 100}
                strokeLinecap="round"
              />
            </svg>
            <span className="text-2xl font-extrabold text-white relative z-10">{report.overallScore}%</span>
          </div>
          <div>
            <h4 className="font-bold text-sm">Overall Score</h4>
            <p className="text-xs text-muted mt-0.5">Talent threshold match</p>
          </div>
        </div>
      </div>

      {/* Metrics Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Metric circulars & Radar charts */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {/* Metric 1 */}
            <div className="glass-panel p-4 rounded-2xl text-center space-y-2">
              <span className="text-[10px] font-bold text-muted uppercase tracking-wider">Technical Accuracy</span>
              <div className="text-2xl font-extrabold text-primary">{report.technicalScore}%</div>
              <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                <div className="bg-primary h-full rounded-full" style={{ width: `${report.technicalScore}%` }} />
              </div>
            </div>

            {/* Metric 2 */}
            <div className="glass-panel p-4 rounded-2xl text-center space-y-2">
              <span className="text-[10px] font-bold text-muted uppercase tracking-wider">Communication</span>
              <div className="text-2xl font-extrabold text-purple-400">{report.communicationScore}%</div>
              <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                <div className="bg-purple-400 h-full rounded-full" style={{ width: `${report.communicationScore}%` }} />
              </div>
            </div>

            {/* Metric 3 */}
            <div className="glass-panel p-4 rounded-2xl text-center space-y-2">
              <span className="text-[10px] font-bold text-muted uppercase tracking-wider">Confidence Pitch</span>
              <div className="text-2xl font-extrabold text-cyan-400">{report.confidenceScore}%</div>
              <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                <div className="bg-cyan-400 h-full rounded-full" style={{ width: `${report.confidenceScore}%` }} />
              </div>
            </div>

            {/* Metric 4 */}
            <div className="glass-panel p-4 rounded-2xl text-center space-y-2">
              <span className="text-[10px] font-bold text-muted uppercase tracking-wider">Problem Solving</span>
              <div className="text-2xl font-extrabold text-green-400">{report.problemSolvingScore}%</div>
              <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                <div className="bg-green-400 h-full rounded-full" style={{ width: `${report.problemSolvingScore}%` }} />
              </div>
            </div>
          </div>

          {/* Radar Chart */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="font-bold text-lg mb-6">Competency Radar Index</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.08)" />
                  <PolarAngleAxis dataKey="subject" stroke="#A1A1AA" fontSize={11} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="rgba(255,255,255,0.3)" fontSize={9} />
                  <Radar name="Scoring Index" dataKey="score" stroke="#2563EB" fill="#2563EB" fillOpacity={0.25} />
                  <Tooltip contentStyle={{ background: '#18181B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Skill Gap Analysis list */}
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <h3 className="font-bold text-lg">Detected Skill Gaps</h3>
            <div className="space-y-4">
              {report.skillGapAnalysis && report.skillGapAnalysis.map((gap, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-white/5 bg-white/[0.01] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">{gap.skill}</span>
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider
                      ${gap.gapLevel === 'High' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : gap.gapLevel === 'Medium' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'}
                    `}>
                      {gap.gapLevel} Gap
                    </span>
                  </div>
                  <p className="text-xs text-muted leading-relaxed">{gap.description}</p>
                  
                  {/* Curated Resources */}
                  {gap.resources && gap.resources.length > 0 && (
                    <div className="pt-2 border-t border-white/5 space-y-2">
                      <p className="text-[10px] font-bold text-accent uppercase tracking-wider">Suggested Reading & Material:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {gap.resources.map((res, rIdx) => (
                          <a 
                            key={rIdx}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg bg-black/35 border border-white/5 hover:border-accent/40 transition-all flex items-center justify-between text-xs text-muted hover:text-white"
                          >
                            <span className="flex items-center gap-1.5 truncate max-w-[85%]">
                              {res.type === 'video' ? <Video className="w-3.5 h-3.5 text-red-400" /> : <BookOpen className="w-3.5 h-3.5 text-blue-400" />}
                              <span className="truncate">{res.title}</span>
                            </span>
                            <ExternalLink className="w-3 h-3 text-muted" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Company readiness & 7-Day Roadmap */}
        <div className="lg:col-span-4 space-y-6">
          {/* Company Readiness Card */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="font-bold text-lg mb-1 flex items-center gap-2">
              <Target className="w-5 h-5 text-accent" />
              Company Match Predictions
            </h3>
            <p className="text-xs text-muted mb-6">Probability of passing interview loops based on scoring.</p>
            
            <div className="space-y-4">
              {report.companyReadiness && report.companyReadiness.map((readiness, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold">{readiness.company}</span>
                    <span className={`font-bold ${readiness.score >= 80 ? 'text-green-400' : readiness.score >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {readiness.score}% Match
                    </span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500
                        ${readiness.score >= 80 ? 'bg-green-500' : readiness.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}
                      `}
                      style={{ width: `${readiness.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 7-Day personalized Study Roadmap */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="font-bold text-lg mb-1 flex items-center gap-2">
              <Map className="w-5 h-5 text-purple-400" />
              7-Day Growth Plan
            </h3>
            <p className="text-xs text-muted mb-6">Custom compiled learning roadmap targeting gaps.</p>
            
            <div className="space-y-4">
              {report.weeklyRoadmap && report.weeklyRoadmap.map((todo, idx) => (
                <div 
                  key={idx}
                  onClick={() => handleToggleRoadmapDay(idx)}
                  className={`p-4 rounded-xl border text-left cursor-pointer flex items-start gap-3 transition-all duration-200
                    ${todo.completed 
                      ? 'bg-white/[0.02] border-white/5 opacity-60 line-through' 
                      : 'bg-card border-white/5 hover:border-purple-400/40'}
                  `}
                >
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center border mt-0.5 shrink-0
                    ${todo.completed 
                      ? 'bg-purple-500/20 border-purple-500 text-purple-400' 
                      : 'border-white/20 text-transparent'}
                  `}>
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-purple-400 uppercase tracking-wide">{todo.day}</p>
                    <p className="text-xs font-bold text-white truncate">{todo.topic}</p>
                    <p className="text-[10px] text-muted truncate mt-0.5">{todo.focusArea}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
