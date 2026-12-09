import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Bot, Send, Sparkles, X, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AI_QUICK_REPLIES, queryCreativeAiKnowledgeBase } from '@/data/aiKnowledgeBase';
import { siteConfig } from '@/config/siteConfig';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE } from '@/motion';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  suggestedAction?: {
    label: string;
    to: string;
  };
}

export const AskCreativeAiWidget: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Hello! I am Creative AI — your engineering course & career guide for Creative Computers, Ichalkaranji. Ask me about courses, CNC/VMC labs, AI workflows, timings, or location!',
    },
  ]);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isTyping, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    if (siteConfig.aiAssistant.externalEndpoint) {
      try {
        const res = await fetch(siteConfig.aiAssistant.externalEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: trimmed }),
        });
        if (res.ok) {
          const data = (await res.json()) as { reply?: string };
          if (data.reply) {
            setMessages((prev) => [
              ...prev,
              { id: `a-${Date.now()}`, sender: 'ai', text: data.reply! },
            ]);
            setIsTyping(false);
            return;
          }
        }
      } catch {
        // Fallback smoothly to offline knowledge base
      }
    }

    setTimeout(() => {
      const reply = queryCreativeAiKnowledgeBase(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: reply.text,
          suggestedAction: reply.suggestedAction,
        },
      ]);
      setIsTyping(false);
    }, 480);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-6 z-40">
      <AnimatePresence>
        {open && (
          <m.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.94 }}
            transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE }}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-[370px] rounded-[18px] glass-card overflow-hidden shadow-2xl border border-[#29B6FF]/35"
            role="dialog"
            aria-label="Ask Creative AI Assistant"
          >
            {/* Header */}
            <div className="px-4 py-3 bg-gradient-to-r from-[#061230] to-[#0B5FB5] flex items-center justify-between border-b border-white/15">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#29B6FF]/20 border border-[#29B6FF]/50 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-[#29B6FF]" />
                </div>
                <div>
                  <h4 className="font-heading text-xs font-bold text-white">Ask Creative AI</h4>
                  <p className="text-[11px] text-[#DCE6F7] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#29B6FF] animate-pulse" />
                    Institute Course Guide
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Ask Creative AI"
                className="p-1.5 rounded-lg text-[#DCE6F7] hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={listRef}
              className="h-72 overflow-y-auto p-3.5 space-y-3 bg-[#061230]/95 [.light_&]:bg-white"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#0B5FB5] text-white rounded-br-none'
                        : 'bg-white/10 [.light_&]:bg-[#F4F8FF] border border-white/15 [.light_&]:border-[#0B5FB5]/20 text-[#DCE6F7] [.light_&]:text-[#0A1A3F] rounded-bl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.suggestedAction && (
                    <Link
                      to={msg.suggestedAction.to}
                      onClick={() => setOpen(false)}
                      className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#29B6FF] [.light_&]:text-[#0B5FB5] hover:underline"
                    >
                      <span>{msg.suggestedAction.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 [.light_&]:bg-[#F4F8FF] border border-white/15 w-fit">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#29B6FF] animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#29B6FF] animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#29B6FF] animate-bounce [animation-delay:300ms]" />
                </div>
              )}
            </div>

            {/* Quick Reply Chips */}
            <div className="px-3 py-2 bg-[#0A1A3F] [.light_&]:bg-[#F4F8FF] border-t border-white/10 [.light_&]:border-[#0B5FB5]/15 flex gap-1.5 overflow-x-auto">
              {AI_QUICK_REPLIES.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium border border-[#29B6FF]/40 text-[#29B6FF] [.light_&]:text-[#0B5FB5] hover:bg-[#29B6FF]/15 transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-2.5 bg-[#061230] [.light_&]:bg-white border-t border-white/15 [.light_&]:border-[#0B5FB5]/15 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about CAD, CNC, timings..."
                className="flex-1 px-3 py-2 rounded-lg bg-white/10 [.light_&]:bg-[#F4F8FF] text-xs sm:text-sm text-white [.light_&]:text-[#0A1A3F] placeholder:text-[#B8C4DB] [.light_&]:placeholder:text-[#334766]/65 border border-white/15 [.light_&]:border-[#0B5FB5]/20 focus:border-[#29B6FF] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message to Creative AI"
                className="p-2 rounded-lg bg-[#D8403C] hover:bg-[#c2332f] text-white transition-colors press-feedback"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </m.div>
        )}
      </AnimatePresence>

      {/* Trigger Pill aligned cleanly with WhatsApp/Call height */}
      <m.button
        type="button"
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          reducedMotion
            ? { duration: MOTION_DURATION.micro, ease: MOTION_EASE }
            : { type: 'spring', stiffness: 260, damping: 22 }
        }
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle Ask Creative AI Assistant"
        className="h-11 px-4 rounded-full bg-gradient-to-r from-[#0B5FB5] to-[#0A1A3F] text-white border border-[#29B6FF]/55 shadow-cyan-glow hover:scale-105 transition-transform inline-flex items-center gap-2 press-feedback"
      >
        <Sparkles className="w-4 h-4 text-[#29B6FF]" />
        <span className="font-heading text-xs font-bold">Ask Creative AI</span>
      </m.button>
    </div>
  );
};
