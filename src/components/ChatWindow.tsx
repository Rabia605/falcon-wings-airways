import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertCircle, Check, Copy, RotateCcw, Send } from 'lucide-react';
import { FalconMark } from './FalconLogo';
import { MarkdownText } from './MarkdownText';
import { Button } from './Button';

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'user' | 'error';
  content: string;
  timestamp: string;
}

interface ChatWindowProps {
  messages: ChatMessage[];
  isLoading: boolean;
  quickReplies: string[];
  onSendMessage: (message: string) => void;
  onNewChat: () => void;
  sessionId: string;
}

export function ChatWindow({
  messages,
  isLoading,
  quickReplies,
  onSendMessage,
  onNewChat,
  sessionId,
}: ChatWindowProps) {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading]);

  const handleSubmit = (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSendMessage(trimmed);
    setInput('');
    inputRef.current?.focus();
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-[#0A1F44]/10 shadow-[var(--shadow-luxury)] overflow-hidden">
      {/* Chat Header */}
      <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-[#071530] text-white shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <FalconMark className="w-9 h-9 shrink-0" />
          <div className="min-w-0">
            <h2 className="font-[var(--font-display)] text-base sm:text-lg font-medium text-white leading-tight truncate">
              SkyAssist Concierge
            </h2>
            <p className="text-[11px] text-[#E6CF9B]/85 truncate tabular-nums">
              Session {sessionId.slice(0, 8)} · Falcon Wings Airways
            </p>
          </div>
        </div>

        <Button
          variant="outlineLight"
          size="sm"
          onClick={onNewChat}
          aria-label="Start a new chat session"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          New chat
        </Button>
      </div>

      {/* Messages Stream */}
      <div
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        className="flex-1 overflow-y-auto px-5 sm:px-6 py-6 space-y-5 bg-[#FAF7F0]/55"
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const isError = msg.role === 'error';

          if (isUser) {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] sm:max-w-[72%]">
                  <div className="rounded-2xl rounded-br-sm bg-[#0A1F44] text-white px-4 py-3 text-sm leading-relaxed shadow-sm">
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                  <p className="mt-1.5 text-right text-[11px] text-[#5B6478] tabular-nums">
                    {msg.timestamp}
                  </p>
                </div>
              </div>
            );
          }

          if (isError) {
            return (
              <div key={msg.id} className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#B3261E]/10 text-[#B3261E]">
                  <AlertCircle className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="max-w-[85%] sm:max-w-[75%]">
                  <div className="rounded-2xl rounded-bl-sm bg-white border border-[#B3261E]/30 px-4 py-3 text-sm text-[#B3261E] shadow-sm">
                    <p className="leading-relaxed">{msg.content}</p>
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#5B6478] tabular-nums">{msg.timestamp}</p>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex items-start gap-3 group">
              <FalconMark className="w-8 h-8 shrink-0 mt-0.5" />
              <div className="max-w-[85%] sm:max-w-[78%] min-w-0">
                <div className="rounded-2xl rounded-bl-sm bg-white border border-[#0A1F44]/10 px-4 py-3.5 shadow-[var(--shadow-card)]">
                  <MarkdownText content={msg.content} />
                </div>
                <div className="mt-1.5 flex items-center gap-3 text-[11px] text-[#5B6478] tabular-nums">
                  <span>{msg.timestamp}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(msg.id, msg.content)}
                    aria-label="Copy message"
                    className="inline-flex items-center gap-1 text-[#5B6478] hover:text-[#0A1F44] transition-colors cursor-pointer"
                  >
                    {copiedId === msg.id ? (
                      <>
                        <Check className="w-3 h-3 text-[#1F8A5B]" aria-hidden="true" />
                        <span className="text-[#1F8A5B]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start gap-3" role="status" aria-label="SkyAssist is typing">
            <FalconMark className="w-8 h-8 shrink-0 mt-0.5" />
            <div className="rounded-2xl rounded-bl-sm bg-white border border-[#0A1F44]/10 px-4 py-3.5 shadow-[var(--shadow-card)]">
              <div className="flex items-center gap-1.5 h-5">
                <span className="typing-dot h-2 w-2 rounded-full bg-[#C9A24B]" />
                <span className="typing-dot h-2 w-2 rounded-full bg-[#C9A24B]" />
                <span className="typing-dot h-2 w-2 rounded-full bg-[#C9A24B]" />
              </div>
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Quick Replies + Composer */}
      <div className="border-t border-[#0A1F44]/10 bg-white px-5 sm:px-6 pt-3.5 pb-4 shrink-0 space-y-3">
        <div className="flex flex-wrap gap-2" aria-label="Quick reply suggestions">
          {quickReplies.map((reply) => (
            <button
              key={reply}
              type="button"
              disabled={isLoading}
              onClick={() => onSendMessage(reply)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-[#0A1F44] bg-[#FAF7F0] border border-[#0A1F44]/12 hover:border-[#C9A24B] hover:bg-[#C9A24B]/12 transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer"
            >
              {reply}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-end gap-2.5">
          <label htmlFor="skyassist-input" className="sr-only">
            Type your message for SkyAssist
          </label>
          <textarea
            ref={inputRef}
            id="skyassist-input"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Ask about baggage, flights, refunds, seat reservations, or destinations..."
            className="flex-1 resize-none rounded-xl border border-[#0A1F44]/18 bg-[#FAF7F0]/60 px-4 py-3 text-sm text-[#0A1F44] placeholder:text-[#5B6478] focus:border-[#C9A24B] focus:bg-white focus:outline-none max-h-32"
          />
          <Button
            type="submit"
            variant="gold"
            disabled={!input.trim() || isLoading}
            aria-label="Send message"
            className="h-[46px] px-5"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </form>
      </div>
    </div>
  );
}
