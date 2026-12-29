import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bot, History, Plus, Send } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import ProfileAvatar from '../shared/ProfileAvatar';
import { getProfile } from '../shared/sampleData';
import { btnPrimary, btnSecondary, card, chip, input } from '../shared/styles';

/*
  AI CAREER COACH (/dashboard/ai-studio/ai-career-coach)
  A chat with the career coach.

  UI only: the answers come from getSampleReply() below.
  Later: call the backend in sendMessage() instead of the setTimeout.

  /ai-career-coach?q=some text  ->  opens the page with that text already typed
*/

type Message = {
  id: number;
  from: 'user' | 'coach';
  text: string;
};

/* ---------- Sample data ---------- */

const SUGGESTIONS = [
  'How do I prepare for a frontend interview?',
  'How do I ask for a higher salary?',
  'Which skills should I learn next?',
  'How can I improve my resume?',
];

const REPLY_DELAY = 900; // milliseconds, so it feels like the coach is thinking

// Picks a sample answer by looking for a word in the question
function getSampleReply(question: string) {
  const text = question.toLowerCase();

  if (text.includes('interview')) {
    return 'Split your preparation into three parts:\n\n1. Basics: JavaScript, React hooks and browser rendering.\n2. Practice: build two small features out loud, within 45 minutes each.\n3. Stories: prepare 4 short stories about real problems you solved.\n\nWould you like a 2-week plan?';
  }
  if (text.includes('salary') || text.includes('offer')) {
    return 'Start with facts, not feelings:\n\n1. Find the salary range for your role and city.\n2. Write down 3 results you delivered, with numbers.\n3. Ask for a specific amount, a little above your target.\n\nThen stop talking and let them answer.';
  }
  if (text.includes('skill') || text.includes('learn')) {
    return 'Look at the jobs you want and count which skills appear most often. For frontend roles these usually give the best return:\n\n• Testing (Vitest, Playwright)\n• Web performance\n• System design basics\n\nPick one, and build something small with it this month.';
  }
  if (text.includes('resume') || text.includes('cv')) {
    return 'Three quick improvements:\n\n1. Start every point with a strong verb (Built, Led, Reduced).\n2. Add a number to each result.\n3. Put the skills from the job post near the top.\n\nThe AI Resume Assistant can check your points one by one.';
  }
  return 'Good question. Tell me a bit more: what is your current role, what is your goal, and by when do you want to reach it? Then I can give you clear next steps.';
}

export default function AiCareerCoach() {
  const [searchParams] = useSearchParams();
  const profile = getProfile();

  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState(searchParams.get('q') ?? '');
  const [thinking, setThinking] = useState(false);

  const chatBox = useRef<HTMLDivElement>(null);
  const replyTimer = useRef(0);

  // Keep the newest message visible
  useEffect(() => {
    if (chatBox.current) chatBox.current.scrollTop = chatBox.current.scrollHeight;
  }, [messages, thinking]);

  // Leaving the page: stop waiting for the reply
  useEffect(() => () => window.clearTimeout(replyTimer.current), []);

  function addMessage(from: Message['from'], messageText: string) {
    setMessages((previous) => [...previous, { id: previous.length + 1, from, text: messageText }]);
  }

  function sendMessage(messageText: string) {
    const question = messageText.trim();
    if (!question || thinking) return;

    addMessage('user', question);
    setText('');
    setThinking(true);

    replyTimer.current = window.setTimeout(() => {
      addMessage('coach', getSampleReply(question));
      setThinking(false);
    }, REPLY_DELAY);
  }

  function startNewChat() {
    window.clearTimeout(replyTimer.current); // the old reply must not appear in the new chat
    setMessages([]);
    setThinking(false);
    setText('');
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    sendMessage(text);
  }

  // Enter sends the message, Shift + Enter makes a new line
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      sendMessage(text);
    }
  }

  return (
    <>
      <PageHeader title="AI Career Coach" description="Ask anything about your job search, interviews or career.">
        <Link to="/dashboard/ai-studio/ai-chat-history" className={btnSecondary}>
          <History size={16} /> History
        </Link>
        <button type="button" onClick={startNewChat} className={btnPrimary}>
          <Plus size={16} /> New chat
        </button>
      </PageHeader>

      {/* The chat fills the rest of the screen. Only the messages scroll. */}
      <section className={`${card} flex h-[calc(100dvh-13rem)] min-h-[28rem] flex-col overflow-hidden`}>
        <div ref={chatBox} className="flex-1 overflow-y-auto p-4 [scrollbar-width:thin] sm:p-6" aria-live="polite">
          {/* ---------- Empty chat: welcome + suggestions ---------- */}
          {messages.length === 0 && (
            <div className="flex min-h-full flex-col items-center justify-center text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-600 to-fuchsia-600 shadow-lg shadow-violet-600/30">
                <Bot size={26} className="text-white" />
              </span>
              <h2 className="mt-5 text-lg font-semibold text-white">Hi {profile.fullName.split(' ')[0]}, how can I help?</h2>
              <p className="mt-1 text-sm text-slate-400">Pick a question, or write your own.</p>
              <div className="mt-6 flex max-w-2xl flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button key={suggestion} type="button" onClick={() => sendMessage(suggestion)} className={chip(false)}>
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ---------- Messages ---------- */}
          <ul className="mx-auto max-w-3xl space-y-5">
            {messages.map((message) => (
              <li key={message.id} className={`flex gap-3 ${message.from === 'user' ? 'flex-row-reverse' : ''}`}>
                {message.from === 'user' ? (
                  <ProfileAvatar fullName={profile.fullName} photo={profile.photo} className="size-8 text-xs" />
                ) : (
                  <CoachIcon />
                )}
                <p
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed break-words whitespace-pre-line ${
                    message.from === 'user' ? 'bg-violet-600 text-always-white' : 'bg-white/[0.06] text-slate-200'
                  }`}
                >
                  {message.text}
                </p>
              </li>
            ))}

            {thinking && (
              <li className="flex items-center gap-3">
                <CoachIcon />
                <p className="animate-pulse text-sm text-slate-500">Coach is thinking…</p>
              </li>
            )}
          </ul>
        </div>

        {/* ---------- Write a message ---------- */}
        <form onSubmit={handleSubmit} className="flex items-end gap-2 border-t border-white/10 p-3 sm:p-4">
          <textarea
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Your message"
            placeholder="Ask your career coach…"
            className={`${input} field-sizing-content max-h-40 resize-none`}
          />
          <button
            type="submit"
            disabled={!text.trim() || thinking}
            aria-label="Send message"
            className={`${btnPrimary} h-[42px] shrink-0 disabled:pointer-events-none disabled:opacity-50`}
          >
            <Send size={16} />
          </button>
        </form>
      </section>
    </>
  );
}

// Round robot picture next to the coach's messages
function CoachIcon() {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-violet-300">
      <Bot size={16} />
    </span>
  );
}
