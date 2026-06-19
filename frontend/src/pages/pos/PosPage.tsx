import { useState } from 'react';
import { ProductSearch } from './components/ProductSearch';
import { CartPanel } from './components/CartPanel';
import { PaymentModal } from './components/PaymentModal';
import { useCartStore } from '@/stores/cartStore';

export default function PosPage() {
  const [showPayment, setShowPayment] = useState(false);
  const items = useCartStore((s) => s.items);

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-8rem)]">
      {/* Product Search (left) */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <ProductSearch />
      </div>

      {/* Cart (right) */}
      <div className="lg:w-96 flex flex-col">
        <CartPanel
          onCheckout={() => setShowPayment(true)}
          disabled={items.length === 0}
        />
      </div>

      <PaymentModal open={showPayment} onClose={() => setShowPayment(false)} />
    </div>
  );
}
