import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BotMessageSquare,
  Send,
  User,
  Sprout,
  ExternalLink,
} from 'lucide-react';
import { useTranslation } from '../locales';
import { api } from '../services/api';
import { ChatResponse, ChatMessageItem } from '../types';
import { PageBanner } from '../components/ui/PageBanner';
import { BotanicalShaderCanvas } from '../components/shaders/BotanicalShaderCanvas';

export const ChatbotPage: React.FC = () => {
  const { t, language } = useTranslation();

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessageItem[]>([
  {
  role: 'assistant',
  message_text:
  'Hello! I am your First Farmer Agriculture Assistant. Ask me about crop requirements, cultivation steps, pest control, harvesting maturity, or value-added processing.',
  related_links: [
  { title: 'Explore Crops', url: '/crops' },
  { title: 'Crop Recommendation', url: '/recommendations' },
  ],
  source_attribution: 'First Farmer Knowledge Base',
  },
  ]);
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string>('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
  messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
  scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
  const query = textToSend || input;
  if (!query.trim()) return;

  const userMsg: ChatMessageItem = {
  role: 'user',
  message_text: query.trim(),
  };

  setMessages((prev) => [...prev, userMsg]);
  setInput('');
  setLoading(true);

  try {
  const res = await api.post<ChatResponse>('/chat', {
  message: query.trim(),
  conversation_id: conversationId || undefined,
  language: language,
  });

  if (res.conversation_id && !conversationId) {
  setConversationId(res.conversation_id);
  }

  const botMsg: ChatMessageItem = {
  role: 'assistant',
  message_text: res.reply,
  related_links: res.related_links,
  source_attribution: res.source_attribution,
  };

  setMessages((prev) => [...prev, botMsg]);
  } catch (err: any) {
  setMessages((prev) => [
  ...prev,
  {
  role: 'assistant',
  message_text: 'Sorry, I encountered an issue contacting the knowledge base. Please try again.',
  },
  ]);
  } finally {
  setLoading(false);
  }
  };

  const quickPrompts = [
  'How to cultivate Rice?',
  'Early blight in Tomato',
  'Value-added products from Banana',
  'Recommend crops for black soil',
  'How does high humidity affect crops?',
  ];

  return (
  <div className="space-y-6 pb-8 max-w-4xl mx-auto">
  <PageBanner
  badge="Agricultural Guidance Assistant"
  title={t.chatbot}
  description="Instant answers grounded in verified agronomy, ICAR bulletins, and state agricultural university recommendations."
  icon={BotMessageSquare}
  preset="canopy"
  />

  {/* Chat Container */}
  <div className="glass-surface rounded-3xl overflow-hidden flex flex-col h-[600px] shadow-botanical-lg">
  {/* Top Shader Chat Bar */}
  <div className="relative px-6 py-3.5 text-white flex items-center justify-between text-xs font-semibold overflow-hidden">
  <div className="absolute inset-0">
  <BotanicalShaderCanvas preset="aurora" intensity={0.95} interactive={false} />
  </div>
  <div className="absolute inset-0 bg-black/30 pointer-events-none" />
  <div className="relative z-10 flex items-center space-x-2.5">
  <span className="w-2.5 h-2.5 rounded-full bg-canopy-300 animate-pulse shadow-glow-emerald" />
  <span className="font-extrabold tracking-wide">Knowledge Base Online</span>
  </div>
  <span className="relative z-10 text-[11px] text-harvest-200 font-bold">
  Grounded in verified agronomy records
  </span>
  </div>

  {/* Messages Stream */}
  <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-white/55">
  {messages.map((m, idx) => (
  <div
  key={idx}
  className={`flex items-start space-x-3 ${
  m.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
  }`}
  >
  <div
  className={`w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 text-white font-bold text-xs shadow-sm ${
  m.role === 'user'
  ? 'bg-gradient-to-br from-harvest-500 to-terracotta-500'
  : 'bg-gradient-to-br from-canopy-700 to-monsoon-500'
  }`}
  >
  {m.role === 'user' ? <User className="w-4 h-4" /> : <Sprout className="w-4 h-4 text-harvest-200" />}
  </div>

  <div
  className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed shadow-xs ${
  m.role === 'user'
  ? 'bg-gradient-to-br from-canopy-700 to-monsoon-600 text-white'
  : 'bg-white/95 text-agri-text border border-agri-border'
  }`}
  >
  <div className="whitespace-pre-wrap">{m.message_text}</div>

  {m.related_links && m.related_links.length > 0 && (
  <div className="mt-3 pt-2.5 border-t border-agri-border/70 flex flex-wrap gap-2">
  <span className="text-[10px] font-extrabold text-agri-muted block w-full">
  Related Library Links:
  </span>
  {m.related_links.map((link, lidx) => (
  <Link
  key={lidx}
  to={link.url}
  className="inline-flex items-center space-x-1 px-2.5 py-1 bg-canopy-50 border border-canopy-200 rounded-lg text-canopy-800 hover:bg-canopy-100 font-bold text-[11px] transition-colors"
  >
  <span>{link.title}</span>
  <ExternalLink className="w-3 h-3" />
  </Link>
  ))}
  </div>
  )}

  {m.source_attribution && (
  <div className="mt-2 text-[10px] text-agri-muted/80 italic">
  Source: {m.source_attribution}
  </div>
  )}
  </div>
  </div>
  ))}

  {loading && (
  <div className="flex items-start space-x-3">
  <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-canopy-700 to-monsoon-500 text-white flex items-center justify-center flex-shrink-0">
  <Sprout className="w-4 h-4 animate-spin" />
  </div>
  <div className="p-4 rounded-2xl bg-white border border-agri-border text-xs text-agri-muted flex items-center space-x-2">
  <div className="w-2 h-2 rounded-full bg-canopy-600 animate-bounce" />
  <div className="w-2 h-2 rounded-full bg-monsoon-500 animate-bounce [animation-delay:0.2s]" />
  <div className="w-2 h-2 rounded-full bg-harvest-500 animate-bounce [animation-delay:0.4s]" />
  <span className="ml-1 font-medium">Consulting agricultural knowledge base...</span>
  </div>
  </div>
  )}

  <div ref={messagesEndRef} />
  </div>

  {/* Quick prompt chips */}
  <div className="px-6 py-2.5 bg-canopy-50/85 border-t border-agri-border flex items-center space-x-2 overflow-x-auto text-[11px]">
  <span className="font-extrabold text-canopy-800 whitespace-nowrap">Suggested:</span>
  {quickPrompts.map((q, idx) => (
  <button
  key={idx}
  onClick={() => handleSend(q)}
  className="px-3 py-1 rounded-full bg-white border border-canopy-200 text-canopy-800 font-semibold hover:bg-canopy-600 hover:text-white whitespace-nowrap transition-colors shadow-xs"
  >
  {q}
  </button>
  ))}
  </div>

  {/* Input Bar */}
  <div className="p-4 bg-white/90 border-t border-agri-border">
  <form
  onSubmit={(e) => {
  e.preventDefault();
  handleSend();
  }}
  className="flex items-center space-x-2.5"
  >
  <input
  type="text"
  value={input}
  onChange={(e) => setInput(e.target.value)}
  placeholder={t.askQuestion}
  className="agri-input flex-1 py-3 rounded-2xl"
  />
  <button
  type="submit"
  disabled={loading || !input.trim()}
  className="p-3.5 btn-canopy rounded-2xl disabled:opacity-40"
  aria-label="Send message"
  >
  <Send className="w-5 h-5" />
  </button>
  </form>
  </div>
  </div>
  </div>
  );
};
