import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Plus, Check } from 'lucide-react';
import { ProductForm } from '../../inventory/components/ProductForm';

export interface ProductOption {
  sku: string;
  name: string;
  partsNumber?: string;
  barcode?: string;
  costPrice?: number;
}

interface Props {
  value: string;
  products: ProductOption[];
  onChange: (name: string, partsNumber?: string, barcode?: string, costPrice?: number) => void;
  onAddProduct?: (p: ProductOption) => void;
}

export function ProductSearchSelect({ value, products, onChange, onAddProduct }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [dropPos, setDropPos] = useState({ top: 0, left: 0, width: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        triggerRef.current && !triggerRef.current.contains(e.target as Node) &&
        dropRef.current && !dropRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
              }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const openDrop = () => {
    if (triggerRef.current) {
      const r = triggerRef.current.getBoundingClientRect();
      setDropPos({ top: r.bottom + 4, left: r.left, width: Math.max(r.width, 280) });
    }
    setQuery('');
        setOpen(o => !o);
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    (p.sku && p.sku.toLowerCase().includes(query.toLowerCase())) ||
    (p.partsNumber && p.partsNumber.toLowerCase().includes(query.toLowerCase()))
  );

  const select = (p: ProductOption) => {
    onChange(p.name, p.partsNumber, p.barcode, p.costPrice);
    setOpen(false);
  };

  const handleProductSaved = (data: { sku: string; name: string; partsNumber?: string; barcode?: string; costPrice?: number }) => {
    const p: ProductOption = {
      sku: data.sku,
      name: data.name,
      partsNumber: data.partsNumber || undefined,
      barcode: data.barcode || undefined,
      costPrice: data.costPrice,
    };
    onAddProduct?.(p);
    onChange(p.name, p.partsNumber, p.barcode, p.costPrice);
    setAddModalOpen(false);
  };

  return (
    <>
    <div className="relative w-full">
      <button
        ref={triggerRef}
        type="button"
        onClick={openDrop}
        className="input-field w-full flex items-center justify-between gap-1 text-left text-sm"
      >
        <span className={value ? 'text-slate-700 truncate' : 'text-slate-400'}>
          {value || 'ຊື່ສິນຄ້າ'}
        </span>
        <ChevronDown size={13} className={`flex-shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          ref={dropRef}
          style={{ position: 'fixed', top: dropPos.top, left: dropPos.left, width: dropPos.width, zIndex: 9999 }}
          className="bg-white border border-brand-200 rounded-xl shadow-xl overflow-hidden"
        >
          {/* Search */}
          <div className="p-2 border-b border-slate-100 flex items-center gap-1.5">
            <Search size={13} className="text-slate-400 flex-shrink-0" />
            <input
              autoFocus
              value={query}
              onChange={e => setQuery(e.target.value)}
              onClick={e => e.stopPropagation()}
              placeholder="ຄົ້ນຫາຊື່, SKU, Parts No..."
              className="flex-1 text-xs outline-none bg-transparent text-slate-700 placeholder-slate-400"
            />
          </div>

          {/* Product list */}
          <div className="max-h-52 overflow-y-auto">
            {filtered.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-4">ບໍ່ພົບສິນຄ້າ</p>
            )}
            {filtered.map(p => (
              <button
                key={p.sku}
                type="button"
                onClick={() => select(p)}
                className="w-full text-left px-3 py-2.5 hover:bg-brand-50 transition-colors border-b border-slate-50 last:border-0 group"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm text-slate-700 font-medium truncate">{p.name}</p>
                  {value === p.name && <Check size={13} className="text-brand-600 flex-shrink-0" />}
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {[p.sku, p.partsNumber].filter(Boolean).join(' · ')}
                </p>
              </button>
            ))}
          </div>

          {/* Add new */}
          <div className="border-t border-slate-100 p-2">
            <button
              type="button"
              onClick={() => { setOpen(false); setAddModalOpen(true); }}
              className="w-full flex items-center gap-1.5 text-xs text-brand-600 hover:text-brand-700 py-1 px-1"
            >
              <Plus size={13} />
              ເພີ່ມສິນຄ້າໃໝ່
            </button>
          </div>
        </div>
      )}
    </div>
    <ProductForm
      open={addModalOpen}
      onClose={() => setAddModalOpen(false)}
      onSave={handleProductSaved}
    />
    </>
  );
}
