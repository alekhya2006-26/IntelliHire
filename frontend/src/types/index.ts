export interface User {
  id: string;
  email: string;
  name: string;
  title?: string;
  avatarUrl?: string;
  streakCount: number;
  lastActive?: string;
  badges: Badge[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

export interface Resume {
  id: string;
  fileName: string;
  uploadedAt: string;
  skills: string[];
  experienceLevel?: string;
  suggestedRoles: string[];
}

export interface Question {
  id: string;
  text: string;
  category: 'Technical' | 'Behavioral' | 'System Design' | 'Database' | 'General';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  suggestedPoints?: string[];
}

export interface AnswerEvaluation {
  score: number;
  technicalAccuracy: number;
  communication: number;
  confidence: number;
  problemSolving: number;
  completeness: number;
  grammar: number;
  professionalism: number;
  feedback: string;
  idealAnswer: string;
  improvementTips: string[];
  learningResources: LearningResource[];
}

export interface LearningResource {
  type: 'course' | 'book' | 'video' | 'article';
  title: string;
  url: string;
  description?: string;
}

export interface Message {
  id: string;
  role: 'interviewer' | 'candidate';
  content: string;
  timestamp: string;
  audioUrl?: string;
  evaluation?: AnswerEvaluation;
}

export interface Interview {
  id: string;
  userId: string;
  company: string;
  role: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Adaptive';
  status: 'ongoing' | 'completed';
  createdAt: string;
  updatedAt: string;
  messages: Message[];
  currentQuestionIndex: number;
  totalQuestions: number;
  overallScore?: number;
  reportId?: string;
}

export interface SkillGap {
  skill: string;
  gapLevel: 'High' | 'Medium' | 'Low';
  description: string;
  resources: LearningResource[];
}

export interface CompanyReadiness {
  company: string;
  score: number;
  status: 'Ready' | 'Improving' | 'Critical';
}

export interface RoadmapDay {
  day: string;
  topic: string;
  focusArea: string;
  completed: boolean;
  resources: LearningResource[];
}

export interface InterviewReport {
  id: string;
  interviewId: string;
  userId: string;
  overallScore: number;
  technicalScore: number;
  communicationScore: number;
  confidenceScore: number;
  problemSolvingScore: number;
  radarScores: {
    subject: string;
    score: number;
    fullMark: number;
  }[];
  companyReadiness: CompanyReadiness[];
  skillGapAnalysis: SkillGap[];
  weeklyRoadmap: RoadmapDay[];
  createdAt: string;
}
