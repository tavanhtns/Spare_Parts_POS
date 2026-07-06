import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Plus, Check, X, Pencil, Trash2, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useSuppliersStore, type SupplierInput } from '@/stores/suppliersStore';

interface Props {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const EMPTY_FORM: SupplierInput = { name: '', contact: '', phone: '', address: '', note: '' };

export function SupplierSelect({ value, onChange, placeholder = 'ຜູ້ສະໜອງ...' }: Props) {
  const { suppliers, add, update, remove } = useSuppliersStore();

  const [open, setOpen]           = useState(false);
  const [dropPos, setDropPos]     = useState({ top: 0, left: 0, width: 0 });
  const [query, setQuery]         = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName]   = useState('');
  const [editPhone, setEditPhone] = useState('');

  const [addOpen, setAddOpen]   = useState(false);
  const [form, setForm]         = useState<SupplierInput>(EMPTY_FORM);
  const [errors, setErrors]     = useState<Partial<SupplierInput>>({});

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropRef    = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        triggerRef.current && !triggerRef.current.contains(e.target as Node) &&
        dropRef.current   && !dropRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setEditingId(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const openDropdown = () => {
    if (triggerRef.current) {
      const r = triggerRef.current.getBoundingClientRect();
      setDropPos({ top: r.bottom + 4, left: r.left, width: Math.max(r.width, 260) });
    }
    setQuery('');
    setOpen((o) => !o);
  };

  const selectedLabel = suppliers.find((s) => s.id === value)?.name ?? '';
  const filtered = suppliers.filter((s) =>
    s.name.toLowerCase().includes(query.toLowerCase())
  );

  const startEdit = (e: React.MouseEvent, id: string, name: string, phone = '') => {
    e.stopPropagation();
    setEditingId(id);
    setEditName(name);
    setEditPhone(phone);
  };

  const confirmEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!editName.trim() || !editingId) return;
    update(editingId, { name: editName.trim(), phone: editPhone.trim() || undefined });
    setEditingId(null);
    toast.success('ແກ້ໄຂສຳເລັດ');
  };

  const handleRemove = (e: React.MouseEvent, id: string, name: string) => {
    e.stopPropagation();
    remove(id);
    if (value === id) onChange('');
    toast.success(`ລົບ "${name}" ສຳເລັດ`);
  };

  const openAddModal = () => {
    setOpen(false);
    setForm(EMPTY_FORM);
    setErrors({});
    setAddOpen(true);
  };

  const handleSave = () => {
    const errs: Partial<SupplierInput> = {};
    if (!form.name.trim())    errs.name    = 'ກະລຸນາໃສ່ຊື່';
    if (!form.contact?.trim()) errs.contact = 'ກະລຸນາໃສ່ຜູ້ຕິດຕໍ່';
    if (!form.phone?.trim())   errs.phone   = 'ກະລຸນາໃສ່ເບີໂທ';
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const s = add({
      name:    form.name.trim(),
      contact: form.contact?.trim() || undefined,
      phone:   form.phone?.trim()   || undefined,
      address: form.address?.trim() || undefined,
      note:    form.note?.trim()    || undefined,
    });
    onChange(s.id);
    toast.success(`ເພີ່ມ "${form.name}" ສຳເລັດ`);
    setAddOpen(false);
  };

  const field = (key: keyof SupplierInput) => ({
    value: form[key] ?? '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  return (
    <>
    <div className="relative">
      {/* Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={openDropdown}
        className="input-field w-full flex items-center justify-between text-sm text-left gap-1"
      >
        <span className={selectedLabel ? 'text-slate-700 truncate' : 'text-slate-400'}>
          {selectedLabel || placeholder}
        </span>
        <ChevronDown size={13} className={`text-slate-400 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          ref={dropRef}
          style={{ position: 'fixed', top: dropPos.top, left: dropPos.left, width: dropPos.width, zIndex: 9999 }}
          className="bg-white border border-brand-200 rounded-xl shadow-xl overflow-hidden"
        >
          {/* Search */}
          <div className="p-2 border-b border-slate-100">
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              placeholder="ຄົ້ນຫາ..."
              className="w-full text-xs px-2 py-1.5 rounded-lg border border-slate-200 outline-none focus:border-brand-400"
            />
          </div>

          {/* List */}
          <div className="max-h-48 overflow-y-auto">
            {filtered.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-3">ບໍ່ພົບຜູ້ສະໜອງ</p>
            )}
            {filtered.map((s) => (
              <div key={s.id} className="group flex items-center gap-1 px-2 hover:bg-brand-50">
                {editingId === s.id ? (
                  <div className="flex-1 py-1.5 space-y-1">
                    <input
                      autoFocus
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') confirmEdit(e as any); if (e.key === 'Escape') setEditingId(null); }}
                      onClick={(e) => e.stopPropagation()}
                      placeholder="ຊື່ຜູ້ສະໜອງ"
                      className="w-full text-xs px-2 py-1 border-b border-brand-400 outline-none bg-transparent"
                    />
                    <input
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      placeholder="ເບີໂທ"
                      className="w-full text-xs px-2 py-1 border-b border-slate-200 outline-none bg-transparent text-slate-500"
                    />
                    <div className="flex gap-1 pt-0.5">
                      <button onClick={confirmEdit} className="p-1 text-emerald-600 hover:bg-emerald-50 rounded">
                        <Check size={12} />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); setEditingId(null); }} className="p-1 text-slate-400 hover:bg-slate-100 rounded">
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => { onChange(s.id); setOpen(false); }}
                      className={`flex-1 text-left py-2 min-w-0 ${value === s.id ? 'font-semibold text-brand-700' : 'text-slate-700'}`}
                    >
                      <p className="text-xs truncate">{s.name}</p>
                      {s.phone && (
                        <p className="text-[10px] text-slate-400 flex items-center gap-0.5">
                          <Phone size={9} />{s.phone}
                        </p>
                      )}
                    </button>
                    <button
                      onClick={(e) => startEdit(e, s.id, s.name, s.phone)}
                      className="p-1 rounded text-slate-300 hover:text-brand-600 hover:bg-brand-100 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                    >
                      <Pencil size={11} />
                    </button>
                    <button
                      onClick={(e) => handleRemove(e, s.id, s.name)}
                      className="p-1 rounded text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                    >
                      <Trash2 size={11} />
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>

          {/* Add button */}
          <div className="border-t border-slate-100 p-2">
            <button
              type="button"
              onClick={openAddModal}
              className="w-full flex items-center gap-1.5 text-xs text-brand-600 hover:text-brand-700 py-1 px-1"
            >
              <Plus size={13} />
              ເພີ່ມຜູ້ສະໜອງໃໝ່
            </button>
          </div>
        </div>
      )}
    </div>

    {/* Add Supplier Modal */}
    <Modal
      open={addOpen}
      onClose={() => setAddOpen(false)}
      size="sm"
      title="ເພີ່ມຜູ້ສະໜອງ"
      footer={
        <>
          <Button variant="secondary" onClick={() => setAddOpen(false)}>ຍົກເລີກ</Button>
          <Button variant="primary" onClick={handleSave}>ເພີ່ມ</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="label">ຊື່ຜູ້ສະໜອງ <span className="text-red-500">*</span></label>
          <input className="input-field" placeholder="ຊື່ຜູ້ສະໜອງ" {...field('name')} />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="label">ຜູ້ຕິດຕໍ່ <span className="text-red-500">*</span></label>
          <input className="input-field" placeholder="ຊື່ຜູ້ຕິດຕໍ່" {...field('contact')} />
          {errors.contact && <p className="text-xs text-red-500 mt-1">{errors.contact}</p>}
        </div>
        <div>
          <label className="label">ເບີໂທ <span className="text-red-500">*</span></label>
          <input className="input-field" placeholder="020-XXXX-XXXX" {...field('phone')} />
          {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
        </div>
        <div>
          <label className="label">ທີ່ຢູ່</label>
          <input className="input-field" placeholder="ທີ່ຢູ່ (ທາງເລືອກ)" {...field('address')} />
        </div>
        <div>
          <label className="label">ໝາຍເຫດ</label>
          <textarea
            className="input-field min-h-[80px] resize-none"
            placeholder="ໝາຍເຫດ (ທາງເລືອກ)"
            value={form.note ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
          />
        </div>
      </div>
    </Modal>
    </>
  );
}
