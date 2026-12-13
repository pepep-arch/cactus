import React, { useMemo, useState } from 'react';
import { Brain, Edit3, Plus, Search, Trash2, X, Check } from 'lucide-react';
import type { MemoryCategory, MemoryItem } from '../types';

interface MemoriesModalProps {
  open: boolean;
  memories: MemoryItem[];
  autoSaveEnabled: boolean;
  onToggleAutoSave: (enabled: boolean) => void;
  onAddMemory: (content: string, category: MemoryCategory) => void;
  onUpdateMemory: (id: string, content: string, category: MemoryCategory) => void;
  onDeleteMemory: (id: string) => void;
  onClose: () => void;
}

const CATEGORIES: Array<'All' | MemoryCategory> = [
  'All',
  'Personal',
  'Preferences',
  'Projects',
  'Routines',
];

export const MemoriesModal: React.FC<MemoriesModalProps> = ({
  open,
  memories,
  autoSaveEnabled,
  onToggleAutoSave,
  onAddMemory,
  onUpdateMemory,
  onDeleteMemory,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'All' | MemoryCategory>('All');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState<MemoryCategory>('Personal');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [editCategory, setEditCategory] = useState<MemoryCategory>('Personal');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return memories.filter((m) => {
      if (filter !== 'All' && m.category !== filter) return false;
      if (!q) return true;
      return m.content.toLowerCase().includes(q) || m.category.toLowerCase().includes(q);
    });
  }, [memories, search, filter]);

  if (!open) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    onAddMemory(newContent.trim(), newCategory);
    setNewContent('');
  };

  const startEdit = (item: MemoryItem) => {
    setEditingId(item.id);
    setEditDraft(item.content);
    setEditCategory(item.category);
  };

  const saveEdit = () => {
    if (editingId && editDraft.trim()) {
      onUpdateMemory(editingId, editDraft.trim(), editCategory);
    }
    setEditingId(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-lg max-h-[88vh] bg-[#0B0B0F] border border-zinc-800 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <Brain className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-100">Memories</h2>
              <p className="text-[11px] text-zinc-500">
                {memories.length} stored offline on this device
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-zinc-900 text-zinc-400 hover:text-zinc-100"
            aria-label="Close memories"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Auto-save toggle + Search */}
        <div className="px-5 py-3 border-b border-zinc-800/60 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-zinc-200">Auto-save &ldquo;Remember...&rdquo;</div>
              <div className="text-[11px] text-zinc-500">
                Automatically store facts when you say &ldquo;Remember that...&rdquo;
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggleAutoSave(!autoSaveEnabled)}
              className={`w-11 h-6 rounded-full transition-colors relative ${
                autoSaveEnabled ? 'bg-emerald-500' : 'bg-zinc-700'
              }`}
              aria-label="Toggle auto-save memories"
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                  autoSaveEnabled ? 'left-[22px]' : 'left-0.5'
                }`}
              />
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search memories..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
                  filter === cat
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Add Memory Form */}
        <form onSubmit={handleAdd} className="px-5 py-3 border-b border-zinc-800/60 flex gap-2">
          <input
            type="text"
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Add a memory (e.g. Prefer concise answers)"
            className="flex-1 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as MemoryCategory)}
            className="px-2 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300 focus:outline-none"
          >
            <option value="Personal">Personal</option>
            <option value="Preferences">Preferences</option>
            <option value="Projects">Projects</option>
            <option value="Routines">Routines</option>
          </select>
          <button
            type="submit"
            disabled={!newContent.trim()}
            className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-zinc-950 font-semibold text-xs flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </form>

        {/* Memory List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-zinc-500 text-xs">
              {memories.length === 0
                ? 'No memories saved yet. Say "Remember that..." in chat or add one above.'
                : 'No memories match this filter.'}
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-zinc-900/70 border border-zinc-800/80 space-y-2"
              >
                {editingId === item.id ? (
                  <div className="space-y-2">
                    <textarea
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      rows={2}
                      className="w-full p-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-zinc-100 focus:outline-none"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value as MemoryCategory)}
                        className="px-2 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-300"
                      >
                        <option value="Personal">Personal</option>
                        <option value="Preferences">Preferences</option>
                        <option value="Projects">Projects</option>
                        <option value="Routines">Routines</option>
                      </select>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-2.5 py-1 rounded-lg text-[11px] text-zinc-400 hover:text-zinc-200"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={saveEdit}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500 text-zinc-950 text-[11px] font-semibold flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" /> Save
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs text-zinc-200 leading-relaxed">{item.content}</p>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800"
                          aria-label="Edit memory"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteMemory(item.id)}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10"
                          aria-label="Delete memory"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                      <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 font-medium">
                        {item.category}
                      </span>
                      <span>{item.source === 'auto' ? 'Auto-saved' : 'Manual'}</span>
                      <span>·</span>
                      <span>{new Date(item.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
