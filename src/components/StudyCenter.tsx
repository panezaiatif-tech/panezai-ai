import React, { useState, useEffect, useRef } from 'react';
import { 
  GraduationCap, BookOpen, Clock, CheckCircle2, XCircle, 
  Sparkles, RefreshCw, Award, ChevronRight, Play, RotateCcw, 
  HelpCircle, Zap, ShieldCheck, Flame, Upload, Image as ImageIcon,
  Volume2, VolumeX, FileText, Check, Search, History, 
  BarChart3, Filter, Layers, Compass, Eye, EyeOff, MessageSquare, 
  Send, Sliders, ArrowRight, Lightbulb, AlertCircle, Trash2,
  BookmarkCheck, CheckSquare, BrainCircuit, ExternalLink, Trophy
} from 'lucide-react';
import CreatorBadge from './CreatorBadge';
import ThreeEducationalCanvas, { EducationalModelType, EDUCATIONAL_MODELS } from './ThreeEducationalCanvas';
import EducationalAnimationModal from './EducationalAnimationModal';
import { VoiceId } from '../types/voices';

interface StudyCenterProps {
  token: string | null;
  user?: any;
  onAskTutor?: (subject: string, topic: string) => void;
}

// Q&A System Types
interface StudyAnswerResult {
  title: string;
  stepByStepExplanation: string;
  keyDefinitions: string[];
  summary: string;
  partsBreakdown?: Array<{ id: string; name: string; role: string; location?: string }>;
  suggested3DScene?: {
    modelType: EducationalModelType;
    title: string;
    description: string;
    labels?: string[];
    phases?: string[];
  };
  followUpSuggestions: string[];
}

interface QAThreadItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  imagePreview?: string;
  structuredAnswer?: StudyAnswerResult;
  timestamp: string;
}

// Quiz Types
interface QuizQuestion {
  id: number;
  type?: 'mcq' | 'true_false' | 'fill_blank' | 'short_answer';
  question: string;
  options: string[];
  correctIndex: number;
  correctText?: string;
  explanation: string;
}

interface QuizData {
  title: string;
  subject: string;
  topic: string;
  difficulty: string;
  academicLevel?: string;
  totalQuestions: number;
  questions: QuizQuestion[];
}

interface SavedQuizResult {
  id: string;
  title: string;
  subject: string;
  topic: string;
  difficulty: string;
  academicLevel?: string;
  totalQuestions: number;
  score: number;
  percentage: number;
  correctCount: number;
  incorrectCount: number;
  timeTakenSeconds: number;
  timestamp: string;
}

export default function StudyCenter({ token, user, onAskTutor }: StudyCenterProps) {
  // Active Main Sub-Tab in Study Center
  const [activeTab, setActiveTab] = useState<'3d-lab' | 'qa-tutor' | 'quiz-generator' | 'history'>('3d-lab');

  // Academic Subjects Directory
  const SUBJECTS = [
    { name: 'Biology', icon: '🧬', category: 'Medical & Natural', topics: ['Human Heart & Circulation', 'Cell Structure & Mitosis', 'DNA Structure & Replication', 'Respiratory Gas Exchange', 'Digestive Physiology', 'Genetics & Inheritance'] },
    { name: 'Chemistry', icon: '⚗️', category: 'Physical Sciences', topics: ['Atomic Structure & Bohr Orbitals', 'Covalent & Ionic Bonding', 'Chemical Equilibrium & Le Chatelier', 'Organic Reaction Mechanisms', 'Thermodynamics & Enthalpy'] },
    { name: 'Physics', icon: '⚡', category: 'Physical Sciences', topics: ['Projectile Motion & Trajectory', 'Wave Optics & Dispersion', 'Electric Circuits & Ohm Law', 'Electromagnetism & Induction', 'Nuclear & Quantum Physics'] },
    { name: 'Mathematics', icon: '📐', category: 'Formal Sciences', topics: ['Calculus & Disk Method Volumes', 'Vectors & 3D Geometry', 'Matrices & Determinants', 'Differential Equations', 'Trigonometry & Polar Coordinates'] },
    { name: 'Computer Science', icon: '💻', category: 'Engineering & Tech', topics: ['Data Structures & Binary Trees', 'Algorithm Time Complexity (Big O)', 'Object-Oriented Programming', 'Relational Databases & SQL', 'Computer Networks & TCP/IP'] },
    { name: 'Social Science', icon: '🏛️', category: 'Humanities', topics: ['Political Systems & Governance', 'Sociology & Social Institutions', 'Economic Supply & Demand', 'Human Rights & Constitutional Law'] },
    { name: 'History & Geography', icon: '🌍', category: 'Humanities', topics: ['Indus Valley Civilization', 'World Civilizations & Trade Routes', 'Plate Tectonics & Continental Drift', 'Climate Zones & Geographic Formations'] },
    { name: 'English Literature & Grammar', icon: '📚', category: 'Languages', topics: ['Tenses & Conditional Sentences', 'Active & Passive Voice Rules', 'Subject-Verb Agreement', 'Vocabulary, Etymology & Idioms', 'Literary Devices & Analysis'] },
    { name: 'General Knowledge', icon: '💡', category: 'Competitive Exams', topics: ['International Organizations (UN, WHO)', 'World Capitals & Currencies', 'Scientific Inventions & Discoveries', 'Pakistan Affairs & Constitution'] },
    { name: 'MDCAT Medical Prep', icon: '🩺', category: 'Entrance Exams', topics: ['High-Yield Biology UHS/PMDC', 'Physics MCQs & Formula Shortcuts', 'Chemistry Analytical Stoichiometry', 'Logical Reasoning & Deduction'] },
    { name: 'ECAT Engineering Prep', icon: '🔬', category: 'Entrance Exams', topics: ['Engineering Physics Mechanics', 'Calculus Integration Tricks (NUST/UET)', 'Analytical Problem Solving', 'Linear Algebra & Conic Sections'] }
  ];

  // Global selections
  const [selectedSubject, setSelectedSubject] = useState('Biology');
  const [selectedTopic, setSelectedTopic] = useState('Human Heart & Circulation');
  const [customTopicInput, setCustomTopicInput] = useState('');
  const [academicLevel, setAcademicLevel] = useState('College / FSc / MDCAT');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard' | 'Expert'>('Hard');

  // Preferred Voice
  const activeVoice: VoiceId = (user?.voice as VoiceId) || (localStorage.getItem('panezai_preferred_voice') as VoiceId) || 'adult_woman';

  // ==========================================
  // ==========================================
  // TAB 1: 3D LAB STATE & INTEGRATED AI CHAT
  // ==========================================
  const [active3DModel, setActive3DModel] = useState<EducationalModelType>('heart');
  const [selectedPartInLab, setSelectedPartInLab] = useState<string | null>(null);
  const [isLabChatOpen, setIsLabChatOpen] = useState(true);
  const [labChatInput, setLabChatInput] = useState('');
  const [isAskingLabChat, setIsAskingLabChat] = useState(false);
  const [labCategoryFilter, setLabCategoryFilter] = useState<'All' | 'Biology & Medical' | 'Physics & Chemistry' | 'Math & Astronomy' | 'History & Social'>('All');
  const [labChatHistory, setLabChatHistory] = useState<Array<{
    id: string;
    role: 'user' | 'assistant';
    text: string;
    timestamp: string;
    structuredAnswer?: StudyAnswerResult;
  }>>([]);

  // ==========================================
  // EDUCATIONAL ANIMATION VIDEO PLAYER OVERLAY STATE
  // ==========================================
  const [isAnimationModalOpen, setIsAnimationModalOpen] = useState(false);
  const [modalModelType, setModalModelType] = useState<EducationalModelType>('heart');
  const [modalQuestionText, setModalQuestionText] = useState('');
  const [modalExplanationText, setModalExplanationText] = useState('');
  const [modalStructuredAnswer, setModalStructuredAnswer] = useState<any>(null);

  // Visual Explanation Handler - detects optimal 3D model for Biology, Chemistry, Physics, or any concept
  const triggerVisualExplanation = (options: {
    modelType?: EducationalModelType;
    subject?: string;
    topic?: string;
    questionText?: string;
    explanationText?: string;
    structuredAnswer?: any;
  }) => {
    let resolvedModel: EducationalModelType = options.modelType || 'heart';
    
    // Auto-detect based on subject/topic/question if not explicitly given
    if (!options.modelType) {
      const combined = `${options.subject || ''} ${options.topic || ''} ${options.questionText || ''}`.toLowerCase();
      if (combined.includes('nephron') || combined.includes('kidney') || combined.includes('renal') || combined.includes('glomerul')) {
        resolvedModel = 'kidney';
      } else if (combined.includes('action potential') || combined.includes('neuron') || combined.includes('synapse') || combined.includes('myelin') || combined.includes('axon')) {
        resolvedModel = 'neuron';
      } else if (combined.includes('sarcomere') || combined.includes('muscle') || combined.includes('actin') || combined.includes('myosin') || combined.includes('myofibril')) {
        resolvedModel = 'muscle_tissue';
      } else if (combined.includes('osteon') || combined.includes('bone') || combined.includes('haversian') || combined.includes('lamell')) {
        resolvedModel = 'bone_tissue';
      } else if (combined.includes('mitosis') || combined.includes('metaphase') || combined.includes('anaphase') || combined.includes('spindle') || combined.includes('chromatid')) {
        resolvedModel = 'mitosis';
      } else if (combined.includes('plant cell') || combined.includes('chloroplast') || combined.includes('vacuole') || combined.includes('cell wall') || combined.includes('plasmodesmata')) {
        resolvedModel = 'plant_cell';
      } else if (combined.includes('heart') || combined.includes('cardiac') || combined.includes('blood') || combined.includes('valve') || combined.includes('aorta')) {
        resolvedModel = 'heart';
      } else if (combined.includes('brain') || combined.includes('nervous') || combined.includes('lobe') || combined.includes('cerebr')) {
        resolvedModel = 'brain';
      } else if (combined.includes('dna') || combined.includes('rna') || combined.includes('helix') || combined.includes('nucleotide') || combined.includes('genetic')) {
        resolvedModel = 'dna';
      } else if (combined.includes('cell') || combined.includes('mitochondria') || combined.includes('organelle') || combined.includes('membrane')) {
        resolvedModel = 'cell';
      } else if (combined.includes('respirat') || combined.includes('lung') || combined.includes('alveol') || combined.includes('oxygen') || combined.includes('breath')) {
        resolvedModel = 'respiratory';
      } else if (combined.includes('digest') || combined.includes('stomach') || combined.includes('enzyme') || combined.includes('liver') || combined.includes('gut')) {
        resolvedModel = 'digestive';
      } else if (combined.includes('atom') || combined.includes('bohr') || combined.includes('orbital') || combined.includes('electron') || combined.includes('nucleus')) {
        resolvedModel = 'atom';
      } else if (combined.includes('molecule') || combined.includes('bond') || combined.includes('covalent') || combined.includes('chemical') || combined.includes('lewis')) {
        resolvedModel = 'molecule';
      } else if (combined.includes('project') || combined.includes('gravity') || combined.includes('trajectory') || combined.includes('parabola') || combined.includes('velocity')) {
        resolvedModel = 'projectile';
      } else if (combined.includes('wave') || combined.includes('light') || combined.includes('optic') || combined.includes('refraction') || combined.includes('prism')) {
        resolvedModel = 'waves';
      } else if (combined.includes('circuit') || combined.includes('ohm') || combined.includes('resistor') || combined.includes('current') || combined.includes('voltage')) {
        resolvedModel = 'circuit';
      } else if (combined.includes('solar') || combined.includes('kepler') || combined.includes('planet') || combined.includes('orbit') || combined.includes('astronomy')) {
        resolvedModel = 'solar';
      } else if (combined.includes('math') || combined.includes('calculus') || combined.includes('integral') || combined.includes('volume') || combined.includes('solid')) {
        resolvedModel = 'math_geometry';
      } else if (combined.includes('civiliz') || combined.includes('history') || combined.includes('indus') || combined.includes('egypt') || combined.includes('mesopotamia')) {
        resolvedModel = 'history_timeline';
      }
    }

    setModalModelType(resolvedModel);
    setModalQuestionText(options.questionText || '');
    setModalExplanationText(options.explanationText || '');
    setModalStructuredAnswer(options.structuredAnswer || null);
    setIsAnimationModalOpen(true);
  };

  // ==========================================
  // TAB 2: AI Q&A TUTOR STATE
  // ==========================================
  const [qaQuestion, setQaQuestion] = useState('');
  const [qaExplanationDepth, setQaExplanationDepth] = useState<'Simple' | 'Intermediate' | 'Advanced' | 'Expert'>('Advanced');
  const [qaSelectedImage, setQaSelectedImage] = useState<string | null>(null);
  const [qaImageName, setQaImageName] = useState<string | null>(null);
  const [isAskingTutor, setIsAskingTutor] = useState(false);
  const [qaThread, setQaThread] = useState<QAThreadItem[]>([]);
  const [isSpeakingAnswer, setIsSpeakingAnswer] = useState(false);
  const audioAnswerRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // ==========================================
  // TAB 3: QUIZ & TEST GENERATOR STATE
  // ==========================================
  const [numQuestions, setNumQuestions] = useState(5);
  const [questionType, setQuestionType] = useState<'mcq' | 'true_false' | 'fill_blank' | 'short_answer' | 'mixed'>('mcq');
  const [quizTestMode, setQuizTestMode] = useState<'practice' | 'exam'>('exam');
  const [isTimed, setIsTimed] = useState(true);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(5);
  const [timeLeft, setTimeLeft] = useState(300);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<QuizData | null>(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [textAnswers, setTextAnswers] = useState<Record<number, string>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<number, boolean>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [quizStartTime, setQuizStartTime] = useState<number | null>(null);
  const [timeTakenTotal, setTimeTakenTotal] = useState(0);

  // ==========================================
  // TAB 4: TEST HISTORY STATE
  // ==========================================
  const [savedHistory, setSavedHistory] = useState<SavedQuizResult[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Load saved history on mount
  useEffect(() => {
    loadTestHistory();
  }, []);

  const loadTestHistory = async () => {
    setIsLoadingHistory(true);
    try {
      // 1. Try local storage
      const local = localStorage.getItem('panezai_study_quiz_history');
      if (local) {
        setSavedHistory(JSON.parse(local));
      }

      // 2. Fetch from server if logged in
      const authToken = token || localStorage.getItem('panezai_token');
      if (authToken) {
        const res = await fetch('/api/study/results/history', {
          headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const data = await res.json();
        if (res.ok && Array.isArray(data.history) && data.history.length > 0) {
          setSavedHistory(data.history);
          localStorage.setItem('panezai_study_quiz_history', JSON.stringify(data.history));
        }
      }
    } catch (e) {
      console.warn('Failed to load quiz history:', e);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // Timer loop for active timed quiz
  useEffect(() => {
    let interval: any = null;
    if (isTimed && currentQuiz && !showResults && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleFinishQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimed, currentQuiz, showResults, timeLeft]);

  // Handle Image File Selection for Q&A
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    setQaImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setQaSelectedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Ask AI Master Tutor
  const handleAskTutorSubmit = async (customPrompt?: string) => {
    const questionToAsk = customPrompt || qaQuestion;
    if (!questionToAsk.trim() && !qaSelectedImage) return;

    const effectiveTopic = customTopicInput.trim() || selectedTopic;
    setIsAskingTutor(true);

    // Stop speaking previous answer
    stopSpeakingAnswer();

    const newQueryItem: QAThreadItem = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: questionToAsk,
      imagePreview: qaSelectedImage || undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setQaThread(prev => [...prev, newQueryItem]);
    setQaQuestion('');

    try {
      const res = await fetch('/api/study/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({
          question: questionToAsk,
          subject: selectedSubject,
          topic: effectiveTopic,
          academicLevel,
          depth: qaExplanationDepth,
          imageBytes: qaSelectedImage ? qaSelectedImage.split(',')[1] : undefined,
          mimeType: qaSelectedImage ? 'image/jpeg' : undefined,
          followUpHistory: qaThread.slice(-4).map(t => ({ role: t.role, content: t.content }))
        })
      });

      const data = await res.json();
      if (res.ok && data.result) {
        const answerItem: QAThreadItem = {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: data.result.stepByStepExplanation || data.result.summary || 'Explanation ready.',
          structuredAnswer: data.result,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setQaThread(prev => [...prev, answerItem]);

        // Clear image upload after submitting
        setQaSelectedImage(null);
        setQaImageName(null);
      } else {
        throw new Error(data.error || 'Failed to generate answer');
      }
    } catch (err: any) {
      console.error(err);
      const errorItem: QAThreadItem = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `Error: ${err.message || 'Could not connect to educational tutor. Please try again.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setQaThread(prev => [...prev, errorItem]);
    } finally {
      setIsAskingTutor(false);
    }
  };

  // 3D Lab Integrated AI Chat Question Handler
  const handleAskLabChat = async (questionText?: string) => {
    const q = questionText || labChatInput;
    if (!q.trim() || isAskingLabChat) return;

    setIsAskingLabChat(true);
    const activeConfig = EDUCATIONAL_MODELS[active3DModel];
    const userMsg = {
      id: `lab-user-${Date.now()}`,
      role: 'user' as const,
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setLabChatHistory(prev => [...prev, userMsg]);
    setLabChatInput('');

    try {
      const res = await fetch('/api/study/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({
          question: q,
          subject: activeConfig?.subject || 'Biology & Science',
          topic: activeConfig?.title || '3D Anatomy & Structures',
          academicLevel,
          depth: 'Advanced'
        })
      });

      const data = await res.json();
      if (res.ok && data.result) {
        const assistantMsg = {
          id: `lab-ai-${Date.now()}`,
          role: 'assistant' as const,
          text: data.result.stepByStepExplanation || data.result.summary || 'Explanation ready.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          structuredAnswer: data.result
        };
        setLabChatHistory(prev => [...prev, assistantMsg]);

        // If the query pertains to another model explicitly, switch
        if (data.result.suggested3DScene?.modelType && data.result.suggested3DScene.modelType !== active3DModel) {
          const qLow = q.toLowerCase();
          if (
            qLow.includes('heart') || qLow.includes('brain') || qLow.includes('kidney') || 
            qLow.includes('mitosis') || qLow.includes('dna') || qLow.includes('neuron') || 
            qLow.includes('sarcomere') || qLow.includes('bone') || qLow.includes('atom') || 
            qLow.includes('wave') || qLow.includes('circuit')
          ) {
            setActive3DModel(data.result.suggested3DScene.modelType);
          }
        }

        // If partsBreakdown has parts, highlight the first matching part in the active model
        if (Array.isArray(data.result.partsBreakdown) && data.result.partsBreakdown.length > 0) {
          const matchingPart = activeConfig?.parts.find(p => p.id === data.result.partsBreakdown[0].id);
          if (matchingPart) {
            setSelectedPartInLab(matchingPart.id);
          }
        }
      } else {
        throw new Error(data.error || 'Failed to get answer');
      }
    } catch (e: any) {
      setLabChatHistory(prev => [
        ...prev,
        {
          id: `lab-err-${Date.now()}`,
          role: 'assistant' as const,
          text: `Error: ${e.message || 'Could not connect to educational tutor.'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsAskingLabChat(false);
    }
  };

  // Speak AI Tutor Answer using Selected Voice
  const handleSpeakAnswer = async (text: string) => {
    if (isSpeakingAnswer) {
      stopSpeakingAnswer();
      return;
    }

    setIsSpeakingAnswer(true);
    const cleanText = text.replace(/[*#_`]/g, '').slice(0, 500);

    try {
      const res = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({
          text: cleanText,
          voiceId: activeVoice,
          speed: 'normal'
        })
      });

      const data = await res.json();
      if (res.ok && data.audioData) {
        const audio = new Audio(`data:audio/wav;base64,${data.audioData}`);
        audio.onended = () => setIsSpeakingAnswer(false);
        audio.onerror = () => fallbackSpeak(cleanText);
        audioAnswerRef.current = audio;
        audio.play().catch(() => fallbackSpeak(cleanText));
      } else {
        fallbackSpeak(cleanText);
      }
    } catch {
      fallbackSpeak(cleanText);
    }
  };

  const fallbackSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.onend = () => setIsSpeakingAnswer(false);
      u.onerror = () => setIsSpeakingAnswer(false);
      window.speechSynthesis.speak(u);
    } else {
      setIsSpeakingAnswer(false);
    }
  };

  const stopSpeakingAnswer = () => {
    if (audioAnswerRef.current) {
      audioAnswerRef.current.pause();
      audioAnswerRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingAnswer(false);
  };

  // Start Dynamic Quiz Generator
  const handleStartQuiz = async () => {
    setIsLoadingQuiz(true);
    setCurrentQuiz(null);
    setCurrentQIndex(0);
    setSelectedAnswers({});
    setTextAnswers({});
    setFlaggedQuestions({});
    setShowResults(false);
    const initialSeconds = timeLimitMinutes * 60;
    setTimeLeft(initialSeconds);
    setQuizStartTime(Date.now());

    const effectiveTopic = customTopicInput.trim() || selectedTopic;

    try {
      const res = await fetch('/api/study/quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({
          subject: selectedSubject,
          topic: effectiveTopic,
          difficulty,
          academicLevel,
          numQuestions,
          questionType
        })
      });

      const data = await res.json();
      if (res.ok && data.quiz?.questions?.length > 0) {
        setCurrentQuiz(data.quiz);
      } else {
        alert(data.error || 'Failed to create quiz questions. Please try another topic.');
      }
    } catch (e: any) {
      console.error(e);
      alert('Error connecting to quiz engine: ' + e.message);
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  const handleSelectOption = (qId: number, optionIdx: number) => {
    if (showResults && quizTestMode === 'exam') return;
    setSelectedAnswers(prev => ({ ...prev, [qId]: optionIdx }));
  };

  const handleToggleFlag = (qIndex: number) => {
    setFlaggedQuestions(prev => ({ ...prev, [qIndex]: !prev[qIndex] }));
  };

  // Finish Quiz and Calculate Results
  const handleFinishQuiz = async () => {
    if (!currentQuiz) return;

    let correctCount = 0;
    currentQuiz.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correctCount += 1;
      }
    });

    const incorrectCount = currentQuiz.questions.length - correctCount;
    const finalPercentage = Math.round((correctCount / currentQuiz.questions.length) * 100);
    const totalElapsedSeconds = quizStartTime ? Math.round((Date.now() - quizStartTime) / 1000) : 0;

    setScore(correctCount);
    setTimeTakenTotal(totalElapsedSeconds);
    setShowResults(true);

    // Prepare Result Entry
    const resultEntry: SavedQuizResult = {
      id: `res-${Date.now()}`,
      title: currentQuiz.title || `${currentQuiz.subject}: ${currentQuiz.topic}`,
      subject: currentQuiz.subject,
      topic: currentQuiz.topic,
      difficulty: currentQuiz.difficulty,
      academicLevel: currentQuiz.academicLevel,
      totalQuestions: currentQuiz.questions.length,
      score: correctCount,
      percentage: finalPercentage,
      correctCount,
      incorrectCount,
      timeTakenSeconds: totalElapsedSeconds,
      timestamp: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Save to LocalStorage
    const updatedHistory = [resultEntry, ...savedHistory].slice(0, 50);
    setSavedHistory(updatedHistory);
    localStorage.setItem('panezai_study_quiz_history', JSON.stringify(updatedHistory));

    // Save to Server
    const authToken = token || localStorage.getItem('panezai_token');
    if (authToken) {
      try {
        await fetch('/api/study/results/save', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
          },
          body: JSON.stringify(resultEntry)
        });
      } catch (err) {
        console.warn('Failed to sync quiz result to server:', err);
      }
    }
  };

  const currentQ = currentQuiz?.questions[currentQIndex];

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-6 max-w-7xl mx-auto w-full">
      
      {/* Top Hero Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-yellow-950/40 via-slate-900 to-amber-950/40 border border-yellow-500/30 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-950/70 border border-yellow-500/40 text-yellow-300 text-xs font-bold shadow-sm">
            <GraduationCap size={14} className="text-yellow-400" />
            <span>PANEZAI AI • Universal 3D Science Lab & Study Center</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Universal 3D Science & Academic Intelligence
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
            Master Biology, Chemistry, Physics, Mathematics, Astronomy, and World History with interactive 3D simulations, labeled structures, animations, quizzes, and multimodal AI tutoring.
          </p>
        </div>

        {/* Selected Voice Indicator & Ask Tutor Shortcut */}
        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
          <div className="px-3 py-2 rounded-2xl bg-slate-950/80 border border-yellow-500/30 text-xs text-slate-300 flex items-center gap-2">
            <Volume2 size={14} className="text-yellow-400" />
            <span className="font-bold text-white capitalize">{activeVoice.replace('_', ' ')}</span>
            <span className="text-[10px] text-yellow-300 font-mono">PANEZAI AI Voice</span>
          </div>

          <button
            onClick={() => triggerVisualExplanation({
              subject: selectedSubject,
              topic: customTopicInput.trim() || selectedTopic,
              questionText: `Explain 3D visual dynamics of ${customTopicInput.trim() || selectedTopic} in ${selectedSubject}`
            })}
            className="px-4 py-3 rounded-2xl bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-xl shadow-yellow-500/25 transition hover:scale-105 active:scale-95"
          >
            <Play size={15} className="text-slate-950 stroke-[2.5]" />
            <span>3D Educational Animation</span>
          </button>

          <button
            onClick={() => setActiveTab('qa-tutor')}
            className="px-5 py-3 rounded-2xl bg-slate-800/90 hover:bg-slate-700/90 border border-yellow-500/40 text-yellow-300 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-xl shadow-yellow-500/10 transition hover:scale-105 active:scale-95"
          >
            <Sparkles size={16} className="text-yellow-400" />
            <span>Ask AI Tutor</span>
          </button>
        </div>
      </div>

      {/* Primary Study Navigation Bar */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-yellow-500/25 backdrop-blur-md">
        <button
          onClick={() => setActiveTab('3d-lab')}
          className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === '3d-lab'
              ? 'bg-yellow-400 text-slate-950 font-black shadow-lg shadow-yellow-500/25'
              : 'text-slate-400 hover:text-yellow-300 hover:bg-slate-800/60'
          }`}
        >
          <Compass size={15} className={activeTab === '3d-lab' ? 'text-slate-950' : 'text-yellow-400'} />
          <span>Interactive 3D Visual Lab (20 Models)</span>
        </button>

        <button
          onClick={() => triggerVisualExplanation({
            subject: selectedSubject,
            topic: customTopicInput.trim() || selectedTopic,
            questionText: `Interactive 3D Educational Animation: ${selectedSubject} - ${customTopicInput.trim() || selectedTopic}`
          })}
          className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 bg-gradient-to-r from-amber-950/60 to-yellow-950/60 border border-yellow-500/40 text-yellow-200 hover:text-white hover:border-yellow-400"
        >
          <Play size={14} className="text-yellow-400" />
          <span>Educational Animation Player</span>
        </button>

        <button
          onClick={() => setActiveTab('qa-tutor')}
          className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === 'qa-tutor'
              ? 'bg-yellow-400 text-slate-950 font-black shadow-lg shadow-yellow-500/25'
              : 'text-slate-400 hover:text-yellow-300 hover:bg-slate-800/60'
          }`}
        >
          <BrainCircuit size={15} className={activeTab === 'qa-tutor' ? 'text-slate-950' : 'text-yellow-400'} />
          <span>AI Question & Answer System</span>
        </button>

        <button
          onClick={() => setActiveTab('quiz-generator')}
          className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === 'quiz-generator'
              ? 'bg-yellow-400 text-slate-950 font-black shadow-lg shadow-yellow-500/25'
              : 'text-slate-400 hover:text-yellow-300 hover:bg-slate-800/60'
          }`}
        >
          <BookOpen size={15} className={activeTab === 'quiz-generator' ? 'text-slate-950' : 'text-yellow-400'} />
          <span>Interactive Quiz & Test Generator</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === 'history'
              ? 'bg-yellow-400 text-slate-950 font-black shadow-lg shadow-yellow-500/25'
              : 'text-slate-400 hover:text-yellow-300 hover:bg-slate-800/60'
          }`}
        >
          <History size={15} className={activeTab === 'history' ? 'text-slate-950' : 'text-yellow-400'} />
          <span>Test History & Analytics ({savedHistory.length})</span>
        </button>
      </div>

      {/* Universal Subject & Custom Topic Selector (Common Header Controls) */}
      <div className="p-5 rounded-3xl bg-slate-900/80 border border-yellow-500/30 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen size={16} className="text-yellow-400" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
              Universal Academic Subjects & Topics
            </span>
          </div>
          <span className="text-xs font-bold text-yellow-400">
            Selected: {selectedSubject} • {customTopicInput.trim() || selectedTopic}
          </span>
        </div>

        {/* Subject Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-11 gap-2">
          {SUBJECTS.map((sub) => (
            <button
              key={sub.name}
              onClick={() => {
                setSelectedSubject(sub.name);
                setSelectedTopic(sub.topics[0]);
                setCustomTopicInput('');
              }}
              className={`p-2.5 rounded-2xl border text-center transition flex flex-col items-center justify-center gap-1 ${
                selectedSubject === sub.name
                  ? 'bg-gradient-to-b from-yellow-400 to-amber-500 border-yellow-300 text-slate-950 shadow-lg shadow-yellow-500/20 font-black'
                  : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:text-yellow-300 hover:bg-slate-800/60'
              }`}
            >
              <span className="text-xl">{sub.icon}</span>
              <span className="text-[11px] font-semibold truncate w-full">{sub.name}</span>
            </button>
          ))}
        </div>

        {/* Custom Chapter / Topic Entry & Academic Level */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              Select Preset Topic
            </label>
            <select
              value={selectedTopic}
              onChange={(e) => {
                setSelectedTopic(e.target.value);
                setCustomTopicInput('');
              }}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-yellow-400"
            >
              {SUBJECTS.find(s => s.name === selectedSubject)?.topics.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              Or Enter Any Custom Topic / Chapter
            </label>
            <input
              type="text"
              value={customTopicInput}
              onChange={(e) => setCustomTopicInput(e.target.value)}
              placeholder="e.g. Mendelian Dihybrid Cross, Bernoulli Principle..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-yellow-400"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              Academic Target Level
            </label>
            <select
              value={academicLevel}
              onChange={(e) => setAcademicLevel(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-yellow-400"
            >
              <option value="School / Matric / O-Levels">School / Matric / O-Levels</option>
              <option value="College / FSc / A-Level">College / FSc / A-Level</option>
              <option value="Entrance Exam (MDCAT / ECAT / NUST)">Entrance Exam (MDCAT / ECAT / NUST)</option>
              <option value="University / Professional / Olympiad">University / Professional / Olympiad</option>
            </select>
          </div>
        </div>
      </div>

      {/* ========================================================================================= */}
      {/* TAB 1: 3D EDUCATIONAL ANIMATION LAB & INTEGRATED AI CHAT                                 */}
      {/* ========================================================================================= */}
      {activeTab === '3d-lab' && (
        <div className="space-y-6">
          {/* Category Filter & Model Selector Bar */}
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-yellow-500/30 space-y-4 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Compass size={18} className="text-yellow-400" />
                <h2 className="text-sm font-black uppercase tracking-wider text-white">
                  3D Interactive Science & Education Lab (20 Full Models)
                </h2>
              </div>
              <span className="text-xs font-bold text-yellow-300">
                Active: {EDUCATIONAL_MODELS[active3DModel]?.title.split(':')[0]}
              </span>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {(['All', 'Biology & Medical', 'Physics & Chemistry', 'Math & Astronomy', 'History & Social'] as const).map(cat => {
                const count = cat === 'All' 
                  ? Object.keys(EDUCATIONAL_MODELS).length 
                  : Object.values(EDUCATIONAL_MODELS).filter(m => m.category === cat).length;
                return (
                  <button
                    key={cat}
                    onClick={() => setLabCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                      labCategoryFilter === cat
                        ? 'bg-yellow-400 border-yellow-300 text-slate-950 font-black shadow-md shadow-yellow-500/25'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-yellow-300'
                    }`}
                  >
                    <span>{cat}</span>
                    <span className="text-[10px] opacity-75 font-mono">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Filtered 3D Models Buttons */}
            <div className="flex flex-wrap gap-2 pt-1">
              {(Object.keys(EDUCATIONAL_MODELS) as EducationalModelType[])
                .filter(key => labCategoryFilter === 'All' || EDUCATIONAL_MODELS[key].category === labCategoryFilter)
                .map((key) => {
                  const mod = EDUCATIONAL_MODELS[key];
                  const isActive = active3DModel === key;
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        setActive3DModel(key);
                        setSelectedPartInLab(null);
                      }}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition border flex items-center gap-2 ${
                        isActive
                          ? 'bg-gradient-to-r from-yellow-400 to-amber-500 border-yellow-300 text-slate-950 font-black shadow-lg shadow-yellow-500/25 ring-2 ring-yellow-400/40'
                          : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/80 hover:border-yellow-500/40'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full" style={{
                        backgroundColor: mod.category === 'Biology & Medical' ? '#f43f5e' : mod.category === 'Physics & Chemistry' ? '#0ea5e9' : mod.category === 'Math & Astronomy' ? '#eab308' : '#10b981'
                      }} />
                      <span>{mod.title.split(':')[0]}</span>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Three.js Interactive WebGL Canvas with 6 Modes */}
          <ThreeEducationalCanvas
            modelType={active3DModel}
            selectedVoiceId={activeVoice}
            token={token}
            externalSelectedPartId={selectedPartInLab}
            onPartSelect={(id) => setSelectedPartInLab(id)}
            onSelectModel={(m) => {
              setActive3DModel(m);
              setSelectedPartInLab(null);
            }}
          />

          {/* ========================================================================= */}
          {/* INTEGRATED 3D AI STUDY CHAT & ANATOMY TUTOR                               */}
          {/* ========================================================================= */}
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-purple-500/30 space-y-4 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-purple-300">
                  <BrainCircuit size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-white">
                    3D AI Study Chat & Anatomy Inspector
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Ask any question about {EDUCATIONAL_MODELS[active3DModel]?.title.split(':')[0]} — click part badges to highlight in 3D!
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsLabChatOpen(!isLabChatOpen)}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 hover:text-white font-bold"
                >
                  {isLabChatOpen ? 'Collapse Chat' : 'Expand Chat'}
                </button>
              </div>
            </div>

            {isLabChatOpen && (
              <div className="space-y-4 animate-in fade-in">
                {/* Model-Specific Quick Question Chips */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <Sparkles size={11} className="text-purple-400" />
                    High-Yield Suggested Questions for {EDUCATIONAL_MODELS[active3DModel]?.title.split(':')[0]}:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      active3DModel === 'heart' ? [
                        'Explain blood flow through all 4 cardiac chambers and valves',
                        'How does the Sinoatrial (SA) node pacemaker generate the heartbeat?',
                        'Why is the left ventricle wall thicker than the right ventricle?',
                        'What causes heart murmurs during valve opening and closing?'
                      ] : active3DModel === 'brain' ? [
                        'Explain the executive and motor functions of the frontal lobe',
                        'How do neurons fire action potentials across synaptic clefts?',
                        'What is the role of the cerebellum in balance and motor coordination?',
                        'Explain the autonomic cardiorespiratory centers in the brainstem'
                      ] : active3DModel === 'cell' ? [
                        'How do rough ER and Golgi apparatus coordinate protein synthesis?',
                        'Explain ATP generation across mitochondrial cristae',
                        'What is the role of lysosomes and peroxisomes in cellular recycling?',
                        'How does the plasma membrane maintain selective permeability?'
                      ] : active3DModel === 'plant_cell' ? [
                        'How does central vacuole turgor pressure prevent plant wilting?',
                        'Explain light and dark reactions inside chloroplast thylakoids',
                        'What is the structural role of the cellulose cell wall?',
                        'How do plasmodesmata facilitate symplastic intercellular transport?'
                      ] : active3DModel === 'mitosis' ? [
                        'Explain the spindle checkpoint during metaphase chromosome alignment',
                        'What occurs during anaphase when sister chromatids separate?',
                        'How does the actomyosin ring pinch the cleavage furrow in cytokinesis?',
                        'Difference between DNA replication in S phase and chromosome division'
                      ] : active3DModel === 'dna' ? [
                        'How does DNA Polymerase replicate the lagging strand via Okazaki fragments?',
                        'Why are G-C base pairs more thermally stable than A-T pairs?',
                        'Explain the roles of Helicase, Topoisomerase, and Ligase at the fork',
                        'What makes the 5 prime and 3 prime strands antiparallel in the double helix?'
                      ] : active3DModel === 'kidney' ? [
                        'How does the countercurrent multiplier in Loop of Henle concentrate urine?',
                        'Explain glomerular ultrafiltration across podocyte slit diaphragms',
                        'How does Antidiuretic Hormone (ADH) act on collecting ducts?',
                        'What is the normal Glomerular Filtration Rate (GFR) and filtration pressure?'
                      ] : active3DModel === 'neuron' ? [
                        'How does the axon hillock reach the -55 mV threshold to fire action potentials?',
                        'Why does myelin enable rapid saltatory conduction at nodes of Ranvier?',
                        'What role does calcium play in presynaptic vesicle neurotransmitter release?',
                        'Difference between excitatory EPSPs and inhibitory IPSPs'
                      ] : active3DModel === 'muscle_tissue' ? [
                        'Explain the sliding filament theory from Z-disc to Z-disc',
                        'How does calcium binding to Troponin C unmask myosin binding sites?',
                        'What causes rigor mortis when ATP is exhausted in muscle tissue?',
                        'What is the role of the sarcoplasmic reticulum and T-tubules?'
                      ] : active3DModel === 'bone_tissue' ? [
                        'Explain the cylindrical osteon architecture and Haversian canal blood supply',
                        'How do osteocytes inside lacunae communicate through canaliculi?',
                        'What gives compact bone its high compressive and torsional strength?',
                        'How does mechanical exercise stimulate bone remodeling via Wolff law?'
                      ] : [
                        `Explain the primary scientific mechanism of ${EDUCATIONAL_MODELS[active3DModel]?.title.split(':')[0]}`,
                        `What are the most common MDCAT/ECAT questions asked on this topic?`,
                        `Explain the anatomical and structural breakdown of each part`
                      ]
                    ][0].map((promptText, pIdx) => (
                      <button
                        key={pIdx}
                        onClick={() => handleAskLabChat(promptText)}
                        className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-purple-500 text-slate-300 hover:text-white text-xs text-left transition flex items-center gap-1.5"
                      >
                        <ChevronRight size={11} className="text-purple-400 shrink-0" />
                        <span className="truncate max-w-xs sm:max-w-md">{promptText}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Question Input Box */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={labChatInput}
                    onChange={(e) => setLabChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAskLabChat();
                      }
                    }}
                    placeholder={`Ask any question about ${EDUCATIONAL_MODELS[active3DModel]?.title.split(':')[0]} (e.g. 'Explain how valves work', 'What does the cortex do?')...`}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                  />
                  <button
                    onClick={() => handleAskLabChat()}
                    disabled={isAskingLabChat || !labChatInput.trim()}
                    className="px-6 py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition shadow-lg shadow-purple-600/30"
                  >
                    {isAskingLabChat ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                    <span className="hidden sm:inline">{isAskingLabChat ? 'Analyzing...' : 'Ask 3D AI'}</span>
                  </button>
                </div>

                {/* Live Chat Responses Stream */}
                {labChatHistory.length > 0 && (
                  <div className="space-y-4 pt-2">
                    {labChatHistory.slice(-6).map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-5 rounded-3xl border shadow-xl space-y-3 ${
                          msg.role === 'user'
                            ? 'bg-slate-950/80 border-slate-800 ml-auto max-w-2xl'
                            : 'bg-slate-950 border-purple-500/40 text-left'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 border-b border-white/5 pb-2">
                          <div className="flex items-center gap-2">
                            <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black ${
                              msg.role === 'user' ? 'bg-slate-800 text-slate-300' : 'bg-purple-600 text-white'
                            }`}>
                              {msg.role === 'user' ? 'Q' : 'AI'}
                            </span>
                            <span className="text-xs font-black text-white">
                              {msg.role === 'user' ? 'Student Question' : 'PANEZAI 3D AI Master Tutor'}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">{msg.timestamp}</span>
                        </div>

                        {msg.structuredAnswer ? (
                          <div className="space-y-3 text-xs sm:text-sm">
                            <h4 className="text-sm font-extrabold text-purple-300">
                              {msg.structuredAnswer.title}
                            </h4>

                            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-200 leading-relaxed whitespace-pre-line text-xs">
                              {msg.structuredAnswer.stepByStepExplanation}
                            </div>

                            {/* Clickable Part Inspection Badges */}
                            {msg.structuredAnswer.partsBreakdown && msg.structuredAnswer.partsBreakdown.length > 0 && (
                              <div className="p-3.5 rounded-2xl bg-purple-950/40 border border-purple-500/30 space-y-2">
                                <span className="text-[10px] font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                                  <Layers size={12} />
                                  Click Any Part to Highlight in 3D:
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {msg.structuredAnswer.partsBreakdown.map((part, pIdx) => (
                                    <button
                                      key={pIdx}
                                      onClick={() => setSelectedPartInLab(part.id)}
                                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 ${
                                        selectedPartInLab === part.id
                                          ? 'bg-purple-600 border-purple-400 text-white shadow-lg shadow-purple-600/40 scale-105'
                                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:border-purple-400'
                                      }`}
                                    >
                                      <span>📍</span>
                                      <span>{part.name}</span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Action Buttons: Audio, Animation Video */}
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <button
                                onClick={() => handleSpeakAnswer(msg.text)}
                                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                                  isSpeakingAnswer
                                    ? 'bg-rose-600 border-rose-500 text-white animate-pulse'
                                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                                }`}
                              >
                                {isSpeakingAnswer ? <VolumeX size={13} /> : <Volume2 size={13} />}
                                <span>{isSpeakingAnswer ? 'Stop Audio' : `Hear Voice (${activeVoice.replace('_', ' ')})`}</span>
                              </button>

                              <button
                                onClick={() => triggerVisualExplanation({
                                  modelType: msg.structuredAnswer?.suggested3DScene?.modelType || active3DModel,
                                  questionText: msg.structuredAnswer?.title,
                                  explanationText: msg.structuredAnswer?.stepByStepExplanation,
                                  structuredAnswer: msg.structuredAnswer
                                })}
                                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-purple-600/30 transition"
                              >
                                <Play size={13} />
                                <span>Explain with 3D Video</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">
                            {msg.text}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Feature Highlights Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-3xl bg-slate-900/80 border border-purple-500/20 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-300">
                <Layers size={16} />
              </div>
              <h4 className="text-xs font-black uppercase tracking-wider text-white">
                6 Mandatory Viewing Modes
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Switch instantly between <strong>Labeled Model</strong>, <strong>Unlabeled Practice</strong>, <strong>Cross-Section</strong>, <strong>Exploded View</strong>, <strong>Animation</strong>, and <strong>3D Quiz</strong>.
              </p>
            </div>

            <div className="p-5 rounded-3xl bg-slate-900/80 border border-purple-500/20 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
                <Volume2 size={16} />
              </div>
              <h4 className="text-xs font-black uppercase tracking-wider text-white">
                Synchronized Voice Narration
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Listen to stage-by-stage spoken voiceover narration in your preferred PANEZAI AI voice with real-time synchronized caption subtitles.
              </p>
            </div>

            <div className="p-5 rounded-3xl bg-slate-900/80 border border-purple-500/20 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300">
                <Trophy size={16} />
              </div>
              <h4 className="text-xs font-black uppercase tracking-wider text-white">
                Interactive 3D Self-Quizzing
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Turn labels into practice recall markers or enter 3D Quiz mode to locate structures on the model with instant scoring and explanations.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================================= */}
      {/* TAB 2: AI QUESTION & ANSWER SYSTEM (WITH IMAGE UPLOAD & VOICE)                             */}
      {/* ========================================================================================= */}
      {activeTab === 'qa-tutor' && (
        <div className="space-y-6">
          {/* Ask Input Card */}
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-purple-500/30 space-y-4 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-purple-400" />
                <h3 className="text-sm font-black uppercase tracking-wider text-white">
                  Ask Step-by-Step Question (Text or Image)
                </h3>
              </div>

              {/* Depth Selector */}
              <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl p-1 text-xs">
                {(['Simple', 'Intermediate', 'Advanced', 'Expert'] as const).map(d => (
                  <button
                    key={d}
                    onClick={() => setQaExplanationDepth(d)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition ${
                      qaExplanationDepth === d
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Question Text Area */}
            <div className="relative">
              <textarea
                value={qaQuestion}
                onChange={(e) => setQaQuestion(e.target.value)}
                rows={3}
                placeholder="Ask any question in your own words, e.g.: 'Explain why the left ventricle wall is thicker than the right', or 'Derive the maximum height formula for projectile motion'..."
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 resize-none leading-relaxed"
              />
            </div>

            {/* Image Upload Preview & Attachment Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-purple-500 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-2 transition"
                >
                  <Upload size={14} className="text-purple-400" />
                  <span>{qaImageName ? 'Change Image' : 'Upload Problem Image / Diagram'}</span>
                </button>

                {qaSelectedImage && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-purple-950/60 border border-purple-500/40 text-xs text-purple-200">
                    <img src={qaSelectedImage} alt="Preview" className="w-6 h-6 object-cover rounded-md" />
                    <span className="truncate max-w-[150px]">{qaImageName}</span>
                    <button
                      onClick={() => {
                        setQaSelectedImage(null);
                        setQaImageName(null);
                      }}
                      className="text-slate-400 hover:text-white ml-1 font-bold"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={() => handleAskTutorSubmit()}
                disabled={isAskingTutor || (!qaQuestion.trim() && !qaSelectedImage)}
                className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition shadow-lg shadow-purple-600/30"
              >
                {isAskingTutor ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                <span>{isAskingTutor ? 'Analyzing & Explaining...' : 'Submit Question'}</span>
              </button>
            </div>
          </div>

          {/* Q&A Thread Feed */}
          {qaThread.length > 0 ? (
            <div className="space-y-6">
              {qaThread.map((item) => (
                <div
                  key={item.id}
                  className={`p-6 rounded-3xl border shadow-xl space-y-4 ${
                    item.role === 'user'
                      ? 'bg-slate-900/60 border-slate-800 ml-auto max-w-3xl'
                      : 'bg-slate-900 border-purple-500/40'
                  }`}
                >
                  {/* User Question Header */}
                  <div className="flex items-center justify-between gap-3 border-b border-white/5 pb-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                        item.role === 'user' ? 'bg-slate-800 text-slate-300' : 'bg-purple-600 text-white'
                      }`}>
                        {item.role === 'user' ? 'Q' : 'AI'}
                      </div>
                      <span className="text-xs font-extrabold text-white">
                        {item.role === 'user' ? 'Student Question' : 'PANEZAI AI Master Educator'}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">{item.timestamp}</span>
                  </div>

                  {/* Image attachment if user uploaded */}
                  {item.imagePreview && (
                    <div className="rounded-2xl overflow-hidden max-w-sm border border-white/10">
                      <img src={item.imagePreview} alt="Uploaded question" className="w-full h-auto object-contain bg-black" />
                    </div>
                  )}

                  {/* Structured Assistant Answer */}
                  {item.structuredAnswer ? (
                    <div className="space-y-4 text-xs sm:text-sm">
                      <h4 className="text-base font-extrabold text-purple-300">
                        {item.structuredAnswer.title}
                      </h4>

                      {/* Main Step-by-Step Breakdown */}
                      <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 leading-relaxed text-slate-200 whitespace-pre-line">
                        {item.structuredAnswer.stepByStepExplanation}
                      </div>

                      {/* Interactive Parts Breakdown Grid with 3D Inspector Triggers */}
                      {item.structuredAnswer.partsBreakdown && item.structuredAnswer.partsBreakdown.length > 0 && (
                        <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                              <Layers size={13} className="text-indigo-400" />
                              Complete Anatomical & Histological Parts Breakdown (Click to Inspect in 3D)
                            </span>
                            <span className="text-[10px] text-indigo-400 font-mono">
                              {item.structuredAnswer.partsBreakdown.length} Parts Labeled
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {item.structuredAnswer.partsBreakdown.map((part, pIdx) => (
                              <button
                                key={pIdx}
                                onClick={() => {
                                  if (item.structuredAnswer?.suggested3DScene?.modelType) {
                                    setActive3DModel(item.structuredAnswer.suggested3DScene.modelType);
                                  }
                                  setSelectedPartInLab(part.id);
                                  setActiveTab('3d-lab');
                                }}
                                className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-purple-950/90 border border-slate-800 hover:border-purple-400 text-left transition flex items-start gap-2.5 group"
                              >
                                <div className="w-5 h-5 rounded-lg bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-purple-300 text-[10px] font-bold shrink-0 mt-0.5 group-hover:bg-purple-600 group-hover:text-white transition">
                                  📍
                                </div>
                                <div className="truncate w-full">
                                  <span className="text-xs font-bold text-white group-hover:text-purple-200 block truncate">
                                    {part.name}
                                  </span>
                                  <span className="text-[10px] text-slate-400 block truncate">
                                    {part.role}
                                  </span>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Important Definitions / Formulas */}
                      {item.structuredAnswer.keyDefinitions?.length > 0 && (
                        <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/30 space-y-2">
                          <span className="text-[10px] font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                            <Lightbulb size={12} />
                            Key Definitions, Formulas & Principles
                          </span>
                          <ul className="list-disc pl-4 space-y-1 text-xs text-purple-200">
                            {item.structuredAnswer.keyDefinitions.map((d, i) => (
                              <li key={i}>{d}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Key Summary */}
                      {item.structuredAnswer.summary && (
                        <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-200">
                          <span className="font-bold text-emerald-300 block mb-0.5">Key Takeaway Summary:</span>
                          {item.structuredAnswer.summary}
                        </div>
                      )}

                      {/* Controls: Audio Playback + Launch 3D Simulation + Educational Animation Overlay */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => handleSpeakAnswer(item.content)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 border ${
                              isSpeakingAnswer
                                ? 'bg-rose-600 border-rose-500 text-white animate-pulse'
                                : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white'
                            }`}
                          >
                            {isSpeakingAnswer ? <VolumeX size={14} /> : <Volume2 size={14} />}
                            <span>{isSpeakingAnswer ? 'Stop Audio' : `Hear Audio (${activeVoice.replace('_', ' ')})`}</span>
                          </button>

                          <button
                            onClick={() => triggerVisualExplanation({
                              modelType: item.structuredAnswer?.suggested3DScene?.modelType,
                              subject: selectedSubject,
                              topic: customTopicInput.trim() || selectedTopic,
                              questionText: item.structuredAnswer?.title || qaQuestion,
                              explanationText: item.structuredAnswer?.stepByStepExplanation,
                              structuredAnswer: item.structuredAnswer
                            })}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-purple-600/30 transition"
                          >
                            <Play size={14} />
                            <span>Explain with 3D Animated Video</span>
                          </button>
                        </div>

                        {item.structuredAnswer.suggested3DScene && (
                          <button
                            onClick={() => {
                              setActive3DModel(item.structuredAnswer!.suggested3DScene!.modelType);
                              setActiveTab('3d-lab');
                            }}
                            className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500 text-indigo-300 hover:text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition"
                          >
                            <Compass size={14} />
                            <span>Full 3D Lab: {item.structuredAnswer.suggested3DScene.title.split(':')[0]}</span>
                          </button>
                        )}
                      </div>

                      {/* Suggested Follow-up Prompts */}
                      {item.structuredAnswer.followUpSuggestions?.length > 0 && (
                        <div className="pt-2 border-t border-white/5 space-y-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            Recommended Follow-up Questions:
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {item.structuredAnswer.followUpSuggestions.map((sug, sIdx) => (
                              <button
                                key={sIdx}
                                onClick={() => handleAskTutorSubmit(sug)}
                                className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-purple-500 text-slate-300 hover:text-white text-xs text-left transition"
                              >
                                ↳ {sug}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                      {item.content}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-3xl bg-slate-900/40 border border-dashed border-slate-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-300 mx-auto">
                <HelpCircle size={24} />
              </div>
              <h4 className="text-sm font-bold text-white">No Questions Asked Yet</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Type any concept, upload a textbook page or diagram, and PANEZAI AI will generate comprehensive step-by-step explanations with equations, definitions, and 3D visual demonstrations.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================================= */}
      {/* TAB 3: INTERACTIVE QUIZ & TEST GENERATOR                                                 */}
      {/* ========================================================================================= */}
      {activeTab === 'quiz-generator' && (
        <div className="space-y-6">
          {/* Quiz Configuration Panel */}
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-purple-500/30 space-y-5 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen size={16} className="text-purple-400" />
                <h3 className="text-sm font-black uppercase tracking-wider text-white">
                  Configure Dynamic Examination Test
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setQuizTestMode('practice')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                    quizTestMode === 'practice'
                      ? 'bg-purple-600 border-purple-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Practice Mode (Instant Feedback)
                </button>
                <button
                  onClick={() => setQuizTestMode('exam')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                    quizTestMode === 'exam'
                      ? 'bg-purple-600 border-purple-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Exam Mode (Timed Full Test)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Difficulty Level
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="Easy">Easy (Fundamental Definitions)</option>
                  <option value="Medium">Medium (Conceptual Application)</option>
                  <option value="Hard">Hard (Entrance Test / MDCAT / ECAT)</option>
                  <option value="Expert">Expert (Olympiad / Deep Rigor)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Number of Questions
                </label>
                <select
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  <option value={5}>5 Questions (Quick Check)</option>
                  <option value={10}>10 Questions (Standard Mock)</option>
                  <option value={15}>15 Questions (Thorough Test)</option>
                  <option value={20}>20 Questions (Full Chapter Exam)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Question Format
                </label>
                <select
                  value={questionType}
                  onChange={(e) => setQuestionType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="mcq">Multiple Choice Questions (4 Options)</option>
                  <option value="true_false">True / False Statements</option>
                  <option value="mixed">Mixed Test (MCQs + True/False)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Timer Setting
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsTimed(!isTimed)}
                    className={`flex-1 p-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      isTimed
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <Clock size={14} />
                    <span>{isTimed ? `${timeLimitMinutes} min` : 'Untimed'}</span>
                  </button>

                  {isTimed && (
                    <select
                      value={timeLimitMinutes}
                      onChange={(e) => setTimeLimitMinutes(Number(e.target.value))}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white"
                    >
                      <option value={3}>3m</option>
                      <option value={5}>5m</option>
                      <option value={10}>10m</option>
                      <option value={15}>15m</option>
                    </select>
                  )}
                </div>
              </div>
            </div>

            {/* Launch Button */}
            <div className="flex justify-end pt-2">
              <button
                onClick={handleStartQuiz}
                disabled={isLoadingQuiz}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-purple-600/40 transition"
              >
                {isLoadingQuiz ? <RefreshCw size={16} className="animate-spin" /> : <Play size={16} />}
                <span>{isLoadingQuiz ? 'Generating Dynamic Exam...' : 'Generate & Start Test'}</span>
              </button>
            </div>
          </div>

          {/* Active Quiz Card */}
          {currentQuiz && (
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-purple-500/40 shadow-2xl space-y-6">
              
              {/* Quiz Header & Status */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-purple-400">
                      {currentQuiz.subject} • {currentQuiz.topic}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-400 font-mono">
                      {difficulty}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-white mt-1">
                    Question {currentQIndex + 1} of {currentQuiz.questions.length}
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  {isTimed && (
                    <div className="px-3.5 py-1.5 rounded-xl bg-amber-950/60 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold flex items-center gap-1.5">
                      <Clock size={13} />
                      <span>{Math.floor(timeLeft / 60)}:{('0' + (timeLeft % 60)).slice(-2)}</span>
                    </div>
                  )}

                  <button
                    onClick={() => handleToggleFlag(currentQIndex)}
                    className={`p-2 rounded-xl border text-xs font-bold transition flex items-center gap-1 ${
                      flaggedQuestions[currentQIndex]
                        ? 'bg-amber-950/80 border-amber-500 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                    title="Flag question for review"
                  >
                    <BookmarkCheck size={14} />
                    <span className="hidden sm:inline">Flag</span>
                  </button>
                </div>
              </div>

              {/* Question Navigator Dots */}
              <div className="flex flex-wrap gap-1.5">
                {currentQuiz.questions.map((q, idx) => {
                  const isAnswered = selectedAnswers[q.id] !== undefined;
                  const isCurrent = currentQIndex === idx;
                  const isFlagged = flaggedQuestions[idx];

                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentQIndex(idx)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition flex items-center justify-center border ${
                        isCurrent
                          ? 'border-purple-400 bg-purple-600 text-white shadow-md'
                          : isFlagged
                            ? 'border-amber-500 bg-amber-950/80 text-amber-300'
                            : isAnswered
                              ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300'
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Active Question Content */}
              {currentQ && (
                <div className="space-y-5">
                  <h4 className="text-base sm:text-lg font-bold text-slate-100 leading-relaxed">
                    {currentQ.question}
                  </h4>

                  {/* Options */}
                  <div className="grid grid-cols-1 gap-3">
                    {currentQ.options.map((option, optIdx) => {
                      const isSelected = selectedAnswers[currentQ.id] === optIdx;
                      const isCorrect = currentQ.correctIndex === optIdx;

                      let style = 'bg-slate-950 hover:bg-slate-800/80 border-slate-800 text-slate-200';
                      if (showResults || (quizTestMode === 'practice' && isSelected)) {
                        if (isCorrect) {
                          style = 'bg-emerald-950/70 border-emerald-500 text-emerald-200 font-bold';
                        } else if (isSelected && !isCorrect) {
                          style = 'bg-rose-950/70 border-rose-500 text-rose-200';
                        }
                      } else if (isSelected) {
                        style = 'bg-purple-900/60 border-purple-500 text-white font-bold ring-2 ring-purple-500/40';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleSelectOption(currentQ.id, optIdx)}
                          className={`p-4 rounded-2xl border text-left transition flex items-center justify-between gap-3 ${style}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span className="text-xs sm:text-sm">{option}</span>
                          </div>

                          {(showResults || (quizTestMode === 'practice' && isSelected)) && (
                            <>
                              {isCorrect && <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />}
                              {isSelected && !isCorrect && <XCircle size={18} className="text-rose-400 shrink-0" />}
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation (Shown when results submitted, or immediately in Practice mode) */}
                  {(showResults || (quizTestMode === 'practice' && selectedAnswers[currentQ.id] !== undefined)) && (
                    <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/30 text-xs text-purple-200 leading-relaxed space-y-1.5 animate-in fade-in">
                      <div className="flex items-center gap-1.5 font-bold text-purple-300 uppercase tracking-wider">
                        <Sparkles size={13} />
                        <span>High-Yield Conceptual Solution & Trap Analysis</span>
                      </div>
                      <p>{currentQ.explanation}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Navigation Controls */}
              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <button
                  onClick={() => setCurrentQIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentQIndex === 0}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 disabled:opacity-40 text-xs font-bold text-slate-300 hover:text-white transition"
                >
                  Previous
                </button>

                {currentQIndex < currentQuiz.questions.length - 1 ? (
                  <button
                    onClick={() => setCurrentQIndex(prev => prev + 1)}
                    className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition"
                  >
                    Next Question
                  </button>
                ) : !showResults ? (
                  <button
                    onClick={handleFinishQuiz}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-emerald-600/30"
                  >
                    Submit & Check Score
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-extrabold text-emerald-400">
                      Score: {score} / {currentQuiz.questions.length} ({Math.round((score / currentQuiz.questions.length) * 100)}%)
                    </span>
                    <button
                      onClick={handleStartQuiz}
                      className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition flex items-center gap-1.5"
                    >
                      <RotateCcw size={13} />
                      <span>Retake New Questions</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Detailed Summary Card after Submitting */}
              {showResults && (
                <div className="p-6 rounded-3xl bg-slate-950 border border-emerald-500/40 space-y-4">
                  <div className="flex items-center gap-2">
                    <Award size={18} className="text-emerald-400" />
                    <h4 className="text-sm font-black uppercase tracking-wider text-white">
                      Official Exam Performance Report
                    </h4>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Total Score</span>
                      <p className="text-lg font-black text-emerald-400">{score} / {currentQuiz.questions.length}</p>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Percentage</span>
                      <p className="text-lg font-black text-purple-400">
                        {Math.round((score / currentQuiz.questions.length) * 100)}%
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Time Taken</span>
                      <p className="text-lg font-black text-amber-400">
                        {Math.floor(timeTakenTotal / 60)}m {timeTakenTotal % 60}s
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Status</span>
                      <p className="text-lg font-black text-emerald-400">
                        {score >= currentQuiz.questions.length * 0.7 ? 'Passed (High Merit)' : 'Needs Review'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================================= */}
      {/* TAB 4: TEST HISTORY & ANALYTICS                                                         */}
      {/* ========================================================================================= */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <History size={18} className="text-purple-400" />
              <h3 className="text-sm font-black uppercase tracking-wider text-white">
                Saved Quiz Performance History
              </h3>
            </div>

            {savedHistory.length > 0 && (
              <button
                onClick={() => {
                  if (confirm('Clear all stored test history?')) {
                    setSavedHistory([]);
                    localStorage.removeItem('panezai_study_quiz_history');
                  }
                }}
                className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 font-bold"
              >
                <Trash2 size={13} />
                <span>Clear History</span>
              </button>
            )}
          </div>

          {savedHistory.length > 0 ? (
            <div className="grid grid-cols-1 gap-3">
              {savedHistory.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-purple-500/40 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-purple-400">
                        {item.subject}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-400 font-mono">
                        {item.difficulty}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-white">{item.title}</h4>
                    <span className="text-[11px] text-slate-400 font-mono">Completed: {item.timestamp}</span>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <div className="text-base font-black text-emerald-400">
                        {item.score} / {item.totalQuestions} ({item.percentage}%)
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        Time: {Math.floor(item.timeTakenSeconds / 60)}m {item.timeTakenSeconds % 60}s
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedSubject(item.subject);
                        setSelectedTopic(item.topic);
                        setActiveTab('quiz-generator');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition flex items-center gap-1"
                    >
                      <RotateCcw size={12} />
                      <span>Retake</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-3xl bg-slate-900/40 border border-dashed border-slate-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-300 mx-auto">
                <BarChart3 size={24} />
              </div>
              <h4 className="text-sm font-bold text-white">No Test History Yet</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Generate and complete dynamic quizzes in the "Interactive Quiz & Test Generator" tab to track your scores, timing, and academic progress over time.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Creator Credit Badge */}
      <CreatorBadge variant="footer" />

      {/* Educational Animation Video Player Overlay Modal */}
      <EducationalAnimationModal
        isOpen={isAnimationModalOpen}
        onClose={() => setIsAnimationModalOpen(false)}
        initialModelType={modalModelType}
        subject={selectedSubject}
        topic={customTopicInput.trim() || selectedTopic}
        questionText={modalQuestionText}
        explanationText={modalExplanationText}
        structuredAnswer={modalStructuredAnswer}
        selectedVoiceId={activeVoice}
        token={token}
        onAskFollowUp={(prompt) => {
          setActiveTab('qa-tutor');
          setQaQuestion(prompt);
          handleAskTutorSubmit(prompt);
        }}
      />

    </div>
  );
}
