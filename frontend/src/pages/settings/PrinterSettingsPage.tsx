import { useState } from 'react';
import { Save, Printer, CheckCircle2, Usb, Wifi } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

type ConnType = 'USB' | 'NETWORK' | 'BLUETOOTH';
type PaperSize = '56mm' | '80mm';

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-brand-500' : 'bg-slate-200'}`}>
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  );
}

export default function PrinterSettingsPage() {
  const [connType, setConnType] = useState<ConnType>('USB');
  const [paperSize, setPaperSize] = useState<PaperSize>('80mm');
  const [autoCut, setAutoCut] = useState(true);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [copies, setCopies] = useState(1);
  const [ipAddress, setIpAddress] = useState('192.168.1.100');
  const [port, setPort] = useState('9100');
  const [testing, setTesting] = useState(false);

  function handleTestPrint() {
    setTesting(true);
    setTimeout(() => {
      setTesting(false);
      toast.success('ສົ່ງຄຳສັ່ງພິມທົດສອບສຳເລັດ');
    }, 1200);
  }

  function handleSave() {
    toast.success('ບັນທຶກການຕັ້ງຄ່າເຄື່ອງພິມສຳເລັດ');
  }

  const CONN_OPTIONS: { key: ConnType; label: string; icon: React.ReactNode }[] = [
    { key: 'USB',       label: 'USB',       icon: <Usb size={16} /> },
    { key: 'NETWORK',   label: 'Network',   icon: <Wifi size={16} /> },
    { key: 'BLUETOOTH', label: 'Bluetooth', icon: <CheckCircle2 size={16} /> },
  ];

  return (
    <div className="max-w-2xl space-y-4">
      <div className="card p-5 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-brand-50">
              <Printer size={18} className="text-brand-700" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-brand-700">ຕັ້ງຄ່າເຄື່ອງພິມ</h2>
              <p className="text-xs text-slate-400">ຕັ້ງຄ່າ receipt printer</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={handleTestPrint} loading={testing}>
              <CheckCircle2 size={14} /> ທົດສອບພິມ
            </Button>
            <Button size="sm" onClick={handleSave}>
              <Save size={14} /> ບັນທຶກ
            </Button>
          </div>
        </div>

        {/* Connection type */}
        <div>
          <label className="label">ປະເພດການເຊື່ອມຕໍ່</label>
          <div className="grid grid-cols-3 gap-2 p-1 bg-brand-50 border border-brand-200 rounded-xl">
            {CONN_OPTIONS.map((opt) => (
              <button key={opt.key} type="button" onClick={() => setConnType(opt.key)}
                className={cn(
                  'flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  connType === opt.key ? 'bg-brand-700 text-white shadow-sm' : 'text-slate-500 hover:text-brand-700'
                )}>
                {opt.icon} {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Network settings */}
        {connType === 'NETWORK' && (
          <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <label className="label">IP Address</label>
              <input value={ipAddress} onChange={e => setIpAddress(e.target.value)}
                placeholder="192.168.1.100" className="input-field" />
            </div>
            <div>
              <label className="label">Port</label>
              <input value={port} onChange={e => setPort(e.target.value)}
                placeholder="9100" className="input-field" />
            </div>
          </div>
        )}

        {/* Paper size */}
        <div>
          <label className="label">ຂະໜາດກະດາດ</label>
          <div className="grid grid-cols-2 gap-2 p-1 bg-brand-50 border border-brand-200 rounded-xl w-48">
            {(['56mm', '80mm'] as PaperSize[]).map((s) => (
              <button key={s} type="button" onClick={() => setPaperSize(s)}
                className={cn(
                  'py-2.5 rounded-lg text-sm font-semibold transition-colors',
                  paperSize === s ? 'bg-brand-700 text-white shadow-sm' : 'text-slate-500 hover:text-brand-700'
                )}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Copies */}
        <div>
          <label className="label">ຈຳນວນສຳເນົາ</label>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setCopies(Math.max(1, copies - 1))}
              className="w-9 h-9 rounded-xl border border-brand-200 flex items-center justify-center text-brand-700 hover:bg-brand-50 text-lg font-bold">
              −
            </button>
            <span className="w-8 text-center font-semibold text-slate-700">{copies}</span>
            <button type="button" onClick={() => setCopies(Math.min(5, copies + 1))}
              className="w-9 h-9 rounded-xl border border-brand-200 flex items-center justify-center text-brand-700 hover:bg-brand-50 text-lg font-bold">
              +
            </button>
          </div>
        </div>

        {/* Toggles */}
        <div className="divide-y divide-brand-50">
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-slate-700">ຕັດກະດາດອັດຕະໂນມັດ</p>
              <p className="text-xs text-slate-400">ຕັດກະດາດທຸກຄັ້ງຫຼັງພິມສຳເລັດ</p>
            </div>
            <Toggle checked={autoCut} onChange={setAutoCut} />
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-slate-700">ເປີດລີ້ນຊັກເງິນ</p>
              <p className="text-xs text-slate-400">ເປີດ cash drawer ທຸກຄັ້ງຫຼັງພິມ</p>
            </div>
            <Toggle checked={openDrawer} onChange={setOpenDrawer} />
          </div>
        </div>
      </div>
    </div>
  );
}
