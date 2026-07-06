import { useState, useRef, useEffect } from 'react';
import { Pencil, Trash2, Check, X, Plus } from 'lucide-react';
import { toast } from 'sonner';

export interface ComboItem { id: string; label: string; }

interface Props {
  items: ComboItem[];
  value?: string;
  onChange: (value: string) => void;
  onAdd: (label: string) => void;
  onUpdate: (id: string, label: string) => void;
  onRemove: (id: string) => void;
  getLatestId: (label: string) => string | undefined;
  placeholder?: string;
}

export function ComboSelect({
  items, value, onChange, onAdd, onUpdate, onRemove, getLatestId,
  placeholder = 'ເລືອກ ຫຼື ພິມເພີ່ມ...',
}: Props) {
  const [open, setOpen]           = useState(false);
  const [query, setQuery]         = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef     = useRef<HTMLInputElement>(null);

  const selectedLabel = items.find((c) => c.id === value)?.label ?? '';

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false); setEditingId(null); setQuery('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = query
    ? items.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()))
    : items;

  const handleSelect = (id: string) => { onChange(id); setOpen(false); setQuery(''); };

  const handleOpen = () => {
    setOpen(true); setQuery('');
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const doAdd = (label: string) => {
    onAdd(label);
    setTimeout(() => {
      const id = getLatestId(label);
      if (id) onChange(id);
    }, 0);
    setOpen(false); setQuery('');
    toast.success(`ເພີ່ມ "${label}" ສຳເລັດ`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const q = query.trim(); if (!q) return;
      const existing = items.find((c) => c.label.toLowerCase() === q.toLowerCase());
      existing ? handleSelect(existing.id) : doAdd(q);
    }
    if (e.key === 'Escape') { setOpen(false); setQuery(''); }
  };

  const confirmEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!editValue.trim() || !editingId) return;
    onUpdate(editingId, editValue.trim());
    setEditingId(null);
    toast.success('ແກ້ໄຂສຳເລັດ');
  };

  const handleRemove = (e: React.MouseEvent, id: string, label: string) => {
    e.stopPropagation();
    onRemove(id);
    if (value === id) onChange('');
    toast.success(`ລົບ "${label}" ສຳເລັດ`);
  };

  const canAdd = query.trim() &&
    !items.some((c) => c.label.toLowerCase() === query.trim().toLowerCase());

  return (
    <div ref={containerRef} className="relative">
      {open ? (
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="input-field w-full text-sm"
        />
      ) : (
        <button
          type="button"
          onClick={handleOpen}
          className="input-field w-full flex items-center justify-between text-sm text-left"
        >
          <span className={selectedLabel ? 'text-slate-700' : 'text-slate-400'}>
            {selectedLabel || placeholder}
          </span>
          <Plus size={13} className="text-slate-400 flex-shrink-0" />
        </button>
      )}

      {open && (
        <div className="absolute z-[70] mt-1 w-full bg-white border border-brand-200 rounded-xl shadow-lg overflow-hidden">
          <div className="max-h-52 overflow-y-auto">
            {filtered.length === 0 && !canAdd && (
              <p className="text-xs text-slate-400 text-center py-3">ບໍ່ພົບລາຍການ</p>
            )}
            {filtered.map((c) => (
              <div key={c.id} className="group flex items-center gap-0.5 px-2 hover:bg-brand-50">
                {editingId === c.id ? (
                  <>
                    <input autoFocus value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') { e.stopPropagation(); confirmEdit(e as any); }
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 text-sm py-1.5 px-1 outline-none bg-transparent border-b border-brand-400 min-w-0"
                    />
                    <button onClick={confirmEdit} className="p-1 text-emerald-600 hover:bg-emerald-50 rounded flex-shrink-0"><Check size={13} /></button>
                    <button onClick={(e) => { e.stopPropagation(); setEditingId(null); }} className="p-1 text-slate-400 hover:bg-slate-100 rounded flex-shrink-0"><X size={13} /></button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => handleSelect(c.id)}
                      className={`flex-1 text-left text-sm py-2 px-1 min-w-0 ${value === c.id ? 'font-semibold text-brand-700' : 'text-slate-700'}`}>
                      {c.label}
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); setEditingId(c.id); setEditValue(c.label); }}
                      className="p-1 rounded text-slate-300 hover:text-brand-600 hover:bg-brand-100 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"><Pencil size={12} /></button>
                    <button onClick={(e) => handleRemove(e, c.id, c.label)}
                      className="p-1 rounded text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"><Trash2 size={12} /></button>
                  </>
                )}
              </div>
            ))}
            {canAdd && (
              <button type="button" onClick={() => doAdd(query.trim())}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-brand-700 hover:bg-brand-50 border-t border-slate-100">
                <Plus size={13} /> ເພີ່ມ "{query.trim()}"
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
