import { useState } from 'react';
import { DollarSign, Check, X, Pencil, Save, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface Feature { text: string; included: boolean }
interface Plan {
  key: string; name: string; price: number; description: string;
  features: Feature[]; popular?: boolean; color: string;
}

const DEFAULT: Plan[] = [
  {
    key: 'standard', name: 'ມາດຕະຖານ', price: 4500000, color: 'brand',
    description: 'ເພີ່ມລະບົບບັນທຶກລາຍຈ່າຍ, ສະຫຼຸບກຳໄລ ແລະ ວິເຄາະຍອດຂາຍ.',
    features: [
      { text: 'ລາຍງານຍອດຂາຍ ແລະ ວິເຄາະກຳໄລ',      included: true },
      { text: 'ລະບົບບັນທຶກລາຍຈ່າຍທົ່ວໄປ',           included: true },
      { text: 'ໜ້າຂາຍ POS (ເລືອກວິທີຊຳລະ)',        included: true },
      { text: 'ຮອງຮັບ 5 ບັນຊີ',                    included: true },
      { text: 'ໜ້າຂາຍ POS, ພິມໃບ ແລະ ຈັດການສິນຄ້າ', included: true },
      { text: 'ລະບົບສາງສິນຄ້າ (ສະຕ໋ອກ)',            included: false },
    ],
  },
  {
    key: 'premium', name: 'ພຣີມຽມ', price: 4900000, color: 'violet', popular: true,
    description: 'ລະບົບທຸ້ງໜ້ວຍຈົບ, ພ້ອມການຈັດການສາງສິນຄ້າ ແລະ ສະຕ໋ອກຢ່າງເຕີມຮູບແບບ.',
    features: [
      { text: 'ລະບົບສາງສິນຄ້າ ແລະ ຈັດການສະຕ໋ອກ',   included: true },
      { text: 'ລະບົບແຈ້ງເຕືອນສະຕ໋ອກໃກ້ໝົດ',          included: true },
      { text: 'ລາຍງານນຳເຂົ້າ ແລະ ລາຍຈ່າຍລະຄຸດ',     included: true },
      { text: 'ຮອງຮັບ 10 ບັນຊີ',                    included: true },
      { text: 'ລວມທຸກ feature ຂອງ ມາດຕະຖານ',        included: true },
    ],
  },
];

export default function PricingPage() {
  const [plans, setPlans] = useState<Plan[]>(DEFAULT);
  const [editing, setEditing] = useState(false);

  function updatePlan(key: string, patch: Partial<Plan>) {
    setPlans(prev => prev.map(p => p.key === key ? { ...p, ...patch } : p));
  }
  function updateFeat(planKey: string, idx: number, patch: Partial<Feature>) {
    setPlans(prev => prev.map(p =>
      p.key === planKey ? { ...p, features: p.features.map((f, i) => i === idx ? { ...f, ...patch } : f) } : p
    ));
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-brand-50"><DollarSign size={18} className="text-brand-700" /></div>
          <div>
            <h1 className="text-sm font-bold text-brand-700">ແພັກເກດ ແລະ ລາຄາ</h1>
            <p className="text-xs text-slate-400">preview ໜ້າທີ່ຈະສະແດງໃນໜ້າ login</p>
          </div>
        </div>
        <div className="flex gap-2">
          {!editing && (
            <button onClick={() => setEditing(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs border border-brand-200 text-slate-600 hover:bg-brand-50 transition-colors">
              <Pencil size={13} /> ແກ້ໄຂ
            </button>
          )}
          <button onClick={() => { setEditing(false); toast.success('ບັນທຶກສຳເລັດ'); }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-white bg-brand-700 hover:bg-brand-600 shadow transition-colors">
            <Save size={13} /> ບັນທຶກ
          </button>
        </div>
      </div>

      {/* Subtitle */}
      <div className="card px-5 py-4">
        <p className="text-base font-bold text-brand-700">ແພັກເກດ ແລະ ລາຄາ</p>
        <p className="text-xs text-slate-400 mt-0.5">ເລືອກແພັກເກດທີ່ເໝາະກັບການໃຊ້ງານຂອງຮ້ານຂາຍຍາດຂອງທ່ານ.</p>
      </div>

      {/* Pricing cards */}
      <div className="flex gap-4">
        {plans.map(plan => {
          const isViolet = plan.color === 'violet';
          return (
            <div key={plan.key} className={`flex-1 card overflow-hidden ${plan.popular ? 'ring-2 ring-violet-400' : ''}`}>
              {/* Card header */}
              <div className={`px-5 py-4 ${isViolet ? 'bg-violet-600' : 'bg-brand-700'}`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-base font-bold text-white">{plan.name}</p>
                  {plan.popular && (
                    <span className="flex items-center gap-1 text-[10px] font-semibold text-violet-700 bg-white px-2 py-0.5 rounded-full">
                      <Sparkles size={9} /> ນິຍົມ
                    </span>
                  )}
                </div>
                {editing ? (
                  <div className="flex items-center gap-2">
                    <input type="number" value={plan.price}
                      onChange={e => updatePlan(plan.key, { price: parseInt(e.target.value) || 0 })}
                      className="w-36 px-2 py-1 rounded-lg bg-white/10 border border-white/20 text-white text-xl font-bold outline-none focus:bg-white/20" />
                    <span className="text-sm text-white/60">ກີບ / ປີ</span>
                  </div>
                ) : (
                  <p className="text-2xl font-bold text-white">
                    {plan.price.toLocaleString()} <span className="text-sm font-normal text-white/60">ກີບ / ປີ</span>
                  </p>
                )}
              </div>

              <div className="p-5 space-y-4">
                {/* Description */}
                {editing ? (
                  <textarea value={plan.description} rows={2}
                    onChange={e => updatePlan(plan.key, { description: e.target.value })}
                    className="input-field w-full resize-none text-xs" />
                ) : (
                  <p className="text-xs text-slate-500">{plan.description}</p>
                )}

                {/* Features */}
                <div className="space-y-2">
                  {plan.features.map((f, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      {editing ? (
                        <>
                          <button onClick={() => updateFeat(plan.key, idx, { included: !f.included })}
                            className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-white transition-colors ${f.included ? (isViolet ? 'bg-violet-500' : 'bg-brand-500') : 'bg-slate-300'}`}>
                            {f.included ? '✓' : '✕'}
                          </button>
                          <input value={f.text}
                            onChange={e => updateFeat(plan.key, idx, { text: e.target.value })}
                            className="flex-1 text-xs border-b border-brand-200 outline-none pb-0.5 text-slate-700 bg-transparent" />
                          <button onClick={() => setPlans(prev => prev.map(p =>
                            p.key === plan.key ? { ...p, features: p.features.filter((_, i) => i !== idx) } : p))}
                            className="text-slate-300 hover:text-red-400 mt-0.5 transition-colors">
                            <X size={12} />
                          </button>
                        </>
                      ) : (
                        <>
                          <div className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center ${f.included ? (isViolet ? 'bg-violet-500' : 'bg-brand-500') : 'bg-red-100'}`}>
                            {f.included
                              ? <Check size={10} className="text-white" />
                              : <X size={10} className="text-red-400" />}
                          </div>
                          <span className={`text-xs leading-relaxed ${f.included ? 'text-slate-700' : 'text-red-400 line-through'}`}>
                            {f.text}
                          </span>
                        </>
                      )}
                    </div>
                  ))}
                  {editing && (
                    <button
                      onClick={() => setPlans(prev => prev.map(p =>
                        p.key === plan.key ? { ...p, features: [...p.features, { text: '', included: true }] } : p))}
                      className="text-xs mt-1 px-3 py-1 rounded-lg border border-dashed border-brand-200 text-brand-500 hover:bg-brand-50 transition-colors">
                      + ເພີ່ມລາຍການ
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
