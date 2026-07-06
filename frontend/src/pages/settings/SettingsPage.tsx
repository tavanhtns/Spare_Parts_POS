import { useState, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  Store, MapPin, Phone, Mail, Clock, Shield, Printer,
  Save, ImagePlus,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useSettingsStore } from '@/stores/settingsStore';
import { formatCurrency } from '@/lib/formatters';

// ---- Time options ----
const HOURS = Array.from({ length: 24 }, (_, i) => {
  const h = i.toString().padStart(2, '0');
  return { value: `${h}:00`, label: `${h}:00` };
});

// ---- Zod schema ----
const schema = z.object({
  shopName: z.string().min(1, 'ກະລຸນາໃສ່ຊື່ຮ້ານ'),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('ອີເມວບໍ່ຖືກຕ້ອງ').optional().or(z.literal('')),
  openTime: z.string(),
  closeTime: z.string(),
  showOnReceipt: z.boolean(),
  receiptWidth: z.enum(['56mm', '80mm']),
  vatRate: z.coerce.number().min(0).max(100),
  vatEnabled: z.boolean(),
  discountEnabled: z.boolean(),
  discountMaxPercent: z.coerce.number().min(0).max(100),
  discountMaxAmount: z.coerce.number().min(0),
  receiptFooter: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

// ---- Receipt preview ----
interface ReceiptPreviewProps {
  shopName: string;
  address: string;
  openTime: string;
  closeTime: string;
  showOnReceipt: boolean;
  vatRate: number;
  vatEnabled: boolean;
  width: '56mm' | '80mm';
}

const DEMO_INV = 'INV-777930';
const DEMO_DATE = '19/06/2026';
const DEMO_TIME = '15:27';
const DEMO_ITEM = { name: 'ຫົວທຽນ NGK\nB8ES', qty: 2, price: 50000 };

function Divider() {
  return <div style={{ borderTop: '1px dashed #cbd5e1', margin: '6px 0' }} />;
}

function ReceiptPreview({
  shopName, openTime, closeTime, showOnReceipt,
  vatRate, vatEnabled, width,
}: ReceiptPreviewProps) {
  const subtotal = DEMO_ITEM.qty * DEMO_ITEM.price;
  const vat = vatEnabled ? Math.round(subtotal * (vatRate / 100)) : 0;
  const total = subtotal + vat;
  const pxWidth = width === '80mm' ? 280 : 200;

  return (
    <div
      className="bg-white border border-slate-200 rounded-xl shadow-sm mx-auto font-mono"
      style={{ width: pxWidth, padding: '14px 12px', fontSize: '11px', lineHeight: '1.55' }}
    >
      {/* Header */}
      <div className="text-center" style={{ paddingBottom: 6 }}>
        <p className="font-bold text-slate-900" style={{ fontSize: '15px', letterSpacing: '0.03em' }}>
          {shopName || 'Systory Spare Parts POS'}
        </p>
        {showOnReceipt && (
          <p style={{ fontSize: '10px', color: '#628ECB', marginTop: 2 }}>
            ເປີດບໍລິການ: {openTime} - {closeTime}
          </p>
        )}
      </div>

      <Divider />

      {/* Title */}
      <p className="text-center font-semibold text-slate-800" style={{ marginBottom: 4 }}>
        ໃບຮັບເງິນ
      </p>

      {/* Meta */}
      <div className="flex justify-between text-slate-600" style={{ marginBottom: 2 }}>
        <span>ວັນທີ: {DEMO_DATE}</span>
        <span>{DEMO_TIME}</span>
      </div>
      <div className="flex justify-between text-slate-600">
        <span>ເລກບິນ:</span>
        <span style={{ color: '#395886', fontWeight: 600 }}>{DEMO_INV}</span>
      </div>

      <Divider />

      {/* Column headers */}
      <div className="flex justify-between text-slate-400" style={{ fontSize: '10px', marginBottom: 3 }}>
        <span style={{ flex: 1 }}>ລາຍການ</span>
        <span style={{ width: 40, textAlign: 'center' }}>ຈຳນວນ</span>
        <span style={{ width: 60, textAlign: 'right' }}>ລາຄາ</span>
      </div>

      {/* Demo item */}
      <div className="flex justify-between items-start text-slate-700" style={{ marginBottom: 2 }}>
        <span style={{ flex: 1, whiteSpace: 'pre-line', lineHeight: 1.4 }}>{DEMO_ITEM.name}</span>
        <span style={{ width: 40, textAlign: 'center' }}>{DEMO_ITEM.qty}</span>
        <span style={{ width: 60, textAlign: 'right' }}>{DEMO_ITEM.price.toLocaleString()}</span>
      </div>

      <Divider />

      {/* Subtotal / VAT */}
      <div style={{ marginBottom: 2 }}>
        <div className="flex justify-between text-slate-600">
          <span>ລວມຍອດ :</span>
          <span style={{ color: '#ef4444', fontWeight: 500 }}>{subtotal.toLocaleString()}</span>
        </div>
        {vatEnabled && (
          <div className="flex justify-between text-slate-600">
            <span>ອາກອນ ({vatRate}%) :</span>
            <span style={{ color: '#ef4444', fontWeight: 500 }}>{vat.toLocaleString()}</span>
          </div>
        )}
      </div>

      <Divider />

      {/* Grand total + payment */}
      <div>
        <div className="flex justify-between font-bold text-slate-900" style={{ fontSize: '13px' }}>
          <span>ຍອດລວມ :</span>
          <span>{total.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-slate-600" style={{ marginTop: 3 }}>
          <span>ວິທີຊຳລະ :</span>
          <span>ກຸ່ນສົດ</span>
        </div>
      </div>

      <Divider />

      {/* Footer */}
      <div className="text-center">
        <p className="font-semibold text-slate-700">ຂໍຂອບໃຈ</p>
        <p style={{ color: '#cbd5e1', letterSpacing: '0.15em', marginTop: 6 }}>• • • • • • • • • • • •</p>
      </div>
    </div>
  );
}

// ---- Print receipt ----
function printReceiptHtml(props: ReceiptPreviewProps) {
  const { shopName, openTime, closeTime, showOnReceipt, vatRate, vatEnabled, width } = props;
  const subtotal = DEMO_ITEM.qty * DEMO_ITEM.price;
  const vat = vatEnabled ? Math.round(subtotal * (vatRate / 100)) : 0;
  const total = subtotal + vat;
  const mmWidth = width === '80mm' ? '80mm' : '56mm';

  const html = `<!DOCTYPE html>
<html><head>
<meta charset="utf-8"/>
<title>ໃບຮັບເງິນ</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Lao&display=swap');
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Courier New','Noto Sans Lao',monospace; font-size:12px; background:#fff; }
  .receipt { width:${mmWidth}; margin:0 auto; padding:10px 8px; }
  .center { text-align:center; }
  .bold { font-weight:bold; }
  .row { display:flex; justify-content:space-between; margin-bottom:2px; }
  .hr { border:none; border-top:1px dashed #999; margin:6px 0; }
  .shop-name { font-size:16px; font-weight:bold; text-align:center; letter-spacing:0.05em; }
  .open-hours { font-size:10px; text-align:center; color:#628ECB; margin-top:2px; }
  .section-title { text-align:center; font-weight:600; margin-bottom:4px; }
  .col-head { font-size:10px; color:#888; }
  .inv-no { color:#395886; font-weight:600; }
  .red { color:#e53e3e; font-weight:500; }
  .grand { font-size:14px; font-weight:bold; }
  .footer { text-align:center; font-weight:600; margin-top:4px; }
  .dots { text-align:center; color:#ccc; letter-spacing:0.15em; margin-top:6px; }
  @media print { @page { margin:0; size:${mmWidth} auto; } }
</style>
</head><body>
<div class="receipt">
  <div class="shop-name">${shopName || 'Systory Spare Parts POS'}</div>
  ${showOnReceipt ? `<div class="open-hours">ເປີດບໍລິການ: ${openTime} - ${closeTime}</div>` : ''}
  <hr class="hr"/>
  <div class="section-title">ໃບຮັບເງິນ</div>
  <div class="row"><span>ວັນທີ: ${DEMO_DATE}</span><span>${DEMO_TIME}</span></div>
  <div class="row"><span>ເລກບິນ:</span><span class="inv-no">${DEMO_INV}</span></div>
  <hr class="hr"/>
  <div class="row col-head">
    <span style="flex:1">ລາຍການ</span>
    <span style="width:40px;text-align:center">ຈຳນວນ</span>
    <span style="width:60px;text-align:right">ລາຄາ</span>
  </div>
  <div class="row">
    <span style="flex:1">ຫົວທຽນ NGK B8ES</span>
    <span style="width:40px;text-align:center">${DEMO_ITEM.qty}</span>
    <span style="width:60px;text-align:right">${DEMO_ITEM.price.toLocaleString()}</span>
  </div>
  <hr class="hr"/>
  <div class="row"><span>ລວມຍອດ :</span><span class="red">${subtotal.toLocaleString()}</span></div>
  ${vatEnabled ? `<div class="row"><span>ອາກອນ (${vatRate}%) :</span><span class="red">${vat.toLocaleString()}</span></div>` : ''}
  <hr class="hr"/>
  <div class="row grand"><span>ຍອດລວມ :</span><span>${total.toLocaleString()}</span></div>
  <div class="row" style="margin-top:3px"><span>ວິທີຊຳລະ :</span><span>ກຸ່ນສົດ</span></div>
  <hr class="hr"/>
  <div class="footer">ຂໍຂອບໃຈ</div>
  <div class="dots">• • • • • • • • • • • •</div>
</div>
<script>window.onload=()=>{window.print();window.onafterprint=()=>window.close();}</script>
</body></html>`;

  const win = window.open('', '_blank', 'width=400,height=600');
  if (win) { win.document.write(html); win.document.close(); }
}

// ---- Toggle component ----
function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
        checked ? 'bg-brand-500' : 'bg-slate-200'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

// ---- Upload box ----
function UploadBox({ label, value, onChange }: { label: string; value?: string; onChange?: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert('ໄຟລ໌ໃຫຍ່ເກີນ 2MB'); return; }
    const reader = new FileReader();
    reader.onload = ev => onChange?.(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  return (
    <div
      onClick={() => ref.current?.click()}
      className="border-2 border-dashed border-brand-200 rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:border-brand-500 hover:bg-brand-50 transition-colors"
    >
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      {value ? (
        <img src={value} alt="" className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-brand-200" />
      ) : (
        <div className="w-12 h-12 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center flex-shrink-0">
          <ImagePlus size={20} className="text-brand-300" />
        </div>
      )}
      <div>
        <p className="text-sm font-medium text-brand-500">{value ? 'ປ່ຽນຮູບ' : label}</p>
        <p className="text-xs text-slate-400">ໄຟລ໌ບໍ່ເກີນ 2MB</p>
      </div>
    </div>
  );
}

// ---- Main page ----
export default function SettingsPage() {
  const { currency, vatRate, vatEnabled, discountEnabled, discountMaxPercent, discountMaxAmount, shopName, address, phone, email, openTime, closeTime, showOnReceipt, receiptFooter, receiptWidth, shopLogo, receiptImage, setCurrency, setVat, setShopInfo, setDiscountSettings, setShopLogo, setReceiptImage } = useSettingsStore();
  const [printerConn, setPrinterConn] = useState<'USB' | 'NETWORK' | 'BLUETOOTH'>('USB');
  const [printerIp, setPrinterIp] = useState('192.168.1.100');
  const [printerPort, setPrinterPort] = useState('9100');
  const [autoCut, setAutoCut] = useState(true);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [copies, setCopies] = useState(1);

  const { register, handleSubmit, watch, control, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      shopName,
      address: address || '',
      phone: phone || '',
      email: email || '',
      openTime: openTime || '08:00',
      closeTime: closeTime || '20:00',
      showOnReceipt: showOnReceipt ?? true,
      receiptWidth: receiptWidth || '80mm',
      vatRate,
      vatEnabled,
      discountEnabled,
      discountMaxPercent,
      discountMaxAmount,
      receiptFooter: receiptFooter || '',
    },
  });

  const watched = watch();

  const onSubmit = async (data: FormData) => {
    await new Promise((r) => setTimeout(r, 400));
    setShopInfo({
      shopName: data.shopName,
      address: data.address || '',
      phone: data.phone || '',
      email: data.email || '',
      openTime: data.openTime,
      closeTime: data.closeTime,
      showOnReceipt: data.showOnReceipt,
      receiptFooter: data.receiptFooter || '',
      receiptWidth: data.receiptWidth,
    });
    setVat(data.vatRate, data.vatEnabled);
    setDiscountSettings({ discountEnabled: data.discountEnabled, discountMaxPercent: data.discountMaxPercent, discountMaxAmount: data.discountMaxAmount, discountRequireNote: false, discountPresets: [] });
    toast.success('ບັນທຶກຂໍ້ມູນຮ້ານສຳເລັດ');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">

        {/* ===== LEFT: Form 75% ===== */}
        <div className="card p-7 space-y-6 xl:col-span-3">
          {/* Section header */}
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-brand-700">ລາຍລະອຽດຂໍ້ມູນຮ້ານ</h2>
            <Button type="submit" loading={isSubmitting}>
              <Save size={16} /> ບັນທຶກຂໍ້ມູນ
            </Button>
          </div>

          {/* ຊື່ຮ້ານ + ທີ່ຢູ່ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">ຊື່ຮ້ານ</label>
              <div className="relative">
                <Store size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  {...register('shopName')}
                  placeholder="ຊື່ຮ້ານຂອງທ່ານ"
                  className="input-field pl-10 h-12 text-base"
                />
              </div>
              {errors.shopName && <p className="mt-1 text-xs text-red-600">{errors.shopName.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">ທີ່ຢູ່ / ສະຖານທີ່</label>
              <div className="relative">
                <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  {...register('address')}
                  placeholder="ບ້ານ, ເມືອງ, ແຂວງ"
                  className="input-field pl-10 h-12 text-base"
                />
              </div>
            </div>
          </div>

          {/* ເບີໂທ + ອີເມວ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">ເບີໂທລະສັບ</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  {...register('phone')}
                  type="tel"
                  placeholder="1234-5678"
                  className="input-field pl-10 h-12 text-base"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">ອີເມວ</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="example@gmail.com"
                  className="input-field pl-10 h-12 text-base"
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>
          </div>

          {/* ເວລາ + toggle */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-end">
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-2">
                <Clock size={14} /> ເວລາເປີດຮ້ານ
              </label>
              <div className="relative">
                <Clock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <select {...register('openTime')} className="input-field pl-10 h-12 text-base appearance-none">
                  {HOURS.map((h) => <option key={h.value} value={h.value}>{h.label}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-2">
                <Clock size={14} /> ເວລາປິດຮ້ານ
              </label>
              <div className="relative">
                <Clock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <select {...register('closeTime')} className="input-field pl-10 h-12 text-base appearance-none">
                  {HOURS.map((h) => <option key={h.value} value={h.value}>{h.label}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">ສະແດງໃນໃບບິນ</label>
              <div className="input-field h-12 flex items-center justify-between text-base">
                <span className="text-slate-600">ສະແດງ</span>
                <Controller
                  control={control}
                  name="showOnReceipt"
                  render={({ field }) => (
                    <Toggle checked={field.value} onChange={field.onChange} />
                  )}
                />
              </div>
            </div>
          </div>

          {/* ແພັກເກດ + ຂະໜາດບິນ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-end">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">ແພັກເກດການໃຊ້ງານ</label>
              <div className="input-field h-12 flex items-center gap-2.5 bg-brand-50 cursor-default select-none text-base">
                <Shield size={16} className="text-brand-500 flex-shrink-0" />
                <span className="text-brand-700 font-medium">ພຣີມຽມ</span>
              </div>
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-2">
                <Printer size={14} /> ອະຂາດໃນບິນ
              </label>
              <Controller
                control={control}
                name="receiptWidth"
                render={({ field }) => (
                  <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-brand-50 border border-brand-200 rounded-xl">
                    {(['56mm', '80mm'] as const).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => field.onChange(w)}
                        className={`py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                          field.value === w
                            ? 'bg-brand-700 text-white shadow-sm'
                            : 'text-slate-500 hover:text-brand-700'
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                )}
              />
            </div>
          </div>

          {/* ອາກອນ + VAT toggle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-end">
            <div className={`transition-opacity ${watched.vatEnabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
              <label className="block text-sm font-medium text-slate-700 mb-2">ອາກອນ (%)</label>
              <div className="relative">
                <input
                  {...register('vatRate')}
                  type="number"
                  min={0}
                  max={100}
                  disabled={!watched.vatEnabled}
                  className="input-field pr-10 h-12 text-base"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium">%</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">ເປີດໃຊ້ VAT</label>
              <div className="input-field h-12 flex items-center justify-between text-base">
                <span className="text-slate-600">
                  {watched.vatEnabled ? 'ເປີດໃຊ້ VAT' : 'ປິດ VAT'}
                </span>
                <Controller
                  control={control}
                  name="vatEnabled"
                  render={({ field }) => (
                    <Toggle checked={field.value} onChange={field.onChange} />
                  )}
                />
              </div>
            </div>
          </div>

          {/* ສ່ວນຫຼຸດ */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-end">
            {/* Max % */}
            <div className={`transition-opacity ${watched.discountEnabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
              <label className="block text-sm font-medium text-slate-700 mb-2">ສ່ວນຫຼຸດສູງສຸດ (%)</label>
              <div className="relative">
                <input
                  {...register('discountMaxPercent')}
                  type="number"
                  min={0}
                  max={100}
                  disabled={!watched.discountEnabled}
                  className="input-field pr-10 h-12 text-base"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium">%</span>
              </div>
            </div>
            {/* Max ₭ */}
            <div className={`transition-opacity ${watched.discountEnabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
              <label className="block text-sm font-medium text-slate-700 mb-2">ສ່ວນຫຼຸດສູງສຸດ (ກີບ)</label>
              <div className="relative">
                <input
                  {...register('discountMaxAmount')}
                  type="number"
                  min={0}
                  disabled={!watched.discountEnabled}
                  className="input-field pr-12 h-12 text-base"
                  placeholder="0"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-xs">₭</span>
              </div>
            </div>
            {/* Toggle */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">ເປີດໃຊ້ສ່ວນຫຼຸດ</label>
              <Controller
                control={control}
                name="discountEnabled"
                render={({ field }) => (
                  <div className="input-field h-12 flex items-center justify-between text-base cursor-pointer" onClick={() => field.onChange(!field.value)}>
                    <span className="text-slate-600">{field.value ? 'ເປີດໃຊ້' : 'ປິດໃຊ້'}</span>
                    <Toggle checked={field.value} onChange={field.onChange} />
                  </div>
                )}
              />
            </div>
          </div>

          {/* Upload boxes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">ໂລໂກ້ຮ້ານ</label>
              <UploadBox label="ເລືອກໂລໂກ້" value={shopLogo} onChange={setShopLogo} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">ຮູບພາບທ້າຍໃບບິນ</label>
              <UploadBox label="ເລືອກຮູບ" value={receiptImage} onChange={setReceiptImage} />
            </div>
          </div>
        </div>

        {/* ===== RIGHT: Receipt preview (2/5) ===== */}
        <div className="card p-5 xl:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-brand-700">
              ຕົວຢ່າງໃບບິນ ({watched.receiptWidth})
            </h2>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => printReceiptHtml({
                shopName: watched.shopName,
                address: watched.address ?? '',
                openTime: watched.openTime,
                closeTime: watched.closeTime,
                showOnReceipt: watched.showOnReceipt,
                vatRate: watched.vatRate,
                vatEnabled: watched.vatEnabled,
                width: watched.receiptWidth,
              })}
            >
              <Printer size={14} /> ພິມຕົວຢ່າງ
            </Button>
          </div>

          <div className="flex justify-center">
            <ReceiptPreview
              shopName={watched.shopName}
              address={watched.address ?? ''}
              openTime={watched.openTime}
              closeTime={watched.closeTime}
              showOnReceipt={watched.showOnReceipt}
              vatRate={watched.vatRate}
              vatEnabled={watched.vatEnabled}
              width={watched.receiptWidth}
            />
          </div>
        </div>

      </div>
    </form>
  );
}
