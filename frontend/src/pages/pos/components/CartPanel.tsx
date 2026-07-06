import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/stores/cartStore';
import { formatCurrency } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { CustomerPicker } from './CustomerPicker';

export interface Customer { id: string; code: string; name: string; phone: string; email?: string; location?: string; }

interface CartPanelProps {
  onCheckout: () => void;
  disabled: boolean;
  customer: Customer | null;
  onCustomerChange: (c: Customer | null) => void;
}

export function CartPanel({ onCheckout, disabled, customer, onCustomerChange }: CartPanelProps) {
  const { items, updateQty, removeItem, discountAmount, discountType } = useCartStore();
  const { currency, vatEnabled, vatRate } = useSettingsStore();

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  const discount = discountType === 'PERCENT'
    ? subtotal * (discountAmount / 100)
    : discountAmount;
  const afterDiscount = Math.max(0, subtotal - discount);
  const vat = vatEnabled ? afterDiscount * (vatRate / 100) : 0;
  const total = afterDiscount + vat;

  return (
    <div className="card flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-brand-100 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-brand-700">ກະຕ່າ</span>
          <span className="badge bg-brand-100 text-brand-700">{items.length} ລາຍການ</span>
        </div>
        <CustomerPicker value={customer} onChange={onCustomerChange} />
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {items.length === 0 ? (
          <EmptyState
            title="ຍັງບໍ່ມີສິນຄ້າ"
            description="ເລືອກສິນຄ້າຈາກລາຍການ"
            icon={<ShoppingBag size={36} />}
          />
        ) : (
          items.map((item) => (
            <div key={item.sku} className="flex gap-2 py-2 border-b border-brand-50 last:border-0">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-700 truncate">{item.name}</p>
                <p className="text-xs text-slate-400">{formatCurrency(item.unitPrice, currency)}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => updateQty(item.sku, item.qty - 1)}
                  className="w-7 h-7 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center hover:bg-brand-100 transition-colors"
                >
                  <Minus size={12} />
                </button>
                <span className="w-7 text-center text-xs font-medium">{item.qty}</span>
                <button
                  onClick={() => updateQty(item.sku, item.qty + 1)}
                  disabled={item.qty >= item.maxStock}
                  className="w-7 h-7 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center hover:bg-brand-100 transition-colors disabled:opacity-40"
                >
                  <Plus size={12} />
                </button>
                <button
                  onClick={() => removeItem(item.sku)}
                  className="w-7 h-7 rounded-lg text-red-400 flex items-center justify-center hover:bg-red-50 transition-colors ml-1"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Summary */}
      <div className="p-3 border-t border-brand-100 space-y-1.5 text-sm">
        <div className="flex justify-between text-slate-500 text-xs">
          <span>ລວມ</span>
          <span>{formatCurrency(subtotal, currency)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-emerald-600 text-xs">
            <span>ສ່ວນຫຼຸດ</span>
            <span>-{formatCurrency(discount, currency)}</span>
          </div>
        )}
        {vatEnabled && (
          <div className="flex justify-between text-slate-500 text-xs">
            <span>VAT {vatRate}%</span>
            <span>{formatCurrency(vat, currency)}</span>
          </div>
        )}
        <div className="flex justify-between text-brand-700 font-bold text-base pt-1 border-t border-brand-100">
          <span>ລວມທັງໝົດ</span>
          <span>{formatCurrency(total, currency)}</span>
        </div>
      </div>

      <div className="p-3 pt-0">
        <Button onClick={onCheckout} disabled={disabled} className="w-full" size="lg">
          ຊຳລະເງິນ
        </Button>
      </div>
    </div>
  );
}
