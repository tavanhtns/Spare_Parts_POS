import { useState } from 'react';
import { Pencil, Trash2, Check, X, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { useGearTypesStore } from '@/stores/gearTypesStore';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function GearTypeManager({ open, onClose }: Props) {
  const { gearTypes, add, update, remove } = useGearTypesStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [newLabel, setNewLabel] = useState('');

  if (!open) return null;

  const startEdit = (id: string, label: string) => {
    setEditingId(id);
    setEditValue(label);
  };

  const confirmEdit = () => {
    if (!editValue.trim() || !editingId) return;
    update(editingId, editValue.trim());
    setEditingId(null);
    toast.success('ແກ້ໄຂສຳເລັດ');
  };

  const handleAdd = () => {
    const label = newLabel.trim();
    if (!label) return;
    if (gearTypes.some((t) => t.label === label)) {
      toast.error('ປະເພດນີ້ມີຢູ່ແລ້ວ');
      return;
    }
    add(label);
    setNewLabel('');
    toast.success(`ເພີ່ມ "${label}" ສຳເລັດ`);
  };

  const handleRemove = (id: string, label: string) => {
    remove(id);
    toast.success(`ລົບ "${label}" ສຳເລັດ`);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="card relative z-10 w-full max-w-xs flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-brand-100">
          <h2 className="text-base font-semibold text-brand-700">ຈັດການປະເພດເກຍ</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-brand-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* List */}
        <div className="p-4 space-y-2 max-h-80 overflow-y-auto">
          {gearTypes.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-4">ຍັງບໍ່ມີປະເພດ</p>
          )}
          {gearTypes.map((t) => (
            <div key={t.id} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 group">
              {editingId === t.id ? (
                <>
                  <input
                    autoFocus
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') confirmEdit();
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    className="flex-1 input-field text-sm py-1 h-8"
                  />
                  <button
                    onClick={confirmEdit}
                    className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                  >
                    <Check size={15} />
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="p-1 text-slate-400 hover:bg-slate-200 rounded"
                  >
                    <X size={15} />
                  </button>
                </>
              ) : (
                <>
                  <span className="flex-1 text-sm text-slate-700">{t.label}</span>
                  <button
                    onClick={() => startEdit(t.id, t.label)}
                    className="p-1 text-slate-300 hover:text-brand-600 hover:bg-brand-50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => handleRemove(t.id, t.label)}
                    className="p-1 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={14} />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Add new */}
        <div className="p-4 border-t border-slate-100">
          <div className="flex gap-2">
            <input
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); }}
              placeholder="ປ້ອນຊື່ປະເພດໃໝ່..."
              className="flex-1 input-field text-sm"
            />
            <Button onClick={handleAdd} size="sm">
              <Plus size={15} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
