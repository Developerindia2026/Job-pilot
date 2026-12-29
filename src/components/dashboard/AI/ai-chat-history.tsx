import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MessageSquare, Pin, Plus, Search, Trash2 } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { btnPrimary, btnSecondary, card, chip, input } from '../shared/styles';

/*
  AI CHAT HISTORY (/dashboard/ai-studio/ai-chat-history)
  Desktop: list of chats on the left, the open chat on the right.
  Phones: only the list. Tapping a chat shows it instead of the list, with a back button.

  UI only: sample chats. Pin and delete are lost on refresh.
*/

type Chat = {
  id: number;
  title: string;
  topic: 'Interview' | 'Resume' | 'Salary' | 'Skills';
  time: string;
  pinned: boolean;
  messages: { from: 'user' | 'ai'; text: string }[];
};

/* ---------- Sample data ---------- */

const TOPICS = ['All', 'Interview', 'Resume', 'Salary', 'Skills'];

const SAMPLE_CHATS: Chat[] = [
  {
    id: 1,
    title: 'Frontend interview in two weeks',
    topic: 'Interview',
    time: 'Today, 10:24 AM',
    pinned: true,
    messages: [
      { from: 'user', text: 'I have a frontend interview in two weeks. Where do I start?' },
      { from: 'ai', text: 'Week 1: JavaScript basics, React hooks and one small project. Week 2: mock interviews and system design. Practice one hour every day.' },
      { from: 'user', text: 'How many mock interviews should I do?' },
      { from: 'ai', text: 'Three is a good number. Leave a day between them so you can work on the feedback.' },
    ],
  },
  {
    id: 2,
    title: 'Make my resume summary shorter',
    topic: 'Resume',
    time: 'Yesterday, 6:12 PM',
    pinned: false,
    messages: [
      { from: 'user', text: 'My resume summary is 8 lines long. Is that too much?' },
      { from: 'ai', text: 'Yes, aim for 2 or 3 lines: your role, your years of experience, and your best result.' },
    ],
  },
  {
    id: 3,
    title: 'Answering the expected salary question',
    topic: 'Salary',
    time: '24 Dec, 3:40 PM',
    pinned: false,
    messages: [
      { from: 'user', text: 'A recruiter asked for my expected salary. What do I say?' },
      { from: 'ai', text: 'Ask for their range first. If they insist, give a range you researched, with your target at the lower end.' },
    ],
  },
  {
    id: 4,
    title: 'Is GraphQL worth learning?',
    topic: 'Skills',
    time: '21 Dec, 11:05 AM',
    pinned: false,
    messages: [
      { from: 'user', text: 'Should I learn GraphQL or improve my testing skills?' },
      { from: 'ai', text: 'Testing first. It is useful in almost every team, and it will make you more confident in every project.' },
    ],
  },
];

/* ---------- The page ---------- */

export default function AiChatHistory() {
  const [chats, setChats] = useState(SAMPLE_CHATS);
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('All');
  const [openChatId, setOpenChatId] = useState<number | null>(null);

  const openChat = chats.find((chat) => chat.id === openChatId);

  // Search in the title and the messages, then put the pinned chats first
  const visibleChats = chats
    .filter((chat) => topic === 'All' || chat.topic === topic)
    .filter((chat) => {
      const allText = [chat.title, ...chat.messages.map((message) => message.text)].join(' ');
      return allText.toLowerCase().includes(search.trim().toLowerCase());
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  function togglePin(id: number) {
    setChats(chats.map((chat) => (chat.id === id ? { ...chat, pinned: !chat.pinned } : chat)));
  }

  function deleteChat(id: number) {
    setChats(chats.filter((chat) => chat.id !== id));
    setOpenChatId(null);
  }

  return (
    <>
      <PageHeader title="AI Chat History" description="Find and read your past conversations.">
        <Link to="/dashboard/ai-studio/ai-career-coach" className={btnPrimary}>
          <Plus size={16} /> New chat
        </Link>
      </PageHeader>

      <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-5">
        {/* ==================== List (hidden on phones while a chat is open) ==================== */}
        <div className={`min-w-0 lg:col-span-2 lg:block ${openChat ? 'hidden' : ''}`}>
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search chats"
              placeholder="Search chats…"
              className={`${input} pl-10`}
            />
          </div>

          <div role="group" aria-label="Topic" className="my-4 flex flex-wrap gap-2">
            {TOPICS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={topic === item}
                onClick={() => setTopic(item)}
                className={chip(topic === item)}
              >
                {item}
              </button>
            ))}
          </div>

          <ul className="space-y-3">
            {visibleChats.map((chat) => (
              <li key={chat.id}>
                <button
                  type="button"
                  onClick={() => setOpenChatId(chat.id)}
                  className={`${card} w-full p-4 text-left transition hover:border-violet-500/40 ${
                    chat.id === openChatId ? 'border-violet-500/60' : ''
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-white">{chat.title}</span>
                    {chat.pinned && (
                      <Pin size={13} fill="currentColor" className="ml-auto shrink-0 text-violet-400" aria-label="Pinned" />
                    )}
                  </span>
                  <span className="mt-1 block truncate text-sm text-slate-400">
                    {chat.messages[chat.messages.length - 1].text}
                  </span>
                  <span className="mt-2 block text-xs text-slate-500">
                    {chat.topic} · {chat.time}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {visibleChats.length === 0 && (
            <p className={`${card} px-4 py-10 text-center text-sm text-slate-400`}>No chats found.</p>
          )}
        </div>

        {/* ==================== Open chat ==================== */}
        <section className={`${card} min-w-0 lg:col-span-3 lg:block ${openChat ? '' : 'hidden'}`}>
          {openChat ? (
            <>
              <div className="flex items-center gap-2 border-b border-white/10 p-4">
                <button
                  type="button"
                  onClick={() => setOpenChatId(null)}
                  aria-label="Back to all chats"
                  className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
                >
                  <ArrowLeft size={18} />
                </button>
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold break-words text-white">{openChat.title}</h2>
                  <p className="text-xs text-slate-500">{openChat.time}</p>
                </div>
                <button
                  type="button"
                  onClick={() => togglePin(openChat.id)}
                  aria-label={openChat.pinned ? 'Unpin chat' : 'Pin chat'}
                  className={`rounded-lg p-2 transition hover:bg-white/10 ${openChat.pinned ? 'text-violet-400' : 'text-slate-500'}`}
                >
                  <Pin size={17} fill={openChat.pinned ? 'currentColor' : 'none'} />
                </button>
                <button
                  type="button"
                  onClick={() => deleteChat(openChat.id)}
                  aria-label="Delete chat"
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-rose-400"
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <ul className="space-y-4 p-4 sm:p-6">
                {openChat.messages.map((message, index) => (
                  <li key={index} className={`flex ${message.from === 'user' ? 'justify-end' : ''}`}>
                    <p
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed break-words ${
                        message.from === 'user' ? 'bg-violet-600 text-always-white' : 'bg-white/[0.06] text-slate-200'
                      }`}
                    >
                      {message.text}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="border-t border-white/10 p-4">
                {/* Opens the coach with the first question already typed */}
                <Link
                  to={`/dashboard/ai-studio/ai-career-coach?q=${encodeURIComponent(openChat.messages[0].text)}`}
                  className={btnSecondary}
                >
                  <MessageSquare size={16} /> Ask again in Career Coach
                </Link>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center px-4 py-24 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
                <MessageSquare size={24} />
              </span>
              <h2 className="mt-4 font-semibold text-white">Choose a chat to read it</h2>
              <p className="mt-1 text-sm text-slate-400">Your conversation will open here.</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
