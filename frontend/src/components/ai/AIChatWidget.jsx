import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  Maximize2,
  RotateCcw,
  ArrowRight,
  ShieldCheck,
  Copy,
  Check,
  MessageSquare,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import {
  AI_PROBLEM_PROMPTS,
  FormattedAiText,
  createWelcomeMessage,
} from './aiChatUtils';

export const AIChatWidget = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => [createWelcomeMessage()]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  // Hide floating popup when user is already on the full AI Copilot chatboard
  if (location.pathname === '/ai-assistant') {
    return null;
  }

  const handleCopy = async (text, index) => {
    if (!text) return;
    try {
      await navigator?.clipboard?.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSendMessage = async (textToSend) => {
    const query = (textToSend ?? inputQuery).trim();
    if (!query || isLoading) return;

    const userMsg = {
      role: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputQuery('');
    setIsLoading(true);

    try {
      const res = await api.post('/ai/chat', { message: query });
      if (res.data?.success) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: res.data.reply,
            data: res.data.data,
            action: res.data.action || null,
            verifiedFacts: res.data.verifiedFacts,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Service Notice: ${getErrorMessage(err)}`,
          isError: true,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleActionClick = (action) => {
    if (!action) return;
    if (action.query) {
      handleSendMessage(action.query);
    } else if (action.path) {
      setIsOpen(false);
      navigate(action.path);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {isOpen ? (
        <div className="w-[340px] sm:w-[400px] h-[540px] max-h-[82vh] bg-[#0D274D] border border-[#1E4578] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#F7FAFF]">
          {/* Header */}
          <div className="px-4 py-3 bg-[#0B1F3A] border-b border-[#1E4578] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#D62839] flex items-center justify-center text-white shadow-glow-red flex-shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#F7FAFF] truncate">CoinCraft AI Helpdesk</h3>
                <p className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Live Account Troubleshooter
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMessages([createWelcomeMessage()])}
                className="p-1.5 rounded-lg text-[#94B4DB] hover:text-white hover:bg-[#12325E] transition-colors"
                title="Reset Conversation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  navigate('/ai-assistant');
                }}
                className="p-1.5 rounded-lg text-[#94B4DB] hover:text-white hover:bg-[#12325E] transition-colors"
                title="Open Full AI Chatboard"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-[#94B4DB] hover:text-white hover:bg-[#12325E] transition-colors"
                title="Close Assistant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Troubleshooting Chips */}
          <div className="px-3 py-2 bg-[#081526]/70 border-b border-[#1E4578] flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {AI_PROBLEM_PROMPTS.slice(0, 4).map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(item.query)}
                className="flex-shrink-0 text-[11px] px-2.5 py-1 rounded-lg bg-[#0D274D] border border-[#1E4578] text-[#94B4DB] hover:text-white hover:border-[#D62839] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3">
            {messages.map((msg, index) => {
              const isUser = msg.role === 'user';
              return (
                <div key={index} className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}>
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-white ${
                      isUser ? 'bg-[#D62839]' : 'bg-[#12325E] border border-[#1E4578]'
                    }`}
                  >
                    {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5 text-[#D62839]" />}
                  </div>

                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      isUser
                        ? 'bg-[#D62839] text-white rounded-tr-none'
                        : 'bg-[#081526] text-[#F7FAFF] border border-[#1E4578] rounded-tl-none'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-line">{msg.text}</p>
                    ) : (
                      <FormattedAiText text={msg.text} />
                    )}

                    {!isUser && msg.action && (
                      <button
                        type="button"
                        onClick={() => handleActionClick(msg.action)}
                        className="mt-2.5 w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#12325E] hover:bg-[#194580] border border-[#1E4578] text-[11px] font-bold text-[#F7FAFF] transition-colors cursor-pointer"
                      >
                        <span>{msg.action.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#D62839]" />
                      </button>
                    )}

                    <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-[#94B4DB]/80 pt-1 border-t border-white/10">
                      <div className="flex items-center gap-2">
                        <span>{msg.time}</span>
                        {!isUser && (
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.text, index)}
                            className="inline-flex items-center gap-1 hover:text-white transition-colors"
                          >
                            {copiedIndex === index ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        )}
                      </div>
                      {msg.verifiedFacts && (
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <ShieldCheck className="w-3 h-3" /> Verified
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#12325E] border border-[#1E4578] flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-[#D62839]" />
                </div>
                <div className="bg-[#081526] border border-[#1E4578] rounded-2xl rounded-tl-none px-3.5 py-2 text-[11px] text-[#94B4DB] flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D62839] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D62839] animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D62839] animate-bounce [animation-delay:0.4s]" />
                  <span>Checking your account...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-[#081526] border-t border-[#1E4578] flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask any issue (e.g. account frozen, balance)..."
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              disabled={isLoading}
              className="flex-1 bg-[#0D274D] border border-[#1E4578] rounded-xl px-3 py-2 text-xs text-[#F7FAFF] placeholder-[#628CBF] focus:outline-none focus:border-[#D62839]"
            />
            <button
              type="submit"
              disabled={isLoading || !inputQuery.trim()}
              className="p-2.5 rounded-xl bg-[#D62839] hover:bg-[#BA1E2E] text-white disabled:opacity-50 transition-colors cursor-pointer"
              title="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#D62839] hover:bg-[#BA1E2E] text-white shadow-glow-red border border-white/15 transition-all cursor-pointer"
          title="Ask CoinCraft AI Support"
        >
          <MessageSquare className="w-5 h-5" />
          <span className="text-xs font-bold tracking-wide">AI Help</span>
        </button>
      )}
    </div>
  );
};

export default AIChatWidget;
