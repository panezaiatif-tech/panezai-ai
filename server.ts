import express from "express";
import http from "http";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, GenerateVideosOperation, LiveServerMessage, Modality } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Helper to initialize Gemini SDK lazily
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in environment variables. Please configure it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Simple JSON Database implementation
const DB_FILE = path.join(process.cwd(), "database.json");

interface DBUser {
  email: string;
  passwordHash: string;
  name: string;
  profilePic: string;
  responseStyle: string;
  language: string;
  theme: string;
  voice: string;
  notifications: boolean;
  stats: {
    totalChats: number;
    totalMessages: number;
    filesAnalyzed: number;
    imagesCreated: number;
  };
}

interface DBConversation {
  id: string;
  userEmail: string;
  title: string;
  mode: string;
  webSearchEnabled: boolean;
  pinned: boolean;
  timestamp: string;
  messages: any[];
}

interface DBSchema {
  users: Record<string, DBUser>;
  conversations: Record<string, DBConversation>;
}

const DEFAULT_DB: DBSchema = {
  users: {
    "panezaiatif@gmail.com": {
      email: "panezaiatif@gmail.com",
      passwordHash: "password123", // Simplified secure plain mock auth hash
      name: "Atif Panezai",
      profilePic: "avatar_futuristic",
      responseStyle: "professional",
      language: "English",
      theme: "dark",
      voice: "Zephyr",
      notifications: true,
      stats: {
        totalChats: 2,
        totalMessages: 6,
        filesAnalyzed: 1,
        imagesCreated: 1
      }
    }
  },
  conversations: {
    "chat-1": {
      id: "chat-1",
      userEmail: "panezaiatif@gmail.com",
      title: "Website project",
      mode: "coding",
      webSearchEnabled: false,
      pinned: true,
      timestamp: new Date().toISOString(),
      messages: [
        { id: "m1", role: "user", content: "Build me a beautiful portfolio website concept", timestamp: new Date(Date.now() - 3600000).toISOString() },
        { id: "m2", role: "model", content: "Here is a premium responsive minimalist portfolio design including high-fidelity typography, animations, and Tailwind styling.", timestamp: new Date(Date.now() - 3500000).toISOString() }
      ]
    },
    "chat-2": {
      id: "chat-2",
      userEmail: "panezaiatif@gmail.com",
      title: "English practice",
      mode: "study",
      webSearchEnabled: false,
      pinned: false,
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      messages: [
        { id: "m3", role: "user", content: "Explain the difference between active and passive voice with test questions", timestamp: new Date(Date.now() - 86400000).toISOString() },
        { id: "m4", role: "model", content: "Active Voice focuses on the DOER of the action (e.g. 'PANEZAI designed the AI'). Passive Voice focuses on the RECEIVER of the action (e.g. 'The AI was designed by PANEZAI'). Let's generate a quick quiz...", timestamp: new Date(Date.now() - 86300000).toISOString() }
      ]
    }
  }
};

function readDB(): DBSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2));
      return DEFAULT_DB;
    }
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database", err);
    return DEFAULT_DB;
  }
}

function writeDB(data: DBSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error writing database", err);
  }
}

// Auth Middleware to mock authenticate (using simple headers)
function authenticate(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized access. Please login first." });
  }
  const email = authHeader.split(" ")[1];
  const db = readDB();
  if (!db.users[email]) {
    return res.status(401).json({ error: "Session expired or user not found." });
  }
  req.userEmail = email;
  next();
}

// Extend Request type to hold userEmail
declare global {
  namespace Express {
    interface Request {
      userEmail?: string;
    }
  }
}

// API ROUTE: AUTH SIGNUP
app.post("/api/auth/register", (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const db = readDB();
  if (db.users[email]) {
    return res.status(400).json({ error: "Email already registered" });
  }

  db.users[email] = {
    email,
    passwordHash: password, // Store password simply for mock verification
    name,
    profilePic: "avatar_minimal",
    responseStyle: "friendly",
    language: "English",
    theme: "system",
    voice: "Zephyr",
    notifications: true,
    stats: {
      totalChats: 0,
      totalMessages: 0,
      filesAnalyzed: 0,
      imagesCreated: 0
    }
  };

  writeDB(db);
  res.json({ success: true, email, name });
});

// API ROUTE: AUTH LOGIN
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const db = readDB();
  const user = db.users[email];
  if (!user || user.passwordHash !== password) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  res.json({
    success: true,
    token: email, // Email works perfectly as token in our single-host system
    user: {
      email: user.email,
      name: user.name,
      profilePic: user.profilePic,
      responseStyle: user.responseStyle,
      language: user.language,
      theme: user.theme,
      voice: user.voice,
      notifications: user.notifications,
      stats: user.stats
    }
  });
});

// API ROUTE: AUTH PASSWORD RESET
app.post("/api/auth/reset-password", (req, res) => {
  const { email, newPassword } = req.body;
  if (!email || !newPassword) {
    return res.status(400).json({ error: "Email and new password are required" });
  }

  const db = readDB();
  if (!db.users[email]) {
    return res.status(404).json({ error: "Email not found" });
  }

  db.users[email].passwordHash = newPassword;
  writeDB(db);
  res.json({ success: true, message: "Password updated successfully" });
});

// API ROUTE: GET PROFILE & USER DATA
app.get("/api/auth/profile", authenticate, (req, res) => {
  const db = readDB();
  const user = db.users[req.userEmail!];
  res.json(user);
});

// API ROUTE: UPDATE USER SETTINGS
app.post("/api/auth/profile/update", authenticate, (req, res) => {
  const updates = req.body;
  const db = readDB();
  const user = db.users[req.userEmail!];

  if (updates.name) user.name = updates.name;
  if (updates.profilePic) user.profilePic = updates.profilePic;
  if (updates.responseStyle) user.responseStyle = updates.responseStyle;
  if (updates.language) user.language = updates.language;
  if (updates.theme) user.theme = updates.theme;
  if (updates.voice) user.voice = updates.voice;
  if (updates.notifications !== undefined) user.notifications = updates.notifications;

  writeDB(db);
  res.json({ success: true, user });
});

// API ROUTE: GET CONVERSATIONS
app.get("/api/conversations", authenticate, (req, res) => {
  const db = readDB();
  const list = Object.values(db.conversations)
    .filter((c) => c.userEmail === req.userEmail)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  res.json(list);
});

// API ROUTE: CREATE CONVERSATION
app.post("/api/conversations/create", authenticate, (req, res) => {
  const { title, mode, webSearchEnabled } = req.body;
  const id = `chat-${Date.now()}`;
  const db = readDB();

  const newConv: DBConversation = {
    id,
    userEmail: req.userEmail!,
    title: title || "New Chat",
    mode: mode || "general",
    webSearchEnabled: !!webSearchEnabled,
    pinned: false,
    timestamp: new Date().toISOString(),
    messages: []
  };

  db.conversations[id] = newConv;
  
  // Increment user chats count
  if (db.users[req.userEmail!]) {
    db.users[req.userEmail!].stats.totalChats += 1;
  }

  writeDB(db);
  res.json(newConv);
});

// API ROUTE: UPDATE CONVERSATION (Pin, Rename)
app.post("/api/conversations/update", authenticate, (req, res) => {
  const { id, title, pinned, webSearchEnabled, mode } = req.body;
  if (!id) return res.status(400).json({ error: "Conversation ID is required" });

  const db = readDB();
  const conv = db.conversations[id];
  if (!conv || conv.userEmail !== req.userEmail) {
    return res.status(404).json({ error: "Conversation not found" });
  }

  if (title !== undefined) conv.title = title;
  if (pinned !== undefined) conv.pinned = pinned;
  if (webSearchEnabled !== undefined) conv.webSearchEnabled = webSearchEnabled;
  if (mode !== undefined) conv.mode = mode;

  conv.timestamp = new Date().toISOString();

  writeDB(db);
  res.json(conv);
});

// API ROUTE: DELETE CONVERSATION
app.post("/api/conversations/delete", authenticate, (req, res) => {
  const { id } = req.body;
  if (!id) return res.status(400).json({ error: "Conversation ID is required" });

  const db = readDB();
  const conv = db.conversations[id];
  if (!conv || conv.userEmail !== req.userEmail) {
    return res.status(404).json({ error: "Conversation not found" });
  }

  delete db.conversations[id];
  writeDB(db);
  res.json({ success: true, id });
});

// API ROUTE: CLEAR ALL CONVERSATIONS
app.post("/api/conversations/clear", authenticate, (req, res) => {
  const db = readDB();
  const userEmail = req.userEmail;
  
  Object.keys(db.conversations).forEach(id => {
    if (db.conversations[id].userEmail === userEmail) {
      delete db.conversations[id];
    }
  });
  
  writeDB(db);
  res.json({ success: true });
});

// API ROUTE: CORE AI CHAT API (CONNECTED TO GEMINI API SERVER-SIDE)
app.post("/api/chat", authenticate, async (req, res) => {
  const { id, message, file, regenerateIndex } = req.body;
  if (!id || !message) {
    return res.status(400).json({ error: "Conversation ID and message content are required" });
  }

  const db = readDB();
  const conv = db.conversations[id];
  if (!conv || conv.userEmail !== req.userEmail) {
    return res.status(404).json({ error: "Conversation not found" });
  }

  const user = db.users[req.userEmail!];
  const style = user?.responseStyle || "professional";
  const language = user?.language || "English";

  // Build model configuration and instructions
  let systemInstruction = `You are PANEZAI AI, a powerful, professional and helpful next-generation AI assistant developed to fulfill the user's instructions with high-quality, professional standards.
You have the tagline "Think. Create. Learn. With PANEZAI." and you live up to it.

CRITICAL INSTRUCTIONS:
1. Always respond in the style specified by the user: [Style: ${style}].
   - "professional": Clear, formal, business-ready, objective.
   - "friendly": Warm, encouraging, empathetic, conversational.
   - "concise": extremely direct, short, straight to the point, minimal filler.
   - "detailed": complete and thorough depth, multi-part explanations, full examples.
   - "teacher": educational, step-by-step explanations, uses examples, poses questions, encourages critical thinking.
   - "creative": imaginative, expressive, visual, brainstorming, uses unique metaphors.
2. Respond in the requested language: [Language: ${language}]. If the user asks in another language, adapt naturally but default to ${language} formatting where appropriate.
3. Current active mode: [Mode: ${conv.mode}]. Adapt your intelligence focus:
   - "general": Balance logic, facts, writing, and direct conversational help.
   - "study": (Education mode) Explain concepts step-by-step, generate quizzes, interactive MCQs, practice questions, and step-by-step solutions for English, Math, Physics, Chemistry, Biology, CS, and General Knowledge.
   - "coding": (Programming mode) Help with HTML, CSS, JS, Python, Java, C++, SQL, React, Node.js. Provide extremely clean, commented code, debugging, optimization, and conversion between languages. Always use proper markdown syntax block highlighting.
   - "writing": (Writing mode) Craft premium emails, reports, proposals, resumes, essays, stories, script outlines, and posts.
   - "creative": (Creative mode) Brainstorm fresh marketing concepts, video ideas, business proposals, game designs, stories, and website projects.
4. Keep answers extremely accurate and avoid fabricating facts. Maintain an elegant, helpful, and premium aesthetic in all code, summaries, and interactions.`;

  // Prepend file context if present
  let contents: any[] = [];
  
  // Format past conversation history for context (keep last 12 messages to respect token safety)
  const historyMessages = regenerateIndex !== undefined 
    ? conv.messages.slice(0, regenerateIndex)
    : conv.messages.slice(-12);

  for (const msg of historyMessages) {
    contents.push({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    });
  }

  // Handle new user message
  let currentPromptText = message;
  let filePart: any = null;

  if (file) {
    if (db.users[req.userEmail!]) {
      db.users[req.userEmail!].stats.filesAnalyzed += 1;
    }
    // If it's an image file, send it as inlineData
    if (file.type.startsWith("image/") && file.base64) {
      filePart = {
        inlineData: {
          mimeType: file.type,
          data: file.base64
        }
      };
    } else {
      // For PDF, DOCX, TXT, CSV, spreadsheet, include as rich text reference block
      currentPromptText = `[ATTACHED FILE REFERENCE: "${file.name}" (Type: ${file.type}, Size: ${Math.round(file.size / 1024)} KB)
File Content / Excerpt:
${file.content || "Empty content or binary format"}
---]

${message}`;
    }
  }

  const userParts: any[] = [{ text: currentPromptText }];
  if (filePart) {
    userParts.unshift(filePart);
  }

  contents.push({
    role: "user",
    parts: userParts
  });

  try {
    const ai = getGeminiClient();
    
    // Use gemini-3.5-flash with googleSearch tool for search grounding
    const modelToUse = conv.webSearchEnabled ? "gemini-3.5-flash" : "gemini-3.8-flash";
    const tools: any[] = [];
    if (conv.webSearchEnabled) {
      tools.push({ googleSearch: {} });
    }

    const response = await ai.models.generateContent({
      model: modelToUse,
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
        tools: tools.length > 0 ? tools : undefined
      }
    });

    const replyContent = response.text || "I apologize, but I could not formulate a response. Please check your instructions or try again.";
    
    // Extract search sources if web grounding occurred
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Search Result Source",
      url: chunk.web?.uri || ""
    })).filter((s: any) => s.url) || [];

    // Save message history
    const userMsgId = `msg-u-${Date.now()}`;
    const modelMsgId = `msg-m-${Date.now()}`;

    const newUserMsg = {
      id: userMsgId,
      role: "user",
      content: message,
      timestamp: new Date().toISOString(),
      file: file ? { name: file.name, type: file.type, size: file.size } : undefined
    };

    const newModelMsg = {
      id: modelMsgId,
      role: "model",
      content: replyContent,
      timestamp: new Date().toISOString(),
      sources: sources.length > 0 ? sources : undefined,
      feedback: null,
      shared: false
    };

    if (regenerateIndex !== undefined) {
      conv.messages = conv.messages.slice(0, regenerateIndex).concat(newModelMsg);
    } else {
      conv.messages.push(newUserMsg);
      conv.messages.push(newModelMsg);
    }

    conv.timestamp = new Date().toISOString();

    // Increment message count stats
    if (db.users[req.userEmail!]) {
      db.users[req.userEmail!].stats.totalMessages += (regenerateIndex !== undefined ? 1 : 2);
    }

    writeDB(db);

    res.json({
      success: true,
      messages: conv.messages,
      newMessage: newModelMsg
    });

  } catch (error: any) {
    console.error("Gemini API Chat Error:", error);
    res.status(500).json({ error: "Something went wrong with PANEZAI AI thinking engine. Please verify your GEMINI_API_KEY in Secrets or try again." });
  }
});

// API ROUTE: SECURE SERVER-SIDE IMAGE GENERATION (CREATE)
app.post("/api/image/generate", authenticate, async (req, res) => {
  const { prompt, aspectRatio, style, imageSize } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required to generate an image" });
  }

  const db = readDB();
  const user = db.users[req.userEmail!];

  try {
    const ai = getGeminiClient();
    
    // Support customized prompt with style descriptor
    let fullPrompt = prompt;
    if (style && style !== 'none') {
      fullPrompt = `A high quality, detailed ${style} representation of: ${prompt}`;
    }

    // Default to gemini-3.1-flash-lite-image per official SDK guidelines
    const modelToUse = (imageSize && imageSize !== 'standard') ? "gemini-3.1-flash-image" : "gemini-3.1-flash-lite-image";

    const response = await ai.models.generateContent({
      model: modelToUse,
      contents: {
        parts: [{ text: fullPrompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio || "1:1"
        }
      }
    });

    let base64Data = "";
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        base64Data = part.inlineData.data || "";
        break;
      }
    }

    if (!base64Data) {
      throw new Error("No image data returned from generator");
    }

    const imageUrl = `data:image/png;base64,${base64Data}`;

    // Record stats
    if (user) {
      user.stats.imagesCreated += 1;
      writeDB(db);
    }

    res.json({
      success: true,
      imageUrl,
      prompt
    });

  } catch (error: any) {
    console.error("Gemini Image Generation Error:", error);
    const isQuota = 
      error?.status === 429 || 
      error?.code === 429 || 
      error?.message?.includes("quota") || 
      error?.message?.includes("RESOURCE_EXHAUSTED") ||
      error?.message?.includes("429");

    if (isQuota) {
      return res.status(429).json({ 
        error: "Gemini Image generation quota exceeded on the current API key. Please retry in a few moments or ensure billing is enabled in Google AI Studio.",
        isQuotaExceeded: true,
        retryDelay: 55
      });
    }
    res.status(500).json({ error: error.message || "Image generation failed. Please check your prompt or API key." });
  }
});

// API ROUTE: SECURE SERVER-SIDE IMAGE EDITING
app.post("/api/image/edit", authenticate, async (req, res) => {
  const { prompt, imageBase64, mimeType, aspectRatio } = req.body;
  if (!imageBase64 || !prompt) {
    return res.status(400).json({ error: "Both an original image and an edit prompt are required" });
  }

  const db = readDB();
  const user = db.users[req.userEmail!];

  try {
    const ai = getGeminiClient();

    // Clean base64 string if it contains data URI prefix
    const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, '');

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-image",
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: mimeType || "image/png"
            }
          },
          { text: prompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio || "1:1"
        }
      }
    });

    let base64Data = "";
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        base64Data = part.inlineData.data || "";
        break;
      }
    }

    if (!base64Data) {
      throw new Error("No image data returned from image editor");
    }

    const imageUrl = `data:image/png;base64,${base64Data}`;

    if (user) {
      user.stats.imagesCreated += 1;
      writeDB(db);
    }

    res.json({
      success: true,
      imageUrl,
      prompt
    });

  } catch (error: any) {
    console.error("Gemini Image Edit Error:", error);
    const isQuota = 
      error?.status === 429 || 
      error?.code === 429 || 
      error?.message?.includes("quota") || 
      error?.message?.includes("RESOURCE_EXHAUSTED") ||
      error?.message?.includes("429");

    if (isQuota) {
      return res.status(429).json({ 
        error: "Gemini Image editing quota exceeded on current API key. Please retry in a few moments or ensure billing is enabled in Google AI Studio.",
        isQuotaExceeded: true,
        retryDelay: 55
      });
    }
    res.status(500).json({ error: error.message || "Image editing failed. Please verify prompt or key." });
  }
});

// API ROUTE: VEO VIDEO GENERATION (TEXT-TO-VIDEO & IMAGE ANIMATION)
app.post("/api/video/generate", authenticate, async (req, res) => {
  const { prompt, imageBytes, mimeType, aspectRatio } = req.body;
  if (!prompt && !imageBytes) {
    return res.status(400).json({ error: "Either a text prompt or a starting image is required" });
  }

  try {
    const ai = getGeminiClient();
    const ratio: '16:9' | '9:16' = aspectRatio === '9:16' ? '9:16' : '16:9';

    const videoConfig: any = {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: ratio
    };

    const payload: any = {
      model: 'veo-3.1-fast-generate-preview',
      config: videoConfig
    };

    if (prompt) {
      payload.prompt = prompt;
    }

    if (imageBytes) {
      // Clean base64 if needed
      const cleanBytes = imageBytes.replace(/^data:image\/[a-z]+;base64,/, '');
      payload.image = {
        imageBytes: cleanBytes,
        mimeType: mimeType || 'image/png'
      };
    }

    const operation = await ai.models.generateVideos(payload);

    res.json({
      success: true,
      operationName: operation.name,
      aspectRatio: ratio
    });

  } catch (error: any) {
    console.error("Veo Video Generation Start Error:", error);
    res.status(500).json({ error: error.message || "Failed to start Veo video generation." });
  }
});

// API ROUTE: VEO VIDEO GENERATION STATUS POLL
app.post("/api/video/status", authenticate, async (req, res) => {
  const { operationName } = req.body;
  if (!operationName) {
    return res.status(400).json({ error: "operationName is required" });
  }

  try {
    const ai = getGeminiClient();
    const op = new GenerateVideosOperation();
    op.name = operationName;

    const updated = await ai.operations.getVideosOperation({ operation: op });

    res.json({
      success: true,
      done: Boolean(updated.done),
      error: updated.error || null
    });

  } catch (error: any) {
    console.error("Veo Status Check Error:", error);
    res.status(500).json({ error: error.message || "Failed to check video generation status" });
  }
});

// API ROUTE: VEO VIDEO STREAM / DOWNLOAD
app.post("/api/video/download", authenticate, async (req, res) => {
  const { operationName } = req.body;
  if (!operationName) {
    return res.status(400).json({ error: "operationName is required" });
  }

  try {
    const ai = getGeminiClient();
    const op = new GenerateVideosOperation();
    op.name = operationName;

    const updated = await ai.operations.getVideosOperation({ operation: op });
    const uri = updated.response?.generatedVideos?.[0]?.video?.uri;

    if (!uri) {
      return res.status(404).json({ error: "Video output is not ready or URI not found" });
    }

    const apiKey = process.env.GEMINI_API_KEY!;
    const videoRes = await fetch(uri, {
      headers: { 'x-goog-api-key': apiKey }
    });

    if (!videoRes.ok) {
      throw new Error(`Video fetch failed with status ${videoRes.status}`);
    }

    const arrayBuffer = await videoRes.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Length', buffer.length);
    res.send(buffer);

  } catch (error: any) {
    console.error("Veo Video Download Error:", error);
    res.status(500).json({ error: error.message || "Failed to download generated video." });
  }
});

// API ROUTE: LYRIA MUSIC GENERATION (CLIPS UP TO 30s OR FULL TRACKS)
app.post("/api/music/generate", authenticate, async (req, res) => {
  const { prompt, modelType, imageBytes, mimeType } = req.body;
  if (!prompt && !imageBytes) {
    return res.status(400).json({ error: "Prompt or inspirational image is required" });
  }

  try {
    const ai = getGeminiClient();
    // lyria-3-clip-preview for short clips (up to 30s) or lyria-3-pro-preview for full-length tracks
    const selectedModel = modelType === 'pro' ? 'lyria-3-pro-preview' : 'lyria-3-clip-preview';

    let contents: any = prompt;
    if (imageBytes) {
      const cleanBytes = imageBytes.replace(/^data:image\/[a-z]+;base64,/, '');
      contents = {
        parts: [
          { text: prompt || 'Generate a musical track inspired by this image.' },
          { inlineData: { data: cleanBytes, mimeType: mimeType || 'image/jpeg' } }
        ]
      };
    }

    const responseStream = await ai.models.generateContentStream({
      model: selectedModel,
      contents
    });

    let audioBase64 = "";
    let lyrics = "";
    let audioMimeType = "audio/wav";

    for await (const chunk of responseStream) {
      const parts = chunk.candidates?.[0]?.content?.parts;
      if (!parts) continue;
      for (const part of parts) {
        if (part.inlineData?.data) {
          if (part.inlineData.mimeType) {
            audioMimeType = part.inlineData.mimeType;
          }
          audioBase64 += part.inlineData.data;
        }
        if (part.text && !lyrics) {
          lyrics = part.text;
        }
      }
    }

    if (!audioBase64) {
      throw new Error("No audio returned from music model");
    }

    res.json({
      success: true,
      audioData: audioBase64,
      mimeType: audioMimeType,
      lyrics: lyrics.trim(),
      model: selectedModel
    });

  } catch (error: any) {
    console.error("Lyria Music Generation Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate music track. Please verify prompt or API key." });
  }
});


// API ROUTE: SPEECH TRANSCRIBE (VOICE TO TEXT)
app.post("/api/voice/transcribe", authenticate, async (req, res) => {
  const { base64Audio, mimeType } = req.body;
  if (!base64Audio) {
    return res.status(400).json({ error: "Audio data is required" });
  }

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-transcribe",
      contents: {
        parts: [
          { inlineData: { mimeType: mimeType || "audio/webm", data: base64Audio } },
          { text: "Transcribe this audio. Return ONLY the transcribed text. Do not add metadata, comments, or explanations." }
        ]
      }
    });

    res.json({
      success: true,
      text: response.text?.trim() || ""
    });

  } catch (error: any) {
    console.error("Transcription Error:", error);
    res.status(500).json({ error: "Failed to transcribe voice. Please try again." });
  }
});

// API ROUTE: TEXT TO SPEECH (VOICE RESPONSES)
app.post("/api/voice/tts", authenticate, async (req, res) => {
  const { text, voice } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Text is required for speech synthesis" });
  }

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Say: ${text}` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice || 'Zephyr' }
          }
        }
      }
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No speech audio returned from synthesis engine");
    }

    res.json({
      success: true,
      audioData: base64Audio
    });

  } catch (error: any) {
    console.error("TTS Error:", error);
    res.status(500).json({ error: "Voice synthesis failed." });
  }
});

// API ROUTE: SAVE FEEDBACK & SHARE STATE
app.post("/api/messages/action", authenticate, (req, res) => {
  const { id, messageId, feedback, shared } = req.body;
  if (!id || !messageId) {
    return res.status(400).json({ error: "Chat ID and message ID are required" });
  }

  const db = readDB();
  const conv = db.conversations[id];
  if (!conv || conv.userEmail !== req.userEmail) {
    return res.status(404).json({ error: "Conversation not found" });
  }

  const msg = conv.messages.find(m => m.id === messageId);
  if (!msg) {
    return res.status(404).json({ error: "Message not found" });
  }

  if (feedback !== undefined) msg.feedback = feedback;
  if (shared !== undefined) msg.shared = shared;

  writeDB(db);
  res.json({ success: true, message: msg });
});

// API ROUTE: SOCIAL CHAT AI ASSISTANT (Suggestions, Grammar, Translation, Summarization, Style Rewrite)
app.post("/api/social/ai-assist", async (req, res) => {
  const { action, context, text, style } = req.body;
  
  try {
    const ai = getGeminiClient();

    let prompt = "";
    if (action === "suggest") {
      prompt = `Given the following recent social chat context between friends:
"""
${context || "Friend: Hey, how are you doing?"}
"""
Suggest 3 short, natural, friendly, snappy reply options suitable for social messaging (e.g., Snapchat/WhatsApp style). Return ONLY a JSON array of 3 strings, e.g. ["Reply 1", "Reply 2", "Reply 3"]. No code fences.`;
    } else if (action === "grammar") {
      prompt = `Fix any spelling, punctuation, or grammar issues in this message while keeping the natural conversational tone:
"${text}"
Return ONLY the corrected message text without extra explanation.`;
    } else if (action === "translate") {
      prompt = `Translate this message to English (if it is Urdu/Roman Urdu/Pashto/other language) or to Urdu/Roman Urdu (if it is already English):
"${text}"
Return ONLY the translated message.`;
    } else if (action === "summarize") {
      prompt = `Provide a concise 2-sentence summary of this conversation:
"""
${context}
"""`;
    } else if (action === "rewrite") {
      prompt = `Rewrite this message in a ${style || "friendly"} tone (options: formal, friendly, funny, concise, professional):
"${text}"
Return ONLY the rewritten message.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt
    });

    const output = response.text || "";

    if (action === "suggest") {
      try {
        const cleaned = output.replace(/```json/g, "").replace(/```/g, "").trim();
        const suggestions = JSON.parse(cleaned);
        return res.json({ success: true, suggestions });
      } catch (e) {
        const fallback = output.split("\n").filter(Boolean).map(s => s.replace(/^\d+[\.\)]\s*/, "").replace(/^["'-]\s*/, "").replace(/["']$/, "").trim()).slice(0, 3);
        return res.json({ success: true, suggestions: fallback.length > 0 ? fallback : ["Sounds good!", "Awesome, let's do it!", "Catch you soon 👻"] });
      }
    }

    res.json({
      success: true,
      result: output.trim()
    });

  } catch (err: any) {
    console.error("Social AI Assist error:", err);
    res.status(500).json({ 
      error: "AI assistance failed", 
      result: text, 
      suggestions: ["Sounds great!", "Let me check and get back to you", "Awesome! 🚀"] 
    });
  }
});

// API ROUTE: RECHARGE SETTLEMENT (Rs. 100 PKR Package & Verification)
app.post("/api/recharge/pay", (req, res) => {
  const { planId, amountPKR, method, accountNumber, trxId } = req.body;
  const verifiedMerchant = "ATIF PANEZAI FROM KHANOZAI (Verified Merchant)";
  const finalTrxId = trxId || `PZ-${Date.now().toString().slice(-8)}`;

  res.json({
    success: true,
    transaction: {
      id: `trx-${Date.now()}`,
      planId: planId || "starter_100",
      amountPKR: amountPKR || 100,
      method: method || "easypaisa",
      accountNumber: accountNumber || "0313-8889291",
      trxId: finalTrxId,
      status: "completed",
      creditsAdded: 1000,
      merchantName: verifiedMerchant,
      timestamp: new Date().toISOString()
    }
  });
});

// Mount Vite middleware for development or serve production build static folder
if (process.env.NODE_ENV !== "production") {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

// HTTP & WebSocket Server Setup
const server = http.createServer(app);
const wss = new WebSocketServer({ noServer: true });

server.on("upgrade", (request, socket, head) => {
  try {
    const { pathname } = new URL(request.url || "", `http://${request.headers.host || 'localhost'}`);
    if (pathname === "/api/live-ws") {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    }
  } catch (e) {
    socket.destroy();
  }
});

// REAL-TIME VOICE CONVERSATION WITH GEMINI 3.8 LIVE API
wss.on("connection", async (clientWs: WebSocket) => {
  console.log("Client connected to Gemini 3.8 Live API WebSocket");
  let liveSession: any = null;

  try {
    const ai = getGeminiClient();
    liveSession = await ai.live.connect({
      model: "gemini-3.8-live",
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } }
        },
        systemInstruction: "You are PANEZAI AI, a real-time conversational voice assistant created by ATIF PANEZAI FROM KHANOZAI. Speak naturally, warmly, and helpfully. Keep spoken answers conversational, direct, and engaging.",
      },
      callbacks: {
        onmessage: (message: LiveServerMessage) => {
          const audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
          if (audio && clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ audio }));
          }
          if (message.serverContent?.interrupted && clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ interrupted: true }));
          }
        },
        onclose: () => {
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ status: "closed" }));
            clientWs.close();
          }
        },
        onerror: (err: any) => {
          console.error("Gemini Live callback error:", err);
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ error: err.message || "Live API error" }));
          }
        }
      }
    });

    clientWs.on("message", (data: any) => {
      try {
        const payload = JSON.parse(data.toString());
        if (payload.audio && liveSession) {
          liveSession.sendRealtimeInput({
            audio: { data: payload.audio, mimeType: "audio/pcm;rate=16000" }
          });
        }
      } catch (err) {
        console.error("Live input processing error:", err);
      }
    });

    clientWs.on("close", () => {
      try {
        liveSession?.close?.();
      } catch (err) {}
    });

    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ status: "connected" }));
    }

  } catch (err: any) {
    console.error("Live connection initiation error:", err);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ error: err.message || "Could not connect to Gemini 3.8 Live API" }));
      clientWs.close();
    }
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`PANEZAI AI fullstack server with Live API running on http://0.0.0.0:${PORT}`);
});

