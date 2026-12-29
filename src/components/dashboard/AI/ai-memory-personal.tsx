import { useState, type FormEvent, type ReactNode } from 'react';
import { Brain, Check, Pencil, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { btnPrimary, btnSecondary, card, chip, input, tag } from '../shared/styles';

/*
  AI MEMORY (/dashboard/ai-studio/ai-memory-personal)
  Things the AI remembers about the user. The user can add, edit and delete them,
  or turn the memory off.

  UI only: sample data, changes are lost on refresh.
*/

type Memory = {
  id: number;
  text: string;
  category: string;
};

const CATEGORIES = ['Goals', 'Preferences', 'Experience'];

const SAMPLE_MEMORIES: Memory[] = [
  { id: 1, text: 'Wants to become a Senior Frontend Engineer in 2027.', category: 'Goals' },
  { id: 2, text: 'Prefers remote or hybrid jobs in Bengaluru.', category: 'Preferences' },
  { id: 3, text: 'Likes short answers with clear steps.', category: 'Preferences' },
  { id: 4, text: 'Has 3 years of experience with React and TypeScript.', category: 'Experience' },
];

export default function AiMemory() {
  const [memories, setMemories] = useState(SAMPLE_MEMORIES);
  const [memoryOn, setMemoryOn] = useState(true);

  // "Add" form
  const [newText, setNewText] = useState('');
  const [newCategory, setNewCategory] = useState(CATEGORIES[0]);

  // Editing: which memory, and its changed text
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState('');

  const [confirmClear, setConfirmClear] = useState(false); // is "Delete everything?" showing?

  function addMemory(event: FormEvent) {
    event.preventDefault();
    if (!newText.trim()) return;

    setMemories([{ id: Date.now(), text: newText.trim(), category: newCategory }, ...memories]);
    setNewText('');
  }

  function startEditing(memory: Memory) {
    setEditingId(memory.id);
    setEditText(memory.text);
  }

  function saveEdit(event: FormEvent) {
    event.preventDefault();
    if (!editText.trim()) return;

    setMemories(memories.map((memory) => (memory.id === editingId ? { ...memory, text: editText.trim() } : memory)));
    setEditingId(null);
  }

  function clearAll() {
    setMemories([]);
    setConfirmClear(false);
  }

  return (
    <>
      <PageHeader title="AI Memory" description="What the AI remembers about you, to give you more personal answers." />

      {/* ---------- Memory on / off ---------- */}
      <section className={`${card} flex items-center gap-4 p-4 sm:p-5`}>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
          <ShieldCheck size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-white">Use memory in AI answers</h2>
          <p className="text-sm text-slate-400">
            {memoryOn ? 'On. The AI can use the details below.' : 'Off. The AI will not use the details below.'}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={memoryOn}
          aria-label="Use memory in AI answers"
          onClick={() => setMemoryOn(!memoryOn)}
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${memoryOn ? 'bg-violet-600' : 'bg-white/15'}`}
        >
          <span
            className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-always-white shadow transition-transform ${
              memoryOn ? 'translate-x-5' : ''
            }`}
          />
        </button>
      </section>

      {/* ---------- Add a memory ---------- */}
      <form onSubmit={addMemory} className={`${card} mt-4 p-4 sm:mt-6 sm:p-5`}>
        <h2 className="font-semibold text-white">Add something to remember</h2>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            maxLength={200}
            aria-label="New memory"
            placeholder="I want to work in a small team…"
            className={input}
          />
          <button
            type="submit"
            disabled={!newText.trim()}
            className={`${btnPrimary} shrink-0 disabled:pointer-events-none disabled:opacity-50`}
          >
            <Plus size={16} /> Add
          </button>
        </div>
        <div role="group" aria-label="Category" className="mt-3 flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={newCategory === category}
              onClick={() => setNewCategory(category)}
              className={chip(newCategory === category)}
            >
              {category}
            </button>
          ))}
        </div>
      </form>

      {/* ---------- List header + delete all ---------- */}
      <div className="mt-8 mb-3 flex min-h-10 flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-white">Saved memories ({memories.length})</h2>

        {memories.length > 0 && !confirmClear && (
          <button type="button" onClick={() => setConfirmClear(true)} className="text-sm text-slate-400 hover:text-rose-400">
            Delete all
          </button>
        )}
        {confirmClear && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-300">Delete everything?</span>
            <button type="button" onClick={clearAll} className={`${btnSecondary} text-rose-400`}>
              Yes, delete
            </button>
            <button type="button" onClick={() => setConfirmClear(false)} className={btnSecondary}>
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* ---------- List ---------- */}
      <ul className={`space-y-3 transition ${memoryOn ? '' : 'opacity-60'}`}>
        {memories.map((memory) => (
          <li key={memory.id} className={`${card} p-4`}>
            {memory.id === editingId ? (
              <form onSubmit={saveEdit} className="flex items-center gap-2">
                <input
                  autoFocus
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  maxLength={200}
                  aria-label="Edit memory"
                  className={input}
                />
                <IconButton label="Save" type="submit">
                  <Check size={17} />
                </IconButton>
                <IconButton label="Cancel" onClick={() => setEditingId(null)}>
                  <X size={17} />
                </IconButton>
              </form>
            ) : (
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-sm break-words text-slate-200">{memory.text}</p>
                  <span className={`${tag} mt-2 inline-block`}>{memory.category}</span>
                </div>
                <IconButton label="Edit memory" onClick={() => startEditing(memory)}>
                  <Pencil size={16} />
                </IconButton>
                <IconButton
                  label="Delete memory"
                  onClick={() => setMemories(memories.filter((item) => item.id !== memory.id))}
                >
                  <Trash2 size={16} />
                </IconButton>
              </div>
            )}
          </li>
        ))}
      </ul>

      {memories.length === 0 && (
        <div className={`${card} flex flex-col items-center px-4 py-16 text-center`}>
          <span className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
            <Brain size={24} />
          </span>
          <h3 className="mt-4 font-semibold text-white">Nothing saved yet</h3>
          <p className="mt-1 text-sm text-slate-400">Add your goals or preferences above.</p>
        </div>
      )}
    </>
  );
}

/* ---------- Small parts used by the page ---------- */

type IconButtonProps = {
  label: string; // read by screen readers, because the button only has an icon
  type?: 'button' | 'submit';
  onClick?: () => void;
  children: ReactNode;
};

function IconButton({ label, type = 'button', onClick, children }: IconButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      aria-label={label}
      className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-white"
    >
      {children}
    </button>
  );
}
