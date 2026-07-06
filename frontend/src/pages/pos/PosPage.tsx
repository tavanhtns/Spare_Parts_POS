import { useState } from 'react';
import { ProductSearch } from './components/ProductSearch';
import { CartPanel, type Customer } from './components/CartPanel';
import { PaymentModal } from './components/PaymentModal';
import { useCartStore } from '@/stores/cartStore';

export default function PosPage() {
  const [showPayment, setShowPayment] = useState(false);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const items = useCartStore((s) => s.items);

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-8rem)]">
      <div className="flex-1 overflow-hidden flex flex-col">
        <ProductSearch />
      </div>
      <div className="lg:w-96 flex flex-col">
        <CartPanel
          onCheckout={() => setShowPayment(true)}
          disabled={items.length === 0}
          customer={customer}
          onCustomerChange={setCustomer}
        />
      </div>
      <PaymentModal
        open={showPayment}
        onClose={() => setShowPayment(false)}
        onSuccess={() => setCustomer(null)}
        customer={customer}
      />
    </div>
  );
}
