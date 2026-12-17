import React, { useMemo, useRef, useState } from 'react';
import {
  Bold,
  Eye,
  Heading2,
  List,
  PenLine,
  Pin,
  Plus,
  Quote,
  Search,
  Trash2,
} from 'lucide-react';
import { LifeOSState, Note, NoteFolder } from '../types';

interface NotesViewProps {
  state: LifeOSState;
  setState: React.Dispatch<React.SetStateAction<LifeOSState>>;
}

const FOLDERS: ('Все' | NoteFolder)[] = [
  'Все',
  'Идеи',
  'Конспекты',
  'Цитаты',
  'Книги и фильмы',
];

const NOTE_FOLDERS: NoteFolder[] = [
  'Идеи',
  'Конспекты',
  'Цитаты',
  'Книги и фильмы',
];

function renderFormattedLines(content: string): React.ReactNode {
  const lines = content.split('\n');
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={idx} className="h-3" />;
    }
    if (trimmed.startsWith('## ')) {
      return (
        <h3
          key={idx}
          className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9] mt-3 mb-1"
        >
          {trimmed.slice(3)}
        </h3>
      );
    }
    if (trimmed.startsWith('> ')) {
      return (
        <blockquote
          key={idx}
          className="my-2 px-3.5 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-sm italic text-[#475569] dark:text-[#CBD5E1]"
        >
          {trimmed.slice(2)}
        </blockquote>
      );
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      return (
        <div key={idx} className="flex items-start gap-2 text-sm text-[#334155] dark:text-[#CBD5E1] py-0.5">
          <span className="text-[#6366F1] select-none">•</span>
          <span>{renderInlineBold(trimmed.slice(2))}</span>
        </div>
      );
    }
    return (
      <p key={idx} className="text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed py-0.5">
        {renderInlineBold(line)}
      </p>
    );
  });
}

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export const NotesView: React.FC<NotesViewProps> = ({ state, setState }) => {
  const [folderFilter, setFolderFilter] = useState<'Все' | NoteFolder>('Все');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(
    state.notes[0]?.id ?? null
  );
  const [previewMode, setPreviewMode] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...state.notes]
      .filter((n) => {
        if (folderFilter !== 'Все' && n.folder !== folderFilter) return false;
        if (
          q &&
          !n.title.toLowerCase().includes(q) &&
          !n.content.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [state.notes, folderFilter, searchQuery]);

  const activeNote =
    state.notes.find((n) => n.id === selectedId) ?? filteredNotes[0] ?? null;

  const createNote = () => {
    const newNote: Note = {
      id: `n-${Date.now()}`,
      title: 'Новая заметка',
      content: '',
      folder: folderFilter === 'Все' ? 'Идеи' : folderFilter,
      pinned: false,
      updatedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      notes: [newNote, ...prev.notes],
    }));
    setSelectedId(newNote.id);
    setPreviewMode(false);
  };

  const updateNote = (id: string, patch: Partial<Note>) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
      ),
    }));
  };

  const deleteNote = (id: string) => {
    setState((prev) => {
      const next = prev.notes.filter((n) => n.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id ?? null);
      }
      return { ...prev, notes: next };
    });
  };

  const insertFormatting = (prefix: string, suffix = '') => {
    if (!activeNote || !textareaRef.current) return;
    const el = textareaRef.current;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const value = activeNote.content;
    const selected = value.slice(start, end);
    const replacement = `${prefix}${selected || (suffix ? 'текст' : '')}${suffix}`;
    const updated = value.slice(0, start) + replacement + value.slice(end);
    updateNote(activeNote.id, { content: updated });
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + replacement.length - suffix.length);
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-panel">
      {/* Left Column: Search, Folders, Notes List */}
      <aside className="lg:col-span-4 bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-4 flex flex-col max-h-[76vh]">
        <div className="flex items-center gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск заметок..."
              className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#94A3B8] dark:placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]"
            />
          </div>
          <button
            type="button"
            onClick={createNote}
            className="p-2 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] text-white transition-colors shrink-0"
            title="Создать заметку"
            aria-label="Создать заметку"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-2.5 mb-2 border-b border-[#E2E8F0] dark:border-[#252B3B]">
          {FOLDERS.map((folder) => {
            const active = folderFilter === folder;
            return (
              <button
                key={folder}
                type="button"
                onClick={() => setFolderFilter(folder)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#6366F1]/12 text-[#6366F1] dark:bg-[#6366F1]/20 dark:text-[#818CF8]'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {folder}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0] dark:divide-[#252B3B]">
          {filteredNotes.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#64748B] dark:text-[#94A3B8]">
              Заметки не найдены
            </p>
          ) : (
            filteredNotes.map((note) => {
              const isSelected = activeNote?.id === note.id;
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setSelectedId(note.id)}
                  className={`w-full text-left py-3 px-2.5 rounded-lg transition-colors my-0.5 ${
                    isSelected
                      ? 'bg-[#F1F5F9] dark:bg-[#1D222E]'
                      : 'hover:bg-[#F8FAFC] dark:hover:bg-[#1D222E]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] truncate">
                      {note.title || 'Без названия'}
                    </span>
                    {note.pinned && (
                      <Pin className="w-3.5 h-3.5 text-[#6366F1] shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
                    <span>{note.folder}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {new Date(note.updatedAt).toLocaleDateString('ru-RU', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Right Column: Note Editor */}
      <section className="lg:col-span-8 bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-5 flex flex-col min-h-[520px]">
        {!activeNote ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
              Выберите заметку слева или создайте новую запись.
            </p>
            <button
              type="button"
              onClick={createNote}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6366F1] text-white hover:bg-[#5558E6] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Создать заметку</span>
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0] dark:border-[#252B3B]">
              <div className="flex items-center gap-2">
                <select
                  value={activeNote.folder}
                  onChange={(e) =>
                    updateNote(activeNote.id, { folder: e.target.value as NoteFolder })
                  }
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#6366F1]"
                >
                  {NOTE_FOLDERS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => updateNote(activeNote.id, { pinned: !activeNote.pinned })}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    activeNote.pinned
                      ? 'bg-[#6366F1]/12 border-[#6366F1]/30 text-[#6366F1]'
                      : 'border-[#E2E8F0] dark:border-[#252B3B] text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  <Pin className="w-3.5 h-3.5" />
                  <span>{activeNote.pinned ? 'Закреплено' : 'Закрепить'}</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewMode((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#E2E8F0] dark:border-[#252B3B] text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors"
                >
                  {previewMode ? (
                    <>
                      <PenLine className="w-3.5 h-3.5" />
                      <span>Редактор</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Просмотр</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => deleteNote(activeNote.id)}
                  className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
                  aria-label="Удалить заметку"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <input
              type="text"
              value={activeNote.title}
              onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
              placeholder="Заголовок заметки..."
              className="mt-4 text-xl font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-transparent focus:outline-none"
            />

            {!previewMode && (
              <div className="flex items-center gap-1 my-3 pb-2 border-b border-[#E2E8F0] dark:border-[#252B3B]">
                <button
                  type="button"
                  onClick={() => insertFormatting('**', '**')}
                  className="p-1.5 rounded text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1D222E] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                  title="Жирный текст"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('## ')}
                  className="p-1.5 rounded text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1D222E] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                  title="Подзаголовок"
                >
                  <Heading2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('- ')}
                  className="p-1.5 rounded text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1D222E] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                  title="Список"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('> ')}
                  className="p-1.5 rounded text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1D222E] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                  title="Цитата"
                >
                  <Quote className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {previewMode ? (
              <div className="mt-4 flex-1 overflow-y-auto">
                {activeNote.content ? (
                  renderFormattedLines(activeNote.content)
                ) : (
                  <p className="text-sm text-[#94A3B8]">Заметка пуста.</p>
                )}
              </div>
            ) : (
              <textarea
                ref={textareaRef}
                value={activeNote.content}
                onChange={(e) => updateNote(activeNote.id, { content: e.target.value })}
                placeholder="Начните писать конспект, идею или цитату... Поддерживается форматирование (## Заголовок, **жирный**, - список, > цитата)."
                className="flex-1 w-full bg-transparent text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#94A3B8] dark:placeholder-[#64748B] leading-relaxed focus:outline-none resize-none"
              />
            )}
          </>
        )}
      </section>
    </div>
  );
};
