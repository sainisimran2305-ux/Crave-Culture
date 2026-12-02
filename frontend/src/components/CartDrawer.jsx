import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function CartDrawer() {
  const {
    items,
    totalQty,
    subtotalInr,
    taxInr,
    grandTotalInr,
    isDrawerOpen,
    closeDrawer,
    incrementItem,
    decrementItem,
  } = useCart();
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  const handleGoToCheckout = () => {
    closeDrawer();
    navigate('/order-online');
  };

  return (
    <aside
      aria-label="Shopping Cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeDrawer();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-light-on-surface/40"
    >
      <div className="w-full max-w-md bg-light-surface min-h-screen p-gutter-lg flex flex-col justify-between border-l border-light-outline-variant shadow-2xl">
        <div className="flex flex-col gap-gutter-lg overflow-y-auto">
          <div className="flex items-center justify-between pb-gutter-md border-b border-light-outline-variant">
            <h2 className="font-headline text-headline-md text-light-on-surface">Your Order</h2>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close cart"
              className="w-10 h-10 rounded-full bg-light-surface-container flex items-center justify-center hover:bg-light-surface-container-high"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {items.length === 0 ? (
              <p className="text-body-md text-light-on-surface-variant">
                Your cart is empty. Add a dish from the menu to start your order.
              </p>
            ) : (
              items.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-gutter-sm p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant"
                >
                  <div>
                    <p className="font-title text-title-md text-light-on-surface">
                      {item.displayName}
                    </p>
                    <p className="text-body-md text-light-secondary tabular-nums">
                      ₹{item.priceInr}
                    </p>
                  </div>
                  <div className="flex items-center gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => decrementItem(item.key)}
                      aria-label="Decrease quantity"
                      className="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-lg"
                    >
                      -
                    </button>
                    <span className="w-6 text-center tabular-nums font-label text-label-lg">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => incrementItem(item.key)}
                      aria-label="Increase quantity"
                      className="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-lg"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="pt-gutter-lg border-t border-light-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs text-body-md">
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">Subtotal</span>
              <span className="tabular-nums font-semibold">₹{subtotalInr}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">GST (5%)</span>
              <span className="tabular-nums">₹{taxInr}</span>
            </div>
            <div className="flex justify-between pt-gutter-xs border-t border-light-outline-variant text-title-md">
              <span>Grand Total</span>
              <span className="tabular-nums text-light-primary">₹{grandTotalInr}</span>
            </div>
          </div>
          <button
            type="button"
            disabled={totalQty === 0}
            onClick={handleGoToCheckout}
            className="w-full h-11 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center hover:bg-light-on-primary-container disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-state-change"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </aside>
  );
}
