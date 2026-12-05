import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Send, 
  User as UserIcon, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  RefreshCw,
  HelpCircle
} from 'lucide-react';
import { api } from '../services/api';
import { ChatMessage } from '../types';
import { Breadcrumbs } from '../components/Breadcrumbs';

const EXAMPLE_QUERIES = [
  'Where did my money go this month?',
  'How much did I spend on shopping?',
  'Can I save ₹5,000 next month?',
  'Am I spending more than last month?',
  'What subscriptions am I paying for?',
  'Can I afford a phone worth ₹30,000?'
];

export const ChatbotPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init_1',
      sender: 'bot',
      text: "Hello! I am your SYNORA AI Financial Assistant. I can analyze your spending trends, verify budget headroom, calculate affordability for upcoming purchases, and audit your subscriptions.\n\nAsk me anything or tap one of the suggested prompts below!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const q = (textToSend || input).trim();
    if (!q || loading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(2, 9),
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await api.chatQuery(q);
      const botMsg: ChatMessage = {
        id: Math.random().toString(36).substring(2, 9),
        sender: 'bot',
        text: res.response,
        intent: res.intent,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err: any) {
      const errMsg: ChatMessage = {
        id: Math.random().toString(36).substring(2, 9),
        sender: 'bot',
        text: "I encountered an error querying your financial records. Please ensure the backend is connected and try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto flex flex-col h-[calc(100vh-5rem)]">
      <Breadcrumbs />

      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <Bot className="w-7 h-7 text-[#A7F432]" />
            <span>AI Finance Chatbot</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Private, on-demand financial queries backed by zero-exposure function calling.
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] text-xs text-gray-500 dark:text-gray-400 font-medium">
          <ShieldCheck className="w-4 h-4 text-[#A7F432]" />
          <span>Zero PII Sent to LLMs</span>
        </div>
      </div>

      {/* Chat Container */}
      <div className="flex-1 min-h-0 bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl shadow-sm flex flex-col overflow-hidden">
        
        {/* Messages list */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map(m => (
            <div
              key={m.id}
              className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                m.sender === 'user'
                  ? 'bg-[#A7F432] text-[#0F1F16] font-bold text-xs'
                  : 'bg-[#0F1F16] text-[#A7F432] border border-[#234431]'
              }`}>
                {m.sender === 'user' ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className={`max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-[#0F1F16] text-white border border-[#234431]'
                  : 'bg-gray-50 dark:bg-[#0F1F16] text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-[#234431]'
              }`}>
                {/* Formatted multi-line text */}
                <div className="whitespace-pre-line space-y-1">
                  {m.text}
                </div>
                <div className="text-[10px] text-gray-400 mt-2 text-right">
                  {m.timestamp}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#0F1F16] text-[#A7F432] border border-[#234431] flex items-center justify-center">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-100 dark:border-[#234431] text-xs text-gray-400 animate-pulse">
                Analyzing your accounts & calculating safe limits...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Chips */}
        <div className="p-3 bg-gray-50/70 dark:bg-[#0F1F16]/50 border-t border-gray-100 dark:border-[#234431] overflow-x-auto flex items-center gap-2 no-scrollbar">
          {EXAMPLE_QUERIES.map(q => (
            <button
              key={q}
              onClick={() => handleSend(q)}
              disabled={loading}
              className="px-3 py-1.5 rounded-full bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] text-[11px] font-semibold text-gray-700 dark:text-gray-300 hover:border-[#A7F432] hover:text-[#0F1F16] dark:hover:text-[#A7F432] transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-white dark:bg-[#162C20] border-t border-gray-100 dark:border-[#234431]">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask SYNORA AI: 'How much did I spend on food this month?'"
              disabled={loading}
              className="flex-1 px-4 py-3 rounded-2xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-3 rounded-2xl bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] disabled:opacity-50 transition-all shadow-md shadow-[#A7F432]/10 shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
