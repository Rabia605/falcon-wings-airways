import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Compass, FileQuestion, MailCheck, UserPlus } from 'lucide-react';
import { ChatWindow, type ChatMessage } from '../components/ChatWindow';
import { EndpointNotice } from '../components/EndpointNotice';
import { useToast } from '../components/Toast';
import { extractTextReply, postToService, ServiceRequestError } from '../lib/serviceClient';
import { usePageMeta } from '../lib/usePageMeta';

const QUICK_REPLIES = [
  'Baggage allowance',
  'Check flight status',
  'Reserve a seat',
  'Refund policy',
];

const CAPABILITIES = [
  {
    icon: FileQuestion,
    title: 'Airline Policies',
    desc: 'Baggage limits, refund rules, check-in cutoffs, meals, lounges, and loyalty tiers.',
    link: '/knowledge',
  },
  {
    icon: Compass,
    title: 'Other Airlines & Routes',
    desc: 'Compare partner carriers, transit hubs, and destination highlights.',
    link: '/explore',
  },
  {
    icon: Briefcase,
    title: 'Fee Calculations',
    desc: 'Estimate excess baggage charges across cabin classes and trip types.',
    link: '/baggage-calculator',
  },
  {
    icon: UserPlus,
    title: 'Passenger Registration',
    desc: 'Guidance on creating a profile and saving Window, Aisle, or Middle preferences.',
    link: '/register',
  },
  {
    icon: MailCheck,
    title: 'Booking Confirmations',
    desc: 'Prepare seat availability checks and reservation manager meeting requests.',
    link: '/booking',
  },
];

function createSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `fw-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function welcomeMessage(): ChatMessage {
  return {
    id: `welcome-${Date.now()}`,
    role: 'assistant',
    content:
      'Welcome to **SkyAssist**, your dedicated concierge at Falcon Wings Airways.\n\nHow may I assist your journey today? You can ask about **baggage allowances**, **flight status**, **refund policies**, **seat reservations**, or select a quick prompt below.',
    timestamp: nowTime(),
  };
}

export function ChatPage() {
  usePageMeta(
    'SkyAssist Concierge — Falcon Wings Airways',
    'Speak with SkyAssist, the dedicated full-page conversational concierge for Falcon Wings Airways policies, calculations, destinations, and booking support.',
  );

  const { showToast } = useToast();
  // Kept strictly in component memory/state so each visitor holds one sessionId per chat session
  const sessionRef = useRef<string>(createSessionId());
  const [sessionId, setSessionId] = useState<string>(sessionRef.current);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [welcomeMessage()]);
  const [isLoading, setIsLoading] = useState(false);

  const handleNewChat = () => {
    const nextSession = createSessionId();
    sessionRef.current = nextSession;
    setSessionId(nextSession);
    setMessages([welcomeMessage()]);
    showToast({
      type: 'info',
      title: 'New chat started',
      message: 'SkyAssist has opened a fresh conversation session.',
    });
  };

  const handleSendMessage = async (text: string) => {
    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: nowTime(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await postToService('CHAT_WEBHOOK_URL', {
        action: 'sendMessage',
        sessionId: sessionRef.current,
        chatInput: text,
        message: text,
      });

      const replyText = extractTextReply(
        response,
        'Thank you for your message. Our concierge service received your request.',
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: replyText,
          timestamp: nowTime(),
        },
      ]);
    } catch (err) {
      const message =
        err instanceof ServiceRequestError
          ? err.message
          : 'Unable to reach SkyAssist right now. Please try again shortly.';

      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          content: message,
          timestamp: nowTime(),
        },
      ]);

      showToast({
        type: 'error',
        title: 'SkyAssist unavailable',
        message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="pt-20 min-h-[100svh] flex flex-col bg-[#FAF7F0]">
      <div className="mx-auto max-w-7xl w-full px-5 sm:px-8 py-6 sm:py-8 flex-1 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#A68232]">
              Dedicated Concierge Desk
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-medium text-[#0A1F44]">
              SkyAssist Concierge Service
            </h1>
          </div>
          <p className="text-xs text-[#5B6478] max-w-md sm:text-right">
            One continuous session remembers the context of your questions until you start a new chat.
          </p>
        </div>

        <EndpointNotice serviceKey="CHAT_WEBHOOK_URL" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-[600px] lg:h-[calc(100svh-14rem)]">
          {/* Desktop Capabilities Panel */}
          <aside className="hidden lg:flex lg:col-span-4 xl:col-span-3 flex-col rounded-2xl bg-[#071530] text-white p-6 shadow-[var(--shadow-card)] overflow-y-auto">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E6CF9B]">
                What SkyAssist Covers
              </p>
              <h2 className="mt-2 text-xl font-medium text-white leading-snug">
                Ask once, stay informed throughout your trip
              </h2>
              <div className="gold-hairline-left w-20 my-5" aria-hidden="true" />
            </div>

            <div className="space-y-4 flex-1">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <Link
                    key={cap.title}
                    to={cap.link}
                    className="group block rounded-xl p-3.5 bg-white/5 hover:bg-white/10 border border-white/8 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <Icon
                        className="w-4 h-4 text-[#C9A24B] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-medium text-white group-hover:text-[#E6CF9B] transition-colors">
                          {cap.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-white/65">{cap.desc}</p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <p className="mt-6 pt-4 border-t border-white/12 text-[11px] text-white/55">
              Need direct human follow-up? Visit the{' '}
              <Link to="/contact" className="text-[#E6CF9B] underline underline-offset-2">
                Contact Desk
              </Link>
              .
            </p>
          </aside>

          {/* Main Chat Workspace */}
          <div className="lg:col-span-8 xl:col-span-9 h-[640px] lg:h-full">
            <ChatWindow
              messages={messages}
              isLoading={isLoading}
              quickReplies={QUICK_REPLIES}
              onSendMessage={handleSendMessage}
              onNewChat={handleNewChat}
              sessionId={sessionId}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
