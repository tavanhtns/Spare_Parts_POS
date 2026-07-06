import { useState, useRef, useMemo } from 'react';
import { Barcode, Printer, Wand2, ScanLine, Search, CheckSquare, Square, RefreshCw, Pencil, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface Product {
  sku: string;
  name: string;
  barcode: string;
  unit: string;
  category: string;
  salePrice: number;
}

const MOCK: Product[] = [
  { sku: 'OIL-10W40',  name: 'ນໍ້າມັນ 10W40 1L',        barcode: '8850001234567', unit: 'ກະໂປ່ງ', category: 'ນໍ້າມັນ',  salePrice: 50000  },
  { sku: 'OIL-5W30',   name: 'ນໍ້າມັນ 5W30 4L',          barcode: '8850001234568', unit: 'ກະໂປ່ງ', category: 'ນໍ້າມັນ',  salePrice: 150000 },
  { sku: 'OIL-GBX',    name: 'ນໍ້າມັນເກຍ 80W90',         barcode: '8850001234569', unit: 'ກະໂປ່ງ', category: 'ນໍ້າມັນ',  salePrice: 60000  },
  { sku: 'FLT-OIL-01', name: 'ກ່ອງກອງນໍ້າມັນ Toyota',   barcode: '8850002345671', unit: 'ອັນ',    category: 'ກ່ອງກອງ', salePrice: 35000  },
  { sku: 'FLT-OIL-02', name: 'ກ່ອງກອງນໍ້າມັນ Honda',    barcode: '',              unit: 'ອັນ',    category: 'ກ່ອງກອງ', salePrice: 30000  },
  { sku: 'FLT-AIR-01', name: 'ກ່ອງກອງອາກາດ Toyota',     barcode: '8850002345678', unit: 'ອັນ',    category: 'ກ່ອງກອງ', salePrice: 80000  },
  { sku: 'BRK-PAD-F',  name: 'ຜ້າເບຣກໜ້າ Toyota',       barcode: '8850003456789', unit: 'ຊຸດ',   category: 'ເບຣກ',    salePrice: 120000 },
  { sku: 'BRK-PAD-R',  name: 'ຜ້າເບຣກຫຼັງ Toyota',      barcode: '',              unit: 'ຊຸດ',   category: 'ເບຣກ',    salePrice: 100000 },
  { sku: 'BRK-DSC-F',  name: 'ຈານເບຣກໜ້າ',              barcode: '8850003456791', unit: 'ອັນ',   category: 'ເບຣກ',    salePrice: 200000 },
  { sku: 'SPK-NGK-01', name: 'ຫົວທຽນ NGK B8ES',          barcode: '8850004567890', unit: 'ອັນ',   category: 'ຈູດໄຟ',  salePrice: 25000  },
  { sku: 'SPK-NGK-02', name: 'ຫົວທຽນ NGK CR8E',          barcode: '',              unit: 'ອັນ',   category: 'ຈູດໄຟ',  salePrice: 32000  },
  { sku: 'BLT-FAN-02', name: 'ສາຍພານ Fan',               barcode: '8850006789012', unit: 'ເສັ້ນ', category: 'ສາຍພານ', salePrice: 95000  },
];

const fmt = (n: number) => n.toLocaleString('lo-LA');

function genBarcode(sku: string) {
  const hash = sku.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return `885${String(hash * 9999).padStart(10, '0').slice(0, 10)}`;
}

function barcodeSvg(value: string): string {
  if (!value) return '';
  const bars: { x: number; w: number; h: number }[] = [];
  let x = 8;
  const digits = value.padEnd(13, '0').slice(0, 13).split('').map(Number);
  digits.forEach((d, i) => {
    const w = d % 3 === 0 ? 3 : d % 2 === 0 ? 2 : 1;
    const h = i % 4 === 0 ? 48 : 40;
    bars.push({ x, w, h });
    x += w + (i % 3 === 0 ? 1 : 0);
  });
  const totalW = x + 8;
  const rects = bars.map(b =>
    `<rect x="${b.x}" y="${(48 - b.h) / 2}" width="${b.w}" height="${b.h}" fill="#111"/>`
  ).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="48" viewBox="0 0 ${totalW} 48">${rects}</svg>`;
}

function printBarcodes(items: { product: Product; qty: number }[]) {
  const stickers = items.flatMap(({ product: p, qty }) =>
    Array.from({ length: qty }, () => `
      <div class="sticker">
        <div class="name">${p.name}</div>
        <div class="svg-wrap">${barcodeSvg(p.barcode)}</div>
        <div class="code">${p.barcode}</div>
        <div class="price">${p.salePrice.toLocaleString()} ₭</div>
      </div>`)
  ).join('');

  const win = window.open('', '_blank', 'width=800,height=600');
  if (!win) { return; }
  win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8">
  <title>ພິມສະຕິກເກີບາໂຄ້ດ</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Phetsarath OT', Arial, sans-serif; background: #fff; }
    .grid { display: flex; flex-wrap: wrap; gap: 4px; padding: 8px; }
    .sticker {
      width: 140px; border: 1px dashed #ccc; border-radius: 4px;
      padding: 6px 4px 4px; text-align: center; page-break-inside: avoid;
      background: #fff;
    }
    .name { font-size: 9px; font-weight: 600; color: #222; margin-bottom: 4px; line-height: 1.2; max-height: 24px; overflow: hidden; }
    .svg-wrap svg { width: 100%; height: auto; max-height: 40px; }
    .code { font-size: 8px; font-family: monospace; color: #444; margin-top: 2px; letter-spacing: 0.5px; }
    .price { font-size: 10px; font-weight: 700; color: #c00; margin-top: 3px; }
    @media print {
      @page { margin: 8mm; }
      body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
      .sticker { border-color: #bbb; }
    }
  </style></head>
  <body onload="window.print()">
    <div class="grid">${stickers}</div>
  </body></html>`);
  win.document.close();
}


function BarcodeStripes({ value }: { value: string }) {
  if (!value) return <div className="w-24 h-10 bg-slate-100 rounded flex items-center justify-center text-[10px] text-slate-400">ບໍ່ມີ</div>;
  const bits = value.split('').map(c => parseInt(c));
  return (
    <div className="flex items-end gap-[1px] h-10 bg-white px-1 rounded border border-slate-100">
      {bits.map((b, i) => (
        <div key={i} style={{ width: b % 3 === 0 ? 3 : b % 2 === 0 ? 2 : 1 }}
          className={cn('rounded-sm', b % 4 === 0 ? 'h-10 bg-slate-800' : b % 3 === 0 ? 'h-8 bg-slate-700' : 'h-6 bg-slate-600')} />
      ))}
    </div>
  );
}

export default function BarcodePage() {
  const [products, setProducts] = useState<Product[]>(MOCK);
  const [search, setSearch]     = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editId, setEditId]     = useState<string | null>(null);
  const [editVal, setEditVal]   = useState('');
  const [scanner, setScanner]   = useState('');
  const [scanResult, setScanResult] = useState<Product | null>(null);
  const [tab, setTab]           = useState<'list' | 'print' | 'scanner'>('list');
  const [printQty, setPrintQty] = useState<Record<string, number>>({});
  const scanRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return products.filter(p =>
      !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.barcode.includes(q)
    );
  }, [products, search]);

  const noBarcodeCount = products.filter(p => !p.barcode).length;

  function toggleSelect(sku: string) {
    setSelected(prev => {
      const s = new Set(prev);
      s.has(sku) ? s.delete(sku) : s.add(sku);
      return s;
    });
  }

  function selectAll() {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map(p => p.sku)));
  }

  function autoGenOne(sku: string) {
    const bc = genBarcode(sku);
    setProducts(prev => prev.map(p => p.sku === sku ? { ...p, barcode: bc } : p));
    toast.success('ສ້າງບາໂຄ້ດສຳເລັດ');
  }

  function autoGenSelected() {
    if (!selected.size) { toast.error('ກະລຸນາເລືອກສິນຄ້າກ່ອນ'); return; }
    setProducts(prev => prev.map(p =>
      selected.has(p.sku) && !p.barcode ? { ...p, barcode: genBarcode(p.sku) } : p
    ));
    toast.success(`ສ້າງບາໂຄ້ດ ${selected.size} ລາຍການສຳເລັດ`);
    setSelected(new Set());
  }

  function autoGenAll() {
    setProducts(prev => prev.map(p => !p.barcode ? { ...p, barcode: genBarcode(p.sku) } : p));
    toast.success(`ສ້າງບາໂຄ້ດ ${noBarcodeCount} ລາຍການສຳເລັດ`);
  }

  function startEdit(p: Product) { setEditId(p.sku); setEditVal(p.barcode); }

  function saveEdit(sku: string) {
    if (!editVal.trim()) { toast.error('ກະລຸນາໃສ່ເລກບາໂຄ້ດ'); return; }
    setProducts(prev => prev.map(p => p.sku === sku ? { ...p, barcode: editVal.trim() } : p));
    setEditId(null);
    toast.success('ແກ້ໄຂບາໂຄ້ດສຳເລັດ');
  }

  function handlePrint(overrideSkus?: string[]) {
    let items: { product: Product; qty: number }[];
    if (tab === 'print') {
      items = products
        .filter(p => p.barcode && (printQty[p.sku] ?? 0) > 0)
        .map(p => ({ product: p, qty: printQty[p.sku] }));
    } else {
      const skus = overrideSkus ?? (selected.size > 0 ? [...selected] : []);
      items = products
        .filter(p => p.barcode && skus.includes(p.sku))
        .map(p => ({ product: p, qty: 1 }));
    }
    if (!items.length) { toast.error('ກະລຸນາເລືອກລາຍການທີ່ຕ້ອງການພິມ'); return; }
    printBarcodes(items);
  }

  function handleScan(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      const val = scanner.trim();
      if (!val) return;
      const found = products.find(p => p.barcode === val);
      setScanResult(found ?? null);
      if (!found) toast.error(`ບໍ່ພົບສິນຄ້າ: ${val}`);
      setScanner('');
    }
  }

  const TABS = [
    { key: 'list',    label: 'ລາຍການ', icon: <Barcode size={14} /> },
    { key: 'print',   label: 'ພິມສະຕິກເກີ', icon: <Printer size={14} /> },
    { key: 'scanner', label: 'ທົດສອບສະແກນ', icon: <ScanLine size={14} /> },
  ] as const;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center">
            <Barcode size={20} className="text-brand-700" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ຈັດການບາໂຄ້ດ</h1>
            <p className="text-xs text-slate-400">ສ້າງ, ແກ້ໄຂ ແລະ ພິມສະຕິກເກີບາໂຄ້ດ</p>
          </div>
        </div>
        {noBarcodeCount > 0 && (
          <button onClick={autoGenAll}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-sm font-medium hover:bg-amber-100 transition-colors">
            <Wand2 size={14} />
            ສ້າງໃຫ້ {noBarcodeCount} ລາຍການທີ່ຍັງບໍ່ມີ
          </button>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-brand-50"><Barcode size={18} className="text-brand-600" /></div>
          <div>
            <p className="text-xs text-slate-400">ສິນຄ້າທັງໝົດ</p>
            <p className="text-xl font-bold text-slate-800">{products.length}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-50"><Check size={18} className="text-emerald-600" /></div>
          <div>
            <p className="text-xs text-slate-400">ມີບາໂຄ້ດແລ້ວ</p>
            <p className="text-xl font-bold text-emerald-600">{products.filter(p => p.barcode).length}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-50"><Barcode size={18} className="text-amber-600" /></div>
          <div>
            <p className="text-xs text-slate-400">ຍັງບໍ່ມີບາໂຄ້ດ</p>
            <p className="text-xl font-bold text-amber-600">{noBarcodeCount}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={cn('flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px',
              tab === t.key ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-700')}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* ── TAB: LIST ── */}
      {tab === 'list' && (
        <div className="card overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="ຄົ້ນຫາສິນຄ້າ, ບາໂຄ້ດ..."
                className="input-field pl-8 text-sm h-8 w-full" />
            </div>
            {selected.size > 0 && (
              <Button variant="secondary" size="sm" onClick={autoGenSelected}>
                <Wand2 size={13} /> ສ້າງໃຫ້ທີ່ເລືອກ ({selected.size})
              </Button>
            )}
            {selected.size > 0 && (
              <Button size="sm" onClick={() => handlePrint()}>
                <Printer size={13} /> ພິມທີ່ເລືອກ
              </Button>
            )}
          </div>

          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <th className="py-2.5 px-3 w-8">
                  <button onClick={selectAll}>
                    {selected.size === filtered.length && filtered.length > 0
                      ? <CheckSquare size={15} className="text-brand-600" />
                      : <Square size={15} className="text-slate-400" />}
                  </button>
                </th>
                <th className="py-2.5 px-3 text-left text-xs text-slate-500 font-medium">SKU / ຊື່ສິນຄ້າ</th>
                <th className="py-2.5 px-3 text-left text-xs text-slate-500 font-medium">ໝວດ</th>
                <th className="py-2.5 px-3 text-left text-xs text-slate-500 font-medium">ບາໂຄ້ດ</th>
                <th className="py-2.5 px-3 text-left text-xs text-slate-500 font-medium">Barcode Preview</th>
                <th className="py-2.5 px-3 text-right text-xs text-slate-500 font-medium">ລາຄາຂາຍ</th>
                <th className="py-2.5 px-3 text-center text-xs text-slate-500 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(p => (
                <tr key={p.sku} className={cn('hover:bg-slate-50/60 transition-colors', selected.has(p.sku) && 'bg-brand-50/40')}>
                  <td className="py-2.5 px-3">
                    <button onClick={() => toggleSelect(p.sku)}>
                      {selected.has(p.sku)
                        ? <CheckSquare size={15} className="text-brand-600" />
                        : <Square size={15} className="text-slate-300" />}
                    </button>
                  </td>
                  <td className="py-2.5 px-3">
                    <p className="text-xs font-medium text-slate-800">{p.name}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{p.sku}</p>
                  </td>
                  <td className="py-2.5 px-3 text-xs text-slate-500">{p.category}</td>
                  <td className="py-2.5 px-3">
                    {editId === p.sku ? (
                      <div className="flex items-center gap-1">
                        <input autoFocus value={editVal} onChange={e => setEditVal(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') saveEdit(p.sku); if (e.key === 'Escape') setEditId(null); }}
                          className="input-field text-xs h-7 w-36 font-mono" />
                        <button onClick={() => saveEdit(p.sku)} className="p-1 rounded text-emerald-600 hover:bg-emerald-50"><Check size={12} /></button>
                        <button onClick={() => setEditId(null)} className="p-1 rounded text-slate-400 hover:bg-slate-100"><X size={12} /></button>
                      </div>
                    ) : (
                      <span className={cn('text-xs font-mono', p.barcode ? 'text-slate-700' : 'text-slate-300')}>
                        {p.barcode || '—'}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    <BarcodeStripes value={p.barcode} />
                  </td>
                  <td className="py-2.5 px-3 text-right text-xs font-medium text-brand-700">{fmt(p.salePrice)} ₭</td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center justify-center gap-1">
                      {!p.barcode && (
                        <button onClick={() => autoGenOne(p.sku)} title="ສ້າງອັດຕະໂນມັດ"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors">
                          <Wand2 size={13} />
                        </button>
                      )}
                      <button onClick={() => startEdit(p)} title="ແກ້ໄຂ"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => handlePrint([p.sku])} title="ພິມ"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors">
                        <Printer size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── TAB: PRINT ── */}
      {tab === 'print' && (
        <div className="space-y-3">
          <div className="card p-4 flex items-center justify-between gap-4">
            <p className="text-sm text-slate-600">ກຳນົດຈຳນວນສະຕິກເກີທີ່ຕ້ອງການພິມຕໍ່ລາຍການ</p>
            <Button onClick={() => handlePrint()}>
              <Printer size={14} /> ພິມທັງໝົດ
            </Button>
          </div>

          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <th className="py-2.5 px-4 text-left text-xs text-slate-500 font-medium">ສິນຄ້າ</th>
                  <th className="py-2.5 px-4 text-left text-xs text-slate-500 font-medium">ບາໂຄ້ດ</th>
                  <th className="py-2.5 px-4 text-center text-xs text-slate-500 font-medium w-32">ຈຳນວນ (ແຜ່ນ)</th>
                  <th className="py-2.5 px-4 text-center text-xs text-slate-500 font-medium">Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {products.filter(p => p.barcode).map(p => (
                  <tr key={p.sku} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4">
                      <p className="text-xs font-medium text-slate-800">{p.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{p.sku}</p>
                    </td>
                    <td className="py-3 px-4 text-xs font-mono text-slate-600">{p.barcode}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button onClick={() => setPrintQty(prev => ({ ...prev, [p.sku]: Math.max(0, (prev[p.sku] ?? 0) - 1) }))}
                          className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-sm font-bold">−</button>
                        <span className="w-8 text-center text-sm font-semibold text-slate-800">{printQty[p.sku] ?? 0}</span>
                        <button onClick={() => setPrintQty(prev => ({ ...prev, [p.sku]: (prev[p.sku] ?? 0) + 1 }))}
                          className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-sm font-bold">+</button>
                      </div>
                    </td>
                    <td className="py-3 px-4 flex justify-center">
                      <div className="border border-slate-100 rounded p-2 bg-white text-center space-y-1 w-32">
                        <p className="text-[9px] text-slate-500 truncate">{p.name}</p>
                        <BarcodeStripes value={p.barcode} />
                        <p className="text-[9px] font-mono text-slate-600">{p.barcode}</p>
                        <p className="text-[10px] font-bold text-brand-700">{fmt(p.salePrice)} ₭</p>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB: SCANNER ── */}
      {tab === 'scanner' && (
        <div className="max-w-lg space-y-4">
          <div className="card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-brand-50"><ScanLine size={22} className="text-brand-600" /></div>
              <div>
                <p className="text-sm font-semibold text-slate-800">ທົດສອບເຄື່ອງສະແກນ</p>
                <p className="text-xs text-slate-400">ສະແກນ ຫຼື ພິມເລກບາໂຄ້ດ ແລ້ວກົດ Enter</p>
              </div>
            </div>

            <div className="relative">
              <ScanLine size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                ref={scanRef}
                value={scanner}
                onChange={e => setScanner(e.target.value)}
                onKeyDown={handleScan}
                placeholder="ສະແກນ ຫຼື ພິມເລກບາໂຄ້ດ..."
                className="input-field pl-9 text-sm font-mono w-full"
                autoFocus
              />
            </div>

            {scanResult ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-emerald-700">
                  <Check size={16} />
                  <span className="text-sm font-semibold">ພົບສິນຄ້າ</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    ['SKU', scanResult.sku],
                    ['ຊື່', scanResult.name],
                    ['ໝວດ', scanResult.category],
                    ['ຫົວໜ່ວຍ', scanResult.unit],
                    ['ລາຄາຂາຍ', `${fmt(scanResult.salePrice)} ₭`],
                    ['ບາໂຄ້ດ', scanResult.barcode],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-white rounded-lg p-2">
                      <p className="text-slate-400">{k}</p>
                      <p className="font-semibold text-slate-700 truncate">{v}</p>
                    </div>
                  ))}
                </div>
                <div className="flex justify-center pt-1">
                  <BarcodeStripes value={scanResult.barcode} />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-slate-300 gap-3 border border-dashed border-slate-200 rounded-xl">
                <ScanLine size={36} />
                <p className="text-sm">ລໍຖ້າການສະແກນ...</p>
              </div>
            )}

            <button onClick={() => { setScanResult(null); scanRef.current?.focus(); }}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 transition-colors">
              <RefreshCw size={11} /> ລ້າງຜົນ
            </button>
          </div>

          <div className="card p-4">
            <p className="text-xs font-semibold text-slate-600 mb-3">ລາຍການບາໂຄ້ດທັງໝົດ</p>
            <div className="space-y-1.5 max-h-64 overflow-y-auto">
              {products.filter(p => p.barcode).map(p => (
                <div key={p.sku} className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-50">
                  <span className="text-xs text-slate-700 truncate flex-1">{p.name}</span>
                  <span className="text-xs font-mono text-slate-500 ml-2">{p.barcode}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
