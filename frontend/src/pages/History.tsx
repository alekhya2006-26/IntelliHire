import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, Filter, ChevronRight, Brain, 
  Calendar, Award, Sparkles, Loader2, ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import { interviewService } from '../services/api';

export default function History() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    async function loadHistory() {
      try {
        const data = await interviewService.getHistory();
        setInterviews(data);
      } catch (err: any) {
        console.error(err);
        toast.error('Failed to load interview history logs.');
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, []);

  const handleRowClick = (interview: any) => {
    if (interview.status === 'completed') {
      if (interview.reportId) {
        navigate(`/report?reportId=${interview.reportId}`);
      } else {
        toast.error("No report available for this session.");
      }
    } else {
      navigate(`/interview/${interview.id}`);
    }
  };

  // Filter & Search Logic
  const filteredInterviews = interviews
    .filter(i => {
      const matchesSearch = 
        i.role.toLowerCase().includes(search.toLowerCase()) || 
        i.company.toLowerCase().includes(search.toLowerCase());
      const matchesDifficulty = 
        filterDifficulty === 'All' || i.difficulty === filterDifficulty;
      return matchesSearch && matchesDifficulty;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortBy === 'score_high') return (b.overallScore || 0) - (a.overallScore || 0);
      if (sortBy === 'score_low') return (a.overallScore || 0) - (b.overallScore || 0);
      return 0;
    });

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-white/5 rounded-lg w-1/4" />
        <div className="h-12 bg-white/5 rounded-xl" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-white/5 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Interview History</h1>
          <p className="text-muted text-sm mt-1">Review metrics and replay past diagnostic sessions.</p>
        </div>
      </div>

      {/* Filter and Search Bar Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Search */}
        <div className="md:col-span-6 relative">
          <input 
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by company or role..."
            className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
          />
          <Search className="absolute left-4 top-3.5 w-4 h-4 text-muted" />
        </div>

        {/* Filter Difficulty */}
        <div className="md:col-span-3 relative">
          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="w-full px-4 py-3 bg-card border border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all appearance-none cursor-pointer"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy Mode</option>
            <option value="Medium">Medium Mode</option>
            <option value="Hard">Hard Mode</option>
            <option value="Adaptive">Adaptive Mode</option>
          </select>
        </div>

        {/* Sort By */}
        <div className="md:col-span-3 relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-4 py-3 bg-card border border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all appearance-none cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="score_high">Score: High to Low</option>
            <option value="score_low">Score: Low to High</option>
          </select>
        </div>
      </div>

      {/* Results grid */}
      {filteredInterviews.length > 0 ? (
        <div className="space-y-4">
          {filteredInterviews.map((interview) => (
            <div
              key={interview.id}
              onClick={() => handleRowClick(interview)}
              className="p-5 rounded-2xl border border-white/5 bg-card/45 hover:border-primary/20 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-200"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-secondary/15 flex items-center justify-center border border-secondary/20 shrink-0">
                  <Brain className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">{interview.role} at {interview.company}</h3>
                  <div className="flex flex-wrap items-center gap-2.5 mt-1.5 text-xs text-muted">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(interview.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-accent" />
                      {interview.difficulty} Mode
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 self-end sm:self-auto">
                <div>
                  {interview.status === 'completed' ? (
                    <div className="flex items-baseline gap-1.5 text-right">
                      <span className="text-xs text-muted">Final Score:</span>
                      <span className="text-xl font-black text-primary">{interview.overallScore}%</span>
                    </div>
                  ) : (
                    <span className="px-2.5 py-0.5 bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 rounded-full text-[10px] font-bold uppercase tracking-wider">
                      Ongoing Session
                    </span>
                  )}
                </div>
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted hover:text-white transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-panel p-12 text-center rounded-3xl space-y-4">
          <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-white/10 text-muted">
            <Search className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="font-bold text-lg">No sessions match search parameters</h3>
            <p className="text-xs text-muted">Try adjusting your filters or search keywords, or run a new mock interview session.</p>
          </div>
          <button
            onClick={() => navigate('/wizard')}
            className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-lg shadow-primary/10 transition-all mt-2"
          >
            Start New Session
          </button>
        </div>
      )}
    </div>
  );
}
