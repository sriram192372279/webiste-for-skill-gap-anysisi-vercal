import { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Send, Bot, User, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import type { ChatMessage } from '../types';
import {
  saveMentorChatMessage,
  fetchMentorChatHistory,
  clearMentorChatHistory,
} from '../supabase/supabaseService';

// ─── Secure Backend API call (no client-side keys) ────────────────────────────

async function callMentorAPI(
  contents: { role: string; parts: { text: string }[] }[],
  systemPrompt: string
): Promise<string> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents, systemPrompt, model: 'gemini-1.5-flash' }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(errorData.error || `Server returned ${response.status}`);
  }

  const data = await response.json();
  if (!data.text) throw new Error('No response from AI service');
  return data.text;
}

// ─── Smart offline fallback responses ─────────────────────────────────────────

function getOfflineFallback(
  input: string,
  role: string,
  company: string,
  missingSkills: string[],
  atsScore: number | null
): string {
  const lower = input.toLowerCase();

  if (lower.includes('resume') || lower.includes('ats') || lower.includes('score')) {
    const scoreText = atsScore
      ? `Your current ATS score is **${atsScore}/100**.`
      : 'You haven\'t uploaded a resume yet.';
    return `**Resume & ATS Guidance (Offline Mode):**\n\n• ${scoreText}\n• Ensure you have clear section headers: Experience, Skills, Projects, Education.\n• Quantify achievements with numbers (e.g., "Reduced query time by 40%").\n• Start each bullet with strong action verbs: Built, Led, Designed, Optimized.\n• Avoid graphics, tables, or multi-column formats that confuse ATS parsers.\n\n⚠️ *AI Mentor is currently offline. For live AI responses, check your internet connection.*`;
  }

  if (lower.includes('skill') || lower.includes('gap') || lower.includes('learn')) {
    const gaps = missingSkills.slice(0, 3);
    return gaps.length > 0
      ? `**Skills Gap Summary (Offline Mode):**\n\n• Key gaps detected for **${role}**: ${gaps.join(', ')}.\n• Focus on **${gaps[0]}** first — allocate 2–3 hours daily for 4 weeks.\n• Use official documentation, YouTube tutorials, and build 1 small project.\n\n⚠️ *AI Mentor is currently offline. For live AI responses, check your internet connection.*`
      : `**Skills Development (Offline Mode):**\n\n• Your skills align well with the ${role} track.\n• Explore cloud certifications (AWS/Azure/GCP) or advanced system design to stand out.\n\n⚠️ *AI Mentor is currently offline. For live AI responses, check your internet connection.*`;
  }

  if (lower.includes('interview') || lower.includes('prep') || lower.includes('prepare')) {
    return `**Interview Preparation for ${role} at ${company} (Offline Mode):**\n\n1. **DSA:** Practice 150+ LeetCode problems (arrays, trees, graphs, DP).\n2. **System Design:** Study 10 common systems (URL shortener, chat app, Netflix).\n3. **Behavioral:** Prepare 10 STAR-format stories.\n4. **Company Research:** Read ${company}'s engineering blog, recent product launches, and leadership principles.\n\n⚠️ *AI Mentor is currently offline. For live AI responses, check your internet connection.*`;
  }

  if (lower.includes('salary') || lower.includes('pay') || lower.includes('ctc')) {
    return `**Salary Benchmarks for ${role} (Approximate, India 2025):**\n\n• Fresher (0-1yr): ₹4L–₹8L\n• Junior (1-3yr): ₹7L–₹15L\n• Mid-level (3-6yr): ₹14L–₹30L\n• Senior (6-10yr): ₹28L–₹60L\n• Top-tier companies (Google/Microsoft) pay 2-3× market rates.\n\n⚠️ *These are estimates. AI Mentor is currently offline — check connection for live advice.*`;
  }

  return `👋 I'm your **AI Career Mentor**.\n\nYour target: **${role}** at **${company}**.\n\nAsk me about:\n• Resume improvement & ATS optimization\n• Skill gap learning plans\n• Interview preparation strategies\n• Company-specific tips\n• Salary negotiation advice\n\n⚠️ *AI responses require an internet connection. Currently showing offline guidance.*`;
}

// ─── Build Gemini conversation history ────────────────────────────────────────

function buildGeminiContents(history: ChatMessage[], newUserText: string) {
  const contents: { role: string; parts: { text: string }[] }[] = [];
  for (const msg of history) {
    if (msg.id === '0') continue; // skip initial greeting
    contents.push({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    });
  }
  contents.push({ role: 'user', parts: [{ text: newUserText }] });
  return contents;
}

// ─── Local chat storage key ────────────────────────────────────────────────────

const buildChatStorageKey = (userId: string | undefined) =>
  userId ? `skillgap_chat_${userId}` : null;

// ─── Quick prompt suggestions ─────────────────────────────────────────────────

const QUICK_PROMPTS = [
  'How do I crack a FAANG interview?',
  'Resume improvement tips',
  'Best learning roadmap for my target role',
  'How to negotiate salary?',
  'Top system design topics to study',
  'What are the biggest skill gaps in my profile?',
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function MentorPage() {
  const { user, selectedRole, selectedCompany, skillGap, resumeScore } = useApp();

  const storageKey = buildChatStorageKey(user?.id);

  const loadSavedMessages = (): ChatMessage[] => {
    if (!storageKey) return defaultMessages();
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // corrupted, ignore
    }
    return defaultMessages();
  };

  const defaultMessages = (): ChatMessage[] => [
    {
      id: '0',
      role: 'assistant',
      content: `👋 Hi${user?.name ? ` **${user.name.split(' ')[0]}**` : ''}! I'm your **AI Career Mentor**, powered by Google Gemini.\n\nI can help you with:\n• Resume improvement & ATS scores\n• Skill gap analysis & learning roadmaps\n• Interview preparation strategies\n• Company research & culture insights\n• Salary benchmarks & negotiation tips\n\nWhat would you like to discuss today?`,
      timestamp: new Date().toISOString(),
    },
  ];

  const [messages, setMessages] = useState<ChatMessage[]>(loadSavedMessages);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [aiAvailable, setAiAvailable] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load chat history from Supabase PostgreSQL on mount / user change
  useEffect(() => {
    if (!user?.id) return;
    let isMounted = true;
    fetchMentorChatHistory(user.id).then(history => {
      if (!isMounted) return;
      if (history && history.length > 0) {
        setMessages(history.map(h => ({
          id: h.id || String(Date.now()),
          role: h.role,
          content: h.content,
          timestamp: h.timestamp || new Date().toISOString(),
        })));
      }
    }).catch(err => console.warn('[Supabase] Load mentor chat warning:', err));

    return () => { isMounted = false; };
  }, [user?.id]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  // Persist chat to localStorage (per user cache)
  useEffect(() => {
    if (storageKey && messages.length > 0) {
      try {
        // Keep only last 60 messages to avoid localStorage overflow
        const toSave = messages.slice(-60);
        localStorage.setItem(storageKey, JSON.stringify(toSave));
      } catch {
        // ignore storage errors (e.g. quota exceeded)
      }
    }
  }, [messages, storageKey]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || typing) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setTyping(true);
    setErrorMsg(null);

    // Persist user prompt to Supabase
    if (user?.id) {
      saveMentorChatMessage(user.id, 'user', text.trim())
        .catch(err => console.warn('[Supabase] Save mentor user message error:', err));
    }

    const role = selectedRole || 'Software Developer';
    const company = selectedCompany || 'Google';
    const missing = (skillGap?.missingSkills || []).map((s: any) =>
      typeof s === 'string' ? s : s?.name || ''
    ).filter(Boolean);
    const ats = resumeScore?.ats ?? null;

    const systemPrompt = `You are a professional, empathetic, and highly insightful AI Career Mentor specializing in Indian and global tech job markets.

Your user's career context:
- Target Role: ${role}
- Target Company: ${company}
- Skill Gaps: ${missing.length > 0 ? missing.join(', ') : 'None detected yet — user has not uploaded resume'}
- Resume ATS Score: ${ats !== null ? `${ats}/100` : 'Not yet analyzed'}

Guidelines:
- Give concise, actionable, personalized advice (max 3-4 paragraphs)
- Use markdown formatting with **bold** for key terms and • bullet points
- Reference their specific role, company, and skill gaps wherever relevant
- For salary figures, add "approximate" or "estimated" and recommend verifying via Glassdoor/Levels.fyi
- Never guarantee hiring outcomes or make overconfident claims
- If asked something outside career coaching, politely redirect`;

    try {
      const contents = buildGeminiContents(updatedMessages, text.trim());
      const replyContent = await callMentorAPI(contents, systemPrompt);

      setAiAvailable(true);
      const reply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: replyContent,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, reply]);

      // Persist AI mentor response to Supabase
      if (user?.id) {
        saveMentorChatMessage(user.id, 'assistant', replyContent)
          .catch(err => console.warn('[Supabase] Save mentor assistant message error:', err));
      }

    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Unknown error';
      console.warn('[MentorPage] AI call failed, using offline fallback:', errMsg);
      setAiAvailable(false);

      const fallback = getOfflineFallback(text, role, company, missing, ats);
      const reply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: fallback,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, reply]);

      // Persist fallback response to Supabase
      if (user?.id) {
        saveMentorChatMessage(user.id, 'assistant', fallback)
          .catch(err => console.warn('[Supabase] Save mentor assistant message error:', err));
      }
    } finally {
      setTyping(false);
    }
  }, [messages, typing, selectedRole, selectedCompany, skillGap, resumeScore, user?.id]);

  const clearChat = useCallback(() => {
    const fresh = defaultMessages();
    setMessages(fresh);
    if (storageKey) localStorage.removeItem(storageKey);
    if (user?.id) {
      clearMentorChatHistory(user.id)
        .catch(err => console.warn('[Supabase] Clear mentor chat error:', err));
    }
  }, [storageKey, user]);

  // Render message content with basic markdown support
  const renderContent = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line === '') return <div key={i} className="h-1.5" />;

      // Heading lines (##)
      if (line.startsWith('## ')) {
        const content = parseBold(line.slice(3));
        return <p key={i} className="text-sm font-bold text-white mb-1">{content}</p>;
      }

      // Bullet points
      const bulletMatch = line.match(/^[•\-*]\s+(.*)/);
      if (bulletMatch) {
        return (
          <p key={i} className="text-sm text-slate-300 flex items-start gap-2 mb-0.5">
            <span className="text-primary-400 mt-0.5 flex-shrink-0">•</span>
            <span>{parseBold(bulletMatch[1])}</span>
          </p>
        );
      }

      // Numbered list
      const numMatch = line.match(/^(\d+)\.\s+(.*)/);
      if (numMatch) {
        return (
          <p key={i} className="text-sm text-slate-300 flex items-start gap-2 mb-0.5">
            <span className="text-primary-400 font-bold flex-shrink-0 min-w-[14px]">{numMatch[1]}.</span>
            <span>{parseBold(numMatch[2])}</span>
          </p>
        );
      }

      return <p key={i} className="text-sm text-slate-300 leading-relaxed mb-1">{parseBold(line)}</p>;
    });
  };

  const parseBold = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-11rem)] min-h-[480px] animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="section-label w-fit mb-1">
            {aiAvailable ? (
              <><Wifi size={12} className="inline mr-1 text-green-400" /> GEMINI AI POWERED</>
            ) : (
              <><WifiOff size={12} className="inline mr-1 text-amber-400" /> OFFLINE MODE</>
            )}
          </div>
          <h2 className="text-2xl font-display font-bold text-white">AI Career Mentor</h2>
          <p className="text-slate-400 mt-0.5 text-sm">
            {aiAvailable
              ? 'Live AI career guidance — powered by Google Gemini (via secure server)'
              : 'Offline guidance mode — AI responses temporarily unavailable'}
          </p>
        </div>
        <button
          onClick={clearChat}
          title="Clear conversation history"
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-white px-3 py-2 rounded-xl border border-white/10 hover:border-white/20 transition-all"
        >
          <RefreshCw size={12} /> Clear Chat
        </button>
      </div>

      {/* Error banner */}
      {errorMsg && (
        <div className="mb-3 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
          {errorMsg}
        </div>
      )}

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4 pr-1" style={{ scrollbarWidth: 'thin' }}>
        {messages.map(msg => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${
              msg.role === 'assistant'
                ? 'bg-gradient-to-br from-primary-500 to-accent-500'
                : 'bg-gradient-to-br from-slate-600 to-slate-700'
            }`}>
              {msg.role === 'assistant'
                ? <Bot size={14} className="text-white" />
                : <User size={14} className="text-white" />}
            </div>
            <div
              className={`max-w-[82%] p-4 rounded-2xl ${msg.role === 'user' ? 'rounded-tr-sm' : 'rounded-tl-sm'}`}
              style={msg.role === 'assistant'
                ? { background: 'rgba(var(--theme-primary-rgb),0.07)', border: '1px solid rgba(var(--theme-primary-rgb),0.15)' }
                : { background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))', borderRadius: '16px 4px 16px 16px' }}
            >
              <div className="space-y-0.5">{renderContent(msg.content)}</div>
              <p className="text-[10px] text-slate-600 mt-2">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {typing && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br from-primary-500 to-accent-500">
              <Bot size={14} className="text-white" />
            </div>
            <div
              className="p-4 rounded-2xl rounded-tl-sm flex items-center gap-1.5"
              style={{ background: 'rgba(var(--theme-primary-rgb),0.07)', border: '1px solid rgba(var(--theme-primary-rgb),0.15)' }}
            >
              {[0, 1, 2].map(i => (
                <div key={i} className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
        {QUICK_PROMPTS.map(p => (
          <button
            key={p}
            onClick={() => sendMessage(p)}
            disabled={typing}
            className="flex-shrink-0 text-xs px-3 py-1.5 rounded-full text-primary-400 border border-primary-400/30 hover:bg-primary-400/10 transition-all whitespace-nowrap disabled:opacity-40"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input bar */}
      <div className="flex gap-3 mt-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
          placeholder={typing ? 'AI is responding...' : 'Ask me anything about your career...'}
          className="input-field flex-1"
          disabled={typing}
          maxLength={2000}
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || typing}
          className="w-11 h-11 rounded-xl flex items-center justify-center transition-all disabled:opacity-40"
          style={{ background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))' }}
        >
          <Send size={16} className="text-white" />
        </button>
      </div>
      <p className="text-[10px] text-slate-600 mt-1.5 text-right">
        Chat history is saved locally per session.
        {messages.length > 60 && ' (Older messages trimmed to save space.)'}
      </p>
    </div>
  );
}
