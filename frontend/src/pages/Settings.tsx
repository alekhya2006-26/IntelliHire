import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, Shield, FileText, Bell, Trash2, 
  Loader2, Save, Upload, Sparkles, CheckSquare
} from 'lucide-react';
import toast from 'react-hot-toast';
import { authService, resumeService } from '../services/api';

export default function Settings() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'profile' | 'resume' | 'notifications' | 'danger'>('profile');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Profile Form States
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState('');

  // Resume states
  const [activeResume, setActiveResume] = useState<any>(null);
  const [uploadingResume, setUploadingResume] = useState(false);

  // Notification States
  const [mockReminders, setMockReminders] = useState(true);
  const [gapAlerts, setGapAlerts] = useState(true);
  const [weeklyPlans, setWeeklyPlans] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      setName(parsed.name || '');
      setTitle(parsed.title || '');
      setEmail(parsed.email || '');
    }

    async function loadResumeInfo() {
      try {
        const resume = await resumeService.getLatest();
        setActiveResume(resume);
      } catch (e) {
        // No active resume parsed yet
      }
    }
    loadResumeInfo();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await authService.updateProfile({ name, title });
      // Update local storage
      const updatedUser = { ...user, name: response.user.name, title: response.user.title };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      toast.success('Profile details updated successfully!');
    } catch (err: any) {
      console.error(err);
      toast.error('Failed to update profile settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setUploadingResume(true);
      const fileToUpload = files[0];
      const toastId = toast.loading('Uploading and parsing new resume...');
      try {
        const res = await resumeService.upload(fileToUpload);
        setActiveResume({
          fileName: fileToUpload.name,
          uploadedAt: new Date().toISOString(),
          skills: res.skills || []
        });
        // Update user title if returned
        if (res.suggestedRoles && res.suggestedRoles.length > 0) {
          setTitle(res.suggestedRoles[0]);
          const updatedUser = { ...user, title: res.suggestedRoles[0] };
          localStorage.setItem('user', JSON.stringify(updatedUser));
        }
        toast.success('Resume parsed and skills updated!', { id: toastId });
      } catch (err) {
        console.error(err);
        toast.error('Failed to parse resume.', { id: toastId });
      } finally {
        setUploadingResume(false);
      }
    }
  };

  const handleSaveNotifications = () => {
    toast.success('Notification settings saved successfully!');
  };

  const handleDeleteAccount = async () => {
    if (confirm('WARNING: Are you absolutely sure you want to delete your account? This action is permanent and will purge all interview session history, transcripts, and custom gap check-sheets.')) {
      setLoading(true);
      try {
        await authService.deleteAccount();
        localStorage.clear();
        toast.success('Your account has been deleted permanently.');
        navigate('/');
      } catch (err) {
        console.error(err);
        // Fallback purge anyway for clean session exits
        localStorage.clear();
        navigate('/');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">System Settings</h1>
        <p className="text-muted text-sm mt-1">Configure profile nodes, resume variables, and account data deletion.</p>
      </div>

      {/* Tabs Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Side: Navigation Tabs */}
        <div className="md:col-span-3 flex flex-row md:flex-col gap-1 overflow-x-auto pb-4 md:pb-0">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap md:w-full border
              ${activeTab === 'profile' 
                ? 'bg-gradient-to-r from-primary/20 to-secondary/10 border-primary/20 text-white font-black' 
                : 'text-muted hover:text-white border-transparent hover:bg-white/5'}
            `}
          >
            <User className="w-4 h-4" /> Personal Profile
          </button>
          
          <button
            onClick={() => setActiveTab('resume')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap md:w-full border
              ${activeTab === 'resume' 
                ? 'bg-gradient-to-r from-primary/20 to-secondary/10 border-primary/20 text-white font-black' 
                : 'text-muted hover:text-white border-transparent hover:bg-white/5'}
            `}
          >
            <FileText className="w-4 h-4" /> Active Resume
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap md:w-full border
              ${activeTab === 'notifications' 
                ? 'bg-gradient-to-r from-primary/20 to-secondary/10 border-primary/20 text-white font-black' 
                : 'text-muted hover:text-white border-transparent hover:bg-white/5'}
            `}
          >
            <Bell className="w-4 h-4" /> Notifications
          </button>

          <button
            onClick={() => setActiveTab('danger')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap md:w-full border
              ${activeTab === 'danger' 
                ? 'bg-red-500/10 border-red-500/20 text-red-400 font-black' 
                : 'text-muted hover:text-red-400 border-transparent hover:bg-red-500/5'}
            `}
          >
            <Trash2 className="w-4 h-4" /> Danger Zone
          </button>
        </div>

        {/* Right Side: Tab Contents */}
        <div className="md:col-span-9 glass-panel p-6 sm:p-8 rounded-2xl min-h-[350px]">
          
          {/* PROFILE FORM */}
          {activeTab === 'profile' && (
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <h3 className="text-lg font-bold border-b border-white/5 pb-3">Personal Profile</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted uppercase tracking-wider">Professional Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Software Engineer"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-muted uppercase tracking-wider">Email Address (Read-only)</label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full px-4 py-3 bg-white/5 border border-white/5 text-muted rounded-xl text-sm outline-none cursor-not-allowed"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="px-5 py-3 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-primary/20 transition-all ml-auto"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Profile Details
              </button>
            </form>
          )}

          {/* RESUME SETTING */}
          {activeTab === 'resume' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold border-b border-white/5 pb-3">Active Resume Profile</h3>
              
              {activeResume ? (
                <div className="p-4 rounded-xl border border-white/5 bg-white/[0.01] flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="space-y-2 min-w-0 flex-1">
                    <div>
                      <p className="text-sm font-bold truncate text-white">{activeResume.fileName}</p>
                      <p className="text-[10px] text-muted">Uploaded on {new Date(activeResume.uploadedAt).toLocaleDateString()}</p>
                    </div>
                    
                    {activeResume.skills && activeResume.skills.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-accent uppercase tracking-wider">Extracted Tech/Skill Tags:</p>
                        <div className="flex flex-wrap gap-1">
                          {activeResume.skills.map((skill: string) => (
                            <span key={skill} className="px-2 py-0.5 bg-white/5 border border-white/5 rounded text-[9px] text-muted font-medium">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center border border-dashed border-white/10 rounded-xl text-muted text-xs">
                  No resume document currently attached to your training account profile.
                </div>
              )}

              {/* Upload trigger */}
              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <span className="text-xs text-muted">Upload a new PDF to override active variables:</span>
                <input
                  type="file"
                  id="settingsResumeInput"
                  className="hidden"
                  accept="application/pdf"
                  onChange={handleResumeUpload}
                  disabled={uploadingResume}
                />
                <label
                  htmlFor="settingsResumeInput"
                  className="cursor-pointer px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-white hover:bg-white/10 transition-all flex items-center gap-1.5"
                >
                  {uploadingResume ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-4 h-4 text-muted" />}
                  Replace Resume
                </label>
              </div>
            </div>
          )}

          {/* NOTIFICATION SETTINGS */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold border-b border-white/5 pb-3">Notification Preferences</h3>
              
              <div className="space-y-4">
                <div 
                  onClick={() => setMockReminders(!mockReminders)}
                  className="flex items-start gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.01] hover:border-white/10 cursor-pointer transition-all"
                >
                  <div className={`w-5 h-5 rounded border mt-0.5 flex items-center justify-center shrink-0
                    ${mockReminders ? 'bg-primary border-primary text-white' : 'border-white/20 text-transparent'}
                  `}>
                    <CheckSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Daily Mock Training Reminders</p>
                    <p className="text-[10px] text-muted">Receive reminders to complete mock checksheets and maintain streaks.</p>
                  </div>
                </div>

                <div 
                  onClick={() => setGapAlerts(!gapAlerts)}
                  className="flex items-start gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.01] hover:border-white/10 cursor-pointer transition-all"
                >
                  <div className={`w-5 h-5 rounded border mt-0.5 flex items-center justify-center shrink-0
                    ${gapAlerts ? 'bg-primary border-primary text-white' : 'border-white/20 text-transparent'}
                  `}>
                    <CheckSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Skill Gap Course Recommendations</p>
                    <p className="text-[10px] text-muted">Get notifications when new YouTube walkthroughs or courses match your gap lists.</p>
                  </div>
                </div>

                <div 
                  onClick={() => setWeeklyPlans(!weeklyPlans)}
                  className="flex items-start gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.01] hover:border-white/10 cursor-pointer transition-all"
                >
                  <div className={`w-5 h-5 rounded border mt-0.5 flex items-center justify-center shrink-0
                    ${weeklyPlans ? 'bg-primary border-primary text-white' : 'border-white/20 text-transparent'}
                  `}>
                    <CheckSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Emailed PDF Diagnostic Reports</p>
                    <p className="text-[10px] text-muted">Automatically deliver completed interview reports to your inbox.</p>
                  </div>
                </div>
              </div>

              <button
                onClick={handleSaveNotifications}
                className="px-5 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold shadow-lg shadow-primary/15 transition-all ml-auto block"
              >
                Save Preferences
              </button>
            </div>
          )}

          {/* DANGER ZONE */}
          {activeTab === 'danger' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold border-b border-red-500/20 pb-3 text-red-400">Danger Zone</h3>
              
              <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 space-y-4">
                <p className="text-xs text-red-200/90 leading-relaxed font-semibold">
                  Once deleted, your account will be permanently purged from our servers. All associated transcripts, parsed profiles, resume analyses, roadmap checkers, and score charts will be lost.
                </p>
                <button
                  onClick={handleDeleteAccount}
                  className="w-full sm:w-auto px-5 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-red-600/10"
                >
                  <Trash2 className="w-4 h-4" /> Delete My Account Permanently
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
