import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Send,
  Bot,
  User,
  ShieldCheck,
  TrendingUp,
  Target,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  Copy,
  Check,
  LifeBuoy,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import {
  AI_PROBLEM_PROMPTS,
  AI_FINANCE_PROMPTS,
  FormattedAiText,
  createWelcomeMessage,
} from '../../components/ai/aiChatUtils';

export const AIAssistantPage = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState(() => [createWelcomeMessage()]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const chatScrollRef = useRef(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleCopy = async (text, index) => {
    if (!text) return;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy response:', err);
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
          text: `Service Advisory: ${getErrorMessage(err)}`,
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
      navigate(action.path);
    }
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto select-text">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#0B1F3A] to-[#0D274D] border border-[#1E4578] shadow-panel">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D62839]/15 border border-[#D62839]/30 text-xs font-semibold text-[#D62839] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CoinCraft AI Copilot</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#F7FAFF] tracking-tight">
            AI Customer Support & Banking Chatboard
          </h2>
          <p className="text-xs sm:text-sm text-[#94B4DB] mt-1">
            Ask any banking problem, error fix, balance check, or spending question — powered by live verified account diagnostics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/analytics')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-[#081526] border border-[#1E4578] text-[#94B4DB] hover:text-white hover:border-[#D62839] transition-colors cursor-pointer"
          >
            <TrendingUp className="w-3.5 h-3.5 text-[#D62839]" />
            <span>Expense Analytics</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/savings')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-[#081526] border border-[#1E4578] text-[#94B4DB] hover:text-white hover:border-[#D62839] transition-colors cursor-pointer"
          >
            <Target className="w-3.5 h-3.5 text-emerald-400" />
            <span>Smart Savings</span>
          </button>
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#10B981] bg-[#10B981]/15 px-3 py-2 rounded-xl border border-[#10B981]/30">
            <ShieldCheck className="w-4 h-4" />
            <span>Verified Ledger AI</span>
          </div>
        </div>
      </div>

      {/* Mobile Quick Prompts */}
      <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[...AI_PROBLEM_PROMPTS, ...AI_FINANCE_PROMPTS].map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSendMessage(item.query)}
            className="flex-shrink-0 text-xs px-3.5 py-2 rounded-xl bg-[#0D274D] border border-[#1E4578] text-[#94B4DB] hover:text-[#F7FAFF] hover:border-[#D62839] hover:bg-[#12325E] transition-all cursor-pointer"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Main 2-Column Chatboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Troubleshooting & Quick Actions Sidebar */}
        <div className="hidden lg:flex lg:col-span-4 flex-col gap-4">
          <Card className="p-4 bg-[#0D274D] border border-[#1E4578] space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#F7FAFF] uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Instant Problem Solver</span>
            </div>
            <p className="text-[11px] text-[#94B4DB]">
              Stuck with an error or feature? Click any topic to diagnose your live account:
            </p>
            <div className="space-y-1.5">
              {AI_PROBLEM_PROMPTS.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(item.query)}
                  className="w-full text-left px-3 py-2 rounded-xl bg-[#081526] border border-[#1E4578] hover:border-[#D62839] hover:bg-[#12325E] text-xs font-medium text-[#F7FAFF] flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="truncate">{item.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#94B4DB] flex-shrink-0" />
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-4 bg-[#0D274D] border border-[#1E4578] space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#F7FAFF] uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-[#D62839]" />
              <span>Account & Spending Insights</span>
            </div>
            <div className="space-y-1.5">
              {AI_FINANCE_PROMPTS.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(item.query)}
                  className="w-full text-left px-3 py-2 rounded-xl bg-[#081526] border border-[#1E4578] hover:border-[#D62839] hover:bg-[#12325E] text-xs font-medium text-[#94B4DB] hover:text-[#F7FAFF] flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="truncate">{item.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
                </button>
              ))}
            </div>
          </Card>

          <button
            type="button"
            onClick={() => navigate('/support')}
            className="w-full p-3.5 rounded-xl bg-[#0B1F3A] border border-[#1E4578] hover:border-[#D62839] text-xs text-[#94B4DB] hover:text-white flex items-center justify-between transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 font-semibold">
              <LifeBuoy className="w-4 h-4 text-[#D62839]" />
              Need Human Support Ticket?
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right Main Chat Conversation Card */}
        <Card className="lg:col-span-8 h-[560px] flex flex-col justify-between bg-[#0D274D] border border-[#1E4578]">
          {/* Chatboard Toolbar */}
          <div className="px-4 sm:px-6 py-3 bg-[#081526]/70 border-b border-[#1E4578] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#12325E] border border-[#1E4578] flex items-center justify-center">
                <Bot className="w-4 h-4 text-[#D62839]" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#F7FAFF]">Live Copilot Session</p>
                <p className="text-[10px] text-emerald-400">Supports English & Hinglish queries</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMessages([createWelcomeMessage()])}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#0D274D] border border-[#1E4578] text-[#94B4DB] hover:text-white hover:border-[#D62839] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Chat</span>
            </button>
          </div>

          {/* Messages Body */}
          <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.map((msg, index) => {
              const isUser = msg.role === 'user';
              return (
                <div key={index} className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-white shadow-sm ${
                      isUser ? 'bg-[#D62839]' : 'bg-[#12325E] border border-[#1E4578]'
                    }`}
                  >
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-[#D62839]" />}
                  </div>

                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs sm:text-sm relative group select-text ${
                      isUser
                        ? 'bg-[#D62839] text-white shadow-glow-red rounded-tr-none'
                        : 'bg-[#081526] text-[#F7FAFF] border border-[#1E4578] rounded-tl-none'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-line select-text">{msg.text}</p>
                    ) : (
                      <FormattedAiText text={msg.text} />
                    )}

                    {!isUser && msg.action && (
                      <button
                        type="button"
                        onClick={() => handleActionClick(msg.action)}
                        className="mt-3 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#12325E] hover:bg-[#194580] border border-[#1E4578] text-xs font-bold text-[#F7FAFF] transition-colors cursor-pointer"
                      >
                        <span>{msg.action.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#D62839]" />
                      </button>
                    )}

                    <div className="mt-2 flex items-center justify-between gap-4 text-[10px] text-[#94B4DB]/80 pt-1 border-t border-white/10">
                      <div className="flex items-center gap-2">
                        <span>{msg.time}</span>
                        {!isUser && (
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.text, index)}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-white/10 text-[#94B4DB] hover:text-white transition-colors"
                            title="Copy response to clipboard"
                          >
                            {copiedIndex === index ? (
                              <>
                                <Check className="w-3 h-3 text-[#10B981]" />
                                <span className="text-[#10B981] font-medium">Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                      {msg.verifiedFacts && (
                        <span className="flex items-center gap-1 text-[#10B981]">
                          <ShieldCheck className="w-3 h-3" /> Verified Database Fact
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#12325E] border border-[#1E4578] flex items-center justify-center text-white">
                  <Bot className="w-4 h-4 text-[#D62839]" />
                </div>
                <div className="bg-[#081526] text-[#94B4DB] border border-[#1E4578] rounded-2xl rounded-tl-none px-4 py-2.5 text-xs flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D62839] animate-bounce"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D62839] animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D62839] animate-bounce [animation-delay:0.4s]"></span>
                  <span>Analyzing your account & preparing solution...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <div className="p-3 sm:p-4 bg-[#081526]/80 border-t border-[#1E4578]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Describe any issue or ask about balances, frozen accounts, transfers..."
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                disabled={isLoading}
                className="flex-1 bg-[#081526] border border-[#1E4578] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#F7FAFF] placeholder-[#628CBF] focus:outline-none focus:border-[#D62839] focus:ring-1 focus:ring-[#D62839]"
              />
              <Button
                type="submit"
                variant="primary"
                disabled={isLoading || !inputQuery.trim()}
                icon={Send}
                className="shadow-glow-red px-5 py-3"
              >
                Send
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AIAssistantPage;
