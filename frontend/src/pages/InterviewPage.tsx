import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Mic, MicOff, Send, Timer, HelpCircle, 
  Sparkles, Award, ArrowRight, Loader2, 
  Brain, AlertCircle, Volume2, Square,
  Video, VideoOff, Camera
} from 'lucide-react';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import { interviewService } from '../services/api';
import { Message, Question } from '../types';

export default function InterviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // States
  const [loading, setLoading] = useState(true);
  const [interview, setInterview] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [thinking, setThinking] = useState(false);

  // Camera States
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  // Speech Recognition States
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Timer States
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes per question
  const timerIntervalRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, thinking]);

  // Load Interview Session
  useEffect(() => {
    async function loadInterview() {
      if (!id) return;
      try {
        const history = await interviewService.getHistory();
        const session = history.find((i: any) => i.id === id);
        
        if (!session) {
          toast.error('Session not found.');
          navigate('/dashboard');
          return;
        }

        setInterview(session);
        setMessages(session.messages || []);

        if (session.status === 'completed') {
          toast.error('This interview has already been completed.');
          if (session.reportId) {
            navigate(`/report?reportId=${session.reportId}`);
          } else {
            navigate('/dashboard');
          }
          return;
        }

        // Generate or fetch the next/first question
        await fetchNextQuestion(session.id);
      } catch (err: any) {
        console.error(err);
        toast.error('Failed to load interview session.');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    }

    loadInterview();

    // Clean up timer, speech, and camera stream on unmount
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (recognitionRef.current) recognitionRef.current.stop();
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [id]);

  // Countdown timer effect
  useEffect(() => {
    if (timeLeft === 0) {
      handleTimeExpired();
      return;
    }

    if (currentQuestion && !submitting && !thinking) {
      timerIntervalRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [timeLeft, currentQuestion, submitting, thinking]);

  const handleTimeExpired = () => {
    toast.error("Time expired for this question! Submitting whatever you have typed.");
    handleSubmitAnswer();
  };

  // Fetching next question
  const fetchNextQuestion = async (sessionId: string) => {
    setThinking(true);
    try {
      const questionRes = await interviewService.getQuestion(sessionId);
      
      // Update local interview states
      setCurrentQuestion({
        id: questionRes.questionId,
        text: questionRes.text,
        category: questionRes.category || 'Technical',
        difficulty: questionRes.difficulty || 'Medium',
        suggestedPoints: questionRes.suggestedPoints || []
      });

      // Add AI message to thread
      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        role: 'interviewer',
        content: questionRes.text,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, aiMessage]);
      setTimeLeft(120); // Reset timer to 2 minutes
    } catch (err: any) {
      console.error(err);
      toast.error('Error retrieving question. Generating fallback question.');
      generateFallbackQuestion();
    } finally {
      setThinking(false);
    }
  };

  const generateFallbackQuestion = () => {
    const fallbackText = "Could you walk me through a complex technical challenge you faced and explain the design trade-offs you made?";
    setCurrentQuestion({
      id: "fallback-q",
      text: fallbackText,
      category: 'General',
      difficulty: 'Medium'
    });
    setMessages(prev => [...prev, {
      id: `ai-fallback-${Date.now()}`,
      role: 'interviewer',
      content: fallbackText,
      timestamp: new Date().toISOString()
    }]);
    setTimeLeft(120);
  };

  // Web Camera configuration
  const toggleCamera = async () => {
    if (cameraActive) {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach(track => track.stop());
      }
      cameraStreamRef.current = null;
      setCameraStream(null);
      setCameraActive(false);
      toast.success("Camera feed deactivated.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      cameraStreamRef.current = stream;
      setCameraStream(stream);
      setCameraActive(true);
      toast.success("Camera access active.");
      
      // Delay slightly to let video element render in JSX
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err) {
      console.error("Camera access failed:", err);
      toast.error("Failed to access camera. Please check browser permissions.");
    }
  };

  // Web Speech API configuration
  const toggleSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      toast.error("Speech Recognition is not supported by your browser. Please use Google Chrome or Safari.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    setIsListening(true);
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        }
      }
      if (finalTranscript) {
        setAnswerText(prev => prev + finalTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
    toast.success("Microphone active. Start speaking now...");
  };

  // Submitting candidate answer
  const handleSubmitAnswer = async () => {
    if (!answerText.trim()) {
      toast.error("Please provide an answer before submitting.");
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    setSubmitting(true);
    const textToSend = answerText;
    setAnswerText(''); // Reset input immediately

    // Add user message to display thread
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'candidate',
      content: textToSend,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMsg]);

    const timeTaken = 120 - timeLeft;

    try {
      const response = await interviewService.submitAnswer({
        interviewId: id!,
        questionId: currentQuestion!.id,
        answerText: textToSend,
        timeTakenSeconds: timeTaken
      });

      // Update question counts or status
      const updatedInterview = { ...interview };
      updatedInterview.currentQuestionIndex += 1;
      setInterview(updatedInterview);

      if (response.completed) {
        // Confetti!
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
        toast.success("Interview completed! Compiling intelligence report...");
        
        // Wait and navigate to report
        setTimeout(() => {
          navigate(`/report?reportId=${response.reportId}`);
        }, 2000);
      } else {
        // Prompt evaluation toast
        if (response.lastAnswerEvaluation) {
          const score = response.lastAnswerEvaluation.score;
          if (score >= 80) {
            toast.success(`Solid answer! Rating: ${score}/100. Adjusting difficulty upwards.`);
          } else if (score < 50) {
            toast.error(`Struggled slightly. Rating: ${score}/100. Focusing on foundational topics.`);
          } else {
            toast.success(`Decent. Rating: ${score}/100.`);
          }
        }
        await fetchNextQuestion(id!);
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to process response. Generating next item.");
      // Fallback: move forward anyway to preserve UX
      await fetchNextQuestion(id!);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinishEarly = async () => {
    if (confirm("Are you sure you want to finish the interview early? This will submit your current answers and compile a report based on them.")) {
      setLoading(true);
      try {
        // Send request to complete interview early
        const response = await interviewService.nextQuestion(id!);
        // If nextQuestion triggers conclusion because currentQuestionIndex is pushed, redirect to reports
        if (response.reportId) {
          confetti({ particleCount: 100 });
          navigate(`/report?reportId=${response.reportId}`);
        } else {
          // If no report yet, force generate
          toast.success("Compiling early results...");
          navigate('/dashboard');
        }
      } catch (err) {
        console.error(err);
        navigate('/dashboard');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-sm text-muted">Establishing live session protocols...</p>
      </div>
    );
  }

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${mins}:${remSecs < 10 ? '0' : ''}${remSecs}`;
  };

  const questionProgress = interview ? (interview.currentQuestionIndex + 1) : 1;
  const totalQuestions = interview ? interview.totalQuestions : 5;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-6xl mx-auto h-[calc(100vh-8rem)]">
      
      {/* Left Column: Interviewer AI Persona Avatar */}
      <div className="lg:col-span-4 flex flex-col justify-between p-6 rounded-2xl glass-panel relative overflow-hidden">
        <div className="space-y-6">
          {/* Avatar waveform indicator */}
          <div className="flex flex-col items-center py-6 relative">
            <div className={`absolute w-36 h-36 rounded-full bg-primary/10 border border-primary/20 -z-10 transition-all duration-500
              ${thinking ? 'animate-pulse scale-105' : isListening ? 'animate-ping' : ''}
            `} />
            <div className={`w-28 h-28 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-xl border-4 border-card relative z-10
              ${thinking ? 'animate-bounce' : ''}
            `}>
              <Brain className="w-12 h-12 text-white" />
            </div>
            
            <h3 className="font-extrabold text-lg mt-4">{interview?.company} AI Coach</h3>
            <span className="px-2.5 py-0.5 bg-white/5 border border-white/10 rounded-full text-[10px] text-muted font-bold uppercase tracking-wider">
              {interview?.role}
            </span>
          </div>

          {/* Web Camera Container */}
          <div className="relative rounded-xl overflow-hidden bg-black/40 border border-white/5 aspect-video flex items-center justify-center">
            {cameraActive ? (
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover transform -scale-x-100" 
              />
            ) : (
              <div className="text-center p-4">
                <VideoOff className="w-6 h-6 mx-auto mb-2 text-muted" />
                <p className="text-[10px] text-muted">Webcam feed is inactive</p>
              </div>
            )}
            
            {/* Webcam toggle overlay button */}
            <button
              onClick={toggleCamera}
              className={`absolute bottom-2 right-2 px-2.5 py-1.5 rounded-lg border text-[10px] font-bold flex items-center gap-1 transition-all
                ${cameraActive 
                  ? 'bg-red-500/80 border-red-500 text-white hover:bg-red-600' 
                  : 'bg-white/10 border-white/10 text-white hover:bg-white/20'}
              `}
            >
              {cameraActive ? <Camera className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
              {cameraActive ? 'Camera Off' : 'Enable Camera'}
            </button>
          </div>

          <div className="space-y-3 pt-6 border-t border-white/5 text-xs">
            <div className="flex justify-between py-1 border-b border-white/5">
              <span className="text-muted">Session Mode:</span>
              <span className="font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-accent" /> {interview?.difficulty}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/5">
              <span className="text-muted">Progress Checklist:</span>
              <span className="font-bold text-white">Q {Math.min(questionProgress, totalQuestions)} of {totalQuestions}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-muted">Speaking Waveform:</span>
              <span className={isListening ? 'text-green-400 font-medium' : 'text-muted'}>
                {isListening ? 'User Speaking...' : 'AI Listening'}
              </span>
            </div>
          </div>
        </div>

        {/* Timer and Quick exit actions */}
        <div className="space-y-4 pt-6 border-t border-white/5">
          {/* Timer element */}
          <div className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-300
            ${timeLeft < 30 ? 'bg-red-500/10 border-red-500 animate-pulse text-red-400' : 'bg-white/5 border-white/5 text-cyan-400'}
          `}>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Timer className="w-4 h-4" />
              <span>Time Left:</span>
            </div>
            <span className="font-mono text-lg font-bold">{formatTime(timeLeft)}</span>
          </div>

          <button
            onClick={handleFinishEarly}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-xs font-bold text-muted hover:text-white hover:bg-white/5 transition-all"
          >
            <Square className="w-3.5 h-3.5" /> Finish & Compile Report
          </button>
        </div>
      </div>

      {/* Right Column: Chat Dialogue and Input Pane */}
      <div className="lg:col-span-8 flex flex-col justify-between glass-panel rounded-2xl overflow-hidden h-full">
        {/* Messages Header */}
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-card/20">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs font-bold">Interview Stream Active</span>
          </div>
          {currentQuestion && (
            <span className="px-2.5 py-0.5 bg-primary/10 border border-primary/20 text-[9px] text-primary font-bold rounded-full uppercase tracking-wider">
              {currentQuestion.category} • {currentQuestion.difficulty}
            </span>
          )}
        </div>

        {/* Message Log */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {messages.map((msg) => (
            <div 
              key={msg.id}
              className={`flex gap-3 max-w-[85%] ${msg.role === 'candidate' ? 'ml-auto flex-row-reverse' : ''}`}
            >
              {/* Initials avatar */}
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 border
                ${msg.role === 'candidate' 
                  ? 'bg-primary/25 border-primary/30 text-white' 
                  : 'bg-secondary/25 border-secondary/30 text-secondary'}
              `}>
                {msg.role === 'candidate' ? 'ME' : 'AI'}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed border
                ${msg.role === 'candidate' 
                  ? 'bg-primary/10 border-primary/20 text-white rounded-tr-none' 
                  : 'bg-white/5 border-white/5 text-gray-100 rounded-tl-none'}
              `}>
                {msg.content}
              </div>
            </div>
          ))}

          {/* AI thinking simulation */}
          {thinking && (
            <div className="flex gap-3 max-w-[85%]">
              <div className="w-8 h-8 rounded-lg bg-secondary/25 border border-secondary/30 text-secondary flex items-center justify-center text-xs font-bold shrink-0 animate-pulse">
                AI
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 rounded-tl-none flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-muted animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-muted animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-muted animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}

          {/* User uploading answer */}
          {submitting && (
            <div className="flex gap-3 max-w-[85%] ml-auto flex-row-reverse">
              <div className="w-8 h-8 rounded-lg bg-primary/25 border border-primary/30 text-white flex items-center justify-center text-xs font-bold shrink-0 animate-pulse">
                ME
              </div>
              <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 rounded-tr-none flex items-center gap-2 text-xs text-muted">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                <span>Evaluating response grammar & system logic...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar Footer */}
        <div className="p-4 border-t border-white/5 bg-card/10 space-y-3">
          
          {/* Suggested helper hints */}
          {currentQuestion && currentQuestion.suggestedPoints && currentQuestion.suggestedPoints.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 px-2">
              <span className="text-[10px] text-muted mr-1">Recommended Topics:</span>
              {currentQuestion.suggestedPoints.map(point => (
                <span key={point} className="px-2 py-0.5 bg-white/5 border border-white/5 text-[9px] text-muted rounded-full">
                  {point}
                </span>
              ))}
            </div>
          )}

          <div className="flex gap-3">
            {/* Real speech to text trigger */}
            <button
              onClick={toggleSpeechRecognition}
              className={`p-3 border rounded-xl transition-all shrink-0 flex items-center justify-center
                ${isListening 
                  ? 'bg-red-500 border-red-500 text-white animate-pulse' 
                  : 'bg-white/5 border-white/10 text-muted hover:text-white hover:bg-white/10'}
              `}
              title={isListening ? "Stop Speaking" : "Answer via Voice Input"}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            {/* Answer Text Area */}
            <textarea
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmitAnswer();
                }
              }}
              disabled={submitting || thinking}
              placeholder={isListening ? "Listening to voice input... speak clearly." : "Type your answer here or click mic to dictate... (Press Enter to submit)"}
              className="flex-1 min-h-[44px] max-h-[120px] bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none leading-relaxed transition-all"
              rows={1}
            />

            <button
              onClick={handleSubmitAnswer}
              disabled={!answerText.trim() || submitting || thinking}
              className="p-3 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-primary/20 transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
