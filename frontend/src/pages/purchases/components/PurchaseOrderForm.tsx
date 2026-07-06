import { useEffect, useState, useMemo } from 'react';
import { Search, Plus, Minus, X, PackagePlus, ShoppingCart, RotateCcw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { SupplierSelect } from '../../inventory/components/SupplierSelect';
import { useSuppliersStore } from '@/stores/suppliersStore';
import { cn } from '@/lib/utils';

// ---- Types ----
interface Product {
  sku: string;
  name: string;
  partsNumber: string;
  barcode: string;
  costPrice: number;
  category: string;
  unit: string;
}

interface OrderItem {
  itemId: string;
  productSku: string;
  productName: string;
  partsNumber: string;
  barcode: string;
  qty: number;
  unitPrice: number;
  unit: string;
  total: number;
}

interface PurchaseOrder {
  poId: string;
  poNo: string;
  tenantId: string;
  supplierId: string;
  supplierName: string;
  status: 'PENDING' | 'PARTIAL' | 'RECEIVED';
  items: OrderItem[];
  subtotal: number;
  vatAmount: number;
  total: number;
  userId: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

// ---- Mock products ----
const ALL_PRODUCTS: Product[] = [
  { sku: 'OIL-10W40',  name: 'ນໍ້າມັນ 10W40 1L',        partsNumber: 'CST-10W40-1L',  barcode: '8850001234567', costPrice: 35000,  category: 'ນໍ້າມັນ',  unit: 'ກະໂປ່ງ' },
  { sku: 'OIL-5W30',   name: 'ນໍ້າມັນ 5W30 4L',          partsNumber: 'CST-5W30-4L',   barcode: '8850001234568', costPrice: 120000, category: 'ນໍ້າມັນ',  unit: 'ກະໂປ່ງ' },
  { sku: 'OIL-GBX',    name: 'ນໍ້າມັນເກຍ 80W90',         partsNumber: 'CST-GBX-80W',   barcode: '8850001234569', costPrice: 45000,  category: 'ນໍ້າມັນ',  unit: 'ກະໂປ່ງ' },
  { sku: 'FLT-OIL-01', name: 'ກ່ອງກອງນໍ້າມັນ Toyota',   partsNumber: '90915-YZZD1',   barcode: '8850002345671', costPrice: 28000,  category: 'ກ່ອງກອງ', unit: 'ອັນ'    },
  { sku: 'FLT-OIL-02', name: 'ກ່ອງກອງນໍ້າມັນ Honda',    partsNumber: '15400-KYJ-901', barcode: '8850005678901', costPrice: 22000,  category: 'ກ່ອງກອງ', unit: 'ອັນ'    },
  { sku: 'FLT-AIR-01', name: 'ກ່ອງກອງອາກາດ Toyota',     partsNumber: 'UF-AIR-001',    barcode: '8850002345678', costPrice: 55000,  category: 'ກ່ອງກອງ', unit: 'ອັນ'    },
  { sku: 'BRK-PAD-F',  name: 'ຜ້າເບຣກໜ້າ Toyota',       partsNumber: 'BRB-FPD-F01',   barcode: '8850003456789', costPrice: 85000,  category: 'ເບຣກ',    unit: 'ຊຸດ'    },
  { sku: 'BRK-PAD-R',  name: 'ຜ້າເບຣກຫຼັງ Toyota',      partsNumber: 'BRB-FPD-R01',   barcode: '8850003456790', costPrice: 75000,  category: 'ເບຣກ',    unit: 'ຊຸດ'    },
  { sku: 'BRK-DSC-F',  name: 'ຈານເບຣກໜ້າ',              partsNumber: 'BRB-DSC-F02',   barcode: '8850003456791', costPrice: 150000, category: 'ເບຣກ',    unit: 'ອັນ'    },
  { sku: 'SPK-NGK-01', name: 'ຫົວທຽນ NGK B8ES',          partsNumber: 'NGK-B8ES',       barcode: '8850004567890', costPrice: 18000,  category: 'ຈູດໄຟ',  unit: 'ອັນ'    },
  { sku: 'SPK-NGK-02', name: 'ຫົວທຽນ NGK CR8E',          partsNumber: 'NGK-CR8E',       barcode: '8850004567891', costPrice: 26000,  category: 'ຈູດໄຟ',  unit: 'ອັນ'    },
  { sku: 'BLT-FAN-02', name: 'ສາຍພານ Fan',               partsNumber: 'GT-FAN-7PK',    barcode: '8850006789012', costPrice: 65000,  category: 'ສາຍພານ', unit: 'ເສັ້ນ'  },
  { sku: 'BLT-CAM-01', name: 'ສາຍພານ Cam',               partsNumber: 'GT-CAM-124T',   barcode: '8850006789013', costPrice: 95000,  category: 'ສາຍພານ', unit: 'ເສັ້ນ'  },
  { sku: 'GER-BRG-01', name: 'ລູກປືນຫน້ າລໍ້',          partsNumber: 'NTN-HUB-001',   barcode: '8850007890123', costPrice: 180000, category: 'ເກຍ',     unit: 'ອັນ'    },
  { sku: 'GER-CLT-01', name: 'ຄລັດສ໌ຈານ',               partsNumber: 'ACT-CLT-H3016', barcode: '8850007890124', costPrice: 280000, category: 'ເກຍ',     unit: 'ຊຸດ'    },
];

const CATEGORIES = ['ທຸກໝົດ', 'ນໍ້າມັນ', 'ກ່ອງກອງ', 'ເບຣກ', 'ຈູດໄຟ', 'ສາຍພານ', 'ເກຍ'];
const UNITS      = ['ອັນ', 'ຊຸດ', 'ກະໂປ່ງ', 'ເສັ້ນ', 'ກ່ອງ', 'ແພັກ'];

const fmt = (n: number) => n.toLocaleString('lo-LA', { minimumFractionDigits: 0 });

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (po: PurchaseOrder) => void;
  editPo?: PurchaseOrder | null;
}

export default function PurchaseOrderForm({ open, onClose, onSave, editPo }: Props) {
  const { suppliers } = useSuppliersStore();
  const [supplierId, setSupplierId] = useState('');
  const [date, setDate]   = useState(() => new Date().toISOString().slice(0, 10));
  const [items, setItems] = useState<OrderItem[]>([]);
  const [note, setNote]   = useState('');
  const [search, setSearch]     = useState('');
  const [category, setCategory] = useState('ທຸກໝົດ');

  useEffect(() => {
    if (open) {
      if (editPo) {
        setSupplierId(editPo.supplierId ?? '');
        setDate(editPo.createdAt.slice(0, 10));
        setItems(editPo.items as OrderItem[]);
        setNote(editPo.note ?? '');
      } else {
        setSupplierId('');
        setDate(new Date().toISOString().slice(0, 10));
        setItems([]);
        setNote('');
      }
      setSearch('');
      setCategory('ທຸກໝົດ');
    }
  }, [open]);

  // ---- filtered products ----
  const filtered = useMemo(() => {
    let list = ALL_PRODUCTS;
    if (category !== 'ທຸກໝົດ') list = list.filter(p => p.category === category);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.partsNumber.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
    }
    return list;
  }, [search, category]);

  // ---- cart helpers ----
  function qtyInCart(sku: string) {
    return items.find(i => i.productSku === sku)?.qty ?? 0;
  }

  function addProduct(p: Product) {
    setItems(prev => {
      const exists = prev.find(i => i.productSku === p.sku);
      if (exists) {
        return prev.map(i => i.productSku === p.sku
          ? { ...i, qty: i.qty + 1, total: (i.qty + 1) * i.unitPrice }
          : i
        );
      }
      return [...prev, {
        itemId: crypto.randomUUID(),
        productSku: p.sku,
        productName: p.name,
        partsNumber: p.partsNumber,
        barcode: p.barcode,
        qty: 1,
        unitPrice: p.costPrice,
        unit: p.unit,
        total: p.costPrice,
      }];
    });
  }

  function setQty(itemId: string, qty: number) {
    if (qty <= 0) { removeItem(itemId); return; }
    setItems(prev => prev.map(i => i.itemId === itemId ? { ...i, qty, total: qty * i.unitPrice } : i));
  }

  function setPrice(itemId: string, price: number) {
    setItems(prev => prev.map(i => i.itemId === itemId ? { ...i, unitPrice: price, total: i.qty * price } : i));
  }

  function setUnit(itemId: string, unit: string) {
    setItems(prev => prev.map(i => i.itemId === itemId ? { ...i, unit } : i));
  }

  function removeItem(itemId: string) {
    setItems(prev => prev.filter(i => i.itemId !== itemId));
  }

  const subtotal = items.reduce((s, i) => s + i.total, 0);

  const handleSave = () => {
    const supplier = suppliers.find(s => s.id === supplierId);
    if (!supplier) { toast.error('ກະລຸນາເລືອກຜູ້ສະໜອງ'); return; }
    if (items.length === 0) { toast.error('ກະລຸນາເພີ່ມລາຍການສິນຄ້າ'); return; }
    const now = new Date().toISOString();
    onSave({
      poId: editPo?.poId ?? crypto.randomUUID(),
      poNo: editPo?.poNo ?? `PO-2026-${String(Date.now()).slice(-4)}`,
      tenantId: 'default',
      supplierId: supplier.id,
      supplierName: supplier.name,
      status: 'PENDING',
      items,
      subtotal,
      vatAmount: 0,
      total: subtotal,
      userId: 'user-1',
      note: note.trim() || undefined,
      createdAt: editPo?.createdAt ?? now,
      updatedAt: now,
    });
    toast.success('ບັນທຶກໃບສັ່ງຊື້ສຳເລັດ');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="3xl"
      title={`ສ້າງໃບສັ່ງຊື້ (PO)${editPo ? ` — ${editPo.poNo}` : ''}`}
    >
      <div className="-m-4 flex h-[78vh]">

        {/* ══ LEFT: product browser ══ */}
        <div className="flex flex-col flex-1 min-w-0 border-r border-slate-100 overflow-hidden">
          <div className="px-4 pt-3 pb-2 space-y-2 flex-shrink-0">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="ຄົ້ນຫາຊື່, ລະຫັດ..."
                className="input-field pl-8 text-xs h-8" />
            </div>
            <div className="flex flex-wrap gap-1">
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setCategory(c)}
                  className={cn('px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-colors',
                    category === c ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 pb-3">
            <div className="grid grid-cols-3 gap-1.5">
              {filtered.map(p => {
                const qty = qtyInCart(p.sku);
                return (
                  <button key={p.sku} onClick={() => addProduct(p)}
                    className={cn(
                      'relative text-left p-2.5 rounded-xl border transition-all',
                      qty > 0
                        ? 'border-brand-300 bg-brand-50'
                        : 'border-slate-100 bg-white hover:border-brand-200 hover:bg-slate-50'
                    )}>
                    {qty > 0
                      ? <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-brand-600 text-white text-[9px] font-bold flex items-center justify-center">{qty}</span>
                      : <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full border border-slate-200 flex items-center justify-center text-slate-300"><Plus size={8} /></div>
                    }
                    <p className="text-xs font-medium text-slate-800 leading-snug pr-5 line-clamp-2">{p.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 font-mono">{p.sku}</p>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[10px] text-slate-400 bg-slate-100 px-1 py-0.5 rounded">{p.unit}</span>
                      <span className="text-[11px] font-bold text-brand-600">{fmt(p.costPrice)} ₭</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ══ RIGHT: order panel ══ */}
        <div className="flex flex-col w-[380px] flex-shrink-0 overflow-hidden bg-slate-50/50">
          {/* supplier + date */}
          <div className="px-4 pt-3 pb-2.5 space-y-2 flex-shrink-0 bg-white border-b border-slate-100">
            <div>
              <label className="label text-[11px]">ຜູ້ສະໜອງ <span className="text-red-500">*</span></label>
              <SupplierSelect value={supplierId} onChange={setSupplierId} />
            </div>
            <div>
              <label className="label text-[11px]">ວັນທີສັ່ງ</label>
              <input type="date" className="input-field h-8 text-xs" value={date} onChange={e => setDate(e.target.value)} />
            </div>
          </div>

          {/* items header */}
          <div className="px-4 pt-2 pb-1 flex-shrink-0 flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-600">ລາຍການສັ່ງ</span>
            {items.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-brand-600 text-white text-[9px] font-bold flex items-center justify-center">{items.length}</span>
            )}
            {items.length > 0 && (
              <button onClick={() => setItems([])}
                className="ml-auto flex items-center gap-1 text-[11px] text-red-500 hover:text-red-700 transition-colors">
                <RotateCcw size={11} /> ລ້າງທ້ຳໝົດ
              </button>
            )}
          </div>

          {/* items scroll area */}
          <div className="flex-1 overflow-y-auto px-4 space-y-1 pb-2">
            {items.length === 0 && (
              <div className="flex flex-col items-center justify-center h-24 text-slate-300 gap-1.5">
                <ShoppingCart size={22} />
                <p className="text-[11px]">ກົດສິນຄ້າທາງຊ້າຍເພື່ອເພີ່ມ</p>
              </div>
            )}
            {items.map(item => (
              <div key={item.itemId} className="bg-white rounded-lg border border-slate-100 px-2.5 py-2">
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <p className="text-[11px] font-semibold text-slate-800 leading-snug flex-1 line-clamp-1">{item.productName}</p>
                  <button onClick={() => removeItem(item.itemId)} className="text-red-400 hover:text-red-600 transition-colors flex-shrink-0">
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] border border-slate-200 rounded-md px-1.5 py-1 bg-slate-50 text-slate-500 w-16 flex-shrink-0 text-center">
                    {item.unit}
                  </span>
                  <div className="flex items-center gap-0.5 flex-shrink-0">
                    <button onClick={() => setQty(item.itemId, item.qty - 1)}
                      className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
                      <Minus size={9} />
                    </button>
                    <input type="number" min={1} value={item.qty}
                      onChange={e => setQty(item.itemId, Math.max(1, Number(e.target.value)))}
                      className="w-8 text-center text-[11px] font-bold text-slate-800 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-brand-400 py-0.5" />
                    <button onClick={() => setQty(item.itemId, item.qty + 1)}
                      className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
                      <Plus size={9} />
                    </button>
                  </div>
                  <div className="flex-1 relative">
                    <input
                      className="w-full text-right text-[11px] font-medium border border-slate-200 rounded-md px-2 pr-5 py-1 focus:outline-none focus:ring-1 focus:ring-brand-400 bg-white"
                      value={item.unitPrice === 0 ? '' : fmt(item.unitPrice)}
                      placeholder="0"
                      onChange={e => setPrice(item.itemId, Number(e.target.value.replace(/,/g, '')) || 0)}
                    />
                    <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[9px] text-slate-400">₭</span>
                  </div>
                </div>
                <div className="mt-1 text-right text-[10px] text-slate-400">
                  ລວມ: <span className="font-semibold text-brand-600">{fmt(item.total)} ₭</span>
                </div>
              </div>
            ))}
          </div>

          {/* footer */}
          <div className="flex-shrink-0 px-4 pb-4 pt-2.5 space-y-2 border-t border-slate-100 bg-white">
            <textarea
              className="input-field resize-none text-xs"
              rows={1}
              placeholder="ໝາຍເຫດ..."
              value={note}
              onChange={e => setNote(e.target.value)}
            />
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-500">{items.length} ລາຍການ</span>
              <span className="text-base font-bold text-brand-700">{fmt(subtotal)} ₭</span>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1 justify-center text-sm" onClick={onClose}>ຍົກເລີກ</Button>
              <Button variant="primary" className="flex-1 justify-center text-sm" onClick={handleSave}>
                <PackagePlus size={14} /> ສ້າງ PO
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
