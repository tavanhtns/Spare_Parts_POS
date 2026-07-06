import { useState, useEffect } from 'react';
import { Search, Plus, Trash2, PackagePlus, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SupplierSelect } from './SupplierSelect';
import { formatCurrency } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import type { Product } from '@pos/shared';

interface OrderItem {
  sku: string;
  name: string;
  unit: string;
  qty: number;
  costPrice: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
  product: Product | null;
  products: Product[];
  onConfirm: (sku: string, qty: number) => void;
}

export function StockInModal({ open, onClose, product, products, onConfirm }: Props) {
  const { currency } = useSettingsStore();
  const [items, setItems]         = useState<OrderItem[]>([]);
  const [supplier, setSupplier]   = useState('');
  const [date, setDate]           = useState('');
  const [note, setNote]           = useState('');
  const [search, setSearch]       = useState('');
  const [activeCat, setActiveCat] = useState('ທຸກຢ່າງ');

  useEffect(() => {
    if (open) {
      setItems(product
        ? [{ sku: product.sku, name: product.name, unit: product.unit, qty: 1, costPrice: product.costPrice }]
        : []);
      setSupplier('');
      setDate(new Date().toISOString().slice(0, 10));
      setNote('');
      setSearch('');
      setActiveCat('ທຸກຢ່າງ');
    }
  }, [open, product]);

  const cats = ['ທຸກຢ່າງ', ...Array.from(new Set(
    products.map(p => (p as any).categoryName).filter(Boolean)
  ))];

  const filtered = products.filter(p => {
    const matchSearch = !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCat === 'ທຸກຢ່າງ' || (p as any).categoryName === activeCat;
    return matchSearch && matchCat;
  });

  const addProduct = (p: Product) => {
    setItems(prev => {
      const existing = prev.find(x => x.sku === p.sku);
      if (existing) return prev.map(x => x.sku === p.sku ? { ...x, qty: x.qty + 1 } : x);
      return [...prev, { sku: p.sku, name: p.name, unit: p.unit, qty: 1, costPrice: p.costPrice }];
    });
  };

  const updateQty = (sku: string, qty: number) => {
    if (qty < 1) return;
    setItems(prev => prev.map(x => x.sku === sku ? { ...x, qty } : x));
  };

  const removeItem = (sku: string) => setItems(prev => prev.filter(x => x.sku !== sku));

  const grandTotal = items.reduce((s, x) => s + x.qty * x.costPrice, 0);

  const handleSave = () => {
    if (!items.length) { toast.error('ກະລຸນາເລືອກສິນຄ້າ'); return; }
    items.forEach(x => onConfirm(x.sku, x.qty));
    toast.success(`ບັນທຶກ ${items.length} ລາຍການ ສຳເລັດ`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="ເພີ່ມສິນຄ້າເຂົ້າສາງ"
      size="3xl"
    >
      <div className="flex gap-4 h-[calc(100vh-160px)] min-h-0">

        {/* ── Left: product list ── */}
        <div className="flex-1 flex flex-col min-w-0">
          <Input
            placeholder="ຄົ້ນຫາຊື່, ລະຫັດ..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            leftIcon={<Search size={15} />}
            className="mb-3"
          />

          {/* Category tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3 scrollbar-none flex-shrink-0">
            {cats.map(c => (
              <button
                key={c}
                onClick={() => setActiveCat(c)}
                className={`whitespace-nowrap px-3 py-1 rounded-xl text-xs font-medium transition-colors ${
                  activeCat === c
                    ? 'bg-brand-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Product rows */}
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-3 gap-x-3 gap-y-0">
              {filtered.map(p => {
                const inCart = items.find(x => x.sku === p.sku);
                return (
                  <button
                    key={p.sku}
                    onClick={() => addProduct(p)}
                    className={`flex flex-col text-left py-2.5 px-0 border-b border-slate-100 hover:bg-slate-50/60 transition-colors active:bg-brand-50/40 group ${
                      inCart ? 'bg-brand-50/30' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 w-full">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-700 leading-tight truncate">{p.name}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{p.sku}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                        inCart
                          ? 'border-brand-500 bg-brand-500 text-white'
                          : 'border-slate-300 text-slate-400 group-hover:border-brand-400 group-hover:text-brand-500'
                      }`}>
                        <Plus size={11} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">{p.unit}</span>
                      <span className="text-xs font-bold text-brand-700">{formatCurrency(p.costPrice, currency)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Right: order panel ── */}
        <div className="w-[280px] flex-shrink-0 flex flex-col gap-3 min-h-0 border-l border-slate-100 pl-4">

          {/* Supplier */}
          <div>
            <label className="label">ຜູ້ສະໜອງ</label>
            <SupplierSelect value={supplier} onChange={setSupplier} />
          </div>

          {/* Date */}
          <div>
            <label className="label">ວັນທີ</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="input-field w-full"
            />
          </div>

          {/* Items list */}
          <div className="flex-1 flex flex-col min-h-0">
            <p className="text-xs font-semibold text-slate-700 mb-2 flex-shrink-0">ລາຍການສັ່ງ</p>

            <div className="flex-1 overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-300 gap-2">
                  <ShoppingCart size={36} strokeWidth={1.5} />
                  <p className="text-xs">ກົດສິນຄ້າຢູ່ທາງຊ້າຍເພື່ອເພີ່ມ</p>
                </div>
              ) : (
                <div className="space-y-0 divide-y divide-slate-100">
                  {items.map(item => (
                    <div key={item.sku} className="py-2.5">
                      <div className="flex items-start justify-between gap-1 mb-1.5">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-700 leading-tight truncate">{item.name}</p>
                          <p className="text-[10px] text-slate-400">{item.sku}</p>
                        </div>
                        <button
                          onClick={() => removeItem(item.sku)}
                          className="p-0.5 text-slate-300 hover:text-red-500 transition-colors flex-shrink-0"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded flex-shrink-0">
                          {item.unit}
                        </span>
                        <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden flex-shrink-0">
                          <button onClick={() => updateQty(item.sku, item.qty - 1)}
                            className="px-1.5 py-0.5 hover:bg-slate-50 text-slate-500 text-sm leading-none">−</button>
                          <input
                            type="number"
                            min={1}
                            value={item.qty}
                            onChange={e => updateQty(item.sku, Number(e.target.value) || 1)}
                            className="w-8 text-xs font-semibold text-slate-700 text-center focus:outline-none bg-white py-0.5"
                          />
                          <button onClick={() => updateQty(item.sku, item.qty + 1)}
                            className="px-1.5 py-0.5 hover:bg-slate-50 text-slate-500 text-sm leading-none">+</button>
                        </div>
                        <div className="flex-1 flex items-center border border-slate-200 rounded-lg overflow-hidden">
                          <input
                            inputMode="numeric"
                            value={item.costPrice ? item.costPrice.toLocaleString('lo-LA') : ''}
                            onChange={e => {
                              const raw = e.target.value.replace(/[^0-9]/g, '');
                              setItems(prev => prev.map(x => x.sku === item.sku
                                ? { ...x, costPrice: raw ? Number(raw) : 0 }
                                : x
                              ));
                            }}
                            className="flex-1 min-w-0 text-[11px] px-2 py-0.5 text-right font-medium text-slate-700 focus:outline-none bg-white"
                            placeholder="0"
                          />
                          <span className="text-[10px] text-slate-400 pr-1.5 flex-shrink-0">₭</span>
                        </div>
                      </div>
                      <p className="text-[11px] font-semibold text-brand-700 text-right mt-0.5">
                        ລວມ: {formatCurrency(item.qty * item.costPrice, currency)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Note */}
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="ໝາຍເຫດ..."
            className="input-field text-xs resize-none h-12 flex-shrink-0"
          />

          {/* Footer: count + total + buttons */}
          <div className="flex-shrink-0 space-y-2.5 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">{items.length} ລາຍການ</span>
              <span className="text-base font-bold text-brand-700">{formatCurrency(grandTotal, currency)}</span>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={onClose}>ຍົກເລີກ</Button>
              <Button className="flex-1" onClick={handleSave} disabled={!items.length}>
                <PackagePlus size={14} />
                ບັນທຶກ
              </Button>
            </div>
          </div>

        </div>
      </div>
    </Modal>
  );
}
