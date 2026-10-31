export type VoiceId = 
  | 'young_boy'
  | 'teenage_boy'
  | 'adult_man'
  | 'deep_man'
  | 'elderly_man'
  | 'young_girl'
  | 'teenage_girl'
  | 'adult_woman'
  | 'mature_woman';

export interface VoiceOption {
  id: VoiceId;
  name: string;
  category: 'male' | 'female';
  gender: string;
  ageGroup: string;
  avatar: string;
  geminiVoice: string; // Underlying Gemini TTS prebuilt voice (Zephyr, Puck, Charon, Fenrir, Aoede, Kore, Leda, Nova)
  description: string;
  personality: string;
  tone: string;
  samplePrompt: string; // Preview phrase
  urduPrompt?: string;
  pashtoPrompt?: string;
}

export const PANEZAI_VOICES: VoiceOption[] = [
  {
    id: 'young_boy',
    name: 'Young Boy',
    category: 'male',
    gender: 'Boy (Youth)',
    ageGroup: '8 – 12 yrs',
    avatar: '👦',
    geminiVoice: 'Puck',
    description: 'A friendly, youthful male voice that sounds cheerful, bright, and energetic.',
    personality: 'Curious, cheerful, and enthusiastic',
    tone: 'Playful & Energetic',
    samplePrompt: "Hello! I am PANEZAI AI with the young boy voice! What fun things are we learning today?",
    urduPrompt: "السلام علیکم! میں پانیزئی اے آئی ینگ بوائے وائس ہوں۔ آج ہم کیا نیا سیکھیں گے؟"
  },
  {
    id: 'teenage_boy',
    name: 'Teenage Boy',
    category: 'male',
    gender: 'Teen Male',
    ageGroup: '15 – 19 yrs',
    avatar: '🧑‍🎓',
    geminiVoice: 'Zephyr',
    description: 'A modern, casual male voice suitable for students, coding, and young users.',
    personality: 'Relatable, upbeat, and modern',
    tone: 'Casual & Contemporary',
    samplePrompt: "Hey there! Teenage boy voice here. Ready to tackle your studies, code, or brainstorm ideas?",
    urduPrompt: "ہیلو! ٹین ایج بوائے وائس تیار ہے۔ چلیں آپ کے نوٹس یا کوڈنگ پر بات کرتے ہیں۔"
  },
  {
    id: 'adult_man',
    name: 'Adult Man',
    category: 'male',
    gender: 'Adult Male',
    ageGroup: '25 – 40 yrs',
    avatar: '👨‍💼',
    geminiVoice: 'Charon',
    description: 'A confident, mature male voice for general conversations, business, and daily tasks.',
    personality: 'Confident, versatile, and articulate',
    tone: 'Professional & Confident',
    samplePrompt: "Greetings. I am your adult man voice assistant, ready to assist with daily tasks, analysis, and research.",
    urduPrompt: "خوش آمدید۔ میں آپ کا ایڈلٹ مین اسسٹنٹ ہوں، آپ کے کام اور معلومات کے لیے حاضر ہوں۔"
  },
  {
    id: 'deep_man',
    name: 'Deep Man',
    category: 'male',
    gender: 'Deep Male',
    ageGroup: '30 – 50 yrs',
    avatar: '🎙️',
    geminiVoice: 'Fenrir',
    description: 'A rich, deep, professional male voice for serious discussions, audiobooks, and deep explanations.',
    personality: 'Authoritative, calm, resonant, and serious',
    tone: 'Rich & Resonant Bass',
    samplePrompt: "Welcome to PANEZAI AI. This is the deep man voice. Let us delve into serious topics with clarity and depth.",
    urduPrompt: "پانیزئی اے آئی میں خوش آمدید۔ یہ ڈیپ مین وائس ہے۔ گہری اور سنجیدہ گفتگو کے لیے۔"
  },
  {
    id: 'elderly_man',
    name: 'Elderly Man',
    category: 'male',
    gender: 'Senior Male',
    ageGroup: '60+ yrs',
    avatar: '👴',
    geminiVoice: 'Charon',
    description: 'A calm, experienced male voice with a gentle, wise tone for thoughtful advice and storytelling.',
    personality: 'Wise, patient, warm, and experienced',
    tone: 'Gentle, Calm & Wise',
    samplePrompt: "Hello my friend. I am the elderly man voice. Take your time, and let us explore wisdom and knowledge together.",
    urduPrompt: "سلام میرے عزیز دوست۔ میں ایلڈرلی مین وائس ہوں۔ آئیے تسلی سے علم اور تجربے کی باتیں کریں۔"
  },
  {
    id: 'young_girl',
    name: 'Young Girl',
    category: 'female',
    gender: 'Girl (Youth)',
    ageGroup: '8 – 12 yrs',
    avatar: '👧',
    geminiVoice: 'Nova',
    description: 'A cheerful, friendly, youthful female voice full of joy and enthusiasm.',
    personality: 'Sweet, friendly, and cheerful',
    tone: 'Bright & Cheerful',
    samplePrompt: "Hi! I am the young girl voice for PANEZAI AI! I am super excited to help you learn and create today!",
    urduPrompt: "ہائے! میں ینگ گرل وائس ہوں۔ مجھے آپ کے ساتھ نئی چیزیں سیکھ کر بہت خوشی ہو رہی ہے!"
  },
  {
    id: 'teenage_girl',
    name: 'Teenage Girl',
    category: 'female',
    gender: 'Teen Female',
    ageGroup: '15 – 19 yrs',
    avatar: '👩‍🎓',
    geminiVoice: 'Kore',
    description: 'A lively, natural female voice with a modern conversational style and expressive pacing.',
    personality: 'Expressive, smart, and dynamic',
    tone: 'Lively & Conversational',
    samplePrompt: "Hey! Teenage girl voice here. Ask me anything about school, creative projects, or whatever is on your mind!",
    urduPrompt: "ہیلو! ٹین ایج گرل وائس حاضر ہے۔ آپ کو پڑھائی یا تخلیقی آئیڈیاز میں کوئی بھی مدد چاہیے تو بتائیں۔"
  },
  {
    id: 'adult_woman',
    name: 'Adult Woman',
    category: 'female',
    gender: 'Adult Female',
    ageGroup: '25 – 40 yrs',
    avatar: '👩‍💼',
    geminiVoice: 'Aoede',
    description: 'A clear, warm, professional female voice for everyday assistance, work, and productivity.',
    personality: 'Warm, clear, and reassuring',
    tone: 'Warm, Crisp & Professional',
    samplePrompt: "Hello. I am your adult woman voice assistant. How may I facilitate your productivity and workflow today?",
    urduPrompt: "خوش آمدید۔ میں آپ کی ایڈلٹ وومن اسسٹنٹ ہوں۔ آج میں آپ کے کاموں میں کس طرح مدد کر سکتی ہوں؟"
  },
  {
    id: 'mature_woman',
    name: 'Mature Woman',
    category: 'female',
    gender: 'Mature Female',
    ageGroup: '45 – 60 yrs',
    avatar: '👩‍🏫',
    geminiVoice: 'Leda',
    description: 'A calm, elegant, reassuring female voice for teaching, guidance, mentorship, and detailed explanations.',
    personality: 'Guiding, elegant, reassuring, and articulate',
    tone: 'Calm, Elegant & Educating',
    samplePrompt: "Welcome. This is the mature woman voice. Let us examine the subject carefully, step by step, with complete clarity.",
    urduPrompt: "خوش آمدید۔ یہ میچور وومن وائس ہے۔ آئیے ہر موضوع کو تسلی سے اور وضاحت کے ساتھ سمجھیں۔"
  }
];

export type SpeechSpeed = 'slow' | 'normal' | 'fast';

export interface VoiceConversationMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  voiceId?: VoiceId;
}
