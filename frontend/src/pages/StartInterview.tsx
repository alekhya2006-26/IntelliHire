import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Upload, FileText, Check, ChevronRight, ChevronLeft, 
  Sparkles, Brain, Code, Target, Shield, 
  AlertCircle, Briefcase, BarChart 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { resumeService, interviewService } from '../services/api';

export default function StartInterview() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Wizard State
  const [file, setFile] = useState<File | null>(null);
  const [resumeId, setResumeId] = useState<string | undefined>(undefined);
  const [extractedSkills, setExtractedSkills] = useState<string[]>([]);
  const [selectedCompany, setSelectedCompany] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');

  const steps = [
    { num: 1, name: 'Upload Resume' },
    { num: 2, name: 'Target Company' },
    { num: 3, name: 'Target Role' },
    { num: 4, name: 'Difficulty' }
  ];

  // Mock list of companies
  const companies = [
    { name: 'Google', tags: 'DSA, Scalability, Code Quality', color: 'from-blue-500 to-red-500' },
    { name: 'Microsoft', tags: 'System Design, C#, Core OOP', color: 'from-blue-400 to-green-500' },
    { name: 'Amazon', tags: 'Leadership Principles, Customer Obsession', color: 'from-yellow-500 to-orange-600' },
    { name: 'Meta', tags: 'System Architecture, Speed, Product Sense', color: 'from-blue-600 to-indigo-600' },
    { name: 'Apple', tags: 'Human Interface, Core Systems, Detail', color: 'from-gray-500 to-gray-700' },
    { name: 'Netflix', tags: 'Freedom & Responsibility, Microservices', color: 'from-red-600 to-red-700' },
    { name: 'TCS', tags: 'Software Engineering, Java, Databases', color: 'from-teal-400 to-blue-500' },
    { name: 'Infosys', tags: 'Object Oriented Design, JS, Testing', color: 'from-sky-400 to-indigo-500' },
    { name: 'Accenture', tags: 'Consulting, Agile Delivery, Cloud', color: 'from-purple-500 to-indigo-600' },
    { name: 'Wipro', tags: 'Web Architectures, Unix, Shell Scripting', color: 'from-pink-500 to-purple-600' }
  ];

  // Roles list
  const roles = [
    'Software Engineer', 'AI Engineer', 'Frontend Developer', 
    'Backend Developer', 'Full Stack Developer', 'Data Scientist', 
    'ML Engineer', 'Cloud Engineer', 'Cybersecurity Analyst'
  ];

  // File Drag-Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles.length > 0) {
      const droppedFile = droppedFiles[0];
      if (droppedFile.type !== 'application/pdf') {
        toast.error('Only PDF documents are supported.');
        return;
      }
      await uploadResumeFile(droppedFile);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputFiles = e.target.files;
    if (inputFiles && inputFiles.length > 0) {
      const selectedFile = inputFiles[0];
      await uploadResumeFile(selectedFile);
    }
  };

  const uploadResumeFile = async (selectedFile: File) => {
    setFile(selectedFile);
    setUploading(true);
    const toastId = toast.loading('Parsing resume text and mapping skills...');
    
    try {
      const res = await resumeService.upload(selectedFile);
      setResumeId(res.resumeId);
      setExtractedSkills(res.skills || []);
      
      // Auto fill role if suggested
      if (res.suggestedRoles && res.suggestedRoles.length > 0) {
        setSelectedRole(res.suggestedRoles[0]);
      }
      
      toast.success('Resume parsed successfully!', { id: toastId });
      // Move to step 2 after a brief delay for UX satisfaction
      setTimeout(() => setStep(2), 800);
    } catch (err: any) {
      console.error(err);
      toast.error('Failed to parse resume text. Moving forward with blank skills.', { id: toastId });
      setExtractedSkills(['Algorithms', 'Web Development', 'Problem Solving']);
      setTimeout(() => setStep(2), 800);
    } finally {
      setUploading(false);
    }
  };

  const handleSkipResume = () => {
    setFile(null);
    setResumeId(undefined);
    setExtractedSkills(['General Technical Concepts', 'Behavioral Delivery']);
    toast.success('Skipped resume upload. Evaluation will focus on standard tech questions.');
    setStep(2);
  };

  const handleNextStep = () => {
    if (step === 2 && !selectedCompany) {
      toast.error('Please select a target company.');
      return;
    }
    if (step === 3 && !selectedRole) {
      toast.error('Please select a target role.');
      return;
    }
    setStep(prev => Math.min(prev + 1, 4));
  };

  const handlePrevStep = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  const handleLaunchInterview = async () => {
    if (!selectedDifficulty) {
      toast.error('Please select a difficulty setting.');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Initializing custom AI interviewer persona...');
    try {
      const session = await interviewService.start({
        company: selectedCompany,
        role: selectedRole,
        difficulty: selectedDifficulty,
        resumeId
      });
      toast.success('Interview initiated! Welcome to the live room.', { id: toastId });
      navigate(`/interview/${session.interviewId}`);
    } catch (err: any) {
      console.error(err);
      toast.error('Failed to initialize session. Please try again.', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Configure Interview Room</h1>
        <p className="text-muted text-sm mt-1">Configure your mock environment parameters in four steps.</p>
      </div>

      {/* Progress Indicators */}
      <div className="glass-panel p-4 rounded-2xl flex items-center justify-between">
        {steps.map((s, idx) => (
          <React.Fragment key={s.num}>
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300
                ${step === s.num 
                  ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-105' 
                  : step > s.num 
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                    : 'bg-white/5 text-muted border border-white/5'}
              `}>
                {step > s.num ? <Check className="w-4 h-4" /> : s.num}
              </div>
              <span className={`text-xs font-semibold hidden sm:inline transition-colors duration-300
                ${step === s.num ? 'text-white' : 'text-muted'}
              `}>
                {s.name}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <ChevronRight className="w-4 h-4 text-muted hidden sm:block" />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Steps Content Cards */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl min-h-[380px] flex flex-col justify-between relative overflow-hidden">
        {/* Glow backdrop inside cards */}
        <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

        {/* STEP 1: RESUME UPLOAD */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center max-w-lg mx-auto space-y-2">
              <h3 className="text-xl font-bold">Provide Your Resume</h3>
              <p className="text-xs text-muted">
                Our PyMuPDF engine extracts your skills, project histories, and tech stacks to customize interview questions.
              </p>
            </div>

            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300
                ${uploading ? 'border-primary bg-primary/5 animate-pulse' : 'border-white/10 hover:border-primary/50 hover:bg-white/[0.01]'}
              `}
            >
              <input 
                type="file" 
                id="resumeInput" 
                className="hidden" 
                accept="application/pdf"
                onChange={handleFileChange}
                disabled={uploading}
              />
              <label htmlFor="resumeInput" className="cursor-pointer flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-muted">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    {uploading ? 'Parsing PDF text contents...' : 'Drag and drop your PDF resume here'}
                  </p>
                  <p className="text-xs text-muted mt-1">Supports PDF format (Max 8MB)</p>
                </div>
                {!uploading && (
                  <span className="mt-2 px-3 py-1.5 bg-white/5 rounded-lg text-xs font-semibold border border-white/5 hover:bg-white/10 transition-all">
                    Choose File
                  </span>
                )}
              </label>
            </div>

            {/* Display parsed skills if any */}
            {extractedSkills.length > 0 && (
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
                <h4 className="text-xs font-bold text-accent uppercase tracking-wider">Skills Mapped from Resume:</h4>
                <div className="flex flex-wrap gap-1.5">
                  {extractedSkills.map(skill => (
                    <span key={skill} className="px-2.5 py-1 bg-white/5 rounded-lg text-[10px] font-semibold border border-white/5">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-4">
              <button 
                type="button" 
                onClick={handleSkipResume}
                className="px-5 py-2.5 text-xs font-bold text-muted hover:text-white transition-colors"
              >
                Skip Resume Upload
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: COMPANY SELECTION */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center max-w-lg mx-auto space-y-1">
              <h3 className="text-xl font-bold">Select Target Company</h3>
              <p className="text-xs text-muted">AI interviewer adopts specific rubrics and principles of the company.</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 max-h-[300px] overflow-y-auto pr-1">
              {companies.map((company) => (
                <div 
                  key={company.name}
                  onClick={() => setSelectedCompany(company.name)}
                  className={`p-4 rounded-xl border cursor-pointer text-left transition-all duration-200 relative group
                    ${selectedCompany === company.name 
                      ? 'bg-gradient-to-tr from-primary/10 to-secondary/5 border-primary shadow-lg shadow-primary/10' 
                      : 'bg-card border-white/5 hover:border-white/20'}
                  `}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-extrabold text-sm text-white">{company.name}</span>
                    {selectedCompany === company.name && (
                      <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center text-white">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                    )}
                  </div>
                  <span className="text-[9px] text-muted line-clamp-2 block leading-normal">{company.tags}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-6 border-t border-white/5">
              <button 
                type="button" 
                onClick={handlePrevStep}
                className="px-4 py-2.5 text-xs font-bold rounded-lg border border-white/10 hover:bg-white/5 transition-all flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button 
                type="button" 
                onClick={handleNextStep}
                disabled={!selectedCompany}
                className="px-5 py-2.5 text-xs font-bold rounded-lg bg-primary hover:bg-primary-hover disabled:opacity-50 text-white transition-all flex items-center gap-1"
              >
                Next Step <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: ROLE SELECTION */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center max-w-lg mx-auto space-y-1">
              <h3 className="text-xl font-bold">Select Target Role</h3>
              <p className="text-xs text-muted">Defines core competencies and syllabus questions.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {roles.map((role) => (
                <div 
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`p-4 rounded-xl border cursor-pointer text-center transition-all duration-200
                    ${selectedRole === role 
                      ? 'bg-gradient-to-tr from-primary/10 to-secondary/5 border-primary' 
                      : 'bg-card border-white/5 hover:border-white/20'}
                  `}
                >
                  <Briefcase className={`w-5 h-5 mx-auto mb-2 ${selectedRole === role ? 'text-primary' : 'text-muted'}`} />
                  <span className="text-xs font-bold text-white block">{role}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-6 border-t border-white/5">
              <button 
                type="button" 
                onClick={handlePrevStep}
                className="px-4 py-2.5 text-xs font-bold rounded-lg border border-white/10 hover:bg-white/5 transition-all flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button 
                type="button" 
                onClick={handleNextStep}
                disabled={!selectedRole}
                className="px-5 py-2.5 text-xs font-bold rounded-lg bg-primary hover:bg-primary-hover disabled:opacity-50 text-white transition-all flex items-center gap-1"
              >
                Next Step <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: DIFFICULTY SELECTION */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="text-center max-w-lg mx-auto space-y-1">
              <h3 className="text-xl font-bold">Choose Interview Difficulty</h3>
              <p className="text-xs text-muted">Fixed or adaptive grading algorithms.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {/* Easy */}
              <div 
                onClick={() => setSelectedDifficulty('Easy')}
                className={`p-5 rounded-2xl border cursor-pointer text-left transition-all duration-300 flex flex-col justify-between h-36
                  ${selectedDifficulty === 'Easy' ? 'bg-green-500/10 border-green-500' : 'bg-card border-white/5 hover:border-white/20'}
                `}
              >
                <span className="text-xs font-extrabold text-green-400 uppercase tracking-wider">Easy Mode</span>
                <p className="text-[10px] text-muted leading-relaxed">Basic coding constructs, syntax checks, simple behavioral items.</p>
                <div className="text-[9px] text-muted">Grading threshold: 60%</div>
              </div>

              {/* Medium */}
              <div 
                onClick={() => setSelectedDifficulty('Medium')}
                className={`p-5 rounded-2xl border cursor-pointer text-left transition-all duration-300 flex flex-col justify-between h-36
                  ${selectedDifficulty === 'Medium' ? 'bg-yellow-500/10 border-yellow-500' : 'bg-card border-white/5 hover:border-white/20'}
                `}
              >
                <span className="text-xs font-extrabold text-yellow-400 uppercase tracking-wider">Medium Mode</span>
                <p className="text-[10px] text-muted leading-relaxed">Standard design questions, arrays/graphs algorithm checks, scenario questions.</p>
                <div className="text-[9px] text-muted">Grading threshold: 75%</div>
              </div>

              {/* Hard */}
              <div 
                onClick={() => setSelectedDifficulty('Hard')}
                className={`p-5 rounded-2xl border cursor-pointer text-left transition-all duration-300 flex flex-col justify-between h-36
                  ${selectedDifficulty === 'Hard' ? 'bg-red-500/10 border-red-500' : 'bg-card border-white/5 hover:border-white/20'}
                `}
              >
                <span className="text-xs font-extrabold text-red-400 uppercase tracking-wider">Hard Mode</span>
                <p className="text-[10px] text-muted leading-relaxed">System architecture scale, concurrency bugs, algorithmic optimizations.</p>
                <div className="text-[9px] text-muted">Grading threshold: 90%</div>
              </div>

              {/* Adaptive */}
              <div 
                onClick={() => setSelectedDifficulty('Adaptive')}
                className={`p-5 rounded-2xl border cursor-pointer text-left transition-all duration-300 flex flex-col justify-between h-36 relative overflow-hidden
                  ${selectedDifficulty === 'Adaptive' ? 'bg-primary/20 border-primary shadow-lg shadow-primary/25' : 'bg-card border-white/5 hover:border-white/20'}
                `}
              >
                <div className="absolute top-1 right-1 px-1.5 py-0.5 bg-accent/20 border border-accent/30 rounded text-[8px] text-accent font-bold uppercase tracking-wider">
                  Rec.
                </div>
                <span className="text-xs font-extrabold text-primary uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Adaptive AI
                </span>
                <p className="text-[10px] text-muted leading-relaxed">AI engine scales questioning recursively based on correctness. Replicates actual live interviewer dynamics.</p>
                <div className="text-[9px] text-muted">Dynamic Threshold</div>
              </div>
            </div>

            {/* Launch actions */}
            <div className="flex justify-between pt-6 border-t border-white/5">
              <button 
                type="button" 
                onClick={handlePrevStep}
                disabled={loading}
                className="px-4 py-2.5 text-xs font-bold rounded-lg border border-white/10 hover:bg-white/5 transition-all flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button 
                type="button" 
                onClick={handleLaunchInterview}
                disabled={!selectedDifficulty || loading}
                className="px-6 py-2.5 text-xs font-bold rounded-xl bg-gradient-to-r from-primary to-secondary text-white hover:opacity-95 disabled:opacity-50 transition-all flex items-center gap-1.5 shadow-lg shadow-primary/10"
              >
                Start Live Interview <Sparkles className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Help banner */}
      <div className="p-4 rounded-xl bg-white/[0.01] border border-white/5 flex gap-3 text-xs text-muted">
        <AlertCircle className="w-5 h-5 text-accent shrink-0" />
        <div>
          <p className="font-bold text-white mb-0.5">How the evaluation is structured:</p>
          <p>
            Each session comprises 5 questions. We record response depth, technical accuracy, communication fluency, pace, and grammar. Avoid refreshing the page during sessions to preserve context history.
          </p>
        </div>
      </div>
    </div>
  );
}
