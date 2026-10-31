import React from 'react';
import { 
  PenTool, Brain, Code, Briefcase, Sparkles, Mail, FileText, SpellCheck, 
  AlignLeft, Languages, GraduationCap, ClipboardList, Layers, FileCheck, 
  Cpu, Terminal, HelpCircle, Layout, Lightbulb, TrendingUp, Presentation, 
  ShoppingBag, BookOpen, Image, Video, ArrowRight, MessageSquare, Mic, Radio 
} from 'lucide-react';
import { AIMode } from '../types';

interface ToolItem {
  name: string;
  desc: string;
  icon: React.ReactNode;
  prompt: string; // Tailwind prompt template
  mode: AIMode;
}

interface ToolCategory {
  title: string;
  icon: React.ReactNode;
  color: string;
  tools: ToolItem[];
}

interface AIToolsProps {
  onSelectTool: (mode: AIMode, systemPrompt: string, title: string) => void;
}

export default function AITools({ onSelectTool }: AIToolsProps) {
  const toolCategories: ToolCategory[] = [
    {
      title: 'Pakistan Exam Prep Hub',
      icon: <GraduationCap size={18} />,
      color: 'text-indigo-500',
      tools: [
        { name: 'MDCAT Mock & Quiz Prep', desc: 'Practice high-yield Biology, Chemistry, Physics & English MCQs tailored for MDCAT entrants.', icon: <ClipboardList size={16} />, mode: 'study', prompt: 'I want you to act as an expert MDCAT exam prep coach. Create an interactive mock test with 5 high-yield MCQs covering Biology, Chemistry, Physics, and English logical reasoning, based on the topics specified by the user. Follow Pakistan PMC guidelines, provide multiple options, and include step-by-step rationales and answer keys at the bottom of the prompt response.' },
        { name: 'ECAT Math & CS Prep', desc: 'Solve tricky engineering university entry test numericals and logical reasonings.', icon: <Cpu size={16} />, mode: 'study', prompt: 'I want you to act as an expert ECAT test prep tutor. Walk through tricky mathematics equations, physics formulas, and CS logical reasoning concepts typical of UET or NUST admission tests. Generate customized numerical practice questions with detailed conceptual breakdowns.' },
        { name: 'Matric & FSc Board Master', desc: 'Excel in Pakistan Board exams. Learn chemical equations, physics derivations, and essay outlines.', icon: <BookOpen size={16} />, mode: 'study', prompt: 'I want you to act as a senior subject specialist for Matric and Intermediate (FSc/ICS) Punjab, Federal, and Sindh board exams. Break down long-form physics derivations, chemistry equations/mechanisms, English grammar rules, and tenses. Give targeted sample questions with answers.' },
        { name: 'English Board & Entry Prep', desc: 'Master active/passive voice, direct/indirect narration, tenses, and high-level vocabulary lists.', icon: <PenTool size={16} />, mode: 'study', prompt: 'I want you to act as an expert English grammar and test instructor. Provide extensive practice, interactive exercises, and tenses tests focusing on Active/Passive transitions, Direct/Indirect narration, correct parts of speech, vocabulary definitions, and tenses quizzes designed for Pakistan boards and entrance exams.' }
      ]
    },
    {
      title: 'Writing Suite',
      icon: <PenTool size={18} />,
      color: 'text-pink-500',
      tools: [
        { name: 'Email Writer', desc: 'Craft high-converting, professional emails in seconds.', icon: <Mail size={16} />, mode: 'writing', prompt: 'I want you to act as an expert email copywriter. Craft a highly professional, polite, and persuasive email based on the details I provide.' },
        { name: 'Essay Writer', desc: 'Generate outlines or complete academic/structured essays.', icon: <FileText size={16} />, mode: 'writing', prompt: 'I want you to act as an academic research essay writer. Guide me or write an outline with rich references and logical layout arguments.' },
        { name: 'Grammar Corrector', desc: 'Polish your text, improve syntax and sentence flow.', icon: <SpellCheck size={16} />, mode: 'writing', prompt: 'I want you to act as a rigorous grammar checker and editorial polisher. Correct all mistakes, suggest phrasing improvements, and explain changes.' },
        { name: 'Summarizer', desc: 'Condense articles, papers, or logs into clear takeaways.', icon: <AlignLeft size={16} />, mode: 'writing', prompt: 'I want you to act as an intelligence summarizer. Compress my text into clean bullet points, core concepts, and key action items.' },
        { name: 'Translator', desc: 'Translate text between 9+ languages with cultural nuance.', icon: <Languages size={16} />, mode: 'writing', prompt: 'I want you to act as a professional translator. Accurately translate my input into the target language with natural phrasing and correct cultural idioms.' },
        { name: 'Audio Speech Transcriber', desc: 'Transcribe speech, lectures & voice notes into structured text using gemini-3.5-transcribe.', icon: <Mic size={16} />, mode: 'general', prompt: 'I want you to act as an expert speech-to-text analyst. I will provide spoken words or an audio transcript. Format it with clean punctuation, highlight key action items, and create a structured summary.' },
        { name: '9-Voice AI Assistant', desc: 'Real-time spoken dialogue choosing from 9 youthful, adult, and mature voice personalities.', icon: <Radio size={16} />, mode: 'general', prompt: 'I want you to act as PANEZAI AI Multi-Voice Assistant. Let us engage in spoken conversation. Answer my questions directly, helpfully, and conversationally!' }
      ]
    },
    {
      title: 'Education & Study',
      icon: <Brain size={18} />,
      color: 'text-purple-500',
      tools: [
        { name: 'AI Tutor', desc: 'Learn complex theories (English, Physics, CS) explained simply.', icon: <GraduationCap size={16} />, mode: 'study', prompt: 'I want you to act as an encouraging, patient AI Tutor. Explain complex topics using simple analogies, definitions, and short follow-up check questions.' },
        { name: 'Quiz Generator', desc: 'Create interactive multiple-choice check questions.', icon: <ClipboardList size={16} />, mode: 'study', prompt: 'I want you to act as an exam quiz generator. Create multiple-choice check questions with options (A, B, C, D) and explanations at the end.' },
        { name: 'Flashcards Maker', desc: 'Synthesize fast summary study cards to retain concepts.', icon: <Layers size={16} />, mode: 'study', prompt: 'I want you to act as a study flashcards compiler. Convert my topic or text into concise Question & Answer pairs optimized for memorization.' },
        { name: 'Exam Generator', desc: 'Synthesize complete practice tests and solutions.', icon: <FileCheck size={16} />, mode: 'study', prompt: 'I want you to act as an exam writer. Create a custom test with mixed questions (multiple choice, short answer, coding challenge) along with detailed answers.' }
      ]
    },
    {
      title: 'Programming & Tech',
      icon: <Code size={18} />,
      color: 'text-emerald-500',
      tools: [
        { name: 'Code Generator', desc: 'Synthesize clean scripts in Python, JS, React or SQL.', icon: <Cpu size={16} />, mode: 'coding', prompt: 'I want you to act as a senior staff software engineer. Write extremely clean, modern, well-commented code. Follow strict best practices.' },
        { name: 'Debugger', desc: 'Paste stack traces or buggy code to resolve errors.', icon: <Terminal size={16} />, mode: 'coding', prompt: 'I want you to act as a debugging console engine. Diagnose the bug in my code, explain the cause of the failure, and provide the fully corrected refactored code.' },
        { name: 'Code Explainer', desc: 'Analyze tricky scripts line-by-line for easier reading.', icon: <HelpCircle size={16} />, mode: 'coding', prompt: 'I want you to act as an interactive tech coach. Walk through my code line-by-line, explaining what each component/method does and its time complexity.' },
        { name: 'Website Builder', desc: 'Create HTML/CSS mockup templates with Tailwind structures.', icon: <Layout size={16} />, mode: 'coding', prompt: 'I want you to act as an expert frontend engineer. Build a fully responsive web page component utilizing clean styling, beautiful color schemes, and structural layout tags.' }
      ]
    },
    {
      title: 'Business & Productivity',
      icon: <Briefcase size={18} />,
      color: 'text-blue-500',
      tools: [
        { name: 'Business Idea Hub', desc: 'Generate fresh startup models based on market needs.', icon: <Lightbulb size={16} />, mode: 'creative', prompt: 'I want you to act as a creative venture incubator. Brainstorm 3 fresh startup models with clear target audiences, revenue structures, and unique values.' },
        { name: 'Marketing Assistant', desc: 'Plan strategic campaigns or social media post blueprints.', icon: <TrendingUp size={16} />, mode: 'creative', prompt: 'I want you to act as a growth marketing director. Devise a creative social media plan and ad copywriting headlines targeting growth.' },
        { name: 'Business Plan Builder', desc: 'Structure core business plans, mission, and targets.', icon: <Presentation size={16} />, mode: 'creative', prompt: 'I want you to act as a business strategist. Outline a concise professional business plan covering executive summaries, pricing, and launch stages.' },
        { name: 'Product Descriptions', desc: 'Compose catchy ecommerce sales copywriting descriptions.', icon: <ShoppingBag size={16} />, mode: 'creative', prompt: 'I want you to act as an e-commerce copywriter. Write a highly persuasive, benefits-focused description for my product. Highlight value.' }
      ]
    },
    {
      title: 'Creative Studio',
      icon: <Sparkles size={18} />,
      color: 'text-amber-500',
      tools: [
        { name: 'Story Generator', desc: 'Weave fantasy, science fiction, or narrative fiction outlines.', icon: <BookOpen size={16} />, mode: 'creative', prompt: 'I want you to act as an award-winning creative author. Craft an immersive story with deep characters, sensory descriptions, and gripping plot points.' },
        { name: 'Image Prompter', desc: 'Generate descriptions for Midjourney, DALL-E, or Gemini.', icon: <Image size={16} />, mode: 'creative', prompt: 'I want you to act as a creative director. Generate high-fidelity, descriptive prompts for image generator systems, describing lighting, composition, and specific styles.' },
        { name: 'Game Concept Designer', desc: 'Brainstorm mechanics, settings, and level plots.', icon: <Cpu size={16} />, mode: 'creative', prompt: 'I want you to act as a game designer. Describe mechanics, controls, art-style direction, and level loop blueprints for my game concept.' },
        { name: 'Video Script Planner', desc: 'Generate complete YouTube scripts or TikTok hooks.', icon: <Video size={16} />, mode: 'creative', prompt: 'I want you to act as a creative video producer. Outline a high-retention video script complete with engaging hooks, body chapters, and call-to-actions.' }
      ]
    }
  ];

  return (
    <div className="flex-grow p-6 overflow-y-auto max-w-7xl mx-auto w-full bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* Page Title */}
      <div className="space-y-2 mb-10 text-center md:text-left">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center justify-center md:justify-start gap-3">
          <Sparkles className="text-indigo-600 dark:text-indigo-400" /> Dedicated AI Tools Dashboard
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
          Select any highly optimized AI system below. Selecting a tool automatically provisions an specialized sandbox conversation complete with tailored background instructions.
        </p>
      </div>

      {/* Grid of categories */}
      <div className="space-y-12">
        {toolCategories.map((category, idx) => (
          <div key={idx} className="space-y-4">
            
            {/* Category title */}
            <div className={`flex items-center gap-2.5 pb-2 border-b border-slate-200 dark:border-slate-800 ${category.color} font-bold text-xs uppercase tracking-widest`}>
              {category.icon}
              <span>{category.title}</span>
            </div>

            {/* Grid of tools inside category */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {category.tools.map((tool, tIdx) => (
                <div 
                  key={tIdx}
                  onClick={() => onSelectTool(tool.mode, tool.prompt, tool.name)}
                  className="group relative p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 hover:dark:border-indigo-500/30 cursor-pointer hover:shadow-xl hover:dark:bg-slate-900/40 transition duration-200 flex flex-col justify-between h-36"
                >
                  <div className="space-y-2.5">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-slate-600 dark:text-slate-300">
                      {tool.icon}
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{tool.name}</h3>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{tool.desc}</p>
                    </div>
                  </div>

                  <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity mt-2">
                    Open Tool <ArrowRight size={10} />
                  </div>
                </div>
              ))}
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}
